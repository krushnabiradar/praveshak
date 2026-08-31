import { CounselorBooking } from '../models/CounselorBooking.js';
import { User } from '../models/User.js';
import { ChoiceList } from '../models/ChoiceList.js';

// Auto-Assignment Algorithm: Equal Workload Balancing (Least-Loaded Counselor)
const getLeastLoadedCounselor = async () => {
  const counselors = await User.find({ role: 'counselor' });
  if (!counselors || counselors.length === 0) {
    return null;
  }

  // Count active bookings for each counselor
  const counselorWorkloads = await Promise.all(
    counselors.map(async (c) => {
      const activeCount = await CounselorBooking.countDocuments({ counselor: c._id });
      return {
        counselor: c,
        count: activeCount
      };
    })
  );

  // Sort ascending: counselor with the minimum assigned students comes first
  counselorWorkloads.sort((a, b) => a.count - b.count);

  return counselorWorkloads[0]?.counselor || null;
};

export const createStrategyCallBooking = async (req, res) => {
  try {
    const { 
      studentName, 
      parentName, 
      phone, 
      email,
      cetPercentile, 
      diplomaPercentage,
      diplomaBranch,
      diplomaCollege,
      admissionType = 'first_year',
      category, 
      targetRegion, 
      preferredDate, 
      preferredTime 
    } = req.body;

    if (!studentName || !phone) {
      return res.status(400).json({ success: false, message: 'Student Name and Phone Number are required.' });
    }

    const cleanPhone = phone.trim();
    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : (studentName.toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(100 + Math.random() * 900) + '@student.praveshak.com');
    const isDSE = admissionType === 'direct_second_year';
    
    // Check if an existing registered student user has this phone number
    let studentUser = await User.findOne({ phone: cleanPhone });

    // 🎯 Auto-Assign Counselor equally among all active counselors
    let assignedCounselor = null;
    if (studentUser?.assignedCounselor) {
      assignedCounselor = await User.findById(studentUser.assignedCounselor);
    }
    
    if (!assignedCounselor) {
      assignedCounselor = await getLeastLoadedCounselor();
      if (assignedCounselor && studentUser) {
        studentUser.assignedCounselor = assignedCounselor._id;
        await studentUser.save();
      }
    }

    // 🛡️ Deduplication: Check if an active booking already exists for this phone number
    let existingBooking = await CounselorBooking.findOne({
      phone: cleanPhone,
      status: { $in: ['pending', 'scheduled'] }
    });

    if (existingBooking) {
      // Update existing lead details instead of creating a duplicate row
      existingBooking.studentName = studentName;
      if (parentName) existingBooking.parentName = parentName;
      if (cleanEmail) existingBooking.email = cleanEmail;
      if (cetPercentile) existingBooking.cetPercentile = parseFloat(cetPercentile) || existingBooking.cetPercentile;
      if (category) existingBooking.category = category;
      if (targetRegion) existingBooking.targetRegion = targetRegion;
      if (preferredDate) existingBooking.preferredDate = preferredDate;
      if (preferredTime) existingBooking.preferredTime = preferredTime;
      if (studentUser && !existingBooking.student) existingBooking.student = studentUser._id;
      if (!existingBooking.counselor && assignedCounselor) {
        existingBooking.counselor = assignedCounselor._id;
      }
      await existingBooking.save();

      return res.status(200).json({
        success: true,
        message: `Strategy call preferences updated for ${studentName}! ${assignedCounselor ? `Assigned to ${assignedCounselor.name}.` : ''}`,
        booking: existingBooking,
        assignedCounselor: assignedCounselor ? {
          id: assignedCounselor._id,
          name: assignedCounselor.name,
          email: assignedCounselor.email,
          phone: assignedCounselor.phone,
          organization: assignedCounselor.counselorProfile?.organization
        } : null
      });
    }

    // 🎯 Pure Lead Capture: Save in CounselorBooking without creating a User record
    const booking = new CounselorBooking({
      student: studentUser ? studentUser._id : null,
      counselor: assignedCounselor ? assignedCounselor._id : null,
      studentName,
      parentName: parentName || '',
      phone: cleanPhone,
      email: cleanEmail || studentUser?.email || '',
      cetPercentile: parseFloat(cetPercentile || diplomaPercentage) || 90.0,
      category: category || 'OPEN',
      targetRegion: targetRegion || 'Pune (SPPU)',
      preferredDate: preferredDate || 'Today (Immediate)',
      preferredTime: preferredTime || 'Within 2 Hours',
      planType: 'free_strategy_call',
      amountPaid: 0,
      status: 'scheduled'
    });

    await booking.save();

    return res.status(201).json({
      success: true,
      message: `15-minute Strategy Call successfully booked for ${studentName}! ${assignedCounselor ? `Assigned to ${assignedCounselor.name}.` : ''}`,
      booking,
      assignedCounselor: assignedCounselor ? {
        id: assignedCounselor._id,
        name: assignedCounselor.name,
        email: assignedCounselor.email,
        phone: assignedCounselor.phone,
        organization: assignedCounselor.counselorProfile?.organization
      } : null
    });
  } catch (error) {
    console.error('Booking error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBookings = async (req, res) => {
  try {
    const { status, counselorId } = req.query;
    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (counselorId) {
      query.counselor = counselorId;
    }
    const bookings = await CounselorBooking.find(query)
      .populate('counselor', 'name email phone counselorProfile')
      .populate('student', 'name email phone studentProfile')
      .sort({ createdAt: -1 })
      .lean();

    // Attach student's live ChoiceList preferences to each booking record
    const bookingsWithChoices = await Promise.all(
      bookings.map(async (b) => {
        let choiceDoc = null;
        const studentId = b.student?._id || b.student;
        if (studentId) {
          choiceDoc = await ChoiceList.findOne({ student: studentId }).lean();
        }
        return {
          ...b,
          choiceList: choiceDoc?.choices || [],
          choiceCount: choiceDoc?.choices?.length || 0,
          autoFreezeAnalysis: choiceDoc?.autoFreezeAnalysis || null,
          auditStatus: choiceDoc?.auditStatus || 'draft'
        };
      })
    );

    return res.json({ success: true, count: bookingsWithChoices.length, data: bookingsWithChoices });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const upgradeStudentAccount = async (req, res) => {
  try {
    const { studentId, planTier } = req.body;
    const userId = req.user?._id || studentId;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'Student ID or logged-in session required.' });
    }

    const student = await User.findById(userId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student user not found.' });
    }

    const tier = planTier === 'mentorship' ? 'mentorship' : 'counselor_assisted';
    const amount = tier === 'mentorship' ? 6999 : 2499;

    student.studentProfile = {
      ...(student.studentProfile || {}),
      isPremium: true,
      planTier: tier,
      amountPaid: amount
    };
    await student.save();

    await CounselorBooking.updateMany(
      { $or: [{ student: student._id }, { phone: student.phone }] },
      { 
        amountPaid: amount, 
        planType: tier === 'mentorship' ? 'full_mentorship' : 'counselor_assisted',
        status: 'scheduled'
      }
    );

    return res.json({
      success: true,
      message: `🎉 Congratulations ${student.name}! Your account has been upgraded to ${tier === 'mentorship' ? 'Full-Service Mentorship' : 'Counselor-Assisted Premium'}.`,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        role: student.role,
        studentProfile: student.studentProfile
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
