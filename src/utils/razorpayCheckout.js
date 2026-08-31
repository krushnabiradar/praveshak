import { paymentAPI } from '../api/apiClient';

/**
 * Loads the Razorpay checkout script dynamically if not present
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Initiates Razorpay Standard Web Checkout
 * @param {Object} params
 * @param {string} params.planTier - 'counselor_assisted' | 'mentorship'
 * @param {number} params.amount - amount in INR (e.g. 2499 or 4999)
 * @param {string} params.planName - Display name for the plan
 * @param {Object} params.prefill - { name, email, phone }
 * @param {string} params.studentId - MongoDB User ID
 * @param {Function} params.onSuccess - Callback upon successful verification
 * @param {Function} params.onError - Callback on failure or invalid signature
 * @param {Function} params.onDismiss - Callback when user closes payment modal
 */
export const initiateRazorpayCheckout = async ({
  planTier = 'counselor_assisted',
  amount = 2499,
  planName = 'Counselor-Assisted Premium',
  prefill = {},
  studentId = null,
  onSuccess = () => {},
  onError = () => {},
  onDismiss = () => {}
}) => {
  try {
    // 1. Ensure Razorpay SDK script is loaded
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
      throw new Error('Razorpay SDK failed to load. Please check your internet connection and try again.');
    }

    // 2. Call backend to create Razorpay Order
    const orderRes = await paymentAPI.createOrder({
      amount,
      currency: 'INR',
      planTier
    });

    if (!orderRes.success || !orderRes.order_id) {
      throw new Error(orderRes.message || 'Failed to initialize payment order on server.');
    }

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || orderRes.key_id;

    // 3. Configure Razorpay Standard Checkout options
    const options = {
      key: razorpayKey,
      amount: orderRes.amount,
      currency: orderRes.currency || 'INR',
      name: 'Praveshak Admissions',
      description: `${planName} Plan — Maharashtra DTE CAP Guidance`,
      order_id: orderRes.order_id,
      image: 'https://cdn-icons-png.flaticon.com/512/2997/2997295.png',
      prefill: {
        name: prefill.name || 'Student Candidate',
        email: prefill.email || 'candidate@student.praveshak.com',
        contact: prefill.phone || '9876543210'
      },
      theme: {
        color: '#0d9488' // Praveshak Teal
      },
      notes: {
        planTier,
        platform: 'Praveshak DTE'
      },
      modal: {
        ondismiss: () => {
          console.log('[Razorpay] Payment modal dismissed by user.');
          onDismiss('Payment window was closed. No charges were made.');
        },
        escape: true,
        backdropclose: false
      },
      handler: async function (response) {
        try {
          // 4. Send payment details & signature to backend for verification
          const verifyRes = await paymentAPI.verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            planTier,
            studentId
          });

          if (verifyRes.success) {
            onSuccess(verifyRes);
          } else {
            onError(new Error(verifyRes.message || 'Payment signature verification failed.'));
          }
        } catch (err) {
          console.error('[Razorpay] Verification Error:', err);
          onError(err.response?.data?.message || err.message || 'Payment verification failed on server.');
        }
      }
    };

    const rzp = new window.Razorpay(options);

    rzp.on('payment.failed', function (response) {
      console.error('[Razorpay] Payment Failed:', response.error);
      onError(new Error(response.error?.description || 'Transaction failed. Please try again.'));
    });

    rzp.open();
  } catch (error) {
    console.error('[Razorpay] Checkout Error:', error);
    onError(error);
  }
};
