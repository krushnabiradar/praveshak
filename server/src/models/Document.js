import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  docType: {
    type: String,
    enum: [
      'mht_cet_scorecard',
      'domicile_cert',
      'caste_cert',
      'caste_validity',
      'ncl_cert',
      'ews_cert',
      'income_cert',
      'hsc_marksheet',
      'ssc_marksheet'
    ],
    required: true
  },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileSize: { type: String, default: '1.2 MB' },
  uploadedAt: { type: Date, default: Date.now },
  validityStatus: {
    type: String,
    enum: ['pending_review', 'verified_valid', 'invalid_expired', 'conditional_receipt_accepted'],
    default: 'pending_review'
  },
  expiryDate: { type: Date },
  auditNotes: { type: String, default: '' },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

export const DocumentVault = mongoose.model('DocumentVault', DocumentSchema);
