import mongoose from 'mongoose';
import dotenv from 'dotenv';

import { User } from './models/User.js';
import { ChoiceList } from './models/ChoiceList.js';
import { CounselorBooking } from './models/CounselorBooking.js';
import { DocumentVault } from './models/Document.js';
import { PdfDocument } from './models/PdfDocument.js';

dotenv.config();

const resetAndSeed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/praveshak_db';
    console.log('[*] Connecting to MongoDB to reset collections and seed 3 primary users...');
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 6000 });

    // 1. Purge existing operational collections
    console.log('[*] Purging users, choice lists, counselor bookings, documents, and pdf documents...');
    await User.deleteMany({});
    await ChoiceList.deleteMany({});
    await CounselorBooking.deleteMany({});
    await DocumentVault.deleteMany({});
    await PdfDocument.deleteMany({});

    console.log('[*] Creating Super Admin user...');

    // User 1: Super Admin ONLY
    const adminUser = new User({
      name: 'Super Admin',
      email: 'admin@praveshak.com',
      phone: '+91 99999 00001',
      password: 'Admin@123',
      role: 'admin'
    });
    await adminUser.save();

    console.log('\n======================================================');
    console.log('[✓] DATABASE RESET WITH SUPER ADMIN ONLY:');
    console.log('------------------------------------------------------');
    console.log('1. ADMIN ACCOUNT:');
    console.log('   Email:    admin@praveshak.com');
    console.log('   Password: Admin@123');
    console.log('   Role:     admin');
    console.log('======================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[!] Database Reset & Seed Error:', error);
    process.exit(1);
  }
};

resetAndSeed();
