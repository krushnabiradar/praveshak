import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  ExternalLink,
  Target,
  Compass
} from 'lucide-react';

export default function PredictorTeaser({ onLaunchPredictor }) {
  const sampleMatches = [
    {
      type: 'ambitious',
      tag: 'Ambitious (Dream Reach)',
      tagColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      college: 'COEP Technological University, Pune',
      branch: 'Computer Engineering (Autonomous)',
      cutoff: '99.45%',
      insight: 'Rank in top 3 choices to catch potential Round 2 / 3 vacancy drops.'
    },
    {
      type: 'target',
      tag: 'Target (High Probability)',
      tagColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      college: 'PICT Pune (SCTR Pune Institute of CS)',
      branch: 'Information Technology (IT)',
      cutoff: '96.20%',
      insight: 'Strong match for 95–97% percentile band across GOPENS & TFWS seats.'
    },
    {
      type: 'safe',
      tag: 'Safe (Guaranteed Safety Net)',
      tagColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
      college: 'Pimpri Chinchwad College of Engg (PCCOE)',
      branch: 'Computer Engineering',
      cutoff: '93.80%',
      insight: 'Excellent backup to ensure you never leave Round 1 without a confirmed seat.'
    }
  ];

  return (
    <section id="predictor" className="py-16 sm:py-20 bg-muted/20 relative overflow-hidden border-y border-border/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart 3-Tier Recommendation Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            How Praveshak Categorizes Your Choices
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Our algorithmic engine analyzes 3 years of closing cutoffs to divide your options into risk-managed tiers.
          </p>
        </div>

        {/* 3 Visual Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {sampleMatches.map((item, idx) => (
            <div
              key={idx}
              className="bg-card rounded-2xl border border-border p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full border ${item.tagColor}`}>
                  {item.tag}
                </span>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground leading-snug">
                    {item.college}
                  </h3>
                  <p className="text-xs text-primary font-semibold">
                    {item.branch}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-border space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Historical Cutoff:</span>
                  <span className="font-mono font-bold text-foreground">{item.cutoff}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {item.insight}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Big Action Box */}
        <div className="bg-gradient-to-r from-primary/10 via-card to-accent/10 rounded-2xl sm:rounded-3xl border border-border p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold text-foreground">
              Ready to see all eligible colleges for your exact score?
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Filter by Pune, Mumbai, autonomous status, TFWS waiver, and category quotas.
            </p>
          </div>

          <button
            type="button"
            onClick={onLaunchPredictor}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm text-white bg-primary hover:bg-primary/90 shadow-lg hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 group"
          >
            <span>Launch Full College Predictor</span>
            <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
}

