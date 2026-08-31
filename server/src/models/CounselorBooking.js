import mongoose from 'mongoose';

const CounselorBookingSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  counselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  studentName: { type: String, required: true },
  parentName: { type: String, default: '' },
  phone: { type: String, required: true },
  email: { type: String, default: '' },
  cetPercentile: { type: Number, default: 90.0 },
  category: { type: String, default: 'OPEN' },
  targetRegion: { type: String, default: 'Pune (SPPU)' },
  preferredDate: { type: String, default: 'Today (Immediate)' },
  preferredTime: { type: String, default: 'Within 2 Hours' },
  planType: {
    type: String,
    enum: ['free_strategy_call', 'self_serve', 'counselor_assisted', 'full_mentorship'],
    default: 'free_strategy_call'
  },
  amountPaid: {
    type: Number,
    default: 0
  },
  scheduledAt: {
    type: Date,
    default: Date.now
  },
  meetLink: {
    type: String,
    default: 'https://meet.google.com/pvr-cap26-opt'
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  callOutcome: {
    type: String,
    default: ''
  },
  pipelineStage: {
    type: String,
    enum: ['assigned', 'in_discussion', 'form_in_progress', 'assisted_filing', 'completed'],
    default: 'assigned'
  },
  callHistory: [{
    callNumber: { type: Number, default: 1 },
    date: { type: Date, default: Date.now },
    counselorName: { type: String, default: 'Counselor' },
    outcome: { type: String, default: 'Call Completed' },
    notes: { type: String, default: '' },
    nextCallbackDate: { type: String, default: '' }
  }],
  assistedFiling: {
    isFilledOnBehalf: { type: Boolean, default: false },
    dteAppId: { type: String, default: '' },
    dtePasswordStored: { type: Boolean, default: false },
    choiceCountFilled: { type: Number, default: 0 },
    isOtpVerified: { type: Boolean, default: false },
    isLocked: { type: Boolean, default: false },
    lockedAt: { type: Date },
    filingNotes: { type: String, default: '' }
  },
  studentNotes: { type: String, default: '' },
  counselorActionItems: [{ type: String }]
}, {
  timestamps: true
});

// Performance indexes for queue sorting and fast lookups
CounselorBookingSchema.index({ counselor: 1, status: 1 });
CounselorBookingSchema.index({ phone: 1 });
CounselorBookingSchema.index({ orderId: 1 });
CounselorBookingSchema.index({ paymentStatus: 1 });

export const CounselorBooking = mongoose.model('CounselorBooking', CounselorBookingSchema);

