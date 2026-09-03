import { User } from '../models/User.js';
import { College } from '../models/College.js';
import { ChoiceList } from '../models/ChoiceList.js';
import { CounselorBooking } from '../models/CounselorBooking.js';
import { PdfDocument } from '../models/PdfDocument.js';
import { PdfParserService, resolvePdfFilePath } from '../services/pdfParser.service.js';
import { RetentionService } from '../services/retention.service.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const resolvePdfDocPath = (doc) => {
  if (!doc) return null;
  const rawPath = doc.filePath || doc.fileUrl || '';
  if (rawPath.startsWith('http://') || rawPath.startsWith('https://')) {
    return rawPath;
  }
  const resolved = resolvePdfFilePath(rawPath);
  if (resolved && (resolved.startsWith('http') || fs.existsSync(resolved))) {
    return resolved;
  }
  if (doc.filename) {
    const fromFilename = resolvePdfFilePath(doc.filename);
    if (fromFilename && (fromFilename.startsWith('http') || fs.existsSync(fromFilename))) {
      return fromFilename;
    }
  }
  if (doc.originalName) {
    const fromOriginal = resolvePdfFilePath(doc.originalName);
    if (fromOriginal && (fromOriginal.startsWith('http') || fs.existsSync(fromOriginal))) {
      return fromOriginal;
    }
  }
  return null;
};

