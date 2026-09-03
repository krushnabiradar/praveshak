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

// Resilient Year-Partitioned Disk Storage (e.g. server/uploads/2026-27/CAP1_timestamp_file.pdf)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const rawYear = (req.body && (req.body.academicYear || req.body.year)) || '2026-27';
    // Format year folder name cleanly e.g. "2026-27"
    const yearFolder = String(rawYear).trim();
    const targetDir = path.resolve(uploadDir, yearFolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const pdfType = (req.body && req.body.pdfType) || 'CAP';
    const safeOriginal = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueName = `${pdfType}_${Date.now()}_${safeOriginal}`;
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
