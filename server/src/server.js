import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Route imports
import authRoutes from './routes/auth.routes.js';
import collegeRoutes from './routes/college.routes.js';
import choiceListRoutes from './routes/choiceList.routes.js';
import counselorRoutes from './routes/counselor.routes.js';
import adminRoutes from './routes/admin.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import { resolvePdfFilePath } from './services/pdfParser.service.js';

import { apiLimiter } from './middleware/rateLimiter.js';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy for Easypanel/Traefik reverse proxy (fixes express-rate-limit X-Forwarded-For validation)
app.set('trust proxy', 1);

// Security & Parsing Middlewares with Dynamic CORS for Render & Localhost
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  'http://localhost:3000',
  'https://praveshak.onrender.com',
  process.env.CLIENT_URL,
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [])
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith('.onrender.com') ||
      origin.endsWith('.vercel.app') ||
      origin.includes('localhost') ||
      origin.includes('praveshak')
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Cookie']
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Dynamic PDF Stream Fallback & Static Serving (Supports nested year folders e.g. /uploads/2026-27/file.pdf)
app.get(['/app/server/uploads/*', '/app/uploads/*'], (req, res) => {
  res.redirect(`/uploads/${req.params[0]}`);
});
app.get(['/uploads/:filename', '/uploads/:year/:filename'], (req, res, next) => {
  const target = req.params.year ? `${req.params.year}/${req.params.filename}` : req.params.filename;
  const resolved = resolvePdfFilePath(target);
  if (resolved) {
    if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
      return res.redirect(resolved);
    }
    const absPath = path.resolve(resolved);
    if (fs.existsSync(absPath) && !fs.statSync(absPath).isDirectory()) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline');
      return res.sendFile(absPath);
    }
  }
  next();
});

// Serve Uploaded PDFs Statically
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Apply General Rate Limiter to all /api routes
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'Praveshak Admissions API Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/choices', choiceListRoutes);
app.use('/api/counselor', counselorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api', paymentRoutes); // Supports both /api/create-order and /api/payment/create-order

// Serve static client bundle if built (Production Support)
const distPath = path.resolve(__dirname, '../../dist');
app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  res.sendFile(path.resolve(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  // Gracefully ignore client-side aborts, browser refreshes, or socket resets
  if (
    err.type === 'request.aborted' ||
    err.code === 'ECONNRESET' ||
    err.message === 'request aborted' ||
    (err.name === 'BadRequestError' && String(err.message || '').toLowerCase().includes('abort'))
  ) {
    return;
  }

  if (res.headersSent || req.destroyed) {
    return next(err);
  }

  console.error('[!] API Server Error:', err.stack || err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Praveshak API Server running on http://localhost:${PORT}`);
    console.log(`🌐 Client CORS allowed from: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
    console.log(`📋 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`⚙️  Admin Portal API: http://localhost:${PORT}/api/admin/stats`);
    console.log(`======================================================\n`);
  });
};

startServer();
