import mongoose from 'mongoose';

// Dynamic round cutoffs schema supporting both closing percentiles and closing ranks (r1, r1_rank, r2, r2_rank, etc.)
const CutoffSchema = new mongoose.Schema({
  r1: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r1_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  r2: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r2_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  r3: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r3_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  r4: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r4_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  r5: { type: mongoose.Schema.Types.Mixed, default: '-' },
  r5_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  spot: { type: mongoose.Schema.Types.Mixed, default: '-' },
  spot_rank: { type: mongoose.Schema.Types.Mixed, default: null },
  acap: { type: mongoose.Schema.Types.Mixed, default: '-' },
  acap_rank: { type: mongoose.Schema.Types.Mixed, default: null }
}, { strict: false, _id: false });

const BranchSchema = new mongoose.Schema({
  choiceCode:      { type: String, required: true },
  tfwsChoiceCode:  { type: String, default: '' },
  name:            { type: String, required: true },
  canonicalBranch: { type: String, default: 'other', index: true },
  intake:          { type: Number, default: 60 },
  tfwsSeats:       { type: Number, default: 0 },
  ewsSeats:        { type: Number, default: 0 },
  pwdSeats:        { type: Number, default: 0 },
  defSeats:        { type: Number, default: 0 },
  // Category-wise seat breakdown from Seat Matrix PDF (General/Ladies split)
  seatBreakdown:  { type: mongoose.Schema.Types.Mixed, default: {} },
  // Active / Current Academic Year Cutoffs (flat cache — populated from historicalCutoffs on ingest)
  // Flat keys (OPEN, SC, etc.) kept as fallback. H/O/S sub-keys are the primary lookup after Phase 0.
  cutoffs: {
    // OPEN — State(S), Home University(H), Other than HU(O), Ladies variants
    OPEN:      { type: CutoffSchema, default: () => ({}) }, // fallback / merged
    OPEN_H:    { type: CutoffSchema, default: () => ({}) }, // Home University
    OPEN_S:    { type: CutoffSchema, default: () => ({}) }, // State Level
    OPEN_O:    { type: CutoffSchema, default: () => ({}) }, // Other than HU
    OPEN_L:    { type: CutoffSchema, default: () => ({}) },
    OPEN_L_H:  { type: CutoffSchema, default: () => ({}) },
    OPEN_L_S:  { type: CutoffSchema, default: () => ({}) },
    OPEN_L_O:  { type: CutoffSchema, default: () => ({}) },
    // OBC
    OBC:       { type: CutoffSchema, default: () => ({}) },
    OBC_H:     { type: CutoffSchema, default: () => ({}) },
    OBC_S:     { type: CutoffSchema, default: () => ({}) },
    OBC_O:     { type: CutoffSchema, default: () => ({}) },
    OBC_L:     { type: CutoffSchema, default: () => ({}) },
    OBC_L_H:   { type: CutoffSchema, default: () => ({}) },
    OBC_L_S:   { type: CutoffSchema, default: () => ({}) },
    OBC_L_O:   { type: CutoffSchema, default: () => ({}) },
    // SC
    SC:        { type: CutoffSchema, default: () => ({}) },
    SC_H:      { type: CutoffSchema, default: () => ({}) },
    SC_S:      { type: CutoffSchema, default: () => ({}) },
    SC_O:      { type: CutoffSchema, default: () => ({}) },
    SC_L:      { type: CutoffSchema, default: () => ({}) },
    SC_L_H:    { type: CutoffSchema, default: () => ({}) },
    SC_L_S:    { type: CutoffSchema, default: () => ({}) },
    SC_L_O:    { type: CutoffSchema, default: () => ({}) },
    // ST
    ST:        { type: CutoffSchema, default: () => ({}) },
    ST_H:      { type: CutoffSchema, default: () => ({}) },
    ST_S:      { type: CutoffSchema, default: () => ({}) },
    ST_O:      { type: CutoffSchema, default: () => ({}) },
    ST_L:      { type: CutoffSchema, default: () => ({}) },
    ST_L_H:    { type: CutoffSchema, default: () => ({}) },
    ST_L_S:    { type: CutoffSchema, default: () => ({}) },
    ST_L_O:    { type: CutoffSchema, default: () => ({}) },
    // VJ/DT
    VJ_DT:     { type: CutoffSchema, default: () => ({}) },
    VJ_DT_H:   { type: CutoffSchema, default: () => ({}) },
    VJ_DT_S:   { type: CutoffSchema, default: () => ({}) },
    VJ_DT_O:   { type: CutoffSchema, default: () => ({}) },
    VJ_DT_L:   { type: CutoffSchema, default: () => ({}) },
    VJ_DT_L_H: { type: CutoffSchema, default: () => ({}) },
    VJ_DT_L_S: { type: CutoffSchema, default: () => ({}) },
    VJ_DT_L_O: { type: CutoffSchema, default: () => ({}) },
    // NT1
    NT1:       { type: CutoffSchema, default: () => ({}) },
    NT1_H:     { type: CutoffSchema, default: () => ({}) },
    NT1_S:     { type: CutoffSchema, default: () => ({}) },
    NT1_O:     { type: CutoffSchema, default: () => ({}) },
    NT1_L:     { type: CutoffSchema, default: () => ({}) },
    NT1_L_H:   { type: CutoffSchema, default: () => ({}) },
    NT1_L_S:   { type: CutoffSchema, default: () => ({}) },
    NT1_L_O:   { type: CutoffSchema, default: () => ({}) },
    // NT2
    NT2:       { type: CutoffSchema, default: () => ({}) },
    NT2_H:     { type: CutoffSchema, default: () => ({}) },
    NT2_S:     { type: CutoffSchema, default: () => ({}) },
    NT2_O:     { type: CutoffSchema, default: () => ({}) },
    NT2_L:     { type: CutoffSchema, default: () => ({}) },
    NT2_L_H:   { type: CutoffSchema, default: () => ({}) },
    NT2_L_S:   { type: CutoffSchema, default: () => ({}) },
    NT2_L_O:   { type: CutoffSchema, default: () => ({}) },
    // NT3
    NT3:       { type: CutoffSchema, default: () => ({}) },
    NT3_H:     { type: CutoffSchema, default: () => ({}) },
    NT3_S:     { type: CutoffSchema, default: () => ({}) },
    NT3_O:     { type: CutoffSchema, default: () => ({}) },
    NT3_L:     { type: CutoffSchema, default: () => ({}) },
    NT3_L_H:   { type: CutoffSchema, default: () => ({}) },
    NT3_L_S:   { type: CutoffSchema, default: () => ({}) },
    NT3_L_O:   { type: CutoffSchema, default: () => ({}) },
    // SEBC (Maratha)
    SEBC:      { type: CutoffSchema, default: () => ({}) },
    SEBC_H:    { type: CutoffSchema, default: () => ({}) },
    SEBC_S:    { type: CutoffSchema, default: () => ({}) },
    SEBC_O:    { type: CutoffSchema, default: () => ({}) },
    SEBC_L:    { type: CutoffSchema, default: () => ({}) },
    SEBC_L_H:  { type: CutoffSchema, default: () => ({}) },
    SEBC_L_S:  { type: CutoffSchema, default: () => ({}) },
    SEBC_L_O:  { type: CutoffSchema, default: () => ({}) },
    // SBC (Special Backward Class, 2%) — was missing entirely (B5 fix)
    SBC:       { type: CutoffSchema, default: () => ({}) },
    SBC_H:     { type: CutoffSchema, default: () => ({}) },
    SBC_S:     { type: CutoffSchema, default: () => ({}) },
    SBC_O:     { type: CutoffSchema, default: () => ({}) },
    SBC_L:     { type: CutoffSchema, default: () => ({}) },
    SBC_L_H:   { type: CutoffSchema, default: () => ({}) },
    SBC_L_S:   { type: CutoffSchema, default: () => ({}) },
    SBC_L_O:   { type: CutoffSchema, default: () => ({}) },
    // Horizontal quotas — no H/O/S split (statewide merit lists)
    EWS:       { type: CutoffSchema, default: () => ({}) },
    TFWS:      { type: CutoffSchema, default: () => ({}) },
    PWD:       { type: CutoffSchema, default: () => ({}) },
    DEF:       { type: CutoffSchema, default: () => ({}) },
    ORPHAN:    { type: CutoffSchema, default: () => ({}) },
    // Out of scope (MH-only, 12th pass) — kept for forward compatibility
    AI:        { type: CutoffSchema, default: () => ({}) },
    DIPLOMA:   { type: CutoffSchema, default: () => ({}) }
  },
  // Which academic year's data is currently in the flat cutoffs cache above
  // Prevents older data from overwriting newer on re-import (A5 fix)
  activeYear: { type: String, default: '2025-26', index: true },
  // Multi-Year Historical Cutoffs — primary source of truth for blendEngine
  // Structure: { "2025-26": { OPEN_H: { r1: 97.2, r1_rank: 1200 }, ... }, "2024-25": { ... } }
  historicalCutoffs: {
    type: mongoose.Schema.Types.Mixed,
    default: () => ({})
  },
  // Whether this branch participates in the active academic year's official Seat Matrix
  activeInSeatMatrix: { type: Boolean, default: true, index: true },
  activeInCurrentSeatMatrix: { type: Boolean, default: true, index: true },
  seatMatrixYear: { type: String, default: '' }
});

const CollegeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, index: true },
  shortName: { type: String, default: '' },
  type: { type: String, default: 'Government / Autonomous / Private' },
  city: { type: String, required: true, index: true },
  district: { type: String, default: '', index: true },
  region: { type: String, required: true, index: true },
  homeUniversity: { type: String, required: true, index: true },
  officialHomeUniversity: { type: String, default: '' },
  annualFee: { type: String, default: '-' },
  avgPackage: { type: String, default: '-' },
  isTopPick: { type: Boolean, default: false, index: true },
  isAutonomous: { type: Boolean, default: false, index: true },
  tier: { type: String, default: '' },
  stars: { type: Number, default: 0 },
  counselorNote: { type: String, default: '' },
  isMinority: { type: Boolean, default: false },
  minorityType: { type: String, default: 'None' },
  activeYear: { type: String, default: '2025-26', index: true },
  activeInSeatMatrix: { type: Boolean, default: true, index: true },
  activeInCurrentSeatMatrix: { type: Boolean, default: true, index: true },
  seatMatrixYear: { type: String, default: '' },
  tags: [{ type: String }],
  branches: [BranchSchema]
}, {
  timestamps: true
});

// Text index for instant college and branch searching
CollegeSchema.index({ name: 'text', 'branches.name': 'text', city: 'text', district: 'text' });

// Compound performance indexes for prediction queries
CollegeSchema.index({ homeUniversity: 1, district: 1 });
CollegeSchema.index({ region: 1, isTopPick: 1 });
CollegeSchema.index({ district: 1, isTopPick: 1 });
CollegeSchema.index({ "branches.choiceCode": 1 });
CollegeSchema.index({ "branches.activeInCurrentSeatMatrix": 1 });
CollegeSchema.index({ "branches.activeInSeatMatrix": 1 });
CollegeSchema.index({ activeInCurrentSeatMatrix: 1 });
CollegeSchema.index({ activeInSeatMatrix: 1 });
CollegeSchema.index({ "branches.cutoffs.OPEN.r1": 1 });
CollegeSchema.index({ "branches.cutoffs.AI.r1": 1 });

export const College = mongoose.model('College', CollegeSchema);
