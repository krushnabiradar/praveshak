import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../models/User.js';
import { CounselorBooking } from '../models/CounselorBooking.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

/**
 * Initialize Razorpay instance with environment credentials
 */
const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) not configured in environment.');
  }

  return new Razorpay({
    key_id,
    key_secret
  });
};

/**
 * STEP 1: Create Razorpay Order
 * POST /api/create-order OR POST /api/payment/create-order
 * Body: { amount (in INR or paise), currency, planTier, receipt }
 */
export const createOrder = async (req, res) => {
  try {
    const { amount, currency = 'INR', planTier = 'counselor_assisted', receipt } = req.body;

    // Determine amount in paise (minimum 100 paise = ₹1)
    let amountInPaise;
    if (typeof amount === 'number') {
      // If amount passed is >= 100 and likely in rupees (e.g. 1499 or 4499), convert to paise
      // If amount passed is already in paise (> 10000), keep or normalize
      if (amount < 100) {
        return res.status(400).json({ success: false, message: 'Minimum order amount is ₹1 (100 paise).' });
      }
      // If explicitly sent in paise or rupees:
      amountInPaise = amount > 10000 ? amount : Math.round(amount * 100);
    } else if (planTier === 'mentorship') {
      amountInPaise = 499900; // ₹4,999 in paise
    } else {
      amountInPaise = 249900; // ₹2,499 in paise
    }

    if (amountInPaise < 100) {
      return res.status(400).json({ success: false, message: 'Minimum order amount must be at least 100 paise (₹1.00).' });
    }

    const razorpay = getRazorpayInstance();
    const orderReceipt = receipt || `rcpt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const options = {
      amount: amountInPaise,
      currency: currency || 'INR',
      receipt: orderReceipt,
      notes: {
        platform: 'Praveshak Admissions Engine',
        planTier: planTier
      }
    };

    const order = await razorpay.orders.create(options);

    return res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID,
      receipt: order.receipt
    });
  } catch (error) {
    console.error('[!] Razorpay Order Creation Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create Razorpay order.'
    });
  }
};

/**
 * STEP 2: Verify Payment Signature & Upgrade Account
 * POST /api/verify-payment OR POST /api/payment/verify-payment
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, planTier, studentId }
 */
export const verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      planTier = 'counselor_assisted',
      studentId
    } = req.body;

    // Validate presence of signature verification tokens
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing mandatory payment verification fields (razorpay_order_id, razorpay_payment_id, razorpay_signature).'
      });
    }

    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_secret) {
      return res.status(500).json({ success: false, message: 'Server payment secret not configured.' });
    }

    // HMAC-SHA256 signature generation: order_id + "|" + payment_id
    const generated_signature = crypto
      .createHmac('sha256', key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    // Compare signatures strictly
    if (generated_signature !== razorpay_signature) {
      console.warn(`[!] Signature mismatch detected: received=${razorpay_signature}, expected=${generated_signature}`);
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Signature mismatch. Transaction has NOT been verified.'
      });
    }

    // 🎯 Signature matches! Mark user and booking as paid / upgraded
    const tier = planTier === 'mentorship' ? 'mentorship' : 'counselor_assisted';
    const amountInRupees = tier === 'mentorship' ? 4999 : 2499;

    let updatedUser = null;
    const userId = req.user?._id || studentId;

    if (userId) {
      updatedUser = await User.findById(userId);
      if (updatedUser) {
        updatedUser.studentProfile = {
          ...(updatedUser.studentProfile || {}),
          isPremium: true,
          planTier: tier,
          amountPaid: amountInRupees,
          lastPaymentId: razorpay_payment_id,
          lastOrderId: razorpay_order_id,
          paymentDate: new Date()
        };
        await updatedUser.save();
      }
    }

    // Update any linked counselor bookings
    if (updatedUser) {
      await CounselorBooking.updateMany(
        { $or: [{ student: updatedUser._id }, { phone: updatedUser.phone }] },
        {
          amountPaid: amountInRupees,
          planType: tier === 'mentorship' ? 'full_mentorship' : 'counselor_assisted',
          status: 'scheduled',
          paymentStatus: 'paid',
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: `🎉 Payment verified successfully! Account upgraded to ${tier === 'mentorship' ? 'Full-Service Mentorship' : 'Counselor-Assisted Premium'}.`,
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id,
      user: updatedUser ? {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        studentProfile: updatedUser.studentProfile
      } : null
    });
  } catch (error) {
    console.error('[!] Payment Verification Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error occurred while verifying payment signature.'
    });
  }
};

/**
 * STEP 3: Razorpay Webhook Handler (Fail-Safe Asynchronous Upgrades)
 * POST /api/payment/webhook
 */
export const handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret) {
      console.warn('[!] Webhook received but RAZORPAY_WEBHOOK_SECRET / RAZORPAY_KEY_SECRET not set.');
      return res.status(500).json({ success: false, message: 'Server webhook secret unconfigured.' });
    }

    if (!signature) {
      return res.status(400).json({ success: false, message: 'Missing x-razorpay-signature header.' });
    }

    // Verify webhook signature
    const payloadString = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(payloadString)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.warn('[!] Razorpay Webhook signature mismatch.');
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const { event, payload } = req.body;
    console.log(`[+] Razorpay Webhook Event: ${event}`);

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload?.payment?.entity;
      const orderEntity = payload?.order?.entity;

      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const paymentId = paymentEntity?.id;
      const notes = paymentEntity?.notes || orderEntity?.notes || {};
      const planTier = notes?.planTier === 'mentorship' ? 'mentorship' : 'counselor_assisted';
      const amountInRupees = planTier === 'mentorship' ? 6999 : 2499;

      const userEmail = (paymentEntity?.email || '').toLowerCase().trim();
      const userContact = (paymentEntity?.contact || '').replace(/\D/g, '').slice(-10);

      // Locate user by ID, email, phone, or order ID
      let user = null;
      if (notes?.userId) {
        user = await User.findById(notes.userId);
      }
      if (!user && userEmail) {
        user = await User.findOne({ email: userEmail });
      }
      if (!user && userContact) {
        user = await User.findOne({ phone: { $regex: userContact } });
      }
      if (!user && orderId) {
        const booking = await CounselorBooking.findOne({ orderId });
        if (booking?.student) {
          user = await User.findById(booking.student);
        }
      }

      if (user) {
        user.studentProfile = {
          ...(user.studentProfile || {}),
          isPremium: true,
          planTier,
          amountPaid: amountInRupees,
          lastPaymentId: paymentId || user.studentProfile?.lastPaymentId,
          lastOrderId: orderId || user.studentProfile?.lastOrderId,
          paymentDate: new Date()
        };
        await user.save();

        await CounselorBooking.updateMany(
          { $or: [{ student: user._id }, { phone: user.phone }, { orderId }] },
          {
            amountPaid: amountInRupees,
            planType: planTier === 'mentorship' ? 'full_mentorship' : 'counselor_assisted',
            status: 'scheduled',
            paymentStatus: 'paid',
            paymentId: paymentId || undefined,
            orderId: orderId || undefined
          }
        );

        console.log(`[✓] Webhook successfully upgraded user: ${user.name} (${user.email}) to ${planTier}`);
      } else {
        console.warn(`[!] Webhook: User could not be matched for payment ${paymentId} / order ${orderId}`);
      }
    }

    return res.status(200).json({ status: 'ok', received: true });
  } catch (error) {
    console.error('[!] Razorpay Webhook Handler Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

