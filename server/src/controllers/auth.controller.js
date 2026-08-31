import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'praveshak_super_secret_jwt_key_2026',
    { expiresIn: '30d' }
  );
};

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
};

export const register = async (req, res) => {
  try {
    const { name, email, phone, password, role, studentProfile, counselorProfile } = req.body;

    // Check existing
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: role || 'student',
      studentProfile: studentProfile || {},
      counselorProfile: counselorProfile || {}
    });

    await user.save();

    const token = generateToken(user._id);

    // Set secure httpOnly cookie
    res.cookie('praveshak_token', token, COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        studentProfile: user.studentProfile,
        counselorProfile: user.counselorProfile
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, identifier, password } = req.body;
    const loginId = (identifier || email || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email/phone and password.' });
    }

    const cleanDigits = loginId.replace(/\D/g, '');
    const searchConditions = [
      { email: loginId.toLowerCase() },
      { phone: loginId }
    ];
    if (cleanDigits.length >= 10) {
      const tenDigits = cleanDigits.slice(-10);
      const flexiblePhonePattern = tenDigits.split('').join('[\\s\\-]*');
      searchConditions.push({ phone: { $regex: flexiblePhonePattern, $options: 'i' } });
    }

    const user = await User.findOne({ $or: searchConditions });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email/phone or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email/phone or password.' });
    }

    const token = generateToken(user._id);

    // Set secure httpOnly cookie
    res.cookie('praveshak_token', token, COOKIE_OPTIONS);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        assignedCounselor: user.assignedCounselor,
        studentProfile: user.studentProfile,
        counselorProfile: user.counselorProfile
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie('praveshak_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  });
  return res.json({
    success: true,
    message: 'Logged out successfully.'
  });
};

export const getMe = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  return res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      assignedCounselor: req.user.assignedCounselor,
      studentProfile: req.user.studentProfile,
      counselorProfile: req.user.counselorProfile
    }
  });
};

export const updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const { name, phone, studentProfile } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (studentProfile) {
      user.studentProfile = {
        ...(user.studentProfile || {}),
        ...studentProfile
      };
    }

    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        assignedCounselor: user.assignedCounselor,
        studentProfile: user.studentProfile,
        counselorProfile: user.counselorProfile
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
