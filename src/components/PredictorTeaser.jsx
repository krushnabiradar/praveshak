import { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  MapPin,
  TrendingUp,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export default function PredictorTeaser({ onLaunchPredictor, onQuickPredict }) {
  const [percentile, setPercentile] = useState('95.5');
  const [category, setCategory] = useState('OPEN');
  const [branch, setBranch] = useState('cs');

  const handleLaunch = (e) => {
    if (e) e.preventDefault();
    if (onQuickPredict) {
      onQuickPredict({ percentile, category, branch });
    }
    if (onLaunchPredictor) {
      onLaunchPredictor();
    }
  };

  return (
    <section id="predictor" className="py-16 sm:py-20 bg-muted/20 relative overflow-hidden border-y border-border/50">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dedicated MHT-CET 2026 Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Predict Your Eligible Maharashtra Engineering Colleges
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Enter your score to calculate real-time cutoff probabilities across Pune (COEP, PICT, PCCOE, VIT), Mumbai (VJTI, SPIT, DJ Sanghvi), and all 11 Maharashtra university divisions.
          </p>
        </div>

        {/* Interactive Teaser Launch Card */}
        <div className="max-w-4xl mx-auto bg-card rounded-3xl border border-border/80 shadow-xl overflow-hidden backdrop-blur-sm">
          
          {/* Top Quick Control Bar */}
          <div className="p-6 sm:p-8 bg-gradient-to-br from-card via-card to-primary/5 border-b border-border/60">
            <form onSubmit={handleLaunch} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              
              {/* Percentile Input */}
              <div className="sm:col-span-4 space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center justify-between">
                  <span>MHT-CET Percentile:</span>
                  <span className="text-primary font-mono font-black">{percentile}%</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max="100"
                    value={percentile}
                    onChange={(e) => setPercentile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                    placeholder="95.50"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-muted-foreground font-mono font-bold">%ile</span>
                </div>
              </div>

              {/* Category */}
              <div className="sm:col-span-3 space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  Category:
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-xs cursor-pointer"
                >
                  <option value="OPEN">OPEN / General</option>
                  <option value="OBC">OBC (Non-Creamy)</option>
                  <option value="EWS">EWS (10% Quota)</option>
                  <option value="TFWS">TFWS (Tuition Free)</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="SEBC">SEBC (Socially & Ed)</option>
                  <option value="NT1">NT-1 / VJ-DT</option>
                  <option value="NT2">NT-2 (NT-C)</option>
                  <option value="NT3">NT-3 (NT-D)</option>
                </select>
              </div>

              {/* Target Branch */}
              <div className="sm:col-span-3 space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  Target Branch:
                </label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-xs cursor-pointer"
                >
                  <option value="cs">Computer / IT / Software</option>
                  <option value="aids">AI / Data Science / ML</option>
                  <option value="entc">Electronics & Telecomm (ENTC)</option>
                  <option value="mech">Mechanical / Robotics</option>
                  <option value="civil">Civil & Infrastructure</option>
                  <option value="electrical">Electrical Engineering</option>
                  <option value="all">All Engineering Branches</option>
                </select>
              </div>

              {/* Launch Predictor Button */}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-3.5 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all cursor-pointer flex items-center justify-center gap-1.5 group"
                >
                  <span>Predict</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

            </form>
          </div>

          {/* Feature Highlights Grid */}
          <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-card/60">
            
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span>363 Colleges & 2,133 Options</span>
              </div>
              <p className="text-[11px] text-muted-foreground pl-8">
                Covers every autonomous, government, and private college under SPPU, MU, SUK, DBAMU & BATU.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <span>Sub-District Geographic Lock</span>
              </div>
              <p className="text-[11px] text-muted-foreground pl-8">
                Target Pune & PCMC specifically while isolating Nashik and Ahmednagar institutes.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <span>Round 1–3 Drop Intelligence</span>
              </div>
              <p className="text-[11px] text-muted-foreground pl-8">
                Identifies safe, moderate, and ambitious targets based on historical CAP round movements.
              </p>
            </div>

          </div>

          {/* Bottom Action Footer */}
          <div className="p-4 sm:p-6 bg-muted/40 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Free Instant Access &bull; Official State CET Cell Data</span>
            </div>

            <button
              type="button"
              onClick={handleLaunch}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-sm hover:shadow-glow transition-all cursor-pointer group"
            >
              <span>Open Dedicated Predictor Page</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
