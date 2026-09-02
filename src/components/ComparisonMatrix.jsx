import { Check, X, Sparkles, Shield, ArrowRight } from 'lucide-react';

export default function ComparisonMatrix() {
  const pillars = [
    {
      title: 'Doing It Yourself',
      subtitle: 'High Stress & Risk of Mistakes',
      price: 'Free, but high risk',
      badge: 'Manual Method',
      badgeColor: 'bg-muted text-muted-foreground border-border',
      features: [
        { label: '600+ page PDF manual scanning', positive: false },
        { label: 'High risk of Auto-Freeze on Option #1', positive: false },
        { label: 'Confusing category codes (GOPENS, LOBCH)', positive: false },
        { label: 'No cutoff drop intelligence for R2 / R3', positive: false },
        { label: 'Zero human counselor review', positive: false }
      ]
    },
    {
      title: 'Offline Private Agents',
      subtitle: 'Expensive & Commercial Bias',
      price: '₹10,000 – ₹25,000+',
      badge: 'Traditional Agents',
      badgeColor: 'bg-destructive/10 text-destructive border-destructive/20',
      features: [
        { label: 'Exorbitant consultancy charges', positive: false },
        { label: 'Subjective memory & guesswork', positive: false },
        { label: 'Often pushes quota seats in private colleges', positive: false },
        { label: 'No live simulation software', positive: false },
        { label: 'Unverified counselor credentials', positive: false }
      ]
    },
    {
      title: 'Praveshak Platform',
      subtitle: 'Official Data + Certified Experts',
      price: 'Starting ₹2,499 (80% Less)',
      badge: 'Recommended Smart Way',
      badgeColor: 'bg-primary/15 text-primary border-primary/30 font-bold',
      highlighted: true,
      features: [
        { label: '1.8L+ Official CET Cell cutoffs indexed', positive: true },
        { label: 'Algorithmic Safe / Target / Ambitious tagging', positive: true },
        { label: 'Choice order optimizer (prevents auto-freeze)', positive: true },
        { label: 'Multi-round (CAP 1 to 3) drop prediction', positive: true },
        { label: '1-on-1 strategy review with certified counselors', positive: true }
      ]
    }
  ];

  return (
    <section className="py-16 md:py-20 bg-background relative border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Smart Counseling vs Traditional Guesswork</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Why Praveshak is 10x More Accurate
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            We replace manual PDF searching with algorithmic data precision, offering expert counseling at 80% lower cost.
          </p>
        </div>

        {/* 3 Pillar Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {pillars.map((pillar, idx) => (
            <div
              key={idx}
              className={`rounded-3xl border p-6 sm:p-7 flex flex-col justify-between transition-all ${
                pillar.highlighted
                  ? 'bg-card border-primary/50 shadow-xl shadow-primary/5 ring-2 ring-primary/20 relative'
                  : 'bg-muted/15 border-border shadow-xs'
              }`}
            >
              {pillar.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-0.5 rounded-full bg-primary text-white text-[11px] font-bold shadow-md">
                  ✨ Best Value & Safety
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <span className={`inline-flex items-center text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-md border ${pillar.badgeColor}`}>
                    {pillar.badge}
                  </span>
                  <h3 className="text-xl font-bold text-foreground mt-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {pillar.subtitle}
                  </p>
                </div>

                <div className="py-3 border-y border-border/80">
                  <span className="text-xs text-muted-foreground">Typical Cost:</span>
                  <p className={`text-base font-extrabold ${pillar.highlighted ? 'text-primary' : 'text-foreground'}`}>
                    {pillar.price}
                  </p>
                </div>

                {/* Features List */}
                <ul className="space-y-2.5 text-xs">
                  {pillar.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5">
                      {feat.positive ? (
                        <div className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-destructive/15 text-destructive flex items-center justify-center shrink-0 mt-0.5">
                          <X className="w-3 h-3" />
                        </div>
                      )}
                      <span className={feat.positive ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                        {feat.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {pillar.highlighted && (
                <div className="pt-6 mt-6 border-t border-border">
                  <a
                    href="#pricing"
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-primary hover:bg-primary/90 shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>View Transparent Plans</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
