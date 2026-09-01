import rateLimit from 'express-rate-limit';

/**
 * Global API Rate Limiter
 * 600 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many requests from this IP address, please try again in 15 minutes.'
  }
});

/**
 * Authentication Rate Limiter
 * 25 requests per 15 minutes per IP (protects against brute-force password attempts)
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many login or registration attempts. Please wait 15 minutes before trying again.'
  }
});

/**
 * Payment & Order Creation Limiter
 * 30 requests per 15 minutes per IP
 */
export const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many payment requests generated. Please try again in 15 minutes.'
  }
});

/**
 * Strategy Call Booking Limiter
 * 30 requests per 15 minutes per IP
 */
export const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many strategy call requests submitted. Please wait 15 minutes before booking again.'
  }
});
