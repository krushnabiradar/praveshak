import { useState, useEffect } from 'react';
import {
  Compass,
  Sparkles,
  Menu,
  X,
  PhoneCall,
  LogIn
} from 'lucide-react';

export default function Navbar({ 
  onOpenCounselorModal, 
  onLaunchDashboard, 
  onLaunchCounselorDashboard, 
  onLaunchAdminDashboard,
  onLaunchPredictor,
  onOpenAuthModal,
  studentProfile,
  onBackToHome,
  onNavigateSection,
  currentView = 'landing'
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSectionClick = (sectionId) => {
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.hash = `#${sectionId}`;
      }
    }
  };

  const handleLogoClick = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm">
      

      {/* 2. Main Navigation Bar */}
      <div className={`transition-all duration-200 ${
        isScrolled 
          ? 'bg-card/95 backdrop-blur-md py-2.5 border-b border-border shadow-md' 
          : 'bg-card/90 backdrop-blur-sm py-3 border-b border-border/60'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            
            {/* Brand Logo */}
            <button 
              type="button"
              onClick={handleLogoClick}
              className="flex items-center gap-2.5 group shrink-0 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center p-0.5 overflow-hidden shadow-xs group-hover:scale-105 transition-transform">
                <img src="/favicon.png" alt="Praveshak Emblem" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-extrabold tracking-tight font-display text-foreground">
                    Praveshak
                  </span>
                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                    CAP 2026
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground -mt-0.5 leading-none">
                  Engineering Admissions Engine
                </p>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold">
              <button 
                type="button"
                onClick={onLaunchPredictor}
                className={`transition-all flex items-center gap-1 cursor-pointer font-semibold ${
                  currentView === 'predictor'
                    ? 'text-primary font-bold bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/25 shadow-2xs'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                <span>Predictor</span>
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('simulator')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Option Form
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('trends')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Cutoffs
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('documents')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Documents
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('pricing')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Pricing
              </button>
            </nav>

            {/* Right Action buttons */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {/* Sign In / Login Button */}
              <button
                type="button"
                onClick={() => onOpenAuthModal && onOpenAuthModal('student')}
                className="px-3.5 py-1.5 text-xs font-bold rounded-xl text-foreground bg-secondary hover:bg-secondary/80 border border-border flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-primary" />
                <span>Sign In</span>
              </button>

              {/* Counselor Call / Enroll CTA */}
              <button 
                type="button"
                onClick={onOpenCounselorModal}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-xl text-white bg-primary hover:bg-primary/90 shadow-sm hover:shadow-glow transition-all cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Enroll & Book Call</span>
              </button>
            </div>

            {/* Mobile / Tablet Header Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <button 
                type="button"
                onClick={() => onOpenAuthModal && onOpenAuthModal('student')}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center gap-1 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded-lg text-foreground hover:bg-muted cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>

          {/* Mobile Dropdown */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 p-4 rounded-2xl bg-card border border-border shadow-xl space-y-3 animate-fade-in-up">
              <button 
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenAuthModal && onOpenAuthModal('student'); }}
                className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-primary text-white flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Portal</span>
              </button>

              <div className="space-y-1 text-xs font-semibold">
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onLaunchPredictor && onLaunchPredictor(); }}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 cursor-pointer ${
                    currentView === 'predictor' ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-foreground'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span>Live Predictor</span>
                </button>
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); handleSectionClick('simulator'); }}
                  className="w-full text-left block px-3 py-2 rounded-lg hover:bg-muted text-foreground cursor-pointer"
                >
                  Option Form Simulator
                </button>
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); handleSectionClick('trends'); }}
                  className="w-full text-left block px-3 py-2 rounded-lg hover:bg-muted text-foreground cursor-pointer"
                >
                  Cutoff Trends
                </button>
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); handleSectionClick('documents'); }}
                  className="w-full text-left block px-3 py-2 rounded-lg hover:bg-muted text-foreground cursor-pointer"
                >
                  Document Vault
                </button>
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); handleSectionClick('pricing'); }}
                  className="w-full text-left block px-3 py-2 rounded-lg hover:bg-muted text-foreground cursor-pointer"
                >
                  Pricing & Plans
                </button>
              </div>
              
              <div className="pt-2 border-t border-border flex flex-col gap-2">
                <button 
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onOpenCounselorModal(); }}
                  className="w-full py-2.5 px-4 text-xs font-bold rounded-xl text-white bg-primary text-center flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Book Free Strategy Call</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
