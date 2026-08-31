import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required for CAP alerts'],
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'counselor', 'admin', 'institute'],
    default: 'student'
  },
  assignedCounselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Student Profile specifics
  studentProfile: {
    cetPercentile: { type: Number, default: 95.0 },
    cetMeritRank: { type: Number, default: 5000 },
    jeePercentile: { type: Number, default: 0 },
    jeeMeritRank: { type: Number, default: 0 },
    diplomaPercentage: { type: Number, default: 0 },
    admissionType: { type: String, enum: ['first_year', 'direct_second_year'], default: 'first_year' },
    diplomaBranch: { type: String, default: '' },
    diplomaCollege: { type: String, default: '' },
    primaryExam: { type: String, enum: ['mht_cet', 'jee_main', 'diploma'], default: 'mht_cet' },
    candidatureType: { type: String, enum: ['Type A', 'Type B', 'Type C', 'Type D', 'Type E', 'OMS', 'J&K', 'NRI'], default: 'Type A' },
    category: { type: String, default: 'OPEN' },
    subCaste: { type: String, default: '' },
    gender: { type: String, default: 'General' },
    homeUniversity: { type: String, default: 'SPPU' },
    hscDistrict: { type: String, default: 'Pune' },
    minorityStatus: { type: String, default: 'None' },
    dteApplicationId: { type: String, default: '' },
    annualIncomeNumber: { type: Number, default: 600000 },
    isTFWS: { type: Boolean, default: false },
    isEWS: { type: Boolean, default: false },
    isPWD: { type: Boolean, default: false },
    activeRound: { type: Number, default: 1 },
    isPremium: { type: Boolean, default: false },
    planTier: { type: String, enum: ['free', 'counselor_assisted', 'mentorship'], default: 'free' },
    amountPaid: { type: Number, default: 0 },
    // Target Admission DNA specifics
    targetUniversities: { 
      type: [String], 
      default: ['all'] 
    },
    targetDistricts: { 
      type: [String], 
      default: ['all'] 
    },
    strictLocation: { 
      type: Boolean, 
      default: false 
    },
    sequencingStrategy: {
      type: String,
      enum: ['branch_first', 'college_first'],
      default: 'branch_first'
    },
    targetBranches: { 
      type: [String], 
      default: ['all'] 
    },
    targetColleges: [{
      collegeCode: { type: String },
      collegeName: { type: String },
      homeUniversity: { type: String }
    }]
  },
  // Counselor specifics
  counselorProfile: {
    organization: { type: String, default: '' },
    specialization: { type: String, default: 'DTE Engineering CAP Strategy' },
    isVerified: { type: Boolean, default: true },
    rating: { type: Number, default: 4.9 },
    totalReviews: { type: Number, default: 48 }
  }
}, {
  timestamps: true
});

// Password hashing middleware
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Password comparison method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', UserSchema);
export default User;
