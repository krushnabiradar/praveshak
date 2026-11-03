import mongoose from 'mongoose';

const ChoiceItemSchema = new mongoose.Schema({
  preferenceNumber: { type: Number, default: 1 },
  collegeCode: { type: String, default: '6000' },
  collegeName: { type: String, default: 'Engineering Institute' },
  branchName: { type: String, default: 'Engineering Branch' },
  canonicalBranch: { type: String, default: '' },
  choiceCode: { type: String, default: '' },
  tfwsChoiceCode: { type: String, default: '' },
  city: { type: String, default: '' },
  district: { type: String, default: '' },
  homeUniversity: { type: String, default: '' },
  cutoff: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r1Cutoff: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r2Cutoff: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r3Cutoff: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r4Cutoff: { type: mongoose.Schema.Types.Mixed, default: '-' },
  classification: { type: String, default: 'moderate' },
  type: { type: String, default: 'Moderate Target' },
  badgeColor: { type: String, default: '' },
  isTopPick: { type: Boolean, default: false },
  stars: { type: Number, default: 0 },
  isAutoFreezeRisk: { type: Boolean, default: false }
}, { _id: false, strict: false });

const ChoiceListSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'MHT-CET 2026 CAP Round 1 Option Form'
  },
  roundNumber: {
    type: Number,
    default: 1
  },
  targetUniversities: [{ type: String }],
  targetDistricts: [{ type: String }],
  targetBranches: [{ type: String }],
  strategyMode: { type: String, default: 'round1_anchor' },
  sequencingStrategy: { type: String, default: 'branch_first' },
  dnaMetadata: { type: mongoose.Schema.Types.Mixed },
  choices: [ChoiceItemSchema],
  totalChoices: {
    type: Number,
    default: 0
  },
  // Auto-Freeze analysis summary
  autoFreezeAnalysis: {
    isSafe: { type: Boolean, default: true },
    dreamPreference1Risk: { type: Boolean, default: false },
    safeChoicesCount: { type: Number, default: 0 },
    moderateChoicesCount: { type: Number, default: 0 },
    ambitiousChoicesCount: { type: Number, default: 0 },
    overallScore: { type: Number, default: 94 }
  },
  // Counselor audit certification
  auditStatus: {
    type: String,
    enum: ['draft', 'pending', 'submitted_for_review', 'in_review', 'certified', 'approved', 'changes_requested'],
    default: 'draft'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  counselorNotes: {
    type: String,
    default: ''
  },
  certifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

ChoiceListSchema.index({ auditStatus: 1 });

export const ChoiceList = mongoose.model('ChoiceList', ChoiceListSchema);

