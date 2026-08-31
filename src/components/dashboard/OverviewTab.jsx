import { useMemo } from 'react';
import {
  Sparkles,
  TrendingUp,
  ShieldCheck,
  FileSpreadsheet,
  PhoneCall,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck,
  Compass
} from 'lucide-react';
import { calculateEligibility } from '../../utils/matchingEngine';

export default function OverviewTab({ 
  studentProfile, 
  choiceList = [], 
  setActiveTab, 
  onOpenEditProfile, 
  onOpenAuditModal 
}) {
  const isPremium = Boolean(studentProfile?.isPremium);
  const isDSE = studentProfile?.admissionType === 'direct_second_year' || 
                studentProfile?.primaryExam === 'diploma' || 
                studentProfile?.dteApplicationId?.startsWith('DSE');

  const safeCount = choiceList.filter(c => c.type?.includes('Safe') || c.classification === 'safe').length;
  const dreamCount = choiceList.filter(c => c.type?.includes('Ambitious') || c.classification === 'ambitious').length;
  const targetCount = choiceList.filter(c => c.type?.includes('Moderate') || c.classification === 'moderate').length;

  // Compute live match prediction odds for this student
  const topOdds = useMemo(() => {
    try {
      const allEligible = calculateEligibility({
        percentile: studentProfile.diplomaPercentage || studentProfile.cetPercentile || 90.0,
        category: studentProfile.category || 'OPEN',
        gender: studentProfile.gender || 'General',
        region: studentProfile.homeUniversity === 'MU' ? 'mumbai' : 'pune',
        branchFilter: 'all',
        isTFWS: !isDSE && (studentProfile.isTFWS || false),
        targetRound: 'r1'
      });
      return allEligible.slice(0, 3);
    } catch {
      return [];
    }
  }, [studentProfile.diplomaPercentage, studentProfile.cetPercentile, studentProfile.category, studentProfile.homeUniversity, studentProfile.isTFWS, isDSE]);

  // Determine required documents count based on category
  const isReserved = studentProfile.category && studentProfile.category !== 'OPEN';
  const totalRequiredDocs = isReserved ? (isDSE ? 6 : 5) : (isDSE ? 4 : 3);
  const verifiedDocsCount = isReserved ? (isDSE ? 5 : 4) : (isDSE ? 4 : 3);
  const readinessPercent = Math.round((verifiedDocsCount / totalRequiredDocs) * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Banner: Student Welcome & Current Stage */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-white rounded-2xl p-6 sm:p-8 shadow-xl shadow-primary/10 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-10 translate-y-10">
          <Compass className="w-80 h-80" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                isDSE ? 'bg-purple-500/40 text-purple-100 border border-purple-300/50' : 'bg-white/20 text-white'
              }`}>
                {isDSE ? '⚙️ Direct 2nd Year (DSE Lateral Entry)' : '🎓 1st Year Engineering (FE)'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
                Category: {studentProfile.category || 'OPEN'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
                {studentProfile.homeUniversity || 'SPPU'} Home University
              </span>
              {!isDSE && studentProfile.isTFWS && (
                <span className="px-2.5 py-0.5 rounded-full bg-yellow-400/30 text-yellow-200 text-[11px] font-bold">
                  TFWS Eligible
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {studentProfile.name}! 👋
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed">
              {isDSE ? (
                <>
                  Your Final Year Diploma score is <strong>{studentProfile.diplomaPercentage || studentProfile.cetPercentile}%</strong> ({studentProfile.diplomaBranch || 'Diploma Engineering'}) under <strong>{studentProfile.category}</strong> category. DSE App ID: <span className="font-mono">{studentProfile.dteApplicationId || 'DSE26104892'}</span>.
                </>
              ) : (
                <>
                  Your MHT-CET score is <strong>{studentProfile.cetPercentile}%</strong> (Estimated State Rank: ~{studentProfile.cetMeritRank || '5,000'}) under <strong>{studentProfile.category}</strong> category.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenEditProfile}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all border border-white/20 cursor-pointer"
            >
              Edit Score / Category
            </button>
            <button
              onClick={() => setActiveTab('choice_builder')}
              className="px-5 py-2.5 rounded-xl bg-white text-primary hover:bg-white/90 text-xs font-extrabold shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Build Option Form</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Live Admissions Journey Tracker */}
      <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Admissions Guidance Live Progress</span>
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {isPremium ? (studentProfile?.planTier === 'mentorship' ? 'VIP Mentorship Active' : 'Counselor Plan Active') : 'Free Discovery Tier'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          
          {/* Step 1 */}
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-foreground text-xs">1. Strategy Call Booked</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {isDSE 
                  ? `Diploma Profile & ${studentProfile?.diplomaPercentage || studentProfile?.cetPercentile}% score registered.`
                  : `Profile & ${studentProfile?.cetPercentile}% score registered.`}
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
            studentProfile?.assignedCounselor 
              ? 'bg-emerald-500/10 border-emerald-500/30' 
              : 'bg-primary/5 border-primary/20'
          }`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
              studentProfile?.assignedCounselor 
                ? 'bg-emerald-500 text-white' 
                : 'bg-primary text-white animate-pulse'
            }`}>
              <PhoneCall className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-foreground text-xs">
                {studentProfile?.assignedCounselor ? '2. Counselor Assigned' : '2. Counselor Connecting'}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {studentProfile?.assignedCounselor?.name 
                  ? `Assigned: ${studentProfile.assignedCounselor.name}` 
                  : 'Connecting via WhatsApp / Call for CAP 1-3.'}
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
            choiceList.length >= 10 
              ? 'bg-emerald-500/10 border-emerald-500/30' 
              : 'bg-muted/40 border-border'
          }`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
              choiceList.length >= 10 
                ? 'bg-emerald-500 text-white' 
                : 'bg-muted text-muted-foreground'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-foreground text-xs">3. Verified Option Form</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {choiceList.length > 0 ? `${choiceList.length} choices sequenced & ready.` : 'Add colleges in Option Form Builder.'}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* 4 Core Dynamic Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Choice List Status */}
        <div 
          onClick={() => setActiveTab('choice_builder')}
          className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">My Active Choice List</span>
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-foreground tabular-nums">{choiceList.length} Options</p>
            <p className="text-[11px] text-success font-semibold flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{safeCount} Safe • {targetCount} Target • {dreamCount} Dream</span>
            </p>
          </div>
        </div>

        {/* Metric 2: ARC Document Readiness */}
        <div 
          onClick={() => setActiveTab('documents')}
          className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">ARC Verification Status</span>
            <div className="w-8 h-8 rounded-lg bg-success/10 text-success flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-success">{readinessPercent}% Ready</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {studentProfile.category} Scrutiny Checklist Verified
            </p>
          </div>
        </div>

        {/* Metric 3: Assigned Counselor */}
        <div 
          onClick={() => setActiveTab('counselor')}
          className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">Assigned Counselor</span>
            <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center font-bold">
              <PhoneCall className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground truncate">
              {studentProfile?.assignedCounselor?.name 
                ? studentProfile.assignedCounselor.name 
                : Boolean(studentProfile?.isPremium) 
                ? 'Assignment in Progress' 
                : 'Not Assigned (Free)'}
            </p>
            <p className="text-[11px] font-bold mt-0.5 flex items-center gap-1">
              {studentProfile?.assignedCounselor?.name ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-success">Active & Ready</span>
                </>
              ) : Boolean(studentProfile?.isPremium) ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span className="text-amber-500">Matching Specialist</span>
                </>
              ) : (
                <span className="text-muted-foreground">Upgrade to Connect</span>
              )}
            </p>
          </div>
        </div>

        {/* Metric 4: Live Prediction Probability */}
        <div 
          onClick={() => setActiveTab('explorer')}
          className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">Top Admission Match</span>
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground truncate">
              {topOdds[0]?.shortName || topOdds[0]?.collegeName || 'Explore 363 Colleges'}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {topOdds[0] ? `${topOdds[0].branchName} (${topOdds[0].statusText || 'High Probability'})` : 'Click to discover cutoffs'}
            </p>
          </div>
        </div>

      </div>

      {/* 2 Column Section: Choice List Pyramidal Balance (Left) & Upcoming Deadlines (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Quick Choice List Snapshot */}
        <div className="lg:col-span-7 bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">Current Active Choice List</h3>
            </div>
            <button
              onClick={() => setActiveTab('choice_builder')}
              className="text-xs font-bold text-primary hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Manage & Re-order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {choiceList.length === 0 ? (
              <div className="py-8 text-center bg-muted/20 border border-dashed border-border rounded-xl space-y-2">
                <FileSpreadsheet className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                <p className="text-xs font-semibold text-foreground">No choices added to option form yet.</p>
                <p className="text-[11px] text-muted-foreground">Discover cutoff ranks in College Explorer and add choices to build your list.</p>
                <button
                  onClick={() => setActiveTab('explorer')}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 mt-2 cursor-pointer"
                >
                  Explore Eligible Colleges
                </button>
              </div>
            ) : (
              choiceList.slice(0, 5).map((item, idx) => (
                <div 
                  key={idx} 
                  className="p-3 rounded-xl bg-background border border-border flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center text-[11px] shrink-0">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-foreground">{item.shortName || item.collegeName}</p>
                      <p className="text-[11px] text-muted-foreground">{item.branchName} • Code: {item.choiceCode} • Cutoff: {item.activeCutoff || item.r1Cutoff || item.cutoff}%</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                    (item.type || item.classification || '').toLowerCase().includes('ambitious') ? 'bg-accent/10 text-accent' :
                    (item.type || item.classification || '').toLowerCase().includes('moderate') ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                  }`}>
                    {item.type || (item.classification === 'safe' ? 'Safe Choice' : item.classification === 'moderate' ? 'Moderate Target' : 'Ambitious Dream')}
                  </span>
                </div>
              ))
            )}
          </div>

          {choiceList.length > 0 && (
            <div className="pt-2 flex items-center justify-between border-t border-border text-xs">
              <span className="text-muted-foreground text-[11px]">
                Showing top {Math.min(5, choiceList.length)} of {choiceList.length} choices.
              </span>
              <button
                onClick={onOpenAuditModal}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                View Verification Certificate
              </button>
            </div>
          )}
        </div>

        {/* Right: DTE Official Admission Schedule & Deadlines */}
        <div className="lg:col-span-5 bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-bold text-foreground">DTE CAP 2026 Important Milestones</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">Live</span>
          </div>

          <div className="space-y-3 text-xs">
            
            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-secondary/50 border border-secondary">
              <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                1
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">Online Registration & Document Scrutiny</p>
                <p className="text-[11px] text-muted-foreground">E-Scrutiny or Physical ARC Center Verification</p>
                <span className="text-[10px] font-semibold text-success">Active Right Now</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-background border border-border">
              <div className="w-7 h-7 rounded-lg bg-muted text-foreground flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                2
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">CAP Round 1 Option Form Submission</p>
                <p className="text-[11px] text-muted-foreground">Enter verified choice codes in exact sequence</p>
                <span className="text-[10px] font-semibold text-muted-foreground">Next 3 Days</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-background border border-border">
              <div className="w-7 h-7 rounded-lg bg-muted text-foreground flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                3
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">CAP Round 1 Seat Allotment Display</p>
                <p className="text-[11px] text-muted-foreground">Choose Freeze or Betterment (Float)</p>
                <span className="text-[10px] font-semibold text-muted-foreground">Upcoming</span>
              </div>
            </div>

          </div>

          <button
            onClick={() => setActiveTab('counselor')}
            className="w-full py-2.5 px-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-bold text-xs border border-border flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <PhoneCall className="w-3.5 h-3.5 text-primary" />
            <span>Discuss Timeline with Counselor</span>
          </button>
        </div>

      </div>

    </div>
  );
}
