import { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

export default function Hero({ onQuickPredict }) {
  const [quickPercentile, setQuickPercentile] = useState('94.5');
  const [quickCategory, setQuickCategory] = useState('OPEN');
  const [quickBranch, setQuickBranch] = useState('cs');

  const handleHeroSubmit = (e) => {
    if (e) e.preventDefault();
    if (onQuickPredict) {
      onQuickPredict({
        percentile: quickPercentile,
        category: quickCategory,
        branch: quickBranch
      });
    }
  };

  return (
    <section className="relative pt-8 pb-16 md:pt-14 md:pb-24 overflow-hidden hero-gradient">
      {/* Background Subtle Accent Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-10 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Core Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Official Data Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-primary/20 text-xs font-semibold shadow-sm animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>Official Maharashtra State CET Cell 2024–2026 Cutoffs & Seat Matrix</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.15]">
              Stop Guessing Your <br className="hidden sm:inline" />
              <span className="text-gradient">CAP Choice List.</span> <br />
              Secure Your Best Engineering Seat.
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Every year, thousands of Maharashtra students lose dream seats at COEP, VJTI, PICT, and PCCOE due to choice-code ordering blunders. 
              <strong className="text-foreground font-semibold"> Praveshak</strong> combines 1.8 Lakh+ official round cutoffs with certified counselor review — at <strong>80% lower cost</strong> than private agents.
            </p>

            {/* Key Value Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground/90 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Automatic <strong>Safe / Moderate / Ambitious</strong> tags</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground/90 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Round 1, 2 & 3 cutoff drop intelligence</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground/90 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Exact DTE Category mapping (GOPENS, LOBCH, TFWS)</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground/90 font-medium">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Optional 1-on-1 human counselor verification</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
              <button
                type="button"
                onClick={handleHeroSubmit}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-sm text-white bg-primary hover:bg-primary/90 shadow-lg hover:shadow-glow transition-all cursor-pointer group"
              >
                <span>Find My Eligible Colleges Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#simulator"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-foreground bg-card hover:bg-muted border border-border transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-primary" />
                <span>Explore Choice List Simulator</span>
              </a>
            </div>

            {/* Social Trust Bar */}
            <div className="pt-4 flex items-center gap-6 border-t border-border/80 text-xs text-muted-foreground">
              <div className="flex -space-x-2">
                {['👨‍🎓', '👩‍🎓', '👨‍💻', '👩‍💻'].map((emoji, idx) => (
                  <div key={idx} className="w-7 h-7 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs shadow-sm">
                    {emoji}
                  </div>
                ))}
              </div>
              <div>
                <p className="font-semibold text-foreground">Trusted by 24,000+ Aspirants</p>
                <p className="text-[11px]">Covering SPPU Pune, Mumbai MU, DBATU & 350+ Institutes</p>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Interactive Predictor Card */}
          <div className="lg:col-span-5">
            <div className="relative">
              
              {/* Floating Decorative Badges */}
              <div className="absolute -top-4 -right-4 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass shadow-lg border border-primary/20 animate-float text-xs font-semibold text-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
                <span>COEP Cutoff: 99.88% (R1)</span>
              </div>

              <div className="absolute -bottom-4 -left-4 z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass shadow-lg border border-accent/20 text-xs font-semibold text-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <span>Round 2 Cutoff Drops: ~1.2%</span>
              </div>

              {/* Main Quick Check Widget Card */}
              <div className="bg-card rounded-2xl border border-border/80 p-6 sm:p-7 shadow-xl shadow-primary/5 relative">
                
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      ⚡
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-foreground">Instant College Check</h2>
                      <p className="text-xs text-muted-foreground">Estimate your top options in 5 seconds</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground">
                    Free v1.0
                  </span>
                </div>

                <form onSubmit={handleHeroSubmit} className="space-y-4 pt-4">
                  
                  {/* Percentile Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        Your MHT-CET Percentile
                      </label>
                      <span className="text-xs font-bold text-primary tabular-nums">
                        {quickPercentile}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="50"
                        max="99.99"
                        step="0.05"
                        value={quickPercentile}
                        onChange={(e) => setQuickPercentile(e.target.value)}
                        className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={quickPercentile}
                        onChange={(e) => setQuickPercentile(e.target.value)}
                        className="w-20 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-background text-foreground text-center"
                      />
                    </div>
                  </div>

                  {/* Category Selection */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1">
                        Category
                      </label>
                      <select
                        value={quickCategory}
                        onChange={(e) => setQuickCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                      >
                        <option value="OPEN">OPEN / General</option>
                        <option value="OBC">OBC</option>
                        <option value="EWS">EWS (10% Quota)</option>
                        <option value="SC">SC</option>
                        <option value="ST">ST</option>
                        <option value="NT1">NT-1 (NT-B)</option>
                        <option value="NT2">NT-2 (NT-C)</option>
                        <option value="NT3">NT-3 (NT-D)</option>
                        <option value="VJ_DT">VJ / DT</option>
                        <option value="SEBC">SEBC</option>
                        <option value="TFWS">TFWS (Tuition Waiver)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1">
                        Target Branch
                      </label>
                      <select
                        value={quickBranch}
                        onChange={(e) => setQuickBranch(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                      >
                        <option value="all">All Branches</option>
                        <option value="cs">Computer Engg (CS/CSE)</option>
                        <option value="it">Information Tech (IT)</option>
                        <option value="aids">AI & Data Science (AI/DS)</option>
                        <option value="entc">Electronics (E&TC)</option>
                        <option value="mech">Mechanical Engg</option>
                      </select>
                    </div>
                  </div>

                  {/* Micro Preview of Matched Colleges */}
                  <div className="p-3 rounded-xl bg-muted/60 border border-border/80 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                      Live Match Simulation
                    </p>
                    <div className="space-y-1.5 text-xs">
                      {parseFloat(quickPercentile) >= 99.0 ? (
                        <>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">COEP Pune / VJTI Mumbai</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/15 text-success">
                              🟢 Safe / Moderate
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">PICT Pune CS / SPIT</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/15 text-success">
                              🟢 Safe (99.65%)
                            </span>
                          </div>
                        </>
                      ) : parseFloat(quickPercentile) >= 95.0 ? (
                        <>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">PCCOE Pune / VIT Pune</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/15 text-success">
                              🟢 Safe Choice
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">Walchand Sangli / DJSCE</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-warning/15 text-warning">
                              🟡 Moderate (R2/R3)
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">GEC Aurangabad / KBTCOE</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/15 text-success">
                              🟢 Safe Choice
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-1.5 rounded-lg bg-card border border-border">
                            <span className="font-semibold text-foreground">RCOEM Nagpur / MIT AOE</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-warning/15 text-warning">
                              🟡 Moderate
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>View Full Personalized College List (350+ Institutes)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-center text-muted-foreground">
                    🔒 No phone number required to view initial results. 100% Free.
                  </p>

                </form>

              </div>
            </div>
          </div>

        </div>

        {/* Bottom Trust Statistics Strip */}
        <div className="mt-14 pt-8 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">1,82,400+</p>
              <p className="text-xs text-muted-foreground">Official Cutoff Rows Indexed</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">350+ Colleges</p>
              <p className="text-xs text-muted-foreground">Across SPPU, MU, DBATU & SUK</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">3 CAP Rounds</p>
              <p className="text-xs text-muted-foreground">Cutoff Drop & Vacancy Modeling</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-foreground tabular-nums">80% Cheaper</p>
              <p className="text-xs text-muted-foreground">Than Offline Private Agents</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
