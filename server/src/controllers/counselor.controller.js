import { ChoiceList } from '../models/ChoiceList.js';
import { User } from '../models/User.js';
import { CounselorBooking } from '../models/CounselorBooking.js';

export const getStudentQueue = async (req, res) => {
  try {
    const counselorId = req.user?._id;

    // 1. Fetch students assigned to this counselor (or unassigned/all students)
    let students = await User.find({
      role: 'student',
      $or: [
        { assignedCounselor: counselorId },
        { assignedCounselor: null }
      ]
    }).select('-password').sort({ createdAt: -1 });

    // Fallback: If no assigned students match, fetch all students
    if (!students || students.length === 0) {
      students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
    }

    // 2. Enrich each student with their MongoDB ChoiceList and CounselorBooking
    const enriched = await Promise.all(students.map(async (s) => {
      const sp = s.studentProfile || {};
      
      const [choiceDoc, bookingDoc] = await Promise.all([
        ChoiceList.findOne({ student: s._id }).sort({ updatedAt: -1 }).lean(),
        CounselorBooking.findOne({ $or: [{ student: s._id }, { phone: s.phone }] }).sort({ createdAt: -1 }).lean()
      ]);

      const rawChoices = (choiceDoc && Array.isArray(choiceDoc.choices)) ? choiceDoc.choices : [];
      
      const formattedChoices = rawChoices.map((c, idx) => ({
        ...c,
        preferenceNumber: c.preferenceNumber || idx + 1,
        collegeName: c.collegeName || c.name || 'Engineering Institute',
        branchName: c.branchName || 'Computer Engineering',
        choiceCode: c.choiceCode || c.code || '600000000',
        cutoff: c.activeCutoff || c.r1Cutoff || c.cutoff || 90.0,
        type: c.classification === 'safe' ? 'Safe Choice' : c.classification === 'moderate' ? 'Moderate Target' : 'Ambitious Dream',
        counselorTag: c.counselorTag || (c.classification === 'safe' ? 'Verified Safe' : 'Target')
      }));

      const isPaid = Boolean(sp.isPremium || (sp.amountPaid && sp.amountPaid > 0) || (bookingDoc?.amountPaid && bookingDoc.amountPaid > 0));
      const planTier = (sp.planTier === 'mentorship' || bookingDoc?.planType === 'full_mentorship')
        ? 'VIP Mentorship' 
        : (isPaid || sp.planTier === 'counselor_assisted' || bookingDoc?.planType === 'counselor_assisted') 
        ? 'Counselor-Assisted' 
        : 'Strategy Call';

      const isCertified = choiceDoc?.auditStatus === 'certified';

      // Compute review status accurately from booking outcome, certification, or payment tier
      let reviewStatus = 'Ready for Strategy Call';
      let statusBadge = 'bg-primary/10 text-primary border-primary/20';

      if (bookingDoc?.callOutcome) {
        reviewStatus = bookingDoc.callOutcome;
        if (reviewStatus.includes('Completed') || reviewStatus.includes('Safe')) {
          statusBadge = 'bg-success/15 text-success border-success/30';
        } else if (reviewStatus.includes('Upgraded')) {
          statusBadge = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
        } else if (reviewStatus.includes('Follow-up')) {
          statusBadge = 'bg-warning/15 text-warning border-warning/30';
        }
      } else if (isCertified) {
        reviewStatus = 'Certified Safe';
        statusBadge = 'bg-success/15 text-success border-success/30';
      } else if (choiceDoc?.auditStatus === 'submitted_for_review') {
        reviewStatus = 'Awaiting Counselor Audit';
        statusBadge = 'bg-warning/15 text-warning border-warning/30';
      } else if (isPaid) {
        reviewStatus = planTier === 'VIP Mentorship' ? '👑 VIP Mentorship Paid (₹4,999)' : '👑 Counselor-Assisted Paid (₹2,499)';
        statusBadge = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
      }

      // Determine pipeline stage
      let pipelineStage = bookingDoc?.pipelineStage || 'assigned';
      if (!bookingDoc?.pipelineStage) {
        if (isCertified || bookingDoc?.callOutcome?.includes('Completed')) {
          pipelineStage = 'completed';
        } else if (isPaid && planTier === 'VIP Mentorship') {
          pipelineStage = 'assisted_filing';
        } else if (formattedChoices.length > 0) {
          pipelineStage = 'form_in_progress';
        } else if ((bookingDoc?.callHistory && bookingDoc.callHistory.length > 0) || bookingDoc?.callOutcome) {
          pipelineStage = 'in_discussion';
        }
      }

      const callHistory = (bookingDoc?.callHistory && Array.isArray(bookingDoc.callHistory)) ? bookingDoc.callHistory : [];
      const assistedFiling = bookingDoc?.assistedFiling || {
        isFilledOnBehalf: false,
        dteAppId: sp.dteApplicationId || '',
        dtePasswordStored: false,
        choiceCountFilled: formattedChoices.length,
        isOtpVerified: false,
        isLocked: false,
        filingNotes: ''
      };

      return {
        id: String(s._id),
        studentId: String(s._id),
        choiceListId: choiceDoc?._id ? String(choiceDoc._id) : null,
        name: s.name || 'Student Candidate',
        phone: s.phone || '',
        email: s.email || '',
        percentile: sp.cetPercentile || sp.jeePercentile || 90.0,
        category: sp.category || 'OPEN',
        gender: sp.gender || 'General',
        homeUniversity: sp.homeUniversity || 'SPPU',
        targetBranch: 'Computer / IT / AI-DS / Mech',
        planTier,
        isPremium: isPaid,
        reviewStatus,
        statusBadge,
        pipelineStage,
        callHistory,
        assistedFiling,
        callSlot: bookingDoc ? `${bookingDoc.preferredDate || 'Today'} • ${bookingDoc.preferredTime || 'Immediate'}` : 'Today • Immediate Slot',
        docReadiness: sp.category && sp.category !== 'OPEN' ? 80 : 100,
        choiceCount: formattedChoices.length,
        notes: `Parent: ${bookingDoc?.parentName || 'N/A'}, Phone: ${s.phone || 'N/A'}. Target: ${bookingDoc?.targetRegion || sp.homeUniversity || 'Maharashtra'}`,
        choiceList: formattedChoices,
        counselorNotes: choiceDoc?.counselorNotes || '',
        documents: []
      };
    }));

    // 3. Fetch Pure Leads (Bookings where student is not yet registered or linked)
    const registeredStudentIds = new Set(students.map(s => String(s._id)));
    const registeredPhones = new Set(students.map(s => s.phone).filter(Boolean));

    const pureLeadBookings = await CounselorBooking.find({
      $or: [
        { student: null },
        { student: { $exists: false } },
        { phone: { $nin: Array.from(registeredPhones) } }
      ]
    }).sort({ createdAt: -1 }).lean();

    const enrichedLeads = pureLeadBookings
      .filter(b => !b.student || !registeredStudentIds.has(String(b.student)))
      .map(b => ({
        id: String(b._id),
        studentId: String(b._id),
        isLeadOnly: true,
        name: b.studentName || 'Discovery Lead',
        phone: b.phone || '',
        email: b.email || '',
        percentile: b.cetPercentile || 90.0,
        category: b.category || 'OPEN',
        gender: 'General',
        homeUniversity: b.targetRegion?.includes('Mumbai') ? 'MU' : 'SPPU',
        targetBranch: 'Computer / IT / AI-DS / Mech',
        planTier: 'Strategy Call (Lead)',
        isPremium: false,
        reviewStatus: b.callOutcome || 'Ready for 1st Strategy Call',
        statusBadge: 'bg-primary/10 text-primary border-primary/20',
        pipelineStage: b.pipelineStage || 'assigned',
        callHistory: b.callHistory || [],
        assistedFiling: b.assistedFiling || {
          isFilledOnBehalf: false,
          dteAppId: '',
          dtePasswordStored: false,
          choiceCountFilled: 0,
          isOtpVerified: false,
          isLocked: false,
          filingNotes: ''
        },
        callSlot: `${b.preferredDate || 'Today'} • ${b.preferredTime || 'Immediate'}`,
        docReadiness: b.category && b.category !== 'OPEN' ? 80 : 100,
        choiceCount: 0,
        notes: `Parent: ${b.parentName || 'N/A'}, Phone: ${b.phone || 'N/A'}. Target: ${b.targetRegion || 'Maharashtra'}`,
        choiceList: [],
        counselorNotes: b.studentNotes || '',
        documents: []
      }));

    const combinedQueue = [...enriched, ...enrichedLeads];

    return res.json({
      success: true,
      count: combinedQueue.length,
      data: combinedQueue
    });
  } catch (error) {
    console.error('getStudentQueue error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCallOutcome = async (req, res) => {
  try {
    const { studentId, outcomeLabel } = req.body;
    if (!studentId || !outcomeLabel) {
      return res.status(400).json({ success: false, message: 'studentId and outcomeLabel are required.' });
    }

    let user = await User.findById(studentId);
    let booking = await CounselorBooking.findOne({ $or: [{ student: studentId }, { phone: user?.phone }] });

    if (!user && booking?.student) {
      user = await User.findById(booking.student);
    }

    if (!booking && user) {
      booking = new CounselorBooking({
        student: user._id,
        counselor: user.assignedCounselor || req.user?._id,
        studentName: user.name,
        phone: user.phone || '9876543210',
        email: user.email,
        planType: user.studentProfile?.planTier === 'mentorship' ? 'full_mentorship' : user.studentProfile?.planTier === 'counselor_assisted' ? 'counselor_assisted' : 'free_strategy_call',
        amountPaid: user.studentProfile?.amountPaid || 0,
        callOutcome: outcomeLabel,
        status: outcomeLabel.includes('Completed') ? 'completed' : 'scheduled'
      });
    } else if (booking) {
      booking.callOutcome = outcomeLabel;
      if (outcomeLabel.includes('Completed')) {
        booking.status = 'completed';
      }
    }

    if (booking) {
      await booking.save();
    }

    return res.json({
      success: true,
      message: `Call outcome successfully updated to "${outcomeLabel}" in MongoDB.`,
      outcomeLabel,
      student: user
    });
  } catch (error) {
    console.error('updateCallOutcome error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewStudentChoiceList = async (req, res) => {
  try {
    const { choiceListId } = req.params;
    const { auditStatus, counselorNotes, studentId } = req.body;

    let choiceList = null;
    if (choiceListId && choiceListId !== 'null' && choiceListId !== 'undefined') {
      choiceList = await ChoiceList.findById(choiceListId);
    }
    
    if (!choiceList && studentId) {
      choiceList = await ChoiceList.findOne({ student: studentId });
    }

    if (!choiceList && studentId) {
      choiceList = new ChoiceList({
        student: studentId,
        choices: [],
        auditStatus: auditStatus || 'certified',
        counselorNotes: counselorNotes || ''
      });
    }

    if (!choiceList) {
      return res.status(404).json({ success: false, message: 'Choice list not found.' });
    }

    choiceList.auditStatus = auditStatus || 'certified';
    choiceList.counselorNotes = counselorNotes || choiceList.counselorNotes || '';
    choiceList.reviewedBy = req.user?._id;
    if (auditStatus === 'certified') {
      choiceList.certifiedAt = new Date();
    }

    await choiceList.save();

    return res.json({
      success: true,
      message: 'Option form audit certificate issued successfully in MongoDB.',
      data: choiceList
    });
  } catch (error) {
    console.error('reviewStudentChoiceList error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getSchedule = async (req, res) => {
  try {
    const counselorId = req.user?._id;
    const bookings = await CounselorBooking.find({
      $or: [
        { counselor: counselorId },
        { counselor: null }
      ]
    }).populate('student', 'name phone studentProfile').sort({ createdAt: -1 });

    return res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    console.error('getSchedule error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const saveStudentChoicesByCounselor = async (req, res) => {
  try {
    const { studentId, choices = [], dnaMetadata = {}, studentProfileUpdate = {} } = req.body;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId is required.' });
    }

    // 1. Update student profile in User document
    const updateObj = {};
    if (studentProfileUpdate.cetPercentile !== undefined) updateObj['studentProfile.cetPercentile'] = studentProfileUpdate.cetPercentile;
    if (studentProfileUpdate.cetMeritRank !== undefined) updateObj['studentProfile.cetMeritRank'] = studentProfileUpdate.cetMeritRank;
    if (studentProfileUpdate.jeePercentile !== undefined) updateObj['studentProfile.jeePercentile'] = studentProfileUpdate.jeePercentile;
    if (studentProfileUpdate.category) updateObj['studentProfile.category'] = studentProfileUpdate.category;
    if (studentProfileUpdate.gender) updateObj['studentProfile.gender'] = studentProfileUpdate.gender;
    if (studentProfileUpdate.homeUniversity) updateObj['studentProfile.homeUniversity'] = studentProfileUpdate.homeUniversity;
    if (studentProfileUpdate.isTFWS !== undefined) updateObj['studentProfile.isTFWS'] = studentProfileUpdate.isTFWS;
    if (studentProfileUpdate.targetBranches) updateObj['studentProfile.targetBranches'] = studentProfileUpdate.targetBranches;
    if (studentProfileUpdate.targetColleges) updateObj['studentProfile.targetColleges'] = studentProfileUpdate.targetColleges;
    if (studentProfileUpdate.counselorNotes) updateObj['studentProfile.counselorNotes'] = studentProfileUpdate.counselorNotes;

    if (Object.keys(updateObj).length > 0) {
      await User.findByIdAndUpdate(studentId, { $set: updateObj });
    }

    // 2. Upsert ChoiceList
    let choiceList = await ChoiceList.findOne({ student: studentId });
    if (!choiceList) {
      choiceList = new ChoiceList({
        student: studentId,
        choices: [],
        totalChoices: 0,
        reviewedBy: req.user?._id
      });
    }

    choiceList.choices = choices;
    choiceList.totalChoices = choices.length;
    choiceList.dnaMetadata = dnaMetadata;
    choiceList.reviewedBy = req.user?._id;
    choiceList.updatedAt = new Date();
    await choiceList.save();

    return res.json({
      success: true,
      message: `Successfully synchronized ${choices.length} choices to student profile in MongoDB!`,
      data: choiceList
    });
  } catch (error) {
    console.error('saveStudentChoicesByCounselor error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addCallLog = async (req, res) => {
  try {
    const { studentId, outcome = 'Call Completed', notes = '', nextCallbackDate = '' } = req.body;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId is required.' });
    }

    const user = await User.findById(studentId);
    let booking = await CounselorBooking.findOne({ $or: [{ student: studentId }, { phone: user?.phone }] });

    if (!booking && user) {
      booking = new CounselorBooking({
        student: user._id,
        counselor: req.user?._id,
        studentName: user.name,
        phone: user.phone || '9876543210',
        email: user.email,
        pipelineStage: 'in_discussion'
      });
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Student booking not found.' });
    }

    const newLog = {
      callNumber: (booking.callHistory ? booking.callHistory.length : 0) + 1,
      date: new Date(),
      counselorName: req.user?.name || 'Counselor',
      outcome,
      notes,
      nextCallbackDate
    };

    if (!booking.callHistory) booking.callHistory = [];
    booking.callHistory.push(newLog);
    booking.callOutcome = outcome;
    booking.pipelineStage = booking.pipelineStage === 'assigned' ? 'in_discussion' : booking.pipelineStage;
    await booking.save();

    return res.json({
      success: true,
      message: `Call #${newLog.callNumber} log recorded successfully in MongoDB!`,
      callLog: newLog,
      callHistory: booking.callHistory
    });
  } catch (error) {
    console.error('addCallLog error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePipelineStage = async (req, res) => {
  try {
    const { studentId, pipelineStage } = req.body;
    if (!studentId || !pipelineStage) {
      return res.status(400).json({ success: false, message: 'studentId and pipelineStage are required.' });
    }

    const user = await User.findById(studentId);
    let booking = await CounselorBooking.findOne({ $or: [{ student: studentId }, { phone: user?.phone }] });

    if (!booking && user) {
      booking = new CounselorBooking({
        student: user._id,
        counselor: req.user?._id,
        studentName: user.name,
        phone: user.phone || '9876543210',
        email: user.email,
        pipelineStage
      });
    }

    if (booking) {
      booking.pipelineStage = pipelineStage;
      if (pipelineStage === 'completed') {
        booking.status = 'completed';
      }
      await booking.save();
    }

    return res.json({
      success: true,
      message: `Student pipeline stage updated to "${pipelineStage}".`,
      pipelineStage
    });
  } catch (error) {
    console.error('updatePipelineStage error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAssistedFilingStatus = async (req, res) => {
  try {
    const { studentId, assistedFiling = {} } = req.body;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId is required.' });
    }

    const user = await User.findById(studentId);
    let booking = await CounselorBooking.findOne({ $or: [{ student: studentId }, { phone: user?.phone }] });

    if (!booking && user) {
      booking = new CounselorBooking({
        student: user._id,
        counselor: req.user?._id,
        studentName: user.name,
        phone: user.phone || '9876543210',
        email: user.email,
        pipelineStage: 'assisted_filing'
      });
    }

    if (booking) {
      booking.assistedFiling = {
        ...booking.assistedFiling,
        ...assistedFiling
      };
      if (assistedFiling.isLocked) {
        booking.assistedFiling.lockedAt = new Date();
        booking.pipelineStage = 'completed';
      }
      await booking.save();
    }

    return res.json({
      success: true,
      message: 'VIP Assisted Form Filing status updated successfully.',
      assistedFiling: booking?.assistedFiling
    });
  } catch (error) {
    console.error('updateAssistedFilingStatus error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createWalkInLead = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      cetPercentile = 90.0,
      category = 'OPEN',
      targetRegion = 'Pune (SPPU)',
      planTier = 'free_strategy_call',
      notes = ''
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and Phone are required.' });
    }

    // Check if user exists or create student user
    let user = await User.findOne({ phone });
    if (!user) {
      const generatedEmail = email || `student_${phone.replace(/\D/g, '')}@praveshak.local`;
      user = new User({
        name,
        email: generatedEmail,
        phone,
        password: 'Password@123',
        role: 'student',
        studentProfile: {
          cetPercentile: Number(cetPercentile) || 90.0,
          category,
          homeUniversity: targetRegion.includes('Mumbai') ? 'MU' : 'SPPU',
          planTier: planTier === 'full_mentorship' ? 'mentorship' : planTier === 'counselor_assisted' ? 'counselor_assisted' : 'free'
        }
      });
      await user.save();
    }

    // Create booking assigned to current counselor
    const booking = new CounselorBooking({
      student: user._id,
      counselor: req.user?._id,
      studentName: name,
      phone,
      email: user.email,
      cetPercentile: Number(cetPercentile) || 90.0,
      category,
      targetRegion,
      planType: planTier,
      pipelineStage: 'assigned',
      studentNotes: notes,
      callHistory: [{
        callNumber: 1,
        date: new Date(),
        counselorName: req.user?.name || 'Counselor',
        outcome: 'Walk-in / Inbound Lead Registered',
        notes: notes || 'Registered walk-in lead at counseling desk.'
      }]
    });
    await booking.save();

    return res.status(201).json({
      success: true,
      message: 'Walk-in candidate lead registered successfully in MongoDB!',
      data: {
        id: String(user._id),
        studentId: String(user._id),
        name: user.name,
        phone: user.phone,
        email: user.email,
        percentile: Number(cetPercentile) || 90.0,
        category,
        homeUniversity: targetRegion.includes('Mumbai') ? 'MU' : 'SPPU',
        planTier: planTier === 'full_mentorship' ? 'VIP Mentorship' : planTier === 'counselor_assisted' ? 'Counselor-Assisted' : 'Strategy Call',
        isPremium: planTier !== 'free_strategy_call',
        reviewStatus: 'Walk-in Lead Registered',
        statusBadge: 'bg-primary/10 text-primary border-primary/20',
        pipelineStage: 'assigned',
        callHistory: booking.callHistory,
        assistedFiling: { isFilledOnBehalf: false, choiceCountFilled: 0, isOtpVerified: false, isLocked: false },
        callSlot: 'Today • Walk-in Slot',
        docReadiness: category !== 'OPEN' ? 60 : 100,
        choiceCount: 0,
        notes: notes || 'Direct inquiry lead',
        choiceList: []
      }
    });
  } catch (error) {
    console.error('createWalkInLead error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDocReadiness = async (req, res) => {
  try {
    const { studentId, docChecklist = {} } = req.body;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId is required.' });
    }

    const booking = await CounselorBooking.findOne({ student: studentId });
    if (booking) {
      booking.studentNotes = `${booking.studentNotes || ''} | Docs: ${JSON.stringify(docChecklist)}`;
      await booking.save();
    }

    return res.json({
      success: true,
      message: 'Category document audit updated successfully.',
      docChecklist
    });
  } catch (error) {
    console.error('updateDocReadiness error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const convertLeadToStudentAccount = async (req, res) => {
  try {
    const { leadId, password = 'Student@123' } = req.body;
    if (!leadId) {
      return res.status(400).json({ success: false, message: 'leadId is required.' });
    }

    // 1. Find the booking lead
    let booking = await CounselorBooking.findById(leadId);
    let phone = booking ? booking.phone : req.body.phone;

    if (!booking && !phone) {
      return res.status(404).json({ success: false, message: 'Lead not found in database.' });
    }

    const cleanPhone = phone ? phone.trim() : '';

    // 2. Check if a User already exists with this phone number
    let user = await User.findOne({ phone: cleanPhone });
    const studentName = booking?.studentName || req.body.studentName || 'Student Candidate';

    if (!user) {
      const cleanEmail = (booking?.email && !booking.email.includes('@student.praveshak.com'))
        ? booking.email.trim().toLowerCase()
        : (studentName.toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(100 + Math.random() * 900) + '@student.praveshak.com');

      user = new User({
        name: studentName,
        phone: cleanPhone,
        email: cleanEmail,
        password: password,
        role: 'student',
        assignedCounselor: booking?.counselor || req.user?._id,
        studentProfile: {
          cetPercentile: booking?.cetPercentile || 90.0,
          category: booking?.category || 'OPEN',
          homeUniversity: booking?.targetRegion?.includes('Mumbai') ? 'MU' : 'SPPU',
          dteApplicationId: 'EN2610' + Math.floor(1000 + Math.random() * 9000),
          isPremium: false,
          planTier: 'free',
          amountPaid: 0
        }
      });
      await user.save();
    }

    // 3. Link the booking lead to this student user
    if (booking) {
      booking.student = user._id;
      if (!booking.counselor) booking.counselor = user.assignedCounselor || req.user?._id;
      await booking.save();
    }

    // 4. Ensure ChoiceList exists
    let choiceList = await ChoiceList.findOne({ student: user._id });
    if (!choiceList) {
      choiceList = new ChoiceList({
        student: user._id,
        choices: [],
        auditStatus: 'draft',
        counselorNotes: 'Account activated by admissions desk. Log in to start building your 300-choice preference list.'
      });
      await choiceList.save();
    }

    // 5. Pre-formatted WhatsApp Welcome & Login Link Message
    const whatsAppText = `🎓 *PRAVESHAK STUDENT PORTAL ACCESS ACTIVATED*
--------------------------------------------
Hello *${user.name}*, your Praveshak student portal account is now active! You can log in right away to explore your personalized 300-choice sequencer and upgrade your counseling plan.

🔑 *Your Student Login Credentials:*
• Login Portal: https://praveshak.in
• Registered Mobile: *${user.phone}*
• Default Password: *${password}*

💡 *Next Steps:*
1. Click https://praveshak.in and tap 'Sign In'
2. Enter your mobile: *${user.phone}* and password: *${password}*
3. Review your Dream, Target, and Safety colleges.
4. Upgrade to Counselor-Assisted (₹2,499) or VIP Mentorship (₹4,999) directly in your dashboard to lock your certified option form!

Admissions Counselor Desk • Praveshak Maharashtra CAP Platform`;

    return res.json({
      success: true,
      message: `Student account successfully created for ${user.name}!`,
      user: {
        id: String(user._id),
        studentId: String(user._id),
        name: user.name,
        phone: user.phone,
        email: user.email,
        temporaryPassword: password,
        dteApplicationId: user.studentProfile?.dteApplicationId,
        percentile: user.studentProfile?.cetPercentile,
        category: user.studentProfile?.category,
        homeUniversity: user.studentProfile?.homeUniversity,
        isPremium: false,
        planTier: 'Counselor-Assisted'
      },
      whatsAppText,
      booking
    });
  } catch (error) {
    console.error('convertLeadToStudentAccount error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
