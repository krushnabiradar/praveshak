import {
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  GraduationCap,
  CheckCircle2,
  Star,
  Award,
  Sparkles,
  Search,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function Hero({ onQuickPredict }) {
  const handleHeroSubmit = (e) => {
    if (e) e.preventDefault();
    if (onQuickPredict) {
      onQuickPredict({
        percentile: '95.0',
        category: 'OPEN',
        branch: 'all'
      });
    } else {
      const el = document.getElementById('predictor');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative pt-10 pb-16 md:pt-16 md:pb-24 overflow-hidden hero-gradient">
      
      {/* Dynamic Ambient Background Glow Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-150 h-87.5 bg-primary/15 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute top-1/4 -left-20 w-95 h-95 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-105 h-105 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Central Container */}
        <div className="text-center space-y-8 max-w-5xl mx-auto">
          
          {/* 1. Top Badge Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold shadow-xs hover:bg-primary/15 transition-colors">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="tracking-wide">Official Maharashtra DTE CAP 2026 Admissions Engine</span>
            <ChevronRight className="w-3.5 h-3.5 text-primary/70" />
          </div>

          {/* 2. Main Title */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight text-foreground leading-tight sm:leading-[1.18]">
              <span className="block sm:whitespace-nowrap">
                Stop Guessing Your <span className="text-gradient">CAP Choice List.</span>
              </span>
              <span className="block sm:whitespace-nowrap">
                Secure Your Dream Seat.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed font-normal">
              Analyze <strong>1.8 Lakh+ official round cutoffs</strong> across COEP, VJTI, PICT &amp; 350+ Maharashtra engineering institutes. Prevent fatal Auto-Freeze risks with verified 3-tier CAP intelligence.
            </p>
          </div>

          {/* 4. Feature Badges / Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-4xl mx-auto pt-2">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border/80 text-left shadow-2xs hover:border-primary/40 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">Auto Tagging</p>
                <p className="text-[11px] text-muted-foreground truncate">Safe, Target &amp; Dream</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border/80 text-left shadow-2xs hover:border-primary/40 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">Round Shift Modeling</p>
                <p className="text-[11px] text-muted-foreground truncate">Round 1, 2 &amp; 3 Cutoff Drops</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-card border border-border/80 text-left shadow-2xs hover:border-primary/40 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">Auto-Freeze Guard</p>
                <p className="text-[11px] text-muted-foreground truncate">Eliminate CAP Rule Mistakes</p>
              </div>
            </div>
          </div>

          {/* 5. Social Proof Trust Bar */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-muted-foreground">
            <div className="flex -space-x-2">
              {['🎓', '👨‍💻', '👩‍🔬', '🚀'].map((item, idx) => (
                <div key={idx} className="w-7 h-7 rounded-full bg-card border-2 border-background flex items-center justify-center text-[11px] shadow-2xs">
                  {item}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <span className="font-bold text-foreground text-xs">4.9/5 Rating</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">Trusted by 24,000+ Maharashtra Aspirants</span>
            </div>
          </div>

        </div>

        {/* 6. Bottom Trust Metric Bento Grid */}
        <div className="mt-14 pt-8 border-t border-border grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border text-left space-y-1.5 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-foreground tabular-nums pt-1">1.8 Lakh+</p>
            <p className="text-xs text-muted-foreground font-medium">Official Cutoff Rows</p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border text-left space-y-1.5 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-foreground tabular-nums pt-1">350+ Institutes</p>
            <p className="text-xs text-muted-foreground font-medium">COEP, VJTI, PICT, SPIT</p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border text-left space-y-1.5 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-foreground tabular-nums pt-1">3 CAP Rounds</p>
            <p className="text-xs text-muted-foreground font-medium">Cutoff Shift Modeling</p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border text-left space-y-1.5 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-foreground tabular-nums pt-1">100% Verified</p>
            <p className="text-xs text-muted-foreground font-medium">DTE Algorithmic Rules</p>
          </div>
        </div>

      </div>
    </section>
  );
}
