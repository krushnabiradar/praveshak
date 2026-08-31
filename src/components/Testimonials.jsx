
import { Star, Sparkles } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      name: 'Aditya Kulkarni',
      role: 'Admitted to PICT Pune (Computer Engineering)',
      percentile: '99.58% MHT-CET',
      category: 'OPEN • Pune Domicile',
      quote: 'I was confused between VJTI IT and PICT CS. Praveshak showed me the multi-round cutoff drop and advised me on the right choice list order so I did not lose my betterment opportunity. Saved ₹15,000 that local agents were asking!',
      rating: 5
    },
    {
      name: 'Snehal Patil',
      role: 'Admitted to PCCOE Pune (AI & Data Science)',
      percentile: '97.45% MHT-CET',
      category: 'OBC (LOBCH) • Nashik',
      quote: 'The category mapping is brilliant. As a female OBC student, it automatically verified both LOBCH and GOBCS seat codes for Round 1 & Round 2. The counselor video call gave my parents total peace of mind.',
      rating: 5
    },
    {
      name: 'Rohan Deshmukh',
      role: 'Admitted to Walchand College of Engineering, Sangli',
      percentile: '98.85% MHT-CET',
      category: 'EWS Quota • Marathwada',
      quote: 'The Document Vault warned me 2 weeks in advance that my Income certificate needed the Tahsildar seal for EWS eligibility. Without Praveshak, I would have faced rejection at the ARC scrutiny center!',
      rating: 5
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Success Stories</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Trusted by 24,000+ Maharashtra Students & Parents
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            See how data-driven option form planning helped students secure their best possible college in DTE-CAP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-card rounded-2xl border border-border p-6 sm:p-7 shadow-md hover:shadow-lg transition-all flex flex-col justify-between relative"
            >
              <div className="space-y-4">
                {/* Rating stars */}
                <div className="flex items-center gap-1 text-warning">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-warning" />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-border flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{t.name}</h3>
                  <p className="text-xs font-semibold text-primary">{t.role}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{t.category}</p>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-secondary text-secondary-foreground">
                  {t.percentile}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
