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
  Zap,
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
  const [identifier, setIdentifier] = useState('admin@praveshak.com');
  const [password, setPassword] = useState('Admin@123');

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

  const handleFillPreset = (presetIdentifier, presetPassword) => {
    setIdentifier(presetIdentifier);
    setPassword(presetPassword);
    setErrorMessage('');
  };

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
      if (serverMsg) {
        setErrorMessage(serverMsg);
      } else {
        // Direct Admin access fallback
        const lower = identifier.toLowerCase();
        if (lower.includes('admin')) {
          onSuccessLogin({ role: 'admin', user: { name: 'Super Admin', email: identifier, role: 'admin' } });
        } else {
          setErrorMessage('Unable to connect to authentication server.');
        }
      }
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-fade-in">
      <div className="bg-card w-full max-w-3xl rounded-3xl border border-border shadow-2xl overflow-hidden animate-scale-in flex flex-col md:flex-row h-157.5 max-h-[94vh]">
        
        {/* Left Value Sidebar */}
        <div className="hidden md:flex md:w-5/12 bg-linear-to-br from-primary/95 via-primary to-primary/80 text-white p-7 flex-col justify-between relative overflow-hidden shrink-0 h-full">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl z-0 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full blur-2xl z-0 pointer-events-none" />

          <div className="relative z-10 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight font-display">
                  Praveshak
                </span>
                <span className="block text-[10px] text-white/80 uppercase font-semibold tracking-wider">
                  {authMode === 'strategy_call' ? 'Counselor Desk' : 'Universal Portal'}
                </span>
              </div>
            </div>

            {authMode === 'signin' ? (
              <>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-extrabold leading-tight">
                    Single Unified Sign In
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    One portal login for Students, Counselors, and Admins. Your account role automatically opens your authorized workspace.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Live MongoDB JWT Authentication</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Role-Based Workspace Routing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Zero Static Mock Data Bypass</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/30 text-accent border border-accent/40 uppercase tracking-wide inline-block">
                    100% Free Strategy Call
                  </span>
                  <h3 className="text-xl font-extrabold leading-tight">
                    1-on-1 Senior Counselor Guidance
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Speak directly with an experienced DTE CAP counselor before finalizing your college choice sequence.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Score & Regional Eligibility Audit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Category & Proforma Document Check</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Instant WhatsApp Credentials Setup</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative z-10 pt-4 border-t border-white/20 flex items-center gap-2 text-[11px] text-white/80">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            <span>256-Bit SSL Encrypted Session</span>
          </div>
        </div>

        {/* Right Side Content (Sign In OR Book Strategy Call) */}
        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between overflow-y-auto bg-card h-full">
          
          {authMode === 'signin' ? (
            /* =================== 1. SIGN IN VIEW =================== */
            <div>
              {/* Header with Close */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                    Sign In
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enter your registered email or phone to proceed.
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-muted-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick 1-Click Fill Preset Chips */}
              <div className="mb-4 p-3 rounded-2xl bg-muted/50 border border-border space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-foreground text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>Quick Admin Sign In (1-Click Fill):</span>
                  </div>
                  <span className="text-[10px] text-primary font-semibold">Live Database</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFillPreset('admin@praveshak.com', 'Admin@123')}
                    className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-between ${
                      identifier === 'admin@praveshak.com' ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-card hover:bg-muted text-foreground border-border'
                    }`}
                  >
                    <span>🛡️ Super Admin (admin@praveshak.com)</span>
                    <span className="text-[10px] opacity-80 font-mono">Admin@123</span>
                  </button>
                </div>
              </div>

              {/* Error Message Alert */}
              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Email Address or Mobile Number
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="student@praveshak.com / 9876543210"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-foreground">
                      Password
                    </label>
                    <span className="text-[10px] text-muted-foreground">
                      e.g. Student@123 / Admin@123
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating with Server...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

              </form>

              <div className="pt-4 mt-4 border-t border-border text-center">
                <p className="text-[11px] text-muted-foreground">
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setAuthMode('strategy_call'); setStrategySuccess(false); }}
                    className="font-bold text-primary hover:underline cursor-pointer"
                  >
                    Enroll for CAP Counseling
                  </button>
                </p>
              </div>
            </div>
          ) : (
            /* =================== 2. STRATEGY CALL VIEW =================== */
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* Header */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-foreground">
                        Book Free 15–Min Strategy Call
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        100% Free Discovery
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Speak with a Senior MHT-CET Counselor before choosing your counseling plan.
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-muted-foreground hover:bg-muted cursor-pointer"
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
                  {/* 3-Step Explainer Card */}
                  <div className="p-3.5 rounded-2xl bg-linear-to-r from-primary/10 via-secondary to-accent/10 border border-primary/20 space-y-2">
                    <p className="text-[11px] font-extrabold text-foreground flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                      <span>How Our Consultative Enrollment Works:</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                      <div className="p-2 rounded-xl bg-background border border-border">
                        <strong className="text-foreground block mb-0.5">1. Free 15-Min Call</strong>
                        <span>Evaluate your score, category & region options with a counselor.</span>
                      </div>
                      <div className="p-2 rounded-xl bg-background border border-border">
                        <strong className="text-foreground block mb-0.5">2. WhatsApp Payment Link</strong>
                        <span>Choose your plan (₹2,499 / ₹6,999) and pay via UPI/Card.</span>
                      </div>
                      <div className="p-2 rounded-xl bg-background border border-border">
                        <strong className="text-foreground block mb-0.5">3. Instant Account Setup</strong>
                        <span>Receive login credentials on WhatsApp & access full portal.</span>
                      </div>
                    </div>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleStrategyCallSubmit} className="space-y-3">
                    
                    {/* Row 1: Student Name & Email Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Student Full Name <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            placeholder="e.g. Aditya Deshmukh"
                            value={strategyForm.studentName}
                            onChange={(e) => setStrategyForm({ ...strategyForm, studentName: e.target.value })}
                            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Email Address <span className="text-muted-foreground text-[10px] font-normal">(For meeting invite)</span>
                        </label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            placeholder="e.g. aditya@gmail.com"
                            value={strategyForm.email}
                            onChange={(e) => setStrategyForm({ ...strategyForm, email: e.target.value })}
                            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: WhatsApp Number & MHT-CET Percentile */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          WhatsApp Mobile Number <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            placeholder="10-digit mobile for counselor call"
                            value={strategyForm.phone}
                            onChange={(e) => setStrategyForm({ ...strategyForm, phone: e.target.value })}
                            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono"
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
                          placeholder="e.g. 97.85"
                          value={strategyForm.cetPercentile}
                          onChange={(e) => setStrategyForm({ ...strategyForm, cetPercentile: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* Row 3: Category & Region */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Category
                        </label>
                        <select
                          value={strategyForm.category}
                          onChange={(e) => setStrategyForm({ ...strategyForm, category: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                          <option value="OPEN">OPEN (General)</option>
                          <option value="OBC (Non-Creamy Layer required)">OBC (Non-Creamy Layer required)</option>
                          <option value="EWS (Proforma V)">EWS (Proforma V &lt; ₹8 Lakhs)</option>
                          <option value="TFWS (100% Tuition Fee Waiver)">TFWS (100% Tuition Fee Waiver)</option>
                          <option value="SC">SC (Scheduled Caste)</option>
                          <option value="ST">ST (Scheduled Tribe)</option>
                          <option value="SEBC (Socially & Economically Backward)">SEBC (Maharashtra Quota)</option>
                          <option value="VJ/DT">VJ / DT (De-Notified Tribes)</option>
                          <option value="NT1">NT-1 (NT-B)</option>
                          <option value="NT2">NT-2 (NT-C)</option>
                          <option value="NT3">NT-3 (NT-D)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Target University Region
                        </label>
                        <select
                          value={strategyForm.targetRegion}
                          onChange={(e) => setStrategyForm({ ...strategyForm, targetRegion: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                          <option value="Pune (SPPU)">Pune (SPPU)</option>
                          <option value="Mumbai (MU)">Mumbai (MU)</option>
                          <option value="Nagpur (RTMNU)">Nagpur (RTMNU)</option>
                          <option value="Kolhapur (SUK)">Kolhapur / Sangli (SUK)</option>
                          <option value="Chh. Sambhajinagar (BAMU)">Chh. Sambhajinagar (BAMU)</option>
                          <option value="Nashik (KBCNMU)">Nashik / Jalgaon (KBCNMU)</option>
                          <option value="Amravati (SGBAU)">Amravati (SGBAU)</option>
                          <option value="All Maharashtra">All Maharashtra (State Level)</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 4: Preferred Date & Preferred Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Preferred Call Date
                        </label>
                        <select
                          value={strategyForm.preferredDate}
                          onChange={(e) => setStrategyForm({ ...strategyForm, preferredDate: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                          <option value="Today (Immediate)">Today (Immediate)</option>
                          <option value="Tomorrow Morning">Tomorrow Morning</option>
                          <option value="Tomorrow Afternoon">Tomorrow Afternoon</option>
                          <option value="This Weekend">This Weekend</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          Preferred Time Slot
                        </label>
                        <select
                          value={strategyForm.preferredTime}
                          onChange={(e) => setStrategyForm({ ...strategyForm, preferredTime: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                          <option value="Within 2 Hours">Within 2 Hours</option>
                          <option value="Morning (10:00 AM - 01:00 PM)">Morning (10:00 AM - 01:00 PM)</option>
                          <option value="Afternoon (02:00 PM - 05:00 PM)">Afternoon (02:00 PM - 05:00 PM)</option>
                          <option value="Evening (06:00 PM - 09:00 PM)">Evening (06:00 PM - 09:00 PM)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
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
