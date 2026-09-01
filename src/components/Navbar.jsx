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
  const [language, setLanguage] = useState('EN');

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
      
      {/* 1. Top Announcement Notification Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-1.5 px-3 sm:px-6 font-medium flex items-center justify-between gap-2 border-b border-primary/20">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="bg-white/20 text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider shrink-0">
            MHT-CET 2026 Live
          </span>
          <span className="truncate text-[11px] sm:text-xs">
            State CET Cell CAP Admissions Open. 362 Verified Colleges & 2,133 Choice Codes Indexed.
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 text-[11px]">
          <button
            type="button"
            onClick={() => onOpenAuthModal && onOpenAuthModal('student')}
            className="font-bold text-white bg-white/20 hover:bg-white/30 px-3 py-0.5 rounded-full cursor-pointer flex items-center gap-1.5 text-[11px] shadow-xs transition-all"
            title="Sign In to Praveshak"
          >
            <LogIn className="w-3 h-3" />
            <span>Sign In to Portal</span>
          </button>
        </div>
      </div>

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
                  {language === 'EN' ? 'Engineering Admissions Engine' : 'इंजिनिअरिंग प्रवेश सल्लागार'}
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
                <span>{language === 'EN' ? 'Predictor' : 'प्रिडिक्टर'}</span>
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('simulator')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {language === 'EN' ? 'Option Form' : 'ऑप्शन फॉर्म'}
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('trends')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {language === 'EN' ? 'Cutoffs' : 'कटऑफ्स'}
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('documents')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {language === 'EN' ? 'Documents' : 'कागदपत्रे'}
              </button>
              <button 
                type="button"
                onClick={() => handleSectionClick('pricing')}
                className="text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                {language === 'EN' ? 'Pricing' : 'प्लॅन्स'}
              </button>
            </nav>

            {/* Right Action buttons */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              
              {/* Language Switcher */}
              <button 
                type="button"
                onClick={() => setLanguage(l => l === 'EN' ? 'MR' : 'EN')}
                className="px-2 py-1.5 text-[11px] font-bold rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border cursor-pointer"
                title="Toggle Language"
              >
                {language === 'EN' ? '🇮🇳 मराठी' : '🇬🇧 EN'}
              </button>

              {/* Sign In / Login Button */}
              <button
                type="button"
                onClick={() => onOpenAuthModal && onOpenAuthModal('student')}
                className="px-3 py-1.5 text-xs font-bold rounded-xl text-foreground bg-secondary hover:bg-secondary/80 border border-border flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-primary" />
                <span>Sign In</span>
              </button>

              {/* Counselor Call / Enroll CTA */}
              <button 
                type="button"
                onClick={onOpenCounselorModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl text-white bg-primary hover:bg-primary/90 shadow-sm hover:shadow-glow transition-all cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{language === 'EN' ? 'Enroll & Book Call' : 'प्रवेश घ्या'}</span>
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
