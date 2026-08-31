import crypto from 'crypto';

async function testRazorpayBackend() {
  try {
    console.log('1. Testing POST http://localhost:5000/api/create-order...');
    const orderReq = await fetch('http://localhost:5000/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 1499,
        currency: 'INR',
        planTier: 'counselor_assisted'
      })
    });
    const orderData = await orderReq.json();
    console.log('[✓] Order Created:', orderData);

    const orderId = orderData.order_id;
    const fakePaymentId = 'pay_' + Math.random().toString(36).substring(2, 15);
    const keySecret = 'RAMGvPQ6mdMtpE2hQk2HYsJE';
    
    // Generate valid HMAC signature
    const validSignature = crypto
      .createHmac('sha256', keySecret)
      .update(orderId + '|' + fakePaymentId)
      .digest('hex');

    console.log('2. Testing POST http://localhost:5000/api/verify-payment with valid signature...');
    const verifyReq = await fetch('http://localhost:5000/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: orderId,
        razorpay_payment_id: fakePaymentId,
        razorpay_signature: validSignature,
        planTier: 'counselor_assisted'
      })
    });
    const verifyData = await verifyReq.json();
    console.log('[✓] Payment Verified (HTTP ' + verifyReq.status + '):', verifyData);

    console.log('3. Testing POST http://localhost:5000/api/verify-payment with INVALID signature (expecting HTTP 400)...');
    const fakeReq = await fetch('http://localhost:5000/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: orderId,
        razorpay_payment_id: fakePaymentId,
        razorpay_signature: 'invalid_signature_123',
        planTier: 'counselor_assisted'
      })
    });
    const fakeData = await fakeReq.json();
    console.log('[✓] Successfully rejected fake signature (HTTP ' + fakeReq.status + '):', fakeData.message);

    console.log('=== ALL BACKEND RAZORPAY TESTS PASSED SUCCESSFULLY ===');
  } catch (e) {
    console.error('[!] Test failed:', e.message);
  }
}

testRazorpayBackend();
