import express from 'express';
import { createOrder, verifyPayment, handleWebhook } from '../controllers/payment.controller.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Step 1: Create Order Endpoint (Rate Limited)
router.post('/create-order', paymentLimiter, createOrder);

// Step 2: Verify Payment Signature Endpoint (Rate Limited)
router.post('/verify-payment', paymentLimiter, verifyPayment);

// Step 3: Razorpay Webhook Listener (Fail-safe Async Upgrades)
router.post('/webhook', handleWebhook);

export default router;

