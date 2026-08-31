import express from 'express';
import { createStrategyCallBooking, getBookings, upgradeStudentAccount } from '../controllers/booking.controller.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/strategy-call', bookingLimiter, createStrategyCallBooking);
router.post('/upgrade', upgradeStudentAccount);
router.get('/', getBookings);

export default router;

