import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Search,
  FileSpreadsheet,
  FolderLock,
  PhoneCall,
  LogOut,
  User,
  Menu,
  X,
  Sparkles,
  BadgeCheck,
  Crown
} from 'lucide-react';
import OverviewTab from './OverviewTab';
import CollegeExplorerTab from './CollegeExplorerTab';
import ChoiceListBuilderTab from './ChoiceListBuilderTab';
import CandidateProfileTab from './CandidateProfileTab';
import DocumentVaultTab from './DocumentVaultTab';
import CounselorRoomTab from './CounselorRoomTab';
import EditProfileModal from './EditProfileModal';
import DteOptionFormPdfModal from './DteOptionFormPdfModal';
import UpgradePlanModal from './UpgradePlanModal';
import { getUrlNavigationState, updateUrlNavigation } from '../../utils/urlRouter';
import { authAPI } from '../../api/apiClient';

export default function DashboardLayout({ 
  studentProfile, 
  onUpdateStudentProfile, 
  choiceList, 
  onAddToChoiceList, 
  onRemoveFromChoiceList, 
  onReorderChoiceList, 
  onExitDashboard 
}) {
  const [activeTab, setActiveTabState] = useState(() => {
    const { tab } = getUrlNavigationState();
    return tab || 'overview';
  });

  const handleSaveProfile = async (formData) => {
    onUpdateStudentProfile(formData);
    try {
      await authAPI.updateProfile({
        name: formData.name,
        phone: formData.phone,
        studentProfile: formData
      });
    } catch (err) {
      console.warn('Profile sync warning:', err?.message);
    }
  };

  const setActiveTab = (tab) => {
    updateUrlNavigation('dashboard', tab);
    setActiveTabState(tab);
  };

  // Sync state if user clicks browser back/forward buttons
  React.useEffect(() => {
    const handlePopState = () => {
      const { tab } = getUrlNavigationState();
      if (tab) {
        setActiveTabState(tab);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [upgradeModalState, setUpgradeModalState] = useState({
    isOpen: false,
    initialTier: 'counselor_assisted'
  });

  const openUpgradeModal = (tier = 'counselor_assisted') => {
    setUpgradeModalState({
      isOpen: true,
      initialTier: tier
    });
  };

  const closeUpgradeModal = () => {
    setUpgradeModalState(prev => ({ ...prev, isOpen: false }));
  };

  const isPremium = Boolean(studentProfile?.isPremium);

  const handleUpgradeSuccess = (updatedData) => {
    onUpdateStudentProfile({
      ...studentProfile,
      ...updatedData
    });
  };

  const navItems = [
    { id: 'overview', label: 'Overview Hub', icon: LayoutDashboard, description: 'Stats & Allotment Odds' },
    { id: 'profile', label: 'Candidate Profile & DNA', icon: User, description: 'Candidature & Target DNA' },
    { id: 'explorer', label: 'College Explorer', icon: Search, description: 'Live Cutoff Search' },
    { id: 'choice_builder', label: 'Option Form Builder', icon: FileSpreadsheet, badge: choiceList.length, description: 'CAP Preference Sequencer' },
    { id: 'documents', label: 'Document Vault', icon: FolderLock, description: 'ARC Scrutiny Readiness' },
    { id: 'counselor', label: 'Counselor Room', icon: PhoneCall, dot: true, description: isPremium ? '1-on-1 DTE Expert' : 'Locked (Upgrade)' }
  ];

  const currentNav = navItems.find(item => item.id === activeTab) || navItems[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border text-foreground">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden shadow-xs border border-border bg-card flex items-center justify-center p-0.5">
            <img src="/favicon.png" alt="Praveshak" className="w-full h-full object-contain rounded-lg" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg font-display tracking-tight text-foreground">
                Praveshak
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isPremium ? 'bg-success/15 text-success border border-success/30' : 'bg-primary/10 text-primary border border-primary/20'
              }`}>
                {isPremium ? (studentProfile.planTier === 'mentorship' ? 'VIP Mentorship' : 'Premium') : 'Free Lead'}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-medium">DTE Engineering Portal</p>
          </div>
        </div>

        <button 
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5 scrollbar-thin">
        <div className="px-3 pb-1 flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground/80">
            Admissions Workspace
          </span>
          {!isPremium && (
            <span className="text-[9px] font-bold text-amber-500 uppercase">10 Choice Limit</span>
          )}
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                isActive
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground group-hover:text-foreground'
                }`}>
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                <div className="text-left truncate">
                  <div className="truncate font-bold flex items-center gap-1.5">
                    <span>{item.label}</span>
                    {!isPremium && item.id === 'counselor' && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-500 font-extrabold">PRO</span>
                    )}
                  </div>
                  <div className={`text-[10px] truncate ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>
                    {item.description}
                  </div>
                </div>
              </div>

              {item.badge !== undefined && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-muted text-foreground'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Upgrade CTA Box in Sidebar */}
      {!isPremium ? (
        <div className="p-3.5 m-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-primary/10 to-transparent border border-primary/20 space-y-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <p className="font-extrabold text-foreground text-xs">Unlock Full 300 DTE Preferences</p>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Select and sequence up to the official 300 DTE maximum from all <strong>2,150+ choices</strong> across Maharashtra.
          </p>
          <div className="space-y-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => openUpgradeModal('mentorship')}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-primary text-white font-extrabold text-[11px] shadow-sm hover:opacity-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-yellow-200" />
              <span>VIP Mentorship (₹6,999)</span>
            </button>
            <button
              type="button"
              onClick={() => openUpgradeModal('counselor_assisted')}
              className="w-full py-1.5 px-3 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Counselor-Assisted (₹2,499)</span>
            </button>
          </div>
        </div>
      ) : studentProfile.planTier !== 'mentorship' ? (
        <div className="p-3.5 m-3 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-primary/10 to-transparent border border-emerald-500/30 space-y-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <p className="font-extrabold text-foreground text-xs">Upgrade to Full Mentorship</p>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Pay only <strong>₹4,500 difference</strong> (₹2,499 credited). Counselors file DTE form on your behalf & track spot rounds.
          </p>
          <button
            type="button"
            onClick={() => openUpgradeModal('mentorship')}
            className="w-full py-2 px-3 rounded-xl bg-emerald-600 text-white font-extrabold text-[11px] shadow-sm hover:bg-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 text-yellow-200" />
            <span>Pay Difference (₹4,500)</span>
          </button>
        </div>
      ) : null}

      {/* User Footer */}
      <div className="p-4 border-t border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0 border border-primary/20">
            {studentProfile?.name ? studentProfile.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground truncate">
              {studentProfile?.name || 'Student'}
            </p>
            <p className="text-[10px] text-muted-foreground font-mono truncate">
              {studentProfile?.phone || studentProfile?.email || 'Registered User'}
            </p>
          </div>
        </div>

        <button 
          onClick={onExitDashboard}
          title="Exit to Portal Home"
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 h-screen sticky top-0 shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-fade-in"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-2xl z-10 animate-slide-in">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main App Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-foreground tracking-tight">
                {currentNav.label}
              </h1>
              <p className="text-[11px] text-muted-foreground hidden sm:block">
                {currentNav.description}
              </p>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2.5">
            {!isPremium ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openUpgradeModal('counselor_assisted')}
                  className="hidden md:flex px-3 py-1.5 rounded-xl border border-border bg-muted/60 hover:bg-muted text-foreground text-xs font-bold items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Counselor (₹2,499)</span>
                </button>
                <button
                  type="button"
                  onClick={() => openUpgradeModal('mentorship')}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-primary text-white font-extrabold text-xs shadow-md hover:opacity-95 flex items-center gap-1.5 cursor-pointer animate-pulse"
                >
                  <Crown className="w-3.5 h-3.5 text-yellow-200" />
                  <span className="hidden sm:inline">VIP Mentorship (₹6,999)</span>
                  <span className="sm:hidden">VIP (₹6,999)</span>
                </button>
              </div>
            ) : studentProfile.planTier !== 'mentorship' ? (
              <button
                type="button"
                onClick={() => openUpgradeModal('mentorship')}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-primary text-white font-extrabold text-xs shadow-md hover:opacity-95 flex items-center gap-1.5 cursor-pointer"
                title="Upgrade to Full Mentorship by paying ₹4,500 difference"
              >
                <Crown className="w-3.5 h-3.5 text-yellow-300" />
                <span className="hidden sm:inline">Upgrade to VIP Mentorship (Pay Diff ₹4,500)</span>
                <span className="sm:hidden">VIP Upgrade (₹4,500)</span>
              </button>
            ) : (
              <span className="px-3 py-1 rounded-xl bg-success/15 border border-success/30 text-success text-xs font-extrabold flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4" />
                <span>VIP Mentorship</span>
              </span>
            )}

            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'profile'
                  ? 'bg-primary text-white border-primary shadow-xs'
                  : 'border-border bg-muted/60 hover:bg-muted text-foreground'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Profile & DNA</span>
            </button>
          </div>
        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewTab
              studentProfile={studentProfile}
              choiceList={choiceList}
              setActiveTab={setActiveTab}
              onOpenEditProfile={() => setActiveTab('profile')}
              onOpenAuditModal={() => {
                if (!isPremium) {
                  openUpgradeModal('counselor_assisted');
                } else {
                  setAuditModalOpen(true);
                }
              }}
              onOpenUpgradeModal={openUpgradeModal}
            />
          )}

          {activeTab === 'profile' && (
            <CandidateProfileTab
              studentProfile={studentProfile}
              onSaveProfile={handleSaveProfile}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'explorer' && (
            <CollegeExplorerTab
              studentProfile={studentProfile}
              choiceList={choiceList}
              onAddToChoiceList={(item) => {
                if (!isPremium && choiceList.length >= 10) {
                  openUpgradeModal('counselor_assisted');
                  return;
                }
                onAddToChoiceList(item);
              }}
              onRemoveFromChoiceList={onRemoveFromChoiceList}
            />
          )}

          {activeTab === 'choice_builder' && (
            <ChoiceListBuilderTab
              studentProfile={studentProfile}
              choiceList={choiceList}
              isPremium={isPremium}
              onReorderChoiceList={onReorderChoiceList}
              onRemoveFromChoiceList={onRemoveFromChoiceList}
              onOpenAuditModal={() => {
                if (!isPremium) {
                  openUpgradeModal('counselor_assisted');
                } else {
                  setAuditModalOpen(true);
                }
              }}
              onOpenUpgradeModal={openUpgradeModal}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentVaultTab
              studentProfile={studentProfile}
              onOpenUpgradeModal={openUpgradeModal}
            />
          )}

          {activeTab === 'counselor' && (
            <CounselorRoomTab
              studentProfile={studentProfile}
              choiceList={choiceList}
              isPremium={isPremium}
              onOpenUpgradeModal={openUpgradeModal}
            />
          )}
        </main>
      </div>

      {/* Profile Edit Modal */}
      <EditProfileModal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        studentProfile={studentProfile}
        onSave={handleSaveProfile}
      />

      {/* Official DTE CAP Option Form Proforma (A4 Print Ready) & Verification Certificate */}
      <DteOptionFormPdfModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        studentProfile={studentProfile}
        choiceList={choiceList}
      />

      {/* Upgrade Plan Modal */}
      <UpgradePlanModal
        isOpen={upgradeModalState.isOpen}
        initialTier={upgradeModalState.initialTier}
        onClose={closeUpgradeModal}
        studentProfile={studentProfile}
        onUpgradeSuccess={handleUpgradeSuccess}
      />

    </div>
  );
}
