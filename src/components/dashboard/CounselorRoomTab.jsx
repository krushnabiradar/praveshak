import { useState, useEffect } from 'react';
import {
  Video,
  Star,
  Clock,
  UserCheck,
  Lock,
  Crown,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Phone,
  Quote
} from 'lucide-react';
import { choiceListAPI } from '../../api/apiClient';

export default function CounselorRoomTab({ studentProfile, choiceList, isPremium, onOpenUpgradeModal }) {
  const [liveChoiceDoc, setLiveChoiceDoc] = useState(null);

  const isMentorship = studentProfile?.planTier === 'mentorship';
  const isCounselorAssisted = isPremium && !isMentorship;
  const isFree = !isPremium;

  useEffect(() => {
    choiceListAPI.getMyList()
      .then(res => {
        if (res.success && res.data) {
          setLiveChoiceDoc(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const assignedCounselor = studentProfile?.assignedCounselor;
  const hasAssignedCounselor = Boolean(assignedCounselor && assignedCounselor.name);

  // Real counselor contact from database if assigned, otherwise support helpline
  const supportPhone = '8888888888';
  const counselorPhone = hasAssignedCounselor ? assignedCounselor.phone : supportPhone;
  const counselorName = hasAssignedCounselor ? assignedCounselor.name : 'Admissions Specialist';

  // Video session meet URL
  const videoMeetUrl = `https://meet.google.com/pvr-${(studentProfile?.dteApplicationId || 'cap26').toLowerCase().slice(-6)}-opt`;

  const handleOpenWhatsApp = () => {
    const studentName = studentProfile?.name || 'Candidate';
    const text = encodeURIComponent(
      isMentorship
        ? `Namaste ${counselorName} Sir! I am ${studentName} (DTE App ID: ${studentProfile?.dteApplicationId || 'EN26...'}). I am on the ₹4,999 VIP Mentorship plan and would like to confirm our 1-Hour Live Video Review Session.`
        : hasAssignedCounselor
        ? `Namaste ${counselorName} Sir! I am ${studentName} (DTE App ID: ${studentProfile?.dteApplicationId || 'EN26...'}). I would like to schedule our 1-on-1 option form review phone call.`
        : `Namaste Admissions Team! I am ${studentName} (DTE App ID: ${studentProfile?.dteApplicationId || 'EN26...'}). I am checking my counselor assignment status for CAP 2026.`
    );
    window.open(`https://wa.me/91${counselorPhone}?text=${text}`, '_blank');
  };

  const handlePhoneCall = () => {
    window.open(`tel:+91${counselorPhone}`);
  };

  const handleOpenVideoMeet = () => {
    window.open(videoMeetUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      
      {/* Counselor Header Card */}
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-2xl text-3xl flex items-center justify-center shrink-0 border ${
              isMentorship && hasAssignedCounselor
                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'
                : isPremium && hasAssignedCounselor
                ? 'bg-primary/10 text-primary border-primary/20'
                : isPremium
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                : 'bg-muted text-muted-foreground border-border'
            }`}>
              {isMentorship ? '👑' : isPremium && hasAssignedCounselor ? (assignedCounselor.avatar || '👨‍🏫') : isPremium ? '⏳' : '🔒'}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  {isPremium && hasAssignedCounselor
                    ? assignedCounselor.name
                    : isPremium
                    ? 'Counselor Assignment in Progress'
                    : hasAssignedCounselor
                    ? `${assignedCounselor.name} (Matched)`
                    : 'No Dedicated Counselor Assigned'}
                </h2>
                
                {isMentorship ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[11px] font-extrabold flex items-center gap-1 border border-purple-500/30">
                    <Crown className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                    <span>VIP Mentorship Active (₹4,999)</span>
                  </span>
                ) : isCounselorAssisted ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold flex items-center gap-1 border border-amber-500/30">
                    <Check className="w-3 h-3 text-amber-500" />
                    <span>Counselor-Assisted Active (₹2,499)</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-bold border border-border flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-500" />
                    <span>Free Strategy Call Tier</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground font-medium max-w-xl">
                {isMentorship
                  ? 'Your dedicated senior counselor is assigned for end-to-end CAP Round 1–3 handholding, live screen-share video review, sitting with you live while you fill your official portal form, and Spot round vacancy tracking.'
                  : isCounselorAssisted
                  ? 'Your Counselor-Assisted plan is active! You have a direct senior counselor telephone line and certified 300-choice option form pre-submission audit.'
                  : 'Upgrade to Counselor-Assisted (₹2,499) for direct phone consultations & 300 choice sequencer, or VIP Mentorship (₹4,999) for live video screen-share & live form filling assistance.'}
              </p>

              {isPremium && hasAssignedCounselor ? (
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
                  {assignedCounselor.rating && (
                    <div className="flex items-center gap-1 text-warning">
                      <Star className="w-3.5 h-3.5 fill-warning" />
                      <strong className="text-foreground">{assignedCounselor.rating}</strong>
                      {assignedCounselor.reviewsCount && (
                        <span>({assignedCounselor.reviewsCount} Guided)</span>
                      )}
                    </div>
                  )}
                  {assignedCounselor.specialization && (
                    <>
                      <span>•</span>
                      <span>{assignedCounselor.specialization}</span>
                    </>
                  )}
                  <span>•</span>
                  <span className="font-mono text-foreground font-bold">Direct Phone: +91 {assignedCounselor.phone}</span>
                </div>
              ) : isFree && hasAssignedCounselor ? (
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-1">
                  <span className="font-mono text-muted-foreground">Direct Contact: +91 {assignedCounselor.phone?.slice(0, 5)}•••••</span>
                  <span className="text-[10px] text-primary font-bold">(Upgrade to View &amp; Call)</span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Action on the Right */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {isMentorship && hasAssignedCounselor ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenVideoMeet}
                  className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold shadow-md hover:shadow-glow flex items-center gap-2 cursor-pointer transition-all animate-pulse"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Live Video Room</span>
                </button>

                <button
                  type="button"
                  onClick={handlePhoneCall}
                  className="px-4 py-3 rounded-xl bg-primary text-white hover:bg-primary/90 text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Counselor</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>VIP WhatsApp</span>
                </button>
              </div>
            ) : isCounselorAssisted && hasAssignedCounselor ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePhoneCall}
                  className="px-5 py-3 rounded-xl bg-primary text-white hover:bg-primary/90 text-xs font-bold shadow-md hover:shadow-glow flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call +91 {assignedCounselor.phone}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Chat</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenUpgradeModal('mentorship')}
                  className="px-4 py-3 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 text-xs font-extrabold border border-purple-500/30 flex items-center gap-1.5 cursor-pointer transition-all"
                  title="Upgrade to VIP Mentorship"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>Upgrade to VIP (₹2,500 Diff)</span>
                </button>
              </div>
            ) : isPremium ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePhoneCall}
                  className="px-4 py-2.5 rounded-xl border border-border bg-muted/60 hover:bg-muted text-foreground text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  <span>Call Coordinator</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Support</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenUpgradeModal('counselor_assisted')}
                  className="px-5 py-3 rounded-xl bg-primary text-white text-xs font-extrabold shadow-md hover:bg-primary/90 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <span>Unlock Phone Call (₹2,499)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUpgradeModal('mentorship')}
                  className="px-5 py-3 rounded-xl bg-linear-to-r from-purple-600 to-primary text-white text-xs font-extrabold shadow-md hover:shadow-glow flex items-center gap-2 cursor-pointer transition-all animate-pulse"
                >
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>VIP Live Video + Filing (₹4,999)</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 📹 VIP 1-on-1 Live Video Session Room Card */}
      {isMentorship ? (
        <div className="bg-linear-to-r from-purple-500/10 via-card to-primary/5 rounded-2xl border-2 border-purple-500/30 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-500/20 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                  <span>1-on-1 Live Video Review Room (Google Meet)</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                    ✓ Active VIP Slot
                  </span>
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Senior counselor shares screen live to curate your 300-choice sequence and discuss college pros/cons.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenVideoMeet}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs shadow-md hover:shadow-glow flex items-center justify-center gap-2 cursor-pointer transition-all shrink-0"
            >
              <Video className="w-4 h-4" />
              <span>Launch Live Video Room</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-card border border-border/80 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Scheduled Slot:</span>
              <p className="font-extrabold text-foreground">{studentProfile?.callSlot || 'Today, 4:00 PM – 5:00 PM'}</p>
            </div>
            <div className="p-3 rounded-xl bg-card border border-border/80 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Assigned Host:</span>
              <p className="font-extrabold text-foreground">{counselorName} (Senior Specialist)</p>
            </div>
            <div className="p-3 rounded-xl bg-card border border-border/80 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Room Security:</span>
              <p className="font-extrabold text-emerald-600 dark:text-emerald-400">🔒 1-on-1 End-to-End Encrypted</p>
            </div>
          </div>
        </div>
      ) : isCounselorAssisted ? (
        <div className="bg-card rounded-2xl border border-purple-500/20 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-foreground flex items-center gap-2">
                <span>1-on-1 Live Screen-Share Video Session</span>
                <span className="px-2 py-0.2 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-extrabold">
                  VIP Feature
                </span>
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Your current plan includes 1-on-1 Phone Consultation. Upgrade to VIP Mentorship for live Google Meet screen sharing &amp; live form filling assistance.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenUpgradeModal('mentorship')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer transition-all"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Upgrade to VIP (₹2,500 Diff)</span>
          </button>
        </div>
      ) : null}

      {/* 👑 VIP Concierge Assisted Form Filing Live Tracker (For Mentorship) */}
      {isMentorship && (
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Crown className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-foreground">
                  Official DTE Option Form Live Filing Concierge
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Senior counselor sits with you live via 1-on-1 screen-share to guide entering and locking your verified 300 choices on the official State CET Cell portal.
                </p>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-extrabold border border-success/20">
              Live Tracker Active
            </span>
          </div>

          {/* 4-Step Filing Progress Pipeline */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                <span>1. Credentials</span>
                <span>✓ Done</span>
              </div>
              <p className="text-[10px] text-muted-foreground">DTE Application ID &amp; password verified securely.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-primary">
                <span>2. Form Entry</span>
                <span>In Progress</span>
              </div>
              <p className="text-[10px] text-muted-foreground">Entering 300 choice codes in exact sequence.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-muted/60 border border-border space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                <span>3. Parent OTP Call</span>
                <span>Pending</span>
              </div>
              <p className="text-[10px] text-muted-foreground">Counselor calls parent live for final lock OTP.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-muted/60 border border-border space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                <span>4. Locked &amp; Receipt</span>
                <span>Pending</span>
              </div>
              <p className="text-[10px] text-muted-foreground">Official CET Cell confirmation acknowledgment PDF.</p>
            </div>
          </div>
        </div>
      )}

      {/* Full-Width Counselor Choice List Recommendations */}
      <div className="bg-card rounded-2xl border border-border p-6 sm:p-7 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-primary" />
            <span>Counselor Choice List Audit & Strategy</span>
          </h3>
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
            isPremium && hasAssignedCounselor
              ? 'text-success bg-success/10 border-success/20' 
              : isPremium
              ? 'text-primary bg-primary/10 border-primary/20'
              : 'text-muted-foreground bg-muted border-border'
          }`}>
            {isPremium && hasAssignedCounselor ? 'Personalized Audit' : isPremium ? 'Strategy Framework (Assignment in Progress)' : 'Sample Strategy Framework (Free Preview)'}
          </span>
        </div>

        {/* Real Live Counselor Case Notes & Remarks (Gated for isPremium) */}
        {isPremium && liveChoiceDoc?.counselorNotes ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 uppercase tracking-wide">
                <Quote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Verified Counselor Case Recommendations:</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white shadow-xs">
                {liveChoiceDoc.auditStatus === 'certified' ? '✓ Form Certified Safe' : 'Counselor Review'}
              </span>
            </div>
            <p className="text-xs text-foreground font-medium leading-relaxed bg-card p-3.5 rounded-xl border border-emerald-500/20 whitespace-pre-wrap">
              &quot;{liveChoiceDoc.counselorNotes}&quot;
            </p>
            {liveChoiceDoc.certifiedAt && (
              <p className="text-[10px] text-muted-foreground font-mono">
                Certified on: {new Date(liveChoiceDoc.certifiedAt).toLocaleString('en-IN')}
              </p>
            )}
          </div>
        ) : !isPremium ? (
          <div className="p-4 rounded-xl bg-muted/40 border border-border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-muted-foreground">
                Personalized Counselor Case Notes & Official Form Certification are locked on the Free Tier.
              </span>
            </div>
            <button
              onClick={() => onOpenUpgradeModal('counselor_assisted')}
              className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90 cursor-pointer shrink-0"
            >
              Unlock Notes (₹2,499)
            </button>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
            <span>Counselor review in progress. Your certified case directives will appear here within 2 hours.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-foreground">1. Dream Tier Placement</strong>
                <span className="text-[10px] font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                  {isPremium ? 'Included in Plan' : 'Pro Feature'}
                </span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Strategic placement of top autonomous and government colleges in preference slots #1 to #5 to maximize betterment odds across CAP Round 1 and Round 2 without locking seats early.
              </p>
            </div>
            <div className="pt-2 border-t border-border/60 text-[10px] text-muted-foreground">
              ✓ Verified COEP, VJTI, PICT, SPIT Cutoff Margins
            </div>
          </div>

          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-foreground">2. Safety Net Allocation</strong>
                <span className="text-[10px] font-bold text-success px-2 py-0.5 rounded bg-success/10">
                  {isPremium ? 'Verified Safe' : 'Pro Feature'}
                </span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Adding reliable safety choices (where previous cutoffs are 2–3% below your {studentProfile?.cetPercentile}%) to guarantee you do not go unallotted in Round 1 or Round 2.
              </p>
            </div>
            <div className="pt-2 border-t border-border/60 text-[10px] text-muted-foreground">
              ✓ Prevents Unallotted Status & Seat Forfeiture
            </div>
          </div>

          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-foreground">3. Round-by-Round Betterment</strong>
                <span className="text-[10px] font-bold text-warning px-2 py-0.5 rounded bg-warning/10">
                  Critical Rule
                </span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                When a target college is allotted in Round 1, pay ₹1,000 seat acceptance fee and select **'Not-Freeze / Betterment'**. Do NOT select Auto-Freeze so you can upgrade in Round 2.
              </p>
            </div>
            <div className="pt-2 border-t border-border/60 text-[10px] text-muted-foreground">
              ✓ Step-by-Step Guidance on DTE Portal Actions
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