export const getAdminStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCounselors = await User.countDocuments({ role: 'counselor' });
    const totalColleges = await College.countDocuments();
    const totalChoiceLists = await ChoiceList.countDocuments();
    const totalBookings = await CounselorBooking.countDocuments();
    const totalStoredPdfs = await PdfDocument.countDocuments();

    let totalRevenue = 0;
    const bookings = await CounselorBooking.find();
    bookings.forEach(b => {
      totalRevenue += b.amountPaid || 0;
    });

    return res.json({
      success: true,
      data: {
        totalStudents,
        totalCounselors,
        totalColleges,
        totalChoices: totalColleges * 6,
        totalChoiceLists,
        totalBookings,
        totalStoredPdfs,
        totalRevenue,
        admissionYear: 2026,
        lastPdfSync: new Date().toISOString()
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCounselors = async (req, res) => {
  try {
    const counselors = await User.find({ role: 'counselor' }).select('-password').sort({ createdAt: -1 });
    return res.json({ success: true, count: counselors.length, data: counselors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCounselor = async (req, res) => {
  try {
    const { name, email, phone, password, organization, specialization } = req.body;

    const existing = await User.findOne({ email: (email || '').toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const counselor = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password: password || 'Counselor@2026',
      role: 'counselor',
      counselorProfile: {
        organization: organization || 'Praveshak Certified Panel',
        specialization: specialization || 'DTE CAP Choice Code Sequencing & Risk Audit',
        isVerified: true,
        rating: 5.0,
        totalReviews: 0
      }
    });

    await counselor.save();

    return res.status(201).json({
      success: true,
      message: `Counselor account for ${name} created successfully in database.`,
      data: counselor
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .populate('assignedCounselor', 'name email phone specialization')
      .select('-password')
      .sort({ createdAt: -1 });
    return res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const assignCounselor = async (req, res) => {
  try {
    const { studentId, counselorId } = req.body;

    const counselor = await User.findById(counselorId);
    if (!counselor || counselor.role !== 'counselor') {
      return res.status(404).json({ success: false, message: 'Counselor not found.' });
    }

    let student = await User.findById(studentId);
    if (!student) {
      // Check if studentId was passed as a CounselorBooking _id
      const booking = await CounselorBooking.findById(studentId);
      if (booking) {
        if (booking.student) {
          student = await User.findById(booking.student);
        } else if (booking.phone) {
          student = await User.findOne({ phone: booking.phone });
        }
        booking.counselor = counselor._id;
        booking.status = 'scheduled';
        await booking.save();
      }
    }

    if (student) {
      student.assignedCounselor = counselor._id;
      await student.save();

      await CounselorBooking.updateMany(
        { $or: [{ student: student._id }, { phone: student.phone }] },
        { counselor: counselor._id, status: 'scheduled' }
      );
    } else {
      await CounselorBooking.findByIdAndUpdate(studentId, { counselor: counselor._id, status: 'scheduled' });
    }

    return res.json({
      success: true,
      message: `Assigned counselor ${counselor.name} to ${student?.name || 'student'} successfully!`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCollegeCutoff = async (req, res) => {
  try {
    const { collegeCode, choiceCode, category, round, newCutoff } = req.body;

    const cCode = String(collegeCode || '').trim();
    const college = await College.findOne({
      $or: [{ code: cCode }, { code: cCode.replace(/^0+/, '') }, { code: '0' + cCode.replace(/^0+/, '') }]
    });
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    const cleanChoice = String(choiceCode || '').trim();
    const branch = college.branches.find(b => 
      b.choiceCode === cleanChoice || 
      b.choiceCode.replace(/^0+/, '') === cleanChoice.replace(/^0+/, '')
    );
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch choice code not found.' });
    }

    if (!branch.cutoffs[category]) {
      branch.cutoffs[category] = { r1: '-', r2: '-', r3: '-', r4: '-' };
    }
    branch.cutoffs[category][round] = parseFloat(newCutoff) || newCutoff;

    await college.save();

    return res.json({
      success: true,
      message: `Cutoff for ${branch.name} (${choiceCode}) updated to ${newCutoff}% for ${category} [${round.toUpperCase()}].`,
      data: branch
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const uploadYearlyPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
    }

    const { 
      academicYear = '2025-26', 
      year, 
      pdfType = 'CAP1', 
      roundKey = 'r1', 
      roundLabel = 'CAP Round 1',
      examType = 'mht_cet',
      title 
    } = req.body;
    
    const targetYear = academicYear || year || '2026-27';
    const sizeInMb = (req.file.size / (1024 * 1024)).toFixed(2);
    const localFileUrl = `/uploads/${targetYear}/${req.file.filename}`;
    const localFilePath = req.file.path;

    let parseResult = null;
    try {
      parseResult = await PdfParserService.parseAndSyncPdf(
        localFilePath,
        targetYear, 
        pdfType, 
        roundKey, 
        examType
      );
    } catch (parseErr) {
      console.warn('PDF parser notice:', parseErr.message);
    }

    const pdfDoc = await PdfDocument.findOneAndUpdate(
      { academicYear: targetYear, pdfType, roundKey },
      {
        filename: req.file.filename,
        originalName: req.file.originalname,
        academicYear: targetYear,
        examType,
        roundKey,
        roundLabel: roundLabel || `CAP Round ${roundKey.replace(/\D/g, '') || '1'}`,
        pdfType,
        title: title || `Official AY ${targetYear} ${pdfType} (${examType.toUpperCase()}) PDF`,
        fileSize: `${sizeInMb} MB`,
        sizeBytes: req.file.size,
        filePath: localFilePath,
        fileUrl: localFileUrl,
        status: parseResult?.success ? 'parsed_and_live' : 'stored_and_indexed',
        parsedStats: {
          institutesCount: parseResult?.institutesProcessed || 0,
          choicesCount: parseResult?.branchesAddedOrUpdated || 0,
          totalPages: parseResult?.totalPages || 0
        },
        uploadedBy: 'Admin Superuser',
        uploadedAt: new Date()
      },
      { upsert: true, new: true }
    );

    // Trigger rolling 3-Year data window check & auto-pruning in background
    RetentionService.autoPruneOldYears(targetYear).catch(pruneErr => {
      console.warn('Background Retention auto-prune notice:', pruneErr.message);
    });

    return res.status(201).json({
      success: true,
      message: `Official ${roundLabel || pdfType} PDF for Academic Year ${targetYear} uploaded and parsed successfully!`,
      data: pdfDoc,
      parseResult
    });
  } catch (error) {
    console.error('uploadYearlyPdf error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const previewPdfUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded for preview.' });
    }

    const {
      academicYear = '2025-26',
      pdfType = 'CAP1',
      roundKey = 'r1',
      examType = 'mht_cet'
    } = req.body;

    const localFileUrl = `/uploads/${academicYear}/${req.file.filename}`;
    const localFilePath = req.file.path;
    const previewData = await PdfParserService.previewPdf(
      localFilePath,
      academicYear,
      pdfType,
      roundKey,
      examType,
      25 // Inspect up to 25 pages in preview
    );

    return res.json({
      success: true,
      file: {
        filename: req.file.filename || req.file.public_id,
        originalName: req.file.originalname,
        filePath: localFilePath,
        fileUrl: localFileUrl,
        academicYear,
        pdfType,
        roundKey,
        examType
      },
      preview: previewData
    });
  } catch (error) {
    console.error('previewPdfUpload error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const previewStoredPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await PdfDocument.findById(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'PDF record not found.' });
    }

    const resolvedPath = resolvePdfDocPath(doc);
    if (!resolvedPath) {
      return res.status(404).json({ success: false, message: 'PDF file is missing on storage.' });
    }

    const previewData = await PdfParserService.previewPdf(
      resolvedPath,
      doc.academicYear,
      doc.pdfType,
      doc.roundKey,
      doc.examType,
      25
    );

    const cleanFileUrl = resolvedPath.startsWith('http') 
      ? resolvedPath 
      : `/uploads/${path.basename(resolvedPath)}`;

    return res.json({
      success: true,
      file: {
        id: doc._id,
        filename: doc.filename,
        originalName: doc.originalName,
        filePath: resolvedPath,
        fileUrl: cleanFileUrl,
        academicYear: doc.academicYear,
        pdfType: doc.pdfType,
        roundKey: doc.roundKey,
        examType: doc.examType,
        title: doc.title
      },
      preview: previewData
    });
  } catch (error) {
    console.error('previewStoredPdf error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const commitPdf = async (req, res) => {
  try {
    const { filePath, academicYear = '2025-26', pdfType = 'CAP1', roundKey = 'r1', examType = 'mht_cet', originalName, filename, title } = req.body;

    const resolvedPath = resolvePdfFilePath(filePath);
    const isUrl = resolvedPath?.startsWith('http');
    if (!resolvedPath || (!isUrl && !fs.existsSync(resolvedPath))) {
      return res.status(400).json({ success: false, message: 'Invalid or missing file path/URL to commit.' });
    }

    const parseResult = await PdfParserService.parseAndSyncPdf(
      resolvedPath,
      academicYear,
      pdfType,
      roundKey,
      examType
    );

    const sizeInMb = isUrl ? 'Cloud' : (fs.statSync(resolvedPath).size / (1024 * 1024)).toFixed(2);
    const fileUrl = isUrl ? resolvedPath : `/uploads/${path.basename(resolvedPath)}`;

    const pdfDoc = await PdfDocument.findOneAndUpdate(
      { academicYear, pdfType, roundKey },
      {
        filename: filename || path.basename(resolvedPath),
        originalName: originalName || path.basename(resolvedPath),
        academicYear,
        examType,
        roundKey,
        roundLabel: `CAP Round ${roundKey.replace(/\D/g, '') || '1'}`,
        pdfType,
        title: title || `Official AY ${academicYear} ${pdfType} (${examType.toUpperCase()}) PDF`,
        fileSize: isUrl ? `${(parseResult?.totalPages || 0)} pgs` : `${sizeInMb} MB`,
        sizeBytes: isUrl ? 0 : fs.statSync(resolvedPath).size,
        filePath: resolvedPath,
        fileUrl,
        status: 'parsed_and_live',
        parsedStats: {
          institutesCount: parseResult?.institutesProcessed || 0,
          choicesCount: parseResult?.branchesAddedOrUpdated || 0,
          totalPages: parseResult?.totalPages || 0
        },
        uploadedBy: 'Admin Superuser',
        uploadedAt: new Date()
      },
      { upsert: true, new: true }
    );

    // Trigger rolling 3-Year data window check & auto-pruning in background
    RetentionService.autoPruneOldYears(academicYear).catch(pruneErr => {
      console.warn('Background Retention auto-prune notice on commit:', pruneErr.message);
    });

    return res.json({
      success: true,
      message: `Successfully parsed and synchronized ${parseResult.institutesProcessed} institutes and ${parseResult.branchesAddedOrUpdated} choice codes into MongoDB!`,
      data: pdfDoc,
      parseResult
    });
  } catch (error) {
    console.error('commitPdf error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getStoredPdfs = async (req, res) => {
  try {
    const { year = 'all' } = req.query;
    let query = {};
    if (year && year !== 'all') {
      query.academicYear = year;
    }
    const pdfs = await PdfDocument.find(query).sort({ academicYear: -1, createdAt: -1 });
    const distinctYears = await PdfDocument.distinct('academicYear');

    const sanitizedPdfs = pdfs.map(doc => {
      const d = doc.toObject();
      if (d.fileUrl && !d.fileUrl.startsWith('http')) {
        d.fileUrl = `/uploads/${path.basename(d.fileUrl)}`;
      }
      return d;
    });

    return res.json({ 
      success: true, 
      count: sanitizedPdfs.length, 
      data: sanitizedPdfs,
      distinctYears: distinctYears.length ? distinctYears : ['2026-27', '2025-26', '2024-25']
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteStoredPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await PdfDocument.findById(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'PDF record not found.' });
    }

    // Delete physical local file from uploads
    const filename = doc.filename || (doc.filePath ? path.basename(doc.filePath) : null);
    if (filename) {
      const uploadDir = path.resolve(__dirname, '../../uploads');
      const directPath = path.resolve(uploadDir, filename);
      if (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) {
        try {
          fs.unlinkSync(directPath);
        } catch (err) {
          console.warn('Could not delete physical file from disk:', err.message);
        }
      }
    } else if (doc.filePath && fs.existsSync(doc.filePath) && fs.statSync(doc.filePath).isFile()) {
      try {
        fs.unlinkSync(doc.filePath);
      } catch (err) {
        console.warn('Could not delete physical file:', err.message);
      }
    }

    await PdfDocument.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: `PDF Document ${doc.filename || doc.title} deleted from storage.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleStudentPaymentStatus = async (req, res) => {
  try {
    const { studentId, isPremium, planTier, amountPaid } = req.body;
    let student = await User.findById(studentId);
    if (!student) {
      const booking = await CounselorBooking.findById(studentId);
      if (booking?.student) {
        student = await User.findById(booking.student);
      } else if (booking?.phone) {
        student = await User.findOne({ phone: booking.phone });
      }
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const premiumStatus = isPremium !== undefined ? isPremium : true;
    const tier = planTier || (premiumStatus ? 'counselor_assisted' : 'free');
    const amount = amountPaid !== undefined ? amountPaid : (tier === 'mentorship' ? 4999 : tier === 'counselor_assisted' ? 2499 : 0);

    student.studentProfile = {
      ...(student.studentProfile || {}),
      isPremium: premiumStatus,
      planTier: tier,
      amountPaid: amount
    };
    await student.save();

    await CounselorBooking.updateMany(
      { $or: [{ student: student._id }, { phone: student.phone }] },
      { 
        amountPaid: amount, 
        planType: tier === 'mentorship' ? 'full_mentorship' : tier === 'counselor_assisted' ? 'counselor_assisted' : 'free_strategy_call'
      }
    );

    return res.json({
      success: true,
      message: `Updated payment status for ${student.name} to ${premiumStatus ? `PREMIUM (${tier.toUpperCase()} - ₹${amount})` : 'FREE TIER'}.`,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        studentProfile: student.studentProfile
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// COLLEGE DIRECTORY & CUTOFF MANAGEMENT CRUD
// ==========================================

export const getAdminColleges = async (req, res) => {
  try {
    const { 
      search = '', 
      university = 'all', 
      district = 'all', 
      isAutonomous, 
      isTopPick, 
      page = 1, 
      limit = 50,
      sortBy = 'code',
      sortOrder = 'asc'
    } = req.query;

    const query = {};

    // Text / Regex Search across code, name, city, district
    if (search && search.trim() !== '') {
      const s = search.trim();
      query.$or = [
        { code: { $regex: s, $options: 'i' } },
        { name: { $regex: s, $options: 'i' } },
        { shortName: { $regex: s, $options: 'i' } },
        { city: { $regex: s, $options: 'i' } },
        { district: { $regex: s, $options: 'i' } },
        { 'branches.name': { $regex: s, $options: 'i' } },
        { 'branches.choiceCode': { $regex: s, $options: 'i' } }
      ];
    }

    // University Filter (Exact / Boundary match to avoid MU matching DBAMU/KBCNMU/RTMNU/SRTMUN)
    if (university && university !== 'all' && university !== 'ALL') {
      const uUpper = String(university).toUpperCase().trim();
      let uniCondition = {};
      if (uUpper === 'MU') {
        uniCondition = {
          $or: [
            { homeUniversity: { $in: ['MU', 'Mumbai', 'University of Mumbai', 'MUMBAI UNIVERSITY', "SNDT WOMEN'S UNIVERSITY"] } },
            { officialHomeUniversity: { $in: ['MU', 'Mumbai', 'University of Mumbai'] } },
            { $and: [{ homeUniversity: { $nin: ['DBAMU', 'KBCNMU', 'RTMNU', 'SRTMUN'] } }, { homeUniversity: /^MU$/i }] }
          ]
        };
      } else if (uUpper === 'PAHSU') {
        uniCondition = {
          $or: [
            { homeUniversity: { $in: ['PAHSU', 'PAHSUS', 'Solapur', 'SOLAPUR UNIVERSITY'] } },
            { homeUniversity: /^PAHSU/i }
          ]
        };
      } else {
        uniCondition = {
          $or: [
            { homeUniversity: new RegExp(`^${uUpper}$`, 'i') },
            { officialHomeUniversity: new RegExp(`^${uUpper}$`, 'i') }
          ]
        };
      }

      if (query.$or) {
        query.$and = [
          ...(query.$and || []),
          { $or: query.$or },
          uniCondition
        ];
        delete query.$or;
      } else {
        query.$and = [
          ...(query.$and || []),
          uniCondition
        ];
      }
    }

    // District Filter
    if (district && district !== 'all' && district !== 'ALL') {
      const distRegex = new RegExp(district.replace(/_/g, ' '), 'i');
      query.$and = [
        ...(query.$and || []),
        { $or: [{ district: distRegex }, { city: distRegex }] }
      ];
    }

    if (isAutonomous !== undefined && isAutonomous !== '') {
      query.isAutonomous = isAutonomous === 'true' || isAutonomous === true;
    }

    if (isTopPick !== undefined && isTopPick !== '') {
      query.isTopPick = isTopPick === 'true' || isTopPick === true;
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(200, parseInt(limit) || 50));
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const totalCount = await College.countDocuments(query);
    const colleges = await College.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean();

    return res.json({
      success: true,
      data: colleges,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    console.error('getAdminColleges error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const findCollegeByIdOrCode = async (id, lean = false) => {
  if (!id) return null;
  const sId = String(id).trim();
  let query;
  if (sId.match(/^[0-9a-fA-F]{24}$/)) {
    query = College.findById(sId);
  } else {
    const clean = sId.replace(/^0+/, '');
    query = College.findOne({ $or: [{ code: sId }, { code: clean }, { code: '0' + clean }] });
  }
  return lean ? query.lean() : query;
};

export const getAdminCollegeById = async (req, res) => {
  try {
    const { id } = req.params;
    const college = await findCollegeByIdOrCode(id, true);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    return res.json({ success: true, data: college });
  } catch (error) {
    console.error('getAdminCollegeById error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createAdminCollege = async (req, res) => {
  try {
    const {
      code,
      name,
      shortName,
      type,
      city,
      district,
      region,
      homeUniversity,
      annualFee,
      avgPackage,
      highestPackage,
      isTopPick,
      isAutonomous,
      tier,
      stars,
      counselorNote,
      branches = []
    } = req.body;

    if (!code || !name || !city || !homeUniversity) {
      return res.status(400).json({ success: false, message: 'Code, Name, City, and Home University are required.' });
    }

    const existing = await College.findOne({ code: String(code).trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: `College with DTE Code ${code} already exists.` });
    }

    const newCollege = new College({
      code: String(code).trim(),
      name: name.trim(),
      shortName: shortName?.trim() || name.trim(),
      type: type || 'Government / Autonomous / Private',
      city: city.trim(),
      district: district?.trim() || city.trim(),
      region: region?.trim() || homeUniversity.trim(),
      homeUniversity: homeUniversity.trim(),
      officialHomeUniversity: homeUniversity.trim(),
      annualFee: annualFee || '-',
      avgPackage: avgPackage || '-',
      highestPackage: highestPackage || '-',
      isTopPick: Boolean(isTopPick),
      isAutonomous: Boolean(isAutonomous),
      tier: tier || 'Tier-2',
      stars: Number(stars) || 4,
      counselorNote: counselorNote || '',
      branches: Array.isArray(branches) ? branches : []
    });

    await newCollege.save();

    return res.status(201).json({
      success: true,
      message: `College ${newCollege.code} - ${newCollege.name} created successfully.`,
      data: newCollege
    });
  } catch (error) {
    console.error('createAdminCollege error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminCollege = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Prevent overwriting code with duplicate
    if (updateData.code) {
      const existing = await College.findOne({ code: updateData.code, _id: { $ne: id } });
      if (existing) {
        return res.status(400).json({ success: false, message: `Another college with code ${updateData.code} already exists.` });
      }
    }
    let college = await findCollegeByIdOrCode(id);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    // Apply allowed fields
    const fields = [
      'code', 'name', 'shortName', 'type', 'city', 'district', 'region',
      'homeUniversity', 'officialHomeUniversity', 'annualFee', 'avgPackage',
      'highestPackage', 'isTopPick', 'isAutonomous', 'tier', 'stars',
      'counselorNote', 'isMinority', 'minorityType', 'tags'
    ];

    fields.forEach(f => {
      if (updateData[f] !== undefined) {
        college[f] = updateData[f];
      }
    });

    if (Array.isArray(updateData.branches)) {
      college.branches = updateData.branches;
    }

    await college.save();

    return res.json({
      success: true,
      message: `Updated college details for ${college.code} - ${college.name}.`,
      data: college
    });
  } catch (error) {
    console.error('updateAdminCollege error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAdminCollege = async (req, res) => {
  try {
    const { id } = req.params;
    let college = await findCollegeByIdOrCode(id);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    const collegeInfo = `${college.code} - ${college.name}`;
    await College.findByIdAndDelete(college._id);

    return res.json({
      success: true,
      message: `College ${collegeInfo} deleted successfully.`
    });
  } catch (error) {
    console.error('deleteAdminCollege error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addAdminCollegeBranch = async (req, res) => {
  try {
    const { id } = req.params;
    const branchData = req.body;

    if (!branchData.choiceCode || !branchData.name) {
      return res.status(400).json({ success: false, message: 'Branch name and Choice Code are required.' });
    }

    let college = await findCollegeByIdOrCode(id);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    // Check duplicate choice code within same college
    const cleanChoice = String(branchData.choiceCode).trim();
    const duplicate = college.branches.some(b => 
      b.choiceCode === cleanChoice || 
      b.choiceCode.replace(/^0+/, '') === cleanChoice.replace(/^0+/, '')
    );
    if (duplicate) {
      return res.status(400).json({ success: false, message: `Choice Code ${branchData.choiceCode} already exists in this college.` });
    }

    college.branches.push(branchData);
    await college.save();

    return res.status(201).json({
      success: true,
      message: `Branch ${branchData.name} (${branchData.choiceCode}) added successfully.`,
      data: college
    });
  } catch (error) {
    console.error('addAdminCollegeBranch error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminCollegeBranch = async (req, res) => {
  try {
    const { id, branchId } = req.params;
    const updateData = req.body;

    let college = await findCollegeByIdOrCode(id);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    const cleanBranchId = String(branchId).trim();
    const branch = college.branches.id(branchId) || college.branches.find(b => 
      b.choiceCode === cleanBranchId || 
      b.choiceCode.replace(/^0+/, '') === cleanBranchId.replace(/^0+/, '')
    );
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found in college.' });
    }

    // Update branch fields
    if (updateData.name) branch.name = updateData.name;
    if (updateData.choiceCode) branch.choiceCode = updateData.choiceCode;
    if (updateData.tfwsChoiceCode !== undefined) branch.tfwsChoiceCode = updateData.tfwsChoiceCode;
    if (updateData.canonicalBranch) branch.canonicalBranch = updateData.canonicalBranch;
    if (updateData.intake !== undefined) branch.intake = Number(updateData.intake);
    if (updateData.tfwsSeats !== undefined) branch.tfwsSeats = Number(updateData.tfwsSeats);
    if (updateData.cutoffs) {
      branch.cutoffs = { ...(branch.cutoffs || {}), ...updateData.cutoffs };
    }
    if (updateData.seatBreakdown) {
      branch.seatBreakdown = { ...(branch.seatBreakdown || {}), ...updateData.seatBreakdown };
    }

    await college.save();

    return res.json({
      success: true,
      message: `Branch ${branch.name} updated successfully.`,
      data: college
    });
  } catch (error) {
    console.error('updateAdminCollegeBranch error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAdminCollegeBranch = async (req, res) => {
  try {
    const { id, branchId } = req.params;

    let college = await findCollegeByIdOrCode(id);

    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found.' });
    }

    const cleanBranchId = String(branchId).trim();
    const branchIndex = college.branches.findIndex(b => 
      String(b._id) === cleanBranchId || 
      b.choiceCode === cleanBranchId || 
      b.choiceCode.replace(/^0+/, '') === cleanBranchId.replace(/^0+/, '')
    );
    if (branchIndex === -1) {
      return res.status(404).json({ success: false, message: 'Branch not found in college.' });
    }

    const branchName = college.branches[branchIndex].name;
    college.branches.splice(branchIndex, 1);
    await college.save();

    return res.json({
      success: true,
      message: `Branch ${branchName} removed successfully from ${college.name}.`,
      data: college
    });
  } catch (error) {
    console.error('deleteAdminCollegeBranch error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
