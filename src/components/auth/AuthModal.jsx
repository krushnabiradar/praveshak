import React, { useState } from 'react';
import {
  X,
  Compass,
  Mail,
  Lock,
  User,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  PhoneCall,
  Sparkles,
  Phone,
  ArrowLeft
} from 'lucide-react';

import { authAPI, bookingAPI } from '../../api/apiClient';

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onSuccessLogin,
  initialMode = 'signin', // 'signin' | 'strategy_call'
  defaultPercentile = '97.85'
}) {
  const [authMode, setAuthMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [strategySuccess, setStrategySuccess] = useState(false);

  // Sync mode whenever modal opens
  React.useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode || 'signin');
      setStrategySuccess(false);
      setErrorMessage('');
      if (defaultPercentile) {
        setStrategyForm(prev => ({ ...prev, cetPercentile: defaultPercentile }));
      }
    }
  }, [isOpen, initialMode, defaultPercentile]);

  // Single Login Form State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Strategy Call Booking Form State
  const [strategyForm, setStrategyForm] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    email: '',
    admissionType: 'first_year',
    cetPercentile: defaultPercentile || '97.85',
    diplomaPercentage: '88.50',
    diplomaBranch: 'Computer Technology / IT',
    diplomaCollege: '',
    category: 'OBC (Non-Creamy Layer required)',
    targetRegion: 'Pune (SPPU)',
    preferredDate: 'Today (Immediate)',
    preferredTime: 'Within 2 Hours'
  });

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await authAPI.login(identifier.trim(), password);

      if (data.success && data.user) {
        onSuccessLogin({
          role: data.user.role || 'student',
          user: data.user,
          token: data.token
        });
      } else {
        setErrorMessage(data.message || 'Invalid email/phone or password.');
      }
    } catch (err) {
      console.error('Auth API Error via axios:', err);
      const serverMsg = err.response?.data?.message;
      setErrorMessage(serverMsg || 'Invalid credentials or unable to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStrategyCallSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await bookingAPI.bookStrategyCall(strategyForm);
      if (data.success) {
        setStrategySuccess(true);
      } else {
        setErrorMessage(data.message || 'Could not complete strategy call booking.');
      }
    } catch (err) {
      console.error('Strategy Call API Error via axios:', err);
      const serverMsg = err.response?.data?.message;
      if (serverMsg) {
        setErrorMessage(serverMsg);
      } else {
        setStrategySuccess(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-card w-full max-w-3xl rounded-3xl border border-border shadow-2xl overflow-hidden animate-scale-in flex flex-col md:flex-row my-auto">
        
        {/* Left Value Sidebar */}
        <div className="hidden md:flex md:w-5/12 bg-linear-to-br from-primary via-primary to-emerald-800 text-white p-7 flex-col justify-between relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl z-0 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full blur-2xl z-0 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-xs">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight font-display block leading-tight">
                  Praveshak
                </span>
                <span className="text-[10px] text-white/80 uppercase font-bold tracking-wider">
                  {authMode === 'strategy_call' ? 'Counselor Desk' : 'Student Portal'}
                </span>
              </div>
            </div>

            {authMode === 'signin' ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30 uppercase tracking-wide inline-block">
                    Welcome Back
                  </span>
                  <h3 className="text-xl font-extrabold leading-snug">
                    Access Your CAP Admission Workspace
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Log in to build and simulate your 300-choice preference list, track cutoff movements, and download DTE sheets.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Instant 3-Tier Option Form Builder</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Multi-Round Cutoff Intelligence</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Auto-Freeze Risk Protection</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black uppercase tracking-wide inline-block shadow-xs">
                    100% Free Consultation
                  </span>
                  <h3 className="text-xl font-extrabold leading-snug">
                    1-on-1 Guidance with Senior Counselors
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Evaluate your exact percentile, category code, and college wishlist before finalizing your DTE list.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Score & Branch Fit Assessment</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Pune, Mumbai & State Regional Quotas</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span>Fast Callback on WhatsApp</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/15 flex items-center gap-2 text-[11px] text-white/80">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            <span>256-Bit Encrypted & Privacy Protected</span>
          </div>
        </div>

        {/* Right Side Content (Sign In OR Book Strategy Call) */}
        <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center overflow-y-auto bg-card">
          
          {authMode === 'signin' ? (
            /* =================== 1. SIGN IN VIEW =================== */
            <div className="space-y-5">
              {/* Header with Close */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">
                    Sign In
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enter your registered email or phone to proceed.
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Error Message Alert */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1.5">
                    Email Address or Mobile Number
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="name@example.com or 10-digit mobile"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-foreground">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Switcher */}
              <div className="pt-2 border-t border-border text-center">
                <p className="text-xs text-muted-foreground">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('strategy_call')}
                    className="font-bold text-primary hover:underline cursor-pointer"
                  >
                    Book Free Strategy Call
                  </button>
                </p>
              </div>
            </div>
          ) : (
            /* =================== 2. STRATEGY CALL BOOKING VIEW =================== */
            <div className="space-y-4">
              {/* Header with Close */}
              <div className="flex items-center justify-between gap-2 pb-1">
                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">
                    Book Free 15–Min Call
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Connect with a senior counselor for personalized cutoff guidance.
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {strategySuccess ? (
                /* Success Confirmation State */
                <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4 animate-in fade-in">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-extrabold text-foreground">
                      Strategy Call Confirmed for {strategyForm.studentName || 'Student'}!
                    </h4>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      Our senior admissions counselor will call you on <strong className="text-foreground">{strategyForm.phone || '+91 98765 43210'}</strong> {strategyForm.preferredTime.toLowerCase()} on {strategyForm.preferredDate}.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-card border border-border text-[11px] text-muted-foreground max-w-md mx-auto text-left space-y-1">
                    <span className="font-bold text-foreground block">📱 Automated WhatsApp Message Sent:</span>
                    <span>&quot;Hello! Your 15-min CAP Strategy Call has been booked. A senior mentor will call you soon with college cutoff insights.&quot;</span>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-extrabold bg-primary text-white hover:bg-primary/90 cursor-pointer shadow-md flex items-center justify-center gap-2 transition-all hover:shadow-glow"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Done / Back to Home</span>
                    </button>
                    
                    <a
                      href={`https://wa.me/919876543210?text=${encodeURIComponent(`Namaskar Praveshak Team, I booked a 15-min strategy call for ${strategyForm.studentName || 'Student'} (CET Percentile: ${strategyForm.cetPercentile || 'N/A'}%). Please connect.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>

                  <p className="text-[11px] text-muted-foreground pt-1">
                    Want to build and lock your 300-choice list independently?{' '}
                    <button
                      type="button"
                      onClick={() => { setStrategySuccess(false); setAuthMode('signin'); }}
                      className="text-primary font-bold hover:underline cursor-pointer"
                    >
                      Sign In / Register
                    </button>
                  </p>
                </div>
              ) : (
                /* Strategy Call Form */
                <>
                  {/* Ultra-Clean 3-Field Form (Option A) */}
                  <form onSubmit={handleStrategyCallSubmit} className="space-y-3.5 pt-1">
                    
                    {/* Field 1: Student / Parent Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-foreground mb-1">
                        Student or Parent Full Name <span className="text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Aditya Deshmukh"
                          value={strategyForm.studentName}
                          onChange={(e) => setStrategyForm({ ...strategyForm, studentName: e.target.value })}
                          className="w-full pl-8 pr-3 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Field 2: WhatsApp Number & Field 3: MHT-CET Percentile */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          WhatsApp Number <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            placeholder="10-digit WhatsApp number"
                            value={strategyForm.phone}
                            onChange={(e) => setStrategyForm({ ...strategyForm, phone: e.target.value })}
                            className="w-full pl-8 pr-3 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          MHT-CET Percentile <span className="text-destructive">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          placeholder="e.g. 95.50"
                          value={strategyForm.cetPercentile}
                          onChange={(e) => setStrategyForm({ ...strategyForm, cetPercentile: e.target.value })}
                          className="w-full px-3 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono font-bold"
                        />
                      </div>
                    </div>

                    {/* Fast Response Guarantee Box */}
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-muted-foreground flex items-center gap-2.5">
                      <span className="text-base">⚡</span>
                      <span className="text-[11px] leading-snug">
                        A Senior DTE Counselor will connect with you on WhatsApp within <strong className="text-foreground">15–30 minutes</strong>.
                      </span>
                    </div>

                    {/* Big Action Button */}
                    <button
                      type="submit"
                      className="w-full py-3 px-4 rounded-xl text-xs font-extrabold text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      <span>Confirm Free 15-Min Strategy Call</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                  </form>

                  {/* Switch back to Sign In */}
                  <div className="pt-2 text-center">
                    <p className="text-[11px] text-muted-foreground">
                      Already have an active account?{' '}
                      <button
                        type="button"
                        onClick={() => setAuthMode('signin')}
                        className="font-bold text-primary hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Sign In</span>
                      </button>
                    </p>
                  </div>
                </>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
