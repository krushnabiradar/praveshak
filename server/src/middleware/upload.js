import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the local uploads directory exists
const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Resilient Disk Storage (Guaranteed 100% reliability in Docker/Easypanel without depending on external CDN keys)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const pdfType = (req.body && req.body.pdfType) || 'CAP';
    const year = (req.body && (req.body.academicYear || req.body.year)) || '2026';
    const cleanYear = String(year).replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeOriginal = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueName = `${cleanYear}_${pdfType}_${Date.now()}_${safeOriginal}`;
    cb(null, uniqueName);
  }
});

export const pdfUpload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max support
  fileFilter: (req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || 
                  file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error('Only official PDF files (.pdf) are accepted.'));
    }
  }
});
