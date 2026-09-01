
import {
  Compass,
  ShieldCheck,
  Mail,
  Phone
} from 'lucide-react';

export default function Footer({ onOpenCounselorModal, onLaunchAdminDashboard }) {
  return (
    <footer className="bg-card border-t border-border mt-16 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-border">
          
          {/* Col 1: Brand & Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center p-0.5 overflow-hidden shadow-xs">
                <img src="/favicon.png" alt="Praveshak" className="w-full h-full object-contain rounded-lg" />
              </div>
              <span className="text-xl font-bold tracking-tight font-display text-foreground">
                Praveshak
              </span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                CAP 2026
              </span>
            </div>
            
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
              Maharashtra&apos;s premier algorithmic counseling platform for engineering aspirants. Zero Auto-Freeze mistakes, 100% verified cutoff intelligence.
            </p>

            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground pt-1">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span>DPDP Act 2023 Compliant & 256-Bit Encrypted Vault</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#predictor" className="hover:text-primary transition-colors">Cutoff Predictor</a></li>
              <li><a href="#simulator" className="hover:text-primary transition-colors">Choice List Simulator</a></li>
              <li><a href="#trends" className="hover:text-primary transition-colors">Cutoff Shifts (R1→R3)</a></li>
              <li><a href="#documents" className="hover:text-primary transition-colors">ARC Document Vault</a></li>
              <li><a href="#pricing" className="hover:text-primary transition-colors">Counseling Plans</a></li>
            </ul>
          </div>

          {/* Col 3: Top Institutes */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Top Institutes
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#predictor" className="hover:text-primary transition-colors">COEP Tech Univ Pune</a></li>
              <li><a href="#predictor" className="hover:text-primary transition-colors">VJTI Mumbai</a></li>
              <li><a href="#predictor" className="hover:text-primary transition-colors">PICT Pune (CS/IT)</a></li>
              <li><a href="#predictor" className="hover:text-primary transition-colors">SPIT Andheri</a></li>
              <li><a href="#predictor" className="hover:text-primary transition-colors">Walchand Sangli</a></li>
              <li><a href="#predictor" className="hover:text-primary transition-colors">PCCOE Nigdi</a></li>
            </ul>
          </div>

          {/* Col 4: Counselor Support */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Expert Guidance
            </h4>
            <p className="text-xs text-muted-foreground">
              Have doubts regarding Category, TFWS, or Choice ordering? Speak with our admission desk.
            </p>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-primary" />
                <span>admissions@praveshak.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary" />
                <span>+91 91234 56789 (10 AM – 7 PM IST)</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCounselorModal}
              className="mt-2 w-full py-2 px-3 rounded-lg text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-all cursor-pointer text-center"
            >
              Book 1-on-1 Strategy Call
            </button>
          </div>

        </div>

        {/* Legal Disclaimer & Operations Link */}
        <div className="pt-8 space-y-3 text-[11px] text-muted-foreground leading-relaxed">
          <p>
            <strong className="text-foreground">Official CET Cell Disclaimer:</strong> Praveshak is an independent analytics and counseling platform. Data is parsed and modeled from officially published State Common Entrance Test Cell (CET Cell), Maharashtra State seat matrices and cutoff lists. Actual cutoff ranks and percentiles for 2026 may fluctuate depending on total applicants, seat intake revisions, and candidate choice trends.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-border gap-2 text-xs">
            <p>© 2026 Praveshak Intelligence Technologies. All rights reserved.</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onLaunchAdminDashboard}
                className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
              >
                🔐 Admin Console
              </button>
              <span className="text-border">•</span>
              <span>Built for Maharashtra Aspirants</span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
