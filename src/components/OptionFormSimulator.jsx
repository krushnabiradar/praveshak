import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
  RefreshCw
} from 'lucide-react';

export default function OptionFormSimulator() {
  const [selectedScenario, setSelectedScenario] = useState('mistake');

  return (
    <section id="simulator" className="py-16 md:py-24 bg-muted/40 relative border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-xs font-semibold mb-3">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>High Stakes CAP Strategy</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Why Choice List Order Can Make or Break Your Seat
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Maharashtra DTE-CAP seat allotment software runs strict algorithmic logic. 
            A single misordered preference can permanently lock you out of better colleges.
          </p>
        </div>

        {/* Interactive Scenario Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-card border border-border shadow-sm">
            <button
              onClick={() => setSelectedScenario('mistake')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedScenario === 'mistake'
                  ? 'bg-destructive text-destructive-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <XCircle className="w-4 h-4" />
              <span>Common Fatal Mistake</span>
            </button>
            <button
              onClick={() => setSelectedScenario('correct')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedScenario === 'correct'
                  ? 'bg-success text-success-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Praveshak Optimized Strategy</span>
            </button>
          </div>
        </div>

        {/* Comparison Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Simulated Option Form */}
          <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-muted text-foreground">
                  Student CET: 98.40% (OPEN)
                </span>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                selectedScenario === 'mistake' 
                  ? 'bg-destructive/15 text-destructive border border-destructive/30' 
                  : 'bg-success/15 text-success border border-success/30'
              }`}>
                {selectedScenario === 'mistake' ? '❌ Dangerous Choice List' : '✅ 3-Tier Pyramidal List'}
              </span>
            </div>

            {/* List options simulation */}
            <div className="space-y-2.5 text-xs">
              {selectedScenario === 'mistake' ? (
                <>
                  <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-destructive">Choice #1</span>
                        <span className="font-semibold text-foreground">Local Private College (IT)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Cutoff: 88.20% (Student score: 98.40%)</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-destructive text-white uppercase">
                        Auto-Frozen!
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center justify-between opacity-50">
                    <div>
                      <span className="font-bold text-muted-foreground">Choice #2</span>
                      <span className="font-medium text-muted-foreground ml-2">COEP Pune (E&TC) - 99.1%</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">Ignored</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center justify-between opacity-50">
                    <div>
                      <span className="font-bold text-muted-foreground">Choice #3</span>
                      <span className="font-medium text-muted-foreground ml-2">PICT Pune (CS) - 99.4%</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">Ignored</span>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/40 border border-border flex items-center justify-between opacity-50">
                    <div>
                      <span className="font-bold text-muted-foreground">Choice #4</span>
                      <span className="font-medium text-muted-foreground ml-2">PCCOE Pune (CS) - 98.2%</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">Ignored</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-accent">Choice #1</span>
                        <span className="font-semibold text-foreground">COEP Pune (CS / E&TC)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Ambitious Dream Option (Cutoff: 99.2%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accent/20 text-accent">
                      Tier 1: Dream
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-accent">Choice #2</span>
                        <span className="font-semibold text-foreground">PICT Pune (CS)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Ambitious (Cutoff: 99.4%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accent/20 text-accent">
                      Tier 1: Dream
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-warning/10 border border-warning/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-warning-foreground">Choice #3</span>
                        <span className="font-semibold text-foreground">PCCOE Pune (CS)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Realistic Target (Cutoff: 98.2%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-warning/20 text-warning-foreground">
                      Tier 2: Target
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-success/10 border border-success/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-success">Choice #4-8</span>
                        <span className="font-semibold text-foreground">VIT / Walchand / DJSCE (IT)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Guaranteed Safety Net (Cutoff: 96.5% - 97.5%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/20 text-success">
                      Tier 3: Safe
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Outcome Callout */}
            <div className={`p-4 rounded-xl text-xs space-y-1 ${
              selectedScenario === 'mistake'
                ? 'bg-destructive/10 border border-destructive/30 text-destructive-foreground'
                : 'bg-success/10 border border-success/30 text-success-foreground'
            }`}>
              <div className="flex items-center gap-2 font-bold">
                {selectedScenario === 'mistake' ? (
                  <>
                    <Lock className="w-4 h-4 text-destructive" />
                    <span className="text-destructive font-bold">Disastrous Outcome:</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 text-success" />
                    <span className="text-success font-bold">Winning Strategy Outcome:</span>
                  </>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {selectedScenario === 'mistake'
                  ? 'Because Choice #1 was matched in Round 1, the DTE system executes AUTO-FREEZE. The student is FORCED to take the 88% college and permanently disqualified from Round 2 and Round 3 for COEP, PICT, or PCCOE!'
                  : 'Student gets allotted a safe Tier-2 college in Round 1, chooses "NOT-FREEZE / BETTERMENT", retains the seat safely, and moves to Round 2 & 3 where they upgrade to a Tier-1 Dream Seat!'}
              </p>
            </div>

          </div>

          {/* Right Column: 3 Golden Rules of CAP Option Form */}
          <div className="lg:col-span-6 space-y-5">
            <h3 className="text-xl sm:text-2xl font-bold text-foreground">
              The 3 Golden Rules Built into Praveshak
            </h3>

            <div className="space-y-4">
              
              <div className="p-4 rounded-xl bg-card border border-border flex items-start gap-3.5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Choice #1 is Sacred (Never put a safe college at #1)
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Under DTE CAP rules, allotment of Preference 1 triggers automatic freeze. You cannot apply for betterment. Praveshak strictly warns if your #1 choice has a cutoff lower than your score.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border flex items-start gap-3.5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Strict Monotonic Preference Ordering
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Higher preference numbers (e.g. Choice #10) must never be a college you prefer less than a lower number (e.g. Choice #15). Our list builder prevents inverted preference traps.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border flex items-start gap-3.5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-success/10 text-success font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Multi-Round Seat Matrix & Vacancy Cushioning
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Round 2 and Round 3 see major cutoff shifts as IIT/NIT-bound students vacate state seats. Praveshak automatically builds the optimal mix of Ambitious, Target, and Safety colleges.
                  </p>
                </div>
              </div>

            </div>

            <div className="pt-2">
              <a
                href="#predictor"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-md transition-all cursor-pointer"
              >
                <span>Build Your Safe 3-Tier Choice List Now</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
