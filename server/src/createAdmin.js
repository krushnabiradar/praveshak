import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from './models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const createAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.argv[2] || 'mongodb://127.0.0.1:27017/praveshak_db';
    const email = (process.argv[3] || process.env.ADMIN_EMAIL || 'admin@praveshak.com').toLowerCase().trim();
    const password = process.argv[4] || process.env.ADMIN_PASSWORD || 'Admin@123';
    const name = process.argv[5] || 'Super Admin';
    const phone = process.argv[6] || '+91 99999 00001';

    console.log([*] Connecting to MongoDB: ...);
    await mongoose.connect(mongoUri);

    let user = await User.findOne({ email });
    if (user) {
      user.name = name;
      user.phone = phone;
      user.password = password; // Will be hashed by pre-save hook
      user.role = 'admin';
      await user.save();
      console.log(\n[✓] Existing user updated to SUPER ADMIN successfully!);
    } else {
      user = new User({
        name,
        email,
        phone,
        password,
        role: 'admin'
      });
      await user.save();
      console.log(\n[✓] New SUPER ADMIN created successfully in MongoDB!);
    }

    console.log('\n======================================================');
    console.log('👑 PRAVESHAK SUPER ADMIN CREDENTIALS:');
    console.log('------------------------------------------------------');
    console.log( Name:     );
    console.log( Email:    );
    console.log( Phone:    );
    console.log( Password: );
    console.log( Role:     );
    console.log('======================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[!] Error creating admin user:', error);
    process.exit(1);
  }
};

createAdmin();
