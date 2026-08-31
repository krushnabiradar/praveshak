import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const requireAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.praveshak_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. No active session.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'praveshak_super_secret_jwt_key_2026');

    const user = await User.findById(decoded.userId)
      .select('-password')
      .populate('assignedCounselor', 'name phone email role');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User session not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session.' });
  }
};

export const requireCounselor = (req, res, next) => {
  if (req.user && (req.user.role === 'counselor' || req.user.role === 'admin')) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access restricted to certified counselors only.' });
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.praveshak_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'praveshak_super_secret_jwt_key_2026');
      const user = await User.findById(decoded.userId)
        .select('-password')
        .populate('assignedCounselor', 'name phone email role');
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Ignore token errors in optionalAuth
  }
  next();
};

export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access restricted to platform administrators only.' });
};

// Compatibility export aliases
export const authenticateToken = requireAuth;
export const authMiddleware = requireAuth;

