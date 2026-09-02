import { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  GraduationCap,
  Search,
  CheckCircle2,
  Sliders,
  Star,
  Flame,
  Award
} from 'lucide-react';

export default function Hero({ onQuickPredict }) {
  const [quickPercentile, setQuickPercentile] = useState(95.5);
  const [quickCategory, setQuickCategory] = useState('OPEN');
  const [quickBranch, setQuickBranch] = useState('cs');

  const handleHeroSubmit = (e) => {
    if (e) e.preventDefault();
    if (onQuickPredict) {
      onQuickPredict({
        percentile: String(quickPercentile),
        category: quickCategory,
        branch: quickBranch
      });
    }
  };

  // Dynamic live micro-match calculation based on current slider
  const getMicroMatches = () => {
    const p = parseFloat(quickPercentile);
    if (p >= 99.0) {
      return [
        { name: 'COEP Technological University', branch: 'Computer Engg', status: 'Safe / Moderate', cutoff: '99.45%', tag: 'safe' },
        { name: 'VJTI Mumbai', branch: 'Information Tech', status: 'Safe', cutoff: '99.20%', tag: 'safe' }
      ];
    } else if (p >= 96.0) {
      return [
        { name: 'PICT Pune', branch: 'Information Tech', status: 'Target Match', cutoff: '96.40%', tag: 'target' },
        { name: 'SPIT Mumbai', branch: 'Computer Science', status: 'Ambitious (R2)', cutoff: '97.20%', tag: 'ambitious' }
      ];
    } else if (p >= 90.0) {
      return [
        { name: 'PCCOE Pune', branch: 'Computer Engg', status: 'Safe Choice', cutoff: '92.80%', tag: 'safe' },
        { name: 'VIT Pune', branch: 'AI & Data Science', status: 'Target Match', cutoff: '94.10%', tag: 'target' }
      ];
    } else {
      return [
        { name: 'MIT AOE Pune', branch: 'Computer Engg', status: 'Safe Choice', cutoff: '85.50%', tag: 'safe' },
        { name: 'DJSCE Mumbai', branch: 'Electronics & TC', status: 'Target (R2)', cutoff: '88.30%', tag: 'target' }
      ];
    }
  };

  const matches = getMicroMatches();

  return (
    <section className="relative pt-6 pb-16 md:pt-12 md:pb-24 overflow-hidden hero-gradient">
      {/* Dynamic Ambient Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-10 right-10 w-[500px] h-[500px] bg-primary/12 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute top-1/3 -left-20 w-[450px] h-[450px] bg-accent/12 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 right-1/3 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-left">
            
            {/* Top Official Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold shadow-xs">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span>Official Maharashtra State CET Cell 2024–2026 Engine</span>
            </div>

            {/* Main Title */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-foreground leading-[1.12]">
                Stop Guessing Your <br />
                <span className="text-gradient">CAP Choice List.</span> <br />
                Secure Your Dream Seat.
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Analyze 1.8 Lakh+ official round cutoffs across COEP, VJTI, PICT & 350+ Maharashtra colleges. Prevent fatal Auto-Freeze errors with smart 3-tier intelligence.
              </p>
            </div>

            {/* 3 Key Feature Chips */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-semibold text-foreground/90 shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Auto Safe / Target / Ambitious Tags</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-semibold text-foreground/90 shadow-xs">
                <TrendingUp className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Round 1, 2 & 3 Drop Modeling</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-semibold text-foreground/90 shadow-xs">
                <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>DTE Category Mapping (TFWS, GOPENS)</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleHeroSubmit}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm text-white bg-primary hover:bg-primary/90 shadow-lg hover:shadow-glow transition-all cursor-pointer group"
              >
                <span>Find Eligible Colleges</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#simulator"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm text-foreground bg-card hover:bg-muted/80 border border-border shadow-xs transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-primary" />
                <span>Choice Order Simulator</span>
              </a>
            </div>

            {/* Social Trust Bar */}
            <div className="pt-4 flex items-center gap-4 border-t border-border/80 text-xs text-muted-foreground">
              <div className="flex -space-x-2">
                {['🎓', '👨‍💻', '👩‍🔬', '🚀'].map((item, idx) => (
                  <div key={idx} className="w-8 h-8 rounded-full bg-card border-2 border-background flex items-center justify-center text-xs shadow-xs">
                    {item}
                  </div>
                ))}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="text-[11px] font-bold text-foreground ml-1">4.9/5 Rating</span>
                </div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  Trusted by 24,000+ Maharashtra Engineering Aspirants
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Live Simulation Glass Card */}
          <div className="lg:col-span-5 relative">
            
            {/* Floating Live Badge 1 */}
            <div className="absolute -top-3 -right-2 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl glass shadow-lg border border-primary/20 animate-float text-xs font-bold text-foreground">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>COEP Cutoff: 99.45%</span>
            </div>

            {/* Floating Live Badge 2 */}
            <div className="absolute -bottom-3 -left-3 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl glass shadow-lg border border-accent/20 text-xs font-bold text-foreground">
              <Flame className="w-3.5 h-3.5 text-accent" />
              <span>Round 2 Drop: ~0.85%</span>
            </div>

            {/* Main Interactive Stage Box */}
            <div className="bg-card/95 backdrop-blur-md rounded-3xl border border-border/90 p-5 sm:p-6 shadow-2xl shadow-primary/10 space-y-4">
              
              {/* Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    ⚡
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-foreground">
                      Live Cutoff Estimator
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Drag slider to test instant college fit
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Live Engine
                </span>
              </div>

              {/* Percentile Slider Control */}
              <div className="space-y-2 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-foreground flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-primary" />
                    MHT-CET Percentile:
                  </span>
                  <span className="font-mono font-black text-primary text-base tabular-nums bg-primary/10 px-2.5 py-0.5 rounded-lg border border-primary/20">
                    {Number(quickPercentile).toFixed(2)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="60"
                  max="99.95"
                  step="0.05"
                  value={quickPercentile}
                  onChange={(e) => setQuickPercentile(parseFloat(e.target.value))}
                  className="w-full h-2.5 bg-muted rounded-lg accent-primary cursor-pointer"
                />

                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                  <span>60.00%</span>
                  <span>80.00%</span>
                  <span>95.00%</span>
                  <span>99.95%</span>
                </div>
              </div>

              {/* Category & Branch Selectors */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-foreground">Category</label>
                  <select
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
                  >
                    <option value="OPEN">OPEN (General)</option>
                    <option value="OBC">OBC</option>
                    <option value="EWS">EWS (10% Quota)</option>
                    <option value="TFWS">TFWS (Fee Waiver)</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="SEBC">SEBC</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-foreground">Branch</label>
                  <select
                    value={quickBranch}
                    onChange={(e) => setQuickBranch(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
                  >
                    <option value="cs">CS / Computer Engg</option>
                    <option value="it">Information Tech</option>
                    <option value="aids">AI & Data Science</option>
                    <option value="entc">Electronics (E&TC)</option>
                    <option value="all">All Branches</option>
                  </select>
                </div>
              </div>

              {/* Live Matched Preview Cards */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-accent" />
                    Instant Matches
                  </span>
                  <span>Est. Closing</span>
                </div>

                <div className="space-y-1.5">
                  {matches.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-background border border-border flex items-center justify-between gap-2 shadow-2xs hover:border-primary/40 transition-colors"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-foreground leading-tight">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-medium">
                          {item.branch}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs font-bold text-primary block">
                          {item.cutoff}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          item.tag === 'safe'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : item.tag === 'target'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="button"
                onClick={handleHeroSubmit}
                className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <span>View Full List with All 350+ Colleges</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </div>

          </div>

        </div>

        {/* Bottom Trust Bento Grid */}
        <div className="mt-14 pt-8 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-card border border-border text-left space-y-1 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-foreground tabular-nums pt-1">1.8 Lakh+</p>
            <p className="text-xs text-muted-foreground font-medium">Official Cutoff Rows</p>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border text-left space-y-1 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-foreground tabular-nums pt-1">350+ Institutes</p>
            <p className="text-xs text-muted-foreground font-medium">SPPU, MU, DBATU, SUK</p>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border text-left space-y-1 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-foreground tabular-nums pt-1">3 CAP Rounds</p>
            <p className="text-xs text-muted-foreground font-medium">Cutoff Shift Modeling</p>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border text-left space-y-1 shadow-xs hover:border-primary/40 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-foreground tabular-nums pt-1">100% Verified</p>
            <p className="text-xs text-muted-foreground font-medium">DTE Algorithmic Rules</p>
          </div>
        </div>

      </div>
    </section>
  );
}


