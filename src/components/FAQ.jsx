import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: 'How does Praveshak calculate Safe, Moderate, and Ambitious colleges?',
      a: 'We map your exact MHT-CET percentile against official closing cutoffs from prior years for your specific category code (e.g. GOPENS, LOBCH, GSCS, TFWS). A college where your score is +1.0% to +10% above cutoff is tagged Safe. Options within ±1.8% are Moderate, and choices 2% to 4.5% above your score are Ambitious stretches that may unlock in Round 2 or Round 3.'
    },
    {
      q: 'What is the difference between Home University (HU) and Other than Home University (OHU)?',
      a: 'In Maharashtra state CAP, 70% of seats in non-autonomous affiliated colleges are reserved for students who passed Class 12 within that university jurisdiction (e.g., Pune district for SPPU). 30% are open for OHU (Other Home University) candidates. State-level autonomous institutes (COEP, VJTI, SPIT, Walchand, PCCOE) admit 100% seats at the Maharashtra State Level (SL).'
    },
    {
      q: 'What is the TFWS (Tuition Fee Waiver Scheme) and how does it work?',
      a: 'TFWS provides 100% tuition fee waiver for meritorious candidates whose total family annual income is strictly less than ₹8.00 Lakhs. 5% extra supernumerary seats are allotted per branch. TFWS has a separate 9-digit Choice Code ending with "T" (e.g., 600624511T for COEP CS). Cutoffs for TFWS are usually 0.5%–1.5% higher than general open cutoffs.'
    },
    {
      q: 'What happens if I get allotted my Preference #1 in Round 1?',
      a: 'Under DTE CAP rules, if you are allotted your Preference #1 choice in Round 1, your seat is AUTO-FROZEN. You MUST pay the seat acceptance fee and confirm admission. You are permanently barred from participating in CAP Round 2 and Round 3. This is why you must NEVER put a backup/safe college at Option #1.'
    },
    {
      q: 'What is "Float / Not-Freeze / Betterment" in Round 1 and Round 2?',
      a: 'If you are allotted any option from Preference #2 to #300, you have the option to choose "Not-Freeze / Betterment". You accept the allotted seat by paying ₹1,000 seat acceptance fee (guaranteeing you won\'t be left empty-handed) and participate in Round 2 or 3 for a higher preference. If you get a higher option in Round 2, your previous seat is automatically cancelled and the new seat is awarded.'
    },
    {
      q: 'Which documents are mandatory at the ARC Scrutiny Center for category students?',
      a: 'Category candidates (SC, ST, VJ/DT, NT, OBC, SBC, SEBC) must produce: (1) Caste Certificate, (2) Caste Validity Certificate (CVC) or Scrutiny receipt, and (3) Non-Creamy Layer (NCL) Certificate valid up to March 31, 2027 (for OBC/VJ/NT/SEBC). If CVC/NCL is missing, you are demoted to OPEN category.'
    }
  ];

  return (
    <section id="faqs" className="py-16 md:py-24 bg-background relative border-t border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions? We Have Answers</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Frequently Asked Questions (MHT-CET CAP 2026)
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Clear, jargon-free explanations of Maharashtra engineering counseling rules.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-card rounded-2xl border border-border overflow-hidden transition-all shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors"
                >
                  <span className="font-bold text-sm sm:text-base text-foreground">
                    {faq.q}
                  </span>
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 text-muted-foreground">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3 bg-muted/10 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
