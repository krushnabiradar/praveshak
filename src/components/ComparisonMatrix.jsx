
import { Check, X, Sparkles } from 'lucide-react';

export default function ComparisonMatrix() {
  const comparisonData = [
    {
      feature: 'Cost / Pricing',
      diy: 'Free (but high risk of fatal errors)',
      agent: '₹10,000 – ₹25,000+',
      praveshak: '₹2,499 (Option Form) & ₹6,999 (Mentorship)',
      highlight: true
    },
    {
      feature: 'Cutoff Data Source',
      diy: 'Manual 600-page PDF searching',
      agent: 'Personal memory / subjective guesswork',
      praveshak: '1.8L+ Official CET Cell Cutoff rows parsed',
      highlight: false
    },
    {
      feature: 'Category Code Mapping',
      diy: 'Confusing (GOPENS, LOBCH, TFWS)',
      agent: 'Often maps wrong category code',
      praveshak: 'Exact DTE category code engine',
      highlight: false
    },
    {
      feature: 'Choice Order Optimization',
      diy: 'Frequent Auto-Freeze errors',
      agent: 'Generic template list',
      praveshak: '3-Tier Safe/Moderate/Ambitious algorithm',
      highlight: true
    },
    {
      feature: 'Document Verification Alerts',
      diy: 'None (ARC rejection surprise)',
      agent: 'No automated expiry checks',
      praveshak: 'Caste Validity & NCL validity tracker',
      highlight: false
    },
    {
      feature: 'Commercial Bias / Kickbacks',
      diy: 'None',
      agent: 'High (pushes quota in specific private colleges)',
      praveshak: '100% Neutral & Unbiased Data',
      highlight: true
    },
    {
      feature: 'Human Counselor Review',
      diy: 'None',
      agent: 'Yes (unverified credentials)',
      praveshak: 'Yes (Certified DTE-CAP Domain Experts)',
      highlight: false
    },
    {
      feature: 'Category Fee Concession (MahaDBT)',
      diy: 'Manual research / easily miss schemes',
      agent: 'No fee concession modeling',
      praveshak: 'Automated 50–100% MahaDBT Fee & ROI Calculator',
      highlight: true
    },
    {
      feature: 'Audit Log & Timestamped Form',
      diy: 'None',
      agent: 'None',
      praveshak: 'Official DTE Proforma & Verification Stamp',
      highlight: false
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Why Praveshak is 80% Cheaper & 10x More Accurate</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            DIY vs Private Consultants vs Praveshak
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Traditional consultants charge fortune fees because they do manual research. 
            Praveshak uses software for instant data matching, shifting counselor time to focused 1-on-1 strategy calls.
          </p>
        </div>

        {/* Comparison Table Card */}
        <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              
              {/* Header */}
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-5 text-foreground w-1/3">Features & Verification</th>
                  <th className="py-4 px-4 text-muted-foreground w-1/5">Doing It Yourself</th>
                  <th className="py-4 px-4 text-destructive/80 w-1/5">Offline Private Agents</th>
                  <th className="py-4 px-5 text-primary bg-primary/10 w-1/4">Praveshak Platform</th>
                </tr>
              </thead>

              {/* Body */}
              <tbody className="divide-y divide-border text-xs">
                {comparisonData.map((row, idx) => (
                  <tr 
                    key={idx} 
                    className={`transition-colors ${
                      row.highlight ? 'bg-secondary/30' : 'hover:bg-muted/30'
                    }`}
                  >
                    {/* Feature name */}
                    <td className="py-4 px-5 font-semibold text-foreground">
                      {row.feature}
                    </td>

                    {/* DIY */}
                    <td className="py-4 px-4 text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <span className="text-muted-foreground/70">•</span>
                        <span>{row.diy}</span>
                      </div>
                    </td>

                    {/* Offline Agent */}
                    <td className="py-4 px-4 text-foreground/80">
                      <div className="flex items-center gap-1.5 text-destructive">
                        <X className="w-4 h-4 shrink-0" />
                        <span className="text-foreground/80">{row.agent}</span>
                      </div>
                    </td>

                    {/* Praveshak */}
                    <td className="py-4 px-5 bg-primary/5 font-bold text-primary">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span>{row.praveshak}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          {/* Table Footer */}
          <div className="p-4 bg-muted/20 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">
              💡 Praveshak guarantees 100% data transparency with direct links to official State CET Cell PDF sources.
            </span>
            <a
              href="#pricing"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 transition-all shrink-0"
            >
              Compare Plans & Pricing
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
