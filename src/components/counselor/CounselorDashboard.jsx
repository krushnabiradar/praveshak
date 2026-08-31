import { useState, useEffect } from 'react';
import {
  Compass,
  Users,
  Calendar,
  ArrowLeft,
  Star,
  Menu,
  X,
  ChevronRight,
  Award,
  PhoneCall,
  Columns
} from 'lucide-react';
import CounselorPipelineTab from './CounselorPipelineTab';
import StudentReviewView from './StudentReviewView';
import RegionalCuratorTab from '../admin/RegionalCuratorTab';
import TeleCounselorWorkbench from '../common/TeleCounselorWorkbench';
import { bookingAPI, authAPI, counselorAPI } from '../../api/apiClient';
import { getUrlNavigationState, updateUrlNavigation } from '../../utils/urlRouter';

export default function CounselorDashboard({ onExitCounselorDashboard }) {
  const [activeTab, setActiveTabState] = useState(() => {
    const { tab } = getUrlNavigationState();
    return tab || 'pipeline';
  });

  const setActiveTab = (tab) => {
    updateUrlNavigation('counselor', tab);
    setActiveTabState(tab);
  };

  // Sync state if user clicks browser back/forward buttons
  useEffect(() => {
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
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  const [counselorUser, setCounselorUser] = useState(null);

  // Fetch counselor profile & live student queue from MongoDB API
  useEffect(() => {
    authAPI.getMe()
      .then(res => {
        if (res.success && res.user) {
          setCounselorUser(res.user);
        }
      })
      .catch(() => {});

    const fetchAssignedData = async () => {
      try {
        // 1. Fetch live dynamic queue from MongoDB
        const queueRes = await counselorAPI.getQueue();
        if (queueRes.success && Array.isArray(queueRes.data)) {
          setStudentsList(queueRes.data);
          return;
        }

        // 2. Fallback to bookings if queue fails
        const data = await bookingAPI.getAll();
        if (data.success && Array.isArray(data.data)) {
          const formatted = data.data.map(b => {
            const choices = (Array.isArray(b.choiceList) && b.choiceList.length > 0) ? b.choiceList : [];
            return {
              id: b._id,
              studentId: b.student?._id || b.student,
              name: b.studentName || b.student?.name || 'Student Candidate',
              phone: b.phone || b.student?.phone || '',
              email: b.email || b.student?.email || '',
              percentile: b.cetPercentile || 90.0,
              category: b.category || 'OPEN',
              gender: 'General',
              homeUniversity: b.targetRegion?.includes('Mumbai') ? 'MU' : 'SPPU',
              targetBranch: 'Engineering Discipline',
              planTier: b.planType === 'free_strategy_call' ? 'Strategy Call' : 'Counselor-Assisted',
              reviewStatus: b.status === 'completed' ? 'Certified Safe' : 'Ready for Strategy Call',
              statusBadge: b.status === 'completed' ? 'bg-success/15 text-success border-success/30' : 'bg-primary/10 text-primary border-primary/20',
              callSlot: `${b.preferredDate || 'Today'} • ${b.preferredTime || 'Immediate'}`,
              docReadiness: 100,
              choiceCount: choices.length,
              notes: `Parent: ${b.parentName || 'N/A'}, Phone: ${b.phone || b.student?.phone || 'N/A'}. Target: ${b.targetRegion || 'Maharashtra'}`,
              choiceList: choices,
              documents: []
            };
          });
          setStudentsList(formatted);
        }
      } catch (err) {
        console.error('Error fetching counselor students via axios:', err);
      }
    };
    fetchAssignedData();
  }, []);

  const handleUpdateStudent = (updated) => {
    setStudentsList(prev => prev.map(s => s.id === updated.id ? updated : s));
    setSelectedStudent(updated);
  };

  const handleUpdateStudentData = (studentId, fields) => {
    setStudentsList(prev => {
      const exists = prev.some(s => s.id === studentId || s.studentId === studentId);
      if (!exists && fields.name) {
        return [{ id: studentId, studentId, ...fields }, ...prev];
      }
      return prev.map(s => {
        if (s.id === studentId || s.studentId === studentId) {
          return { ...s, ...fields };
        }
        return s;
      });
    });
  };

  const handleUpdateStudentStatus = async (studentId, outcomeLabel) => {
    setStudentsList(prev => prev.map(s => {
      if (s.id === studentId || s.studentId === studentId) {
        let statusBadge = 'bg-primary/10 text-primary border-primary/20';
        if (outcomeLabel.includes('Completed') || outcomeLabel.includes('Safe')) {
          statusBadge = 'bg-success/15 text-success border-success/30';
        } else if (outcomeLabel.includes('Follow-up')) {
          statusBadge = 'bg-warning/15 text-warning border-warning/30';
        } else if (outcomeLabel.includes('No Answer')) {
          statusBadge = 'bg-destructive/15 text-destructive border-destructive/30';
        }

        return {
          ...s,
          reviewStatus: outcomeLabel,
          statusBadge
        };
      }
      return s;
    }));

    try {
      await counselorAPI.updateCallOutcome(studentId, outcomeLabel);
    } catch (err) {
      console.error('Error saving call outcome to MongoDB:', err);
    }
  };

  const dynamicStats = {
    name: counselorUser?.name || 'Prof. Anand Deshmukh',
    designation: counselorUser?.counselorProfile?.specialization || 'Senior CAP Counseling Specialist',
    organization: counselorUser?.counselorProfile?.organization || 'Praveshak Certified Admissions Panel',
    phone: counselorUser?.phone || '9876543210',
    email: counselorUser?.email || 'counselor@praveshak.com',
    rating: counselorUser?.counselorProfile?.rating || 5.0,
    totalAssignedStudents: studentsList.length,
    activeCallsToday: studentsList.length,
    pendingOptionFormReviews: studentsList.filter(s => s.reviewStatus !== 'Certified Safe' && s.reviewStatus !== 'Choice List Approved').length,
    approvedChoiceLists: studentsList.filter(s => s.reviewStatus === 'Certified Safe' || s.reviewStatus === 'Choice List Approved').length
  };

  const navItems = [
    { id: 'pipeline', label: 'Counselor CRM Pipeline', icon: Columns, badge: `${studentsList.length} Active`, description: 'Kanban Board & Call Logs' },
    { id: 'strategy_desk', label: 'Live Strategy Desk', icon: PhoneCall, badge: 'Tele-Desk', description: '1st Call Intake & Live Balancer' },
    { id: 'curation', label: 'Regional Top Picks', icon: Star, description: 'Curate College Endorsements' },
    { id: 'profile', label: 'Counselor Profile', icon: Award, description: 'Certifications & Stats' }
  ];

  const currentNav = navItems.find(item => item.id === activeTab) || navItems[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border text-foreground">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-glow">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg font-display tracking-tight text-foreground">
                Praveshak
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/25">
                Counselor
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-medium">Expert Review Desk</p>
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
        <div className="px-3 pb-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground/80">
            Counselor Workspace
          </span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSelectedStudent(null);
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
                  <div className="truncate font-bold">{item.label}</div>
                  <div className={`text-[10px] truncate ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>
                    {item.description}
                  </div>
                </div>
              </div>

              {item.badge !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                  isActive ? 'bg-white text-primary' : 'bg-accent/15 text-accent border border-accent/20'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Counselor Profile Snapshot Card in Sidebar */}
      <div className="p-3.5 border-t border-border bg-muted/30">
        <div className="bg-card rounded-xl border border-border p-3.5 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-muted text-xl flex items-center justify-center border border-border shrink-0">
              👨‍🏫
            </div>
            <div className="min-w-0">
              <p className="font-bold text-xs text-foreground truncate">{dynamicStats.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{dynamicStats.designation}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/60 text-[10px]">
            <div className="bg-muted/50 p-1.5 rounded-lg">
              <span className="text-muted-foreground block text-[9px]">Rating</span>
              <span className="font-extrabold text-foreground flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {dynamicStats.rating}
              </span>
            </div>
            <div className="bg-muted/50 p-1.5 rounded-lg">
              <span className="text-muted-foreground block text-[9px]">Queue</span>
              <span className="font-extrabold text-foreground">{dynamicStats.totalAssignedStudents} Students</span>
            </div>
          </div>
        </div>

        {/* Exit link */}
        <button
          onClick={onExitCounselorDashboard}
          className="mt-2.5 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Counselor Portal</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      
      {/* Mobile Drawer (Sidebar) */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-card shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:fixed lg:inset-y-0 lg:z-30">
        {renderSidebarContent()}
      </aside>

      {/* Main Column (Header + Content) */}
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0">
        
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-card/95 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          
          {/* Left: Mobile Menu Toggle & Dynamic Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-foreground hover:bg-muted border border-border"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs truncate">
              <span className="hidden sm:inline text-muted-foreground font-medium">Counselor Workspace</span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
              {selectedStudent ? (
                <>
                  <button 
                    onClick={() => setSelectedStudent(null)}
                    className="text-muted-foreground hover:text-primary transition-colors cursor-pointer hidden sm:inline"
                  >
                    Student Queue
                  </button>
                  <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
                  <span className="font-extrabold text-foreground text-sm truncate flex items-center gap-1.5 text-primary">
                    Review: {selectedStudent.name}
                  </span>
                </>
              ) : (
                <span className="font-extrabold text-foreground text-sm truncate flex items-center gap-1.5">
                  <currentNav.icon className="w-4 h-4 text-primary shrink-0" />
                  {currentNav.label}
                </span>
              )}
            </div>
          </div>

          {/* Right: Status Pills & Counselor Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            
            {/* Quick Live Schedule Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent/10 text-accent border border-accent/20 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
              <span>Next Call: 45m</span>
            </div>

            {/* Rating Pill */}
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-extrabold">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{dynamicStats.rating}</span>
            </div>

            {/* Exit Portal Trigger */}
            <button
              onClick={onExitCounselorDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>

          </div>

        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          
          {/* If reviewing a specific student, render the deep review view */}
          {selectedStudent ? (
            <StudentReviewView
              student={selectedStudent}
              onBack={() => setSelectedStudent(null)}
              onUpdateStudent={handleUpdateStudent}
            />
          ) : (
            <>
              {/* Top Counselor Metric Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Assigned Students</span>
                  <p className="text-2xl font-extrabold text-foreground">{studentsList.length}</p>
                  <p className="text-[11px] text-primary font-semibold">Active Portal Queue</p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Calls Scheduled</span>
                  <p className="text-2xl font-extrabold text-accent">{studentsList.length} Sessions</p>
                  <p className="text-[11px] text-muted-foreground">Live Booking Queue</p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Option Forms Approved</span>
                  <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {studentsList.filter(s => s.reviewStatus === 'Certified Safe').length}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">100% Certified Safe</p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-1">
                  <span className="text-xs font-bold text-muted-foreground">Counselor Rating</span>
                  <p className="text-2xl font-extrabold text-amber-500 flex items-center gap-1.5">
                    <Star className="w-5 h-5 fill-amber-500" />
                    <span>{counselorUser?.counselorProfile?.rating || 5.0} / 5.0</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground">Verified Panel Accreditation</p>
                </div>

              </div>

              {/* Tab Views */}
              {activeTab === 'pipeline' && (
                <CounselorPipelineTab
                  students={studentsList}
                  onSelectStudent={(student) => setSelectedStudent(student)}
                  onStartStrategyCall={(student) => {
                    setSelectedStudent(student);
                    setActiveTab('strategy_desk');
                  }}
                  onUpdateStudentData={handleUpdateStudentData}
                />
              )}

              {activeTab === 'strategy_desk' && (
                <TeleCounselorWorkbench
                  initialStudent={selectedStudent}
                  studentQueue={studentsList}
                  onUpdateStudentOutcome={handleUpdateStudentStatus}
                  role="counselor"
                />
              )}

              {activeTab === 'profile' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-muted text-4xl flex items-center justify-center border border-border">
                        👨‍🏫
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{dynamicStats.name}</h3>
                        <p className="text-xs text-muted-foreground">{dynamicStats.designation}</p>
                        <p className="text-xs text-primary font-semibold mt-0.5">{dynamicStats.organization}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rating & Endorsement:</span>
                        <strong className="text-foreground">⭐ {dynamicStats.rating} (Certified DTE Panel)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Assigned Students:</span>
                        <strong className="text-foreground">{dynamicStats.totalAssignedStudents} Students in Queue</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Direct Contact:</span>
                        <strong className="text-foreground">{dynamicStats.phone} • {dynamicStats.email}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
                    <h4 className="text-sm font-bold text-foreground">Verified Student Testimonials</h4>
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">Pranav S. (COEP Mechanical)</span>
                          <span className="text-amber-500 font-bold">★ 5.0</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          "Sir rearranged my CAP 1 list and warned me about auto-freezing my 3rd choice. Ended up getting my dream branch in Round 2!"
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">Aishwarya M. (PICT CS)</span>
                          <span className="text-amber-500 font-bold">★ 5.0</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          "Accurate TFWS quota analysis. Saved our family over ₹1.8 Lakhs in yearly college fees."
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: REGIONAL TOP PICKS CURATOR (COUNSELOR VIEW) */}
              {activeTab === 'curation' && (
                <RegionalCuratorTab />
              )}
            </>
          )}

        </main>

      </div>

    </div>
  );
}
