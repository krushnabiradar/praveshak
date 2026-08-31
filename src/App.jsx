import {
  useState,
  useEffect,
  Suspense,
  lazy
} from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PredictorTeaser from './components/PredictorTeaser';
import OptionFormSimulator from './components/OptionFormSimulator';
import CutoffTrendsExplorer from './components/CutoffTrendsExplorer';
import ComparisonMatrix from './components/ComparisonMatrix';
import DocumentVaultPreview from './components/DocumentVaultPreview';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import { Lock } from 'lucide-react';

// Code-split dynamic views and modals
const DashboardLayout = lazy(() => import('./components/dashboard/DashboardLayout'));
const CounselorDashboard = lazy(() => import('./components/counselor/CounselorDashboard'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const PredictorPage = lazy(() => import('./pages/PredictorPage'));
const AuthModal = lazy(() => import('./components/auth/AuthModal'));

const LoadingFallback = ({ title = 'Loading Workspace...' }) => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4 py-20">
    <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center shadow-xs">
      <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
    <p className="text-xs text-muted-foreground font-medium animate-pulse">{title}</p>
  </div>
);

// Zustand Atomic Stores
import { useAuthStore } from './store/useAuthStore';
import { useStudentProfileStore } from './store/useStudentProfileStore';
import { useOptionFormStore } from './store/useOptionFormStore';
import { getUrlNavigationState, updateUrlNavigation } from './utils/urlRouter';

export default function App() {
  const { 
    currentUser, 
    isCheckingAuth, 
    viewMode, 
    setViewMode, 
    setCurrentUser,
    restoreSession, 
    logout 
  } = useAuthStore();

  const { 
    profile: studentProfile, 
    updateProfile, 
    setProfileFromUser 
  } = useStudentProfileStore();

  const { 
    choices: choiceList, 
    addChoice, 
    removeChoice, 
    reorderChoices 
  } = useOptionFormStore();

  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    mode: 'signin'
  });

  // Restore authenticated session from httpOnly cookie on mount
  useEffect(() => {
    restoreSession().then(user => {
      if (user) {
        setProfileFromUser(user);
      }
    });

    const handlePopState = () => {
      const { view } = getUrlNavigationState();
      if (view) {
        setViewMode(view);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [restoreSession, setProfileFromUser, setViewMode]);

  const [initialPredictorFilters, setInitialPredictorFilters] = useState({
    percentile: '97.85',
    category: 'OBC',
    branch: 'all'
  });

  const handleHeroQuickPredict = (filters) => {
    if (filters) {
      setInitialPredictorFilters(filters);
    }
    updateUrlNavigation('predictor');
    setViewMode('predictor');
  };

  const handleOpenAuthModal = (mode = 'signin') => {
    setAuthModalState({
      isOpen: true,
      mode
    });
  };

  const handleCloseAuthModal = () => {
    setAuthModalState(prev => ({ ...prev, isOpen: false }));
  };

  const handleSuccessLogin = ({ role, user, token }) => {
    handleCloseAuthModal();
    if (user) {
      // Persist to localStorage for session restore on refresh
      try {
        localStorage.setItem('praveshak_user', JSON.stringify(user));
        if (token) localStorage.setItem('praveshak_token', token);
      } catch (e) {}
      setCurrentUser(user);
      setProfileFromUser(user);
    }
    const targetView = role === 'admin' ? 'admin' : role === 'counselor' ? 'counselor' : 'dashboard';
    setViewMode(targetView);
  };

  const handleUnlockInPortal = (filters) => {
    if (filters) {
      updateProfile({
        cetPercentile: parseFloat(filters.percentile) || studentProfile.cetPercentile,
        category: filters.category || studentProfile.category
      });
    }
    handleOpenAuthModal('strategy_call');
  };

  const handleBackToHome = () => {
    updateUrlNavigation('landing');
    setViewMode('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId) => {
    if (viewMode !== 'landing') {
      updateUrlNavigation('landing');
      setViewMode('landing');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLaunchDashboard = () => {
    if (!currentUser) {
      handleOpenAuthModal('student');
    } else {
      updateUrlNavigation('dashboard');
      setViewMode('dashboard');
    }
  };

  const handleLaunchCounselorDashboard = () => {
    if (!currentUser || (currentUser.role !== 'counselor' && currentUser.role !== 'admin')) {
      handleOpenAuthModal('counselor');
    } else {
      updateUrlNavigation('counselor');
      setViewMode('counselor');
    }
  };

  const handleLaunchAdminDashboard = () => {
    if (!currentUser || currentUser.role !== 'admin') {
      handleOpenAuthModal('admin');
    } else {
      updateUrlNavigation('admin');
      setViewMode('admin');
    }
  };

  // Prevent flash of landing page while verifying session cookie
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4 font-sans selection:bg-primary/20">
        <div className="relative flex items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center animate-pulse shadow-sm">
            <div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-extrabold text-foreground tracking-tight">Praveshak DTE Admissions Portal</p>
          <p className="text-xs text-muted-foreground font-medium">Restoring secure session...</p>
        </div>
      </div>
    );
  }

  // If in Admin Dashboard View (Guarded)
  if (viewMode === 'admin') {
    if (!currentUser || currentUser.role !== 'admin') {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
          <div className="w-16 h-16 rounded-3xl bg-destructive/10 text-destructive flex items-center justify-center shadow-md">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="text-xl font-extrabold text-foreground">Admin Access Restricted</h2>
            <p className="text-xs text-muted-foreground">
              Please sign in with authorized Super Administrator credentials to access this operations console.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => handleOpenAuthModal('admin')}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              Sign In as Admin
            </button>
            <button
              onClick={handleBackToHome}
              className="px-5 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border cursor-pointer transition-all"
            >
              Back to Home
            </button>
          </div>
          {authModalState.isOpen && (
            <Suspense fallback={null}>
              <AuthModal
                isOpen={authModalState.isOpen}
                initialMode={authModalState.mode}
                onClose={handleCloseAuthModal}
                onSuccessLogin={handleSuccessLogin}
              />
            </Suspense>
          )}
        </div>
      );
    }

    return (
      <Suspense fallback={<LoadingFallback title="Loading Super Admin Operations Console..." />}>
        <AdminDashboard
          currentUser={currentUser}
          onExitAdminDashboard={logout}
        />
      </Suspense>
    );
  }

  // If in Student Dashboard View (Guarded)
  if (viewMode === 'dashboard') {
    if (!currentUser) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center shadow-md">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="text-xl font-extrabold text-foreground">Sign In Required to Access Portal</h2>
            <p className="text-xs text-muted-foreground">
              Please sign in with your mobile number or enroll in a plan to access your personalized 300-choice option form and counselor desk.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => handleOpenAuthModal('student')}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-extrabold shadow-md hover:shadow-glow cursor-pointer transition-all"
            >
              Sign In / Book Strategy Call
            </button>
            <button
              onClick={handleBackToHome}
              className="px-5 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border cursor-pointer transition-all"
            >
              Back to Home
            </button>
          </div>
          {authModalState.isOpen && (
            <Suspense fallback={null}>
              <AuthModal
                isOpen={authModalState.isOpen}
                initialMode={authModalState.mode}
                onClose={handleCloseAuthModal}
                onSuccessLogin={handleSuccessLogin}
                defaultPercentile={initialPredictorFilters.percentile}
              />
            </Suspense>
          )}
        </div>
      );
    }

    return (
      <Suspense fallback={<LoadingFallback title="Loading Student Admissions Portal..." />}>
        <DashboardLayout
          currentUser={currentUser}
          studentProfile={studentProfile}
          onUpdateStudentProfile={updateProfile}
          choiceList={choiceList}
          onAddToChoiceList={addChoice}
          onRemoveFromChoiceList={removeChoice}
          onReorderChoiceList={reorderChoices}
          onExitDashboard={logout}
        />
      </Suspense>
    );
  }

  // If in Counselor Workspace View (Guarded)
  if (viewMode === 'counselor') {
    if (!currentUser || (currentUser.role !== 'counselor' && currentUser.role !== 'admin')) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center shadow-md">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="text-xl font-extrabold text-foreground">Counselor Workspace Restricted</h2>
            <p className="text-xs text-muted-foreground">
              Please sign in with verified counselor credentials to access the tele-counseling desk and student CRM.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => handleOpenAuthModal('counselor')}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              Sign In as Counselor
            </button>
            <button
              onClick={handleBackToHome}
              className="px-5 py-3 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border cursor-pointer transition-all"
            >
              Back to Home
            </button>
          </div>
          {authModalState.isOpen && (
            <Suspense fallback={null}>
              <AuthModal
                isOpen={authModalState.isOpen}
                initialMode={authModalState.mode}
                onClose={handleCloseAuthModal}
                onSuccessLogin={handleSuccessLogin}
              />
            </Suspense>
          )}
        </div>
      );
    }

    return (
      <Suspense fallback={<LoadingFallback title="Loading Certified Counselor Workspace..." />}>
        <CounselorDashboard
          currentUser={currentUser}
          onExitCounselorDashboard={logout}
        />
      </Suspense>
    );
  }

  // If in Dedicated Predictor View
  if (viewMode === 'predictor') {
    return (
      <Suspense fallback={<LoadingFallback title="Loading MHT-CET Predictor Engine..." />}>
        <PredictorPage
          initialFilters={initialPredictorFilters}
          onBackToHome={handleBackToHome}
          onOpenCounselorModal={() => handleOpenAuthModal('strategy_call')}
          onOpenAuthModal={handleOpenAuthModal}
          onUnlockInPortal={handleUnlockInPortal}
          onLaunchDashboard={handleLaunchDashboard}
          onLaunchCounselorDashboard={handleLaunchCounselorDashboard}
          onLaunchAdminDashboard={handleLaunchAdminDashboard}
          studentProfile={studentProfile}
          onNavigateSection={handleNavigateSection}
        />
        {/* Auth / Strategy Call Modal */}
        {authModalState.isOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authModalState.isOpen}
              initialMode={authModalState.mode}
              onClose={handleCloseAuthModal}
              onSuccessLogin={handleSuccessLogin}
              defaultPercentile={initialPredictorFilters.percentile}
            />
          </Suspense>
        )}
      </Suspense>
    );
  }

  // Otherwise render Public Landing Page
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      
      {/* Unified Navigation with integrated top announcement bar */}
      <Navbar 
        onOpenCounselorModal={() => handleOpenAuthModal('strategy_call')}
        onLaunchDashboard={handleLaunchDashboard}
        onLaunchCounselorDashboard={handleLaunchCounselorDashboard}
        onLaunchAdminDashboard={handleLaunchAdminDashboard}
        onLaunchPredictor={() => {
          updateUrlNavigation('predictor');
          setViewMode('predictor');
        }}
        onOpenAuthModal={() => handleOpenAuthModal('signin')}
        studentProfile={studentProfile}
        onBackToHome={handleBackToHome}
        onNavigateSection={handleNavigateSection}
        currentView="landing"
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section with Quick Predictor Teaser */}
        <Hero onQuickPredict={handleHeroQuickPredict} />

        {/* Flagship Feature: Teaser Predictor with Direct Gateway to Dedicated Predictor Page */}
        <PredictorTeaser 
          onLaunchPredictor={() => {
            updateUrlNavigation('predictor');
            setViewMode('predictor');
          }}
          onQuickPredict={handleHeroQuickPredict}
        />

        {/* High Stakes Choice Ordering Simulator */}
        <OptionFormSimulator />

        {/* Multi-Round Cutoff & Vacancy Shift Trends */}
        <CutoffTrendsExplorer />

        {/* DIY vs Offline Consultant vs Praveshak Comparison */}
        <ComparisonMatrix />

        {/* Document Readiness & ARC Scrutiny Vault */}
        <DocumentVaultPreview 
          onOpenCounselorModal={() => handleOpenAuthModal('strategy_call')}
        />

        {/* Transparent Pricing Plans (Fee Collection) */}
        <Pricing 
          onOpenCounselorModal={() => handleOpenAuthModal('strategy_call')}
        />

        {/* Student & Parent Testimonials */}
        <Testimonials />

        {/* Comprehensive FAQs */}
        <FAQ />
      </main>

      {/* Footer with DPDP Act & Legal Disclaimers */}
      <Footer 
        onOpenCounselorModal={() => handleOpenAuthModal('strategy_call')} 
        onLaunchAdminDashboard={() => setViewMode('admin')}
      />

      {/* Unified Auth & Strategy Call Modal */}
      {authModalState.isOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={authModalState.isOpen}
            onClose={handleCloseAuthModal}
            onSuccessLogin={handleSuccessLogin}
            initialMode={authModalState.mode}
            defaultPercentile={initialPredictorFilters.percentile}
          />
        </Suspense>
      )}

    </div>
  );
}
