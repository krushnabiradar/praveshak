
import {
  Check,
  Sparkles,
  ShieldCheck,
  PhoneCall,
  Crown
} from 'lucide-react';

export default function Pricing({ onOpenCounselorModal }) {
  return (
    <section id="pricing" className="py-16 md:py-24 bg-muted/40 relative border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Consultative & Fair Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Transparent MHT-CET Counseling Packages
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Book a <strong>Free 15-Minute Strategy Call</strong> with our senior counselors. Choose your plan, receive your payment link on WhatsApp, and get instant access to your verified Option Form portal.
          </p>
        </div>

        {/* Pricing Cards Grid (2 Focused Consultative Plans) */}
        <div className="grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-8 items-stretch">
          
          {/* Plan 1: Counselor-Assisted (MOST POPULAR) */}
          <div className="bg-card rounded-3xl border-2 border-primary p-7 sm:p-8 shadow-xl shadow-primary/10 flex flex-col justify-between relative transform lg:-translate-y-2">
            
            {/* Top Popular Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white text-[11px] font-extrabold uppercase tracking-wider px-4 py-1 rounded-full shadow-md flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>Most Popular for 2026 CAP</span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Standard Option Form Package
                </span>
                <h3 className="text-2xl font-extrabold text-foreground">Counselor-Assisted</h3>
                <p className="text-xs text-muted-foreground">
                  Full multi-round cutoff intelligence + 1-on-1 expert phone consultation before locking your official DTE option form.
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-foreground">₹2,499</span>
                  <span className="text-xs text-muted-foreground line-through">₹5,000</span>
                  <span className="text-[11px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">
                    50% OFF
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">One-time fee • Complete CAP Round 1-3 Support</p>
              </div>

              <div className="pt-4 border-t border-border space-y-2.5 text-xs">
                <p className="font-bold text-foreground">What is included:</p>
                
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>1-on-1 Senior Counselor Phone Call</strong> (Percentile vs Cutoff Strategy)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>Full 300-Choice Option Form Sequencer</strong> (362 Colleges, 2,133 Choices)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>Auto-Freeze Fatal Error Prevention</strong> (Dream / Target / Safe Ratio)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>Official Numbered PDF &amp; CSV Sheet</strong> with 9-digit DTE Choice Codes</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>Pre-Submission Audit &amp; Error Certification</strong> by Senior Counselor</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>ARC Document Scrutiny Checklist</strong> (Caste Validity, NCL, EWS, Income &lt; 8L)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span><strong>Round 1 → Round 2 Betterment Blueprint</strong> (Safe Re-Ordering Guide)</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Book Free Call &amp; Enroll</span>
              </button>
            </div>
          </div>

          {/* Plan 2: Full-Service CAP Mentorship */}
          <div className="bg-card rounded-3xl border border-border p-7 sm:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-accent">
                  End-to-End Handholding
                </span>
                <h3 className="text-2xl font-extrabold text-foreground">Full-Service Mentorship</h3>
                <p className="text-xs text-muted-foreground">
                  Dedicated personal counselor manages document audit, choice list &amp; sits with you live while you fill your DTE option form.
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-foreground">₹4,999</span>
                  <span className="text-xs text-muted-foreground line-through">₹10,000</span>
                  <span className="text-[11px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                    50% OFF
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">All 3 CAP Rounds + Institutional Spot Vacancy Round</p>
              </div>

              <div className="pt-4 border-t border-border space-y-2.5 text-xs">
                <p className="font-bold text-foreground">Everything in Counselor-Assisted, plus:</p>
                
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>1-on-1 Live 1-Hour Video Strategy Session</strong> with Senior Counselor (Screen-Share)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>Counselor Sits with You Live While You Fill the Option Form</strong> (1-on-1 Screen Share • Zero Typo Risk)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>Live Parent OTP Verification Call</strong> during Official Portal Form Locking</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90 font-semibold">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>Dedicated Senior Counselor on Direct WhatsApp &amp; Phone</strong> (Round 1–3)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>ARC Document Rejection &amp; Grievance Rescue</strong> (CVC, NCL, EWS Proforma)</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>Dynamic Hands-on Betterment Re-Ordering</strong> after Round 1 &amp; 2 Allotments</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>Institutional Spot Round (ACAP) Intelligence</strong> &amp; Vacancy Tracking</span>
                </div>
                <div className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span><strong>TFWS &amp; EBC Tuition Fee Waiver &amp; Concession Guidance</strong></span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-accent bg-accent/10 hover:bg-accent/20 border border-accent/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4 text-accent" />
                <span>Book Free Call &amp; Choose Mentorship</span>
              </button>
            </div>
          </div>

        </div>

        {/* Guarantee & Trust Banner */}
        <div className="mt-12 max-w-5xl mx-auto p-5 rounded-2xl bg-card border border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-success shrink-0" />
            <div>
              <p className="font-bold text-foreground">100% Accuracy & Error-Free Choice List Guarantee</p>
              <p className="text-muted-foreground text-[11px]">
                Every choice list is mathematically verified against official State CET Cell PDF closing cutoffs.
              </p>
            </div>
          </div>
          <button 
            onClick={onOpenCounselorModal}
            className="text-xs font-bold text-primary hover:underline shrink-0 cursor-pointer"
          >
            Have questions? Schedule free 15-min call →
          </button>
        </div>

      </div>
    </section>
  );
}
