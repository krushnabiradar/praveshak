import express from 'express';
import {
  getStudentQueue,
  reviewStudentChoiceList,
  getSchedule,
  updateCallOutcome,
  saveStudentChoicesByCounselor,
  addCallLog,
  updatePipelineStage,
  updateAssistedFilingStatus,
  createWalkInLead,
  updateDocReadiness,
  convertLeadToStudentAccount
} from '../controllers/counselor.controller.js';
import { requireAuth, requireCounselor } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);
router.use(requireCounselor);

router.get('/queue', getStudentQueue);
router.post('/lead', createWalkInLead);
router.post('/convert-lead-to-account', convertLeadToStudentAccount);
router.post('/docs-audit', updateDocReadiness);
router.post('/call-outcome', updateCallOutcome);
router.post('/call-log', addCallLog);
router.post('/update-stage', updatePipelineStage);
router.post('/assisted-filing', updateAssistedFilingStatus);
router.post('/review/:choiceListId', reviewStudentChoiceList);
router.post('/sync-student-choices', saveStudentChoicesByCounselor);
router.get('/schedule', getSchedule);

export default router;
