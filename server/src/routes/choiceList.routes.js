import express from 'express';
import { getMyChoiceList, saveChoiceList, submitForReview } from '../controllers/choiceList.controller.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', optionalAuth, getMyChoiceList);
router.post('/save', optionalAuth, saveChoiceList);
router.post('/submit-review', requireAuth, submitForReview);

export default router;
