import express from 'express';
import {
  getAdminStats,
  getCounselors,
  createCounselor,
  getStudents,
  assignCounselor,
  toggleStudentPaymentStatus,
  updateCollegeCutoff,
  uploadYearlyPdf,
  getStoredPdfs,
  deleteStoredPdf,
  getAdminColleges,
  getAdminCollegeById,
  createAdminCollege,
  updateAdminCollege,
  deleteAdminCollege,
  addAdminCollegeBranch,
  updateAdminCollegeBranch,
  deleteAdminCollegeBranch,
  previewPdfUpload,
  previewStoredPdf,
  commitPdf
} from '../controllers/admin.controller.js';
import { pdfUpload } from '../middleware/upload.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { convertLeadToStudentAccount } from '../controllers/counselor.controller.js';

const router = express.Router();

router.use(requireAuth);
router.use(requireAdmin);

router.get('/stats', getAdminStats);
router.get('/counselors', getCounselors);
router.post('/counselors/create', createCounselor);
router.get('/students', getStudents);
router.post('/convert-lead-to-account', convertLeadToStudentAccount);
router.put('/assign-counselor', assignCounselor);
router.put('/toggle-student-premium', toggleStudentPaymentStatus);
router.post('/colleges/update-cutoff', updateCollegeCutoff);

// College & Branch Master Management Routes
router.get('/colleges', getAdminColleges);
router.get('/colleges/:id', getAdminCollegeById);
router.post('/colleges', createAdminCollege);
router.put('/colleges/:id', updateAdminCollege);
router.delete('/colleges/:id', deleteAdminCollege);
router.post('/colleges/:id/branches', addAdminCollegeBranch);
router.put('/colleges/:id/branches/:branchId', updateAdminCollegeBranch);
router.delete('/colleges/:id/branches/:branchId', deleteAdminCollegeBranch);

// PDF Storage & Management Routes
router.get('/pdfs', getStoredPdfs);
router.post('/upload-yearly-pdf', pdfUpload.single('pdf'), uploadYearlyPdf);
router.post('/preview-pdf-upload', pdfUpload.single('pdf'), previewPdfUpload);
router.get('/preview-pdf/:id', previewStoredPdf);
router.post('/commit-pdf', commitPdf);
router.delete('/pdf/:id', deleteStoredPdf);

export default router;
