import React, { useState } from 'react';
import {
  Crown,
  Check,
  X,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Video,
  AlertCircle,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { initiateRazorpayCheckout } from '../../utils/razorpayCheckout';

export default function UpgradePlanModal({ isOpen, onClose, studentProfile, onUpgradeSuccess, initialTier = 'counselor_assisted' }) {
  // Check if student is already on the ₹2,499 Counselor-Assisted plan
  const isAlreadyCounselorAssisted = Boolean(studentProfile?.isPremium) && studentProfile?.planTier !== 'mentorship';

  const [selectedTier, setSelectedTier] = useState(
    isAlreadyCounselorAssisted ? 'mentorship' : (initialTier || 'counselor_assisted')
  );

  React.useEffect(() => {
    if (isOpen) {
      setSelectedTier(isAlreadyCounselorAssisted ? 'mentorship' : (initialTier || 'counselor_assisted'));
      setPaymentStep('select');
      setErrorMessage('');
    }
  }, [isOpen, isAlreadyCounselorAssisted, initialTier]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState('select'); // 'select' | 'success'
  const [errorMessage, setErrorMessage] = useState('');
  const [verifiedPaymentInfo, setVerifiedPaymentInfo] = useState(null);

  if (!isOpen) return null;

  // Calculate pricing & effective tier:
  // Flat All-Inclusive: ₹2,499 / ₹2,500 (difference) / ₹4,999 (Zero extra hidden fees)
  const effectiveTier = isAlreadyCounselorAssisted ? 'mentorship' : selectedTier;

  const planAmount = isAlreadyCounselorAssisted 
    ? 2500 
    : (effectiveTier === 'mentorship' ? 4999 : 2499);

  const planDisplayName = effectiveTier === 'mentorship' 
    ? (isAlreadyCounselorAssisted ? 'Full Mentorship (Upgrade Difference)' : 'Full-Service Mentorship') 
    : 'Counselor-Assisted Premium';

  const handleRazorpayPayment = async () => {
    setErrorMessage('');
    setIsProcessing(true);

    try {
      await initiateRazorpayCheckout({
        planTier: effectiveTier,
        amount: planAmount,
        planName: planDisplayName,
        studentId: studentProfile?.id || studentProfile?._id,
        prefill: {
          name: studentProfile?.name || 'Student Candidate',
          email: studentProfile?.email || 'candidate@student.praveshak.com',
          phone: studentProfile?.phone || '9876543210'
        },
        onSuccess: (verifyData) => {
          setIsProcessing(false);
          setVerifiedPaymentInfo(verifyData);
          setPaymentStep('success');

          setTimeout(() => {
            if (onUpgradeSuccess) {
              onUpgradeSuccess({
                isPremium: true,
                planTier: effectiveTier,
                amountPaid: planAmount,
                paymentId: verifyData.payment_id
              });
            }
            onClose();
          }, 2400);
        },
        onError: (err) => {
          setIsProcessing(false);
          const msg = typeof err === 'string' ? err : err.message || 'Payment could not be processed.';
          setErrorMessage(msg);
        },
        onDismiss: () => {
          setIsProcessing(false);
        }
      });
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Failed to initialize payment gateway.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-2xl rounded-3xl border border-border shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-border bg-linear-to-r from-primary/10 via-accent/10 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shadow-glow">
              <Crown className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-foreground">
                {isAlreadyCounselorAssisted ? 'Upgrade to Full VIP Mentorship' : 'Upgrade to Premium Counseling'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isAlreadyCounselorAssisted 
                  ? 'Convert your plan by paying only the price difference (₹2,500)' 
                  : 'Unlock Senior Counselor Audit & Certified 300-Choice Option Form'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2 text-xs font-semibold animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {paymentStep === 'success' ? (
            <div className="py-12 text-center space-y-4 animate-scale-in">
              <div className="w-16 h-16 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto shadow-glow">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-extrabold text-foreground">Payment Successful!</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Thank you for upgrading to <strong>{planDisplayName}</strong>. Your full 300-choice sequencer and dedicated counselor line are now active.
              </p>
              {verifiedPaymentInfo?.payment_id && (
                <div className="inline-block px-4 py-1.5 rounded-full bg-muted border border-border text-xs font-mono text-muted-foreground">
                  Razorpay ID: {verifiedPaymentInfo.payment_id}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* If user is upgrading from ₹2,499 to ₹4,999 */}
              {isAlreadyCounselorAssisted ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-foreground flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div>
                      <p className="font-extrabold text-xs">Current Plan: Counselor-Assisted (₹2,499)</p>
                      <p className="text-[11px] text-muted-foreground">
                        Your previous ₹2,499 is 100% credited. You only pay the difference for end-to-end form filing.
                      </p>
                    </div>
                  </div>

                  {/* Mentorship Upgrade Card */}
                  <div className="p-5 rounded-2xl border-2 border-primary bg-primary/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-primary/15 text-primary">
                        Full-Service VIP Mentorship
                      </span>
                      <span className="text-xl font-extrabold text-foreground">₹2,500 Difference</span>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>1-on-1 Live 1-Hour Video Strategy Session with Senior Counselor (Screen-Share)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Counselor Sits with You Live While You Fill the Option Form (Zero Typo Risk)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Live Parent OTP Verification Call During Official Portal Locking</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Dedicated Senior Counselor on Direct WhatsApp &amp; Phone (Round 1–3)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>ARC Document Rejection &amp; Grievance Rescue (CVC, NCL, EWS Proforma)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Dynamic Hands-on Betterment Re-Ordering after Round 1 &amp; 2 Allotments</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Institutional Spot Round (ACAP) Vacancy Alerts &amp; Campus Strategy</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* 2 Plan Cards for Free Users */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Tier 1: Counselor-Assisted (₹2,499) */}
                  <div 
                    onClick={() => setSelectedTier('counselor_assisted')}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between space-y-4 ${
                      selectedTier === 'counselor_assisted'
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-border bg-card hover:border-border/80'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                          Recommended
                        </span>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selectedTier === 'counselor_assisted' ? 'border-primary bg-primary' : 'border-muted-foreground'
                        }`}>
                          {selectedTier === 'counselor_assisted' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>

                      <h4 className="text-base font-extrabold text-foreground">Counselor-Assisted</h4>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-foreground">₹2,499</span>
                        <span className="text-xs text-muted-foreground line-through">₹5,000</span>
                        <span className="text-[10px] font-bold text-success bg-success/10 px-1.5 py-0.2 rounded">50% OFF</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Complete 1-on-1 phone strategy call + full 300-choice form sequencing for CAP 1-3. Self-filing on DTE portal.
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border/60 text-[11px]">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>1-on-1 Senior Counselor Phone Strategy Call (30 Mins)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Full 300 Choice Sequencer (362 Colleges, 2,133 Choices)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Auto-Freeze Fatal Error Prevention (Dream/Target/Safe Ratio)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Official Numbered PDF &amp; CSV Sheet with 9-digit Choice Codes</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>Pre-Submission Audit &amp; Error Certification by Counselor</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>ARC Document Scrutiny Checklist (CVC, NCL, EWS, Income)</span>
                      </div>
                    </div>
                  </div>

                  {/* Tier 2: Full Mentorship (₹4,999) */}
                  <div 
                    onClick={() => setSelectedTier('mentorship')}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between space-y-4 ${
                      selectedTier === 'mentorship'
                        ? 'border-accent bg-accent/5 shadow-md'
                        : 'border-border bg-card hover:border-border/80'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-accent/10 text-accent">
                          VIP Mentorship
                        </span>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selectedTier === 'mentorship' ? 'border-accent bg-accent' : 'border-muted-foreground'
                        }`}>
                          {selectedTier === 'mentorship' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>

                      <h4 className="text-base font-extrabold text-foreground">Full CAP Mentorship</h4>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-foreground">₹4,999</span>
                        <span className="text-xs text-muted-foreground line-through">₹10,000</span>
                        <span className="text-[10px] font-bold text-accent bg-accent/10 px-1.5 py-0.2 rounded">50% OFF</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        1-on-1 Video call + counselor sits with you live while you fill the official DTE option form + Spot Rounds across CAP 1-3.
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border/60 text-[11px]">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>1-on-1 Live 1-Hour Video Session with Counselor (Screen-Share)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>Counselor Sits with You Live While You Fill Your Option Form</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>Live Parent OTP Verification Call During Portal Locking</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>Dedicated Senior Counselor on Direct WhatsApp &amp; Phone</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>ARC Document Rejection &amp; Grievance Support</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>Spot &amp; Institutional Level Round (ACAP) Vacancy Guidance</span>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Clean All-Inclusive Pricing Summary Card */}
              <div className="p-4 rounded-2xl bg-muted/40 border border-border flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs text-muted-foreground">Total Payable Amount ({planDisplayName})</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded-full border border-success/20">
                      ✓ All-Inclusive Flat Fee
                    </span>
                    <span className="text-[10px] text-muted-foreground font-medium">• No Hidden Charges</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-primary text-xl font-extrabold">₹{planAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-1 space-y-3">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-[11px]">
                    <ShieldCheck className="w-4 h-4 text-success" />
                    <span>Official Razorpay 256-Bit SSL Checkout</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleRazorpayPayment}
                      className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-primary text-white font-extrabold hover:bg-primary/90 shadow-md hover:shadow-glow flex items-center justify-center gap-2 cursor-pointer transition-all text-xs disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Initializing Gateway...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>
                            {isAlreadyCounselorAssisted 
                              ? 'Pay Difference (₹2,500)' 
                              : `Pay with Razorpay (₹${planAmount.toLocaleString('en-IN')})`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-[10px] text-center text-muted-foreground">
                  Supports dynamic UPI QR Code, Google Pay, PhonePe, Paytm, Cards, NetBanking, and EMI.
                </p>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
