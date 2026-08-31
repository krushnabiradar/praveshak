import multer from 'multer';
import { cloudinary } from '../config/cloudinary.js';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// Cloudinary storage - PDFs are stored permanently in cloud
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const pdfType = req.body.pdfType || 'CAP1';
    const year = req.body.academicYear || req.body.year || '2026';
    const cleanYear = String(year).replace(/[^a-zA-Z0-9_-]/g, '_');
    return {
      folder: `praveshak/pdfs/${cleanYear}`,
      resource_type: 'raw',  // required for PDFs
      public_id: `${cleanYear}_${pdfType}_${Date.now()}`,
      format: 'pdf',
      use_filename: false,
      overwrite: true
    };
  }
});

export const pdfUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only official PDF files are accepted.'));
    }
  }
});
