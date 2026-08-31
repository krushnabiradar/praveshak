import mongoose from 'mongoose';
import { User } from './models/User.js';
import { ChoiceList } from './models/ChoiceList.js';

await mongoose.connect('mongodb://127.0.0.1:27017/praveshak_db');

let student = await User.findOne({ phone: '7896541230' });
if (!student) {
  student = await User.findOne({ role: 'student' });
}

if (student) {
  const choices = [
    {
      preferenceNumber: 1,
      collegeCode: '6271',
      collegeName: 'Pune Institute of Computer Technology (PICT)',
      branchName: 'Computer Engineering',
      choiceCode: '627124510',
      activeCutoff: 98.45,
      r1Cutoff: 98.45,
      cutoff: 98.45,
      classification: 'ambitious',
      type: 'Ambitious Dream',
      counselorTag: 'Top Tech Pick'
    },
    {
      preferenceNumber: 2,
      collegeCode: '6006',
      collegeName: 'COEP Technological University, Pune',
      branchName: 'Information Technology',
      choiceCode: '600624610',
      activeCutoff: 97.90,
      r1Cutoff: 97.90,
      cutoff: 97.90,
      classification: 'ambitious',
      type: 'Ambitious Dream',
      counselorTag: 'Govt Autonomous'
    },
    {
      preferenceNumber: 3,
      collegeCode: '6272',
      collegeName: 'Dr. D.Y. Patil College of Engineering, Akurdi',
      branchName: 'Computer Engineering',
      choiceCode: '627224510',
      activeCutoff: 94.10,
      r1Cutoff: 94.10,
      cutoff: 94.10,
      classification: 'moderate',
      type: 'Moderate Target',
      counselorTag: 'Recommended'
    },
    {
      preferenceNumber: 4,
      collegeCode: '6177',
      collegeName: 'Sinhgad College of Engineering, Vadgaon, Pune',
      branchName: 'Information Technology',
      choiceCode: '617724610',
      activeCutoff: 89.20,
      r1Cutoff: 89.20,
      cutoff: 89.20,
      classification: 'safe',
      type: 'Safe Choice',
      counselorTag: 'Verified Safe'
    },
    {
      preferenceNumber: 5,
      collegeCode: '6155',
      collegeName: 'G.H. Raisoni College of Engineering & Management, Wagholi',
      branchName: 'Computer Science & Engineering',
      choiceCode: '615524210',
      activeCutoff: 83.50,
      r1Cutoff: 83.50,
      cutoff: 83.50,
      classification: 'safe',
      type: 'Safe Choice',
      counselorTag: 'Backup Safe'
    }
  ];

  let doc = await ChoiceList.findOne({ student: student._id });
  if (!doc) {
    doc = new ChoiceList({ student: student._id });
  }
  doc.choices = choices;
  doc.totalChoices = choices.length;
  doc.auditStatus = 'submitted_for_review';
  doc.autoFreezeAnalysis = {
    isSafe: true,
    dreamPreference1Risk: false,
    safeChoicesCount: 2,
    moderateChoicesCount: 1,
    ambitiousChoicesCount: 2,
    overallScore: 95
  };
  await doc.save();
  console.log('[✓] Successfully saved choice list for:', student.name, student.phone, 'Total choices:', choices.length);
} else {
  console.log('[!] No student found in database.');
}

await mongoose.disconnect();
