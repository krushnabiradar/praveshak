import mongoose from 'mongoose';

const PdfDocumentSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
    index: true
  },
  originalName: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    default: '2026-27',
    index: true
  },
  examType: {
    type: String,
    enum: ['mht_cet', 'jee_main', 'diploma', 'seat_matrix', 'brochure'],
    default: 'mht_cet',
    index: true
  },
  roundKey: {
    type: String,
    default: 'r1',
    index: true
  },
  roundLabel: {
    type: String,
    default: 'CAP Round 1'
  },
  pdfType: {
    type: String,
    default: 'CAP1',
    index: true
  },
  title: {
    type: String,
    default: 'Official DTE PDF Document'
  },
  fileSize: {
    type: String,
    default: '0 MB'
  },
  sizeBytes: {
    type: Number,
    default: 0
  },
  filePath: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'stored_and_indexed'
  },
  parsedStats: {
    institutesCount: { type: Number, default: 0 },
    choicesCount: { type: Number, default: 0 },
    totalPages: { type: Number, default: 0 }
  },
  uploadedBy: {
    type: String,
    default: 'Admin Console'
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export const PdfDocument = mongoose.model('PdfDocument', PdfDocumentSchema);
