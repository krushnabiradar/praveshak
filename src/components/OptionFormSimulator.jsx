import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function OptionFormSimulator() {
  const [selectedScenario, setSelectedScenario] = useState('mistake');

  return (
    <section id="simulator" className="py-16 md:py-20 bg-muted/40 relative border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-xs font-semibold mb-3">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>High Stakes CAP Logic</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Why Choice Order Makes or Breaks Your Seat
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
            A single misordered preference can trigger an accidental <strong>Auto-Freeze</strong>, locking you out of top colleges.
          </p>
        </div>

        {/* Interactive Scenario Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1 rounded-2xl bg-card border border-border shadow-xs">
            <button
              onClick={() => setSelectedScenario('mistake')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedScenario === 'mistake'
                  ? 'bg-destructive text-destructive-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <XCircle className="w-4 h-4" />
              <span>Common Fatal Mistake</span>
            </button>
            <button
              onClick={() => setSelectedScenario('correct')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedScenario === 'correct'
                  ? 'bg-success text-success-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Praveshak 3-Tier Strategy</span>
            </button>
          </div>
        </div>

        {/* Comparison Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Simulated Option Form */}
          <div className="lg:col-span-6 bg-card rounded-2xl sm:rounded-3xl border border-border p-5 sm:p-6 shadow-md space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-muted text-foreground">
                Score: 98.40% (OPEN)
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                selectedScenario === 'mistake' 
                  ? 'bg-destructive/15 text-destructive border border-destructive/30' 
                  : 'bg-success/15 text-success border border-success/30'
              }`}>
                {selectedScenario === 'mistake' ? '❌ Dangerous Preference List' : '✅ 3-Tier Pyramidal List'}
              </span>
            </div>

            {/* List options simulation */}
            <div className="space-y-2 text-xs">
              {selectedScenario === 'mistake' ? (
                <>
                  <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-destructive">Choice #1</span>
                        <span className="font-semibold text-foreground">Local Private College (IT)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Cutoff: 88.20% &bull; Student CET: 98.40%</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-destructive text-white uppercase">
                      Auto-Frozen!
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-muted/30 border border-border flex items-center justify-between opacity-50">
                    <span className="font-medium text-muted-foreground">Choice #2: COEP Pune (E&TC) &bull; 99.1%</span>
                    <span className="text-[10px] text-muted-foreground font-mono">Ignored</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-muted/30 border border-border flex items-center justify-between opacity-50">
                    <span className="font-medium text-muted-foreground">Choice #3: PICT Pune (CS) &bull; 99.4%</span>
                    <span className="text-[10px] text-muted-foreground font-mono">Ignored</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-blue-600 dark:text-blue-400">Choice #1–2</span>
                        <span className="font-semibold text-foreground">COEP / PICT (CS & IT)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Ambitious Dream Tier (Cutoff: 99.2% - 99.6%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-600 dark:text-blue-400">
                      Tier 1: Dream
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-amber-600 dark:text-amber-400">Choice #3–5</span>
                        <span className="font-semibold text-foreground">PCCOE / VIT Pune (CS)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Realistic High Match (Cutoff: 98.2%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400">
                      Tier 2: Target
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">Choice #6–10</span>
                        <span className="font-semibold text-foreground">Walchand / DJSCE / MIT (IT)</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Guaranteed Safety Net (Cutoff: 96.5%)</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      Tier 3: Safe
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Outcome Callout */}
            <div className={`p-3.5 rounded-xl text-xs space-y-1 ${
              selectedScenario === 'mistake'
                ? 'bg-destructive/10 border border-destructive/30'
                : 'bg-success/10 border border-success/30'
            }`}>
              <div className="flex items-center gap-2 font-bold">
                {selectedScenario === 'mistake' ? (
                  <>
                    <Lock className="w-4 h-4 text-destructive" />
                    <span className="text-destructive font-bold">Auto-Freeze Trap:</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 text-success" />
                    <span className="text-success font-bold">Safe Betterment Strategy:</span>
                  </>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {selectedScenario === 'mistake'
                  ? 'Allotment at Preference #1 automatically freezes your admission. You cannot participate in Round 2 or 3 for COEP or PICT!'
                  : 'Candidate safely secures a Tier-2 seat in Round 1, selects "Betterment / Not-Freeze", and upgrades to a Dream college in Round 2!'}
              </p>
            </div>

          </div>

          {/* Right Column: 3 Golden Rules */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-foreground">
              3 Golden Rules Built into Praveshak
            </h3>

            <div className="space-y-3">
              
              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-start gap-3 shadow-xs">
                <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-0.5 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Choice #1 is Sacred
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Never put a safe backup at Preference #1. Praveshak automatically flags choices where cutoff is below your score.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-start gap-3 shadow-xs">
                <div className="w-7 h-7 rounded-lg bg-accent/10 text-accent font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-0.5 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Strict Monotonic Preference Ordering
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Your preferred choices must always appear higher in the list to prevent inverted allotment traps.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-start gap-3 shadow-xs">
                <div className="w-7 h-7 rounded-lg bg-success/10 text-success font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-0.5 text-xs">
                  <h4 className="text-sm font-bold text-foreground">
                    Round 2 & 3 Vacancy Cushioning
                  </h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Account for IIT/NIT cutoff drops by balancing Ambitious, Target, and Safety colleges.
                  </p>
                </div>
              </div>

            </div>

            <div className="pt-2">
              <a
                href="#predictor"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-md transition-all"
              >
                <span>Build Optimized Choice List</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

