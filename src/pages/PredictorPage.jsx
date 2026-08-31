import { useEffect } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  PhoneCall,
  AlertCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import InteractivePredictor from '../components/InteractivePredictor';
import { updateUrlNavigation } from '../utils/urlRouter';

export default function PredictorPage({
  initialFilters,
  onBackToHome,
  onOpenCounselorModal,
  onOpenAuthModal,
  onUnlockInPortal,
  onLaunchDashboard,
  onLaunchCounselorDashboard,
  onLaunchAdminDashboard,
  studentProfile,
  onNavigateSection
}) {
  useEffect(() => {
    updateUrlNavigation('predictor');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      {/* 1. Unified Global Navbar */}
      <Navbar 
        onOpenCounselorModal={onOpenCounselorModal}
        onLaunchDashboard={onLaunchDashboard}
        onLaunchCounselorDashboard={onLaunchCounselorDashboard}
        onLaunchAdminDashboard={onLaunchAdminDashboard}
        onLaunchPredictor={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onOpenAuthModal={onOpenAuthModal}
        studentProfile={studentProfile}
        onBackToHome={onBackToHome}
        onNavigateSection={onNavigateSection}
        currentView="predictor"
      />

      {/* 2. Main Predictor Workspace Area */}
      <main className="flex-1 pt-4 sm:pt-6 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Predictive Disclaimer Banner (F1 Audit Finding) */}
          <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3 items-start shadow-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
              <p className="font-bold">
                MHT-CET CAP Admissions Decision Support & Predictive Tool
              </p>
              <p className="leading-relaxed opacity-90">
                Predictions are calculated from official <strong>Maharashtra DTE CAP Cutoff matrices (2025-26)</strong> and do not guarantee admission. Actual allocations in the upcoming 2026-27 round depend on real-time candidate merit ranks, verified seat matrix capacities, and government reservation policies. This platform is independent and not affiliated with the State CET Cell.
              </p>
            </div>
          </div>

          {/* Core Interactive Predictor Tool */}
          <InteractivePredictor
            initialFilters={initialFilters}
            onOpenCounselorModal={onOpenCounselorModal}
            onUnlockInPortal={onUnlockInPortal}
          />

          {/* Bottom Conversion Card */}
          <div className="mt-12 bg-linear-to-br from-card via-card to-primary/5 p-6 sm:p-8 rounded-3xl border border-border shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Automated 300-Choice Form Generator</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-foreground">
                Ready to Lock These Choices in Your Official DTE Form?
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-xl">
                Open the Student Portal to sequence your 300 preferences with the Auto-Balancer algorithm, run fatal Auto-Freeze risk analysis, and download official PDF preference sheets.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={onLaunchDashboard}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-extrabold text-sm text-white bg-primary hover:bg-primary/90 shadow-md hover:shadow-glow transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Open Student Dashboard</span>
              </button>
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-xs text-foreground bg-secondary hover:bg-secondary/80 border border-border transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5 text-primary" />
                <span>1-on-1 Counselor Call</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* 3. Simple Footer */}
      <footer className="bg-card border-t border-border py-6 mt-12 text-center text-xs text-muted-foreground space-y-1">
        <p className="font-semibold text-foreground">
          Praveshak &mdash; State CET Cell Maharashtra CAP Admissions Intelligence Platform
        </p>
        <p className="text-[11px]">
          Cutoff predictions are derived from official DTE Maharashtra multi-round CAP archives. All trademarks belong to respective institutes.
        </p>
      </footer>
    </div>
  );
}
