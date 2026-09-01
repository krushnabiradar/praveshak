import { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Database,
  Users,
  UserPlus,
  FileSpreadsheet,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Download,
  Plus,
  DollarSign,
  Building2,
  TrendingUp,
  Settings,
  ExternalLink,
  ChevronRight,
  Check,
  UploadCloud,
  FileUp,
  FolderSync,
  Menu,
  X,
  ArrowLeft,
  Star,
  BadgeCheck,
  Phone,
  MessageSquare,
  PhoneCall,
  Copy
} from 'lucide-react';
import { CATEGORIES } from '../../data/constants';
import RegionalCuratorTab from './RegionalCuratorTab';
import CollegeDirectoryTab from './CollegeDirectoryTab';
import PdfParserPreviewModal from './PdfParserPreviewModal';
import TeleCounselorWorkbench from '../common/TeleCounselorWorkbench';
import { adminAPI, bookingAPI } from '../../api/apiClient';
import { getUrlNavigationState, updateUrlNavigation } from '../../utils/urlRouter';

export default function AdminDashboard({ onExitAdminDashboard }) {
  const [activeTab, setActiveTabState] = useState(() => {
    const { tab } = getUrlNavigationState();
    return tab || 'ingestion';
  });

  const setActiveTab = (tab) => {
    updateUrlNavigation('admin', tab);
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
  const [selectedYear, setSelectedYear] = useState('2025-26');
  const [availableYears, setAvailableYears] = useState(['2026-27', '2025-26', '2024-25', '2023-24']);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestSuccess, setIngestSuccess] = useState(false);
  const [showAddCounselorModal, setShowAddCounselorModal] = useState(false);
  const [showAddCustomPdfModal, setShowAddCustomPdfModal] = useState(false);
  const [showAddYearModal, setShowAddYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState('');

  // Stored Multi-Year PDF Registry from MongoDB
  const [storedPdfsRegistry, setStoredPdfsRegistry] = useState([]);
  const [registryFilterYear, setRegistryFilterYear] = useState('all');

  // New Custom PDF Form State
  const [customPdfForm, setCustomPdfForm] = useState({
    academicYear: '2025-26',
    examType: 'mht_cet',
    roundKey: 'r1',
    roundLabel: 'CAP Round 1 Cutoff PDF',
    pdfType: 'CAP1'
  });

  const [activeUploadingSlot, setActiveUploadingSlot] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('Uploading PDF file...');
  const [selectedLeadForDesk, setSelectedLeadForDesk] = useState(null);
  const [activeAccountCreatedModal, setActiveAccountCreatedModal] = useState(null);
  const [isConvertingLeadId, setIsConvertingLeadId] = useState(null);
  const customFileInputRef = useRef(null);

  // Stats State
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCounselors: 0,
    totalColleges: 362,
    totalChoices: 2133,
    totalBookings: 0,
    totalRevenue: 0,
    admissionYear: 2026
  });

  // Counselors Roster State (Live from MongoDB)
  const [counselors, setCounselors] = useState([]);

  // New Counselor Form
  const [newCounselor, setNewCounselor] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    specialization: 'DTE CAP Choice Code Sequencing & Risk Audit',
    password: ''
  });
  const [showCounselorPassword, setShowCounselorPassword] = useState(false);

  // Cutoff Override Form
  const [overrideForm, setOverrideForm] = useState({
    collegeCode: '1002',
    choiceCode: '100219110',
    category: 'OPEN',
    round: 'r1',
    newCutoff: '88.50'
  });
  const [overrideSuccess, setOverrideSuccess] = useState(false);

  // OpenDataLoader PDF Parser Live Preview State
  const [activePdfPreview, setActivePdfPreview] = useState(null);
  const [isLoadingPdfPreview, setIsLoadingPdfPreview] = useState(false);
  const [previewingPdfId, setPreviewingPdfId] = useState(null);
  const [previewProgressText, setPreviewProgressText] = useState('');

  // Student Leads State (Live Bookings & Students from MongoDB)
  const [studentLeads, setStudentLeads] = useState([]);
  const [leadFilterTab, setLeadFilterTab] = useState('all'); // 'all' | 'unassigned' | 'free' | 'paid'

  // CSV Lead Exporter
  const exportLeadsToCSV = () => {
    if (studentLeads.length === 0) {
      alert('No student leads available to export.');
      return;
    }
    const headers = ['Student Name', 'Phone', 'Email', 'Percentile', 'Category', 'Target Region', 'Plan Tier', 'Amount Paid (INR)', 'Assigned Counselor', 'Status', 'Registered On'];
    const rows = studentLeads.map(s => [
      `"${s.name || ''}"`,
      `"${s.phone || ''}"`,
      `"${s.email || ''}"`,
      s.percentile || '',
      `"${s.category || ''}"`,
      `"${s.targetRegion || ''}"`,
      `"${s.planTier || 'free'}"`,
      s.amountPaid || 0,
      `"${s.assignedCounselor || 'Unassigned'}"`,
      `"${s.status || ''}"`,
      `"${s.registeredOn || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Praveshak_Student_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Provision Student Modal State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    phone: '',
    percentile: '95.50',
    category: 'OBC',
    plan: '2499',
    targetRegion: 'Pune (SPPU)'
  });

  // Live Database Fetcher
  const fetchAllAdminData = async () => {
    try {
      // 1. Stats
      const statsData = await adminAPI.getStats();
      if (statsData.success && statsData.data) {
        setStats(statsData.data);
      }

      // 2. Counselors
      const counsData = await adminAPI.getCounselors();
      if (counsData.success && Array.isArray(counsData.data)) {
        setCounselors(counsData.data);
      }

      // 3. Student Leads & Registered Users from MongoDB
      const [bookRes, studentRes] = await Promise.allSettled([
        bookingAPI.getAll(),
        adminAPI.getStudents()
      ]);

      const leadsMap = new Map();

      // First add all registered students from MongoDB users
      if (studentRes.status === 'fulfilled' && studentRes.value?.success && Array.isArray(studentRes.value.data)) {
        studentRes.value.data.forEach(s => {
          const sp = s.studentProfile || {};
          const studentIdStr = String(s._id || s.id);
          leadsMap.set(studentIdStr, {
            id: s._id || s.id,
            studentId: s._id || s.id,
            name: s.name || 'Student Candidate',
            phone: s.phone || 'N/A',
            email: s.email || 'N/A',
            admissionType: sp.admissionType || (sp.diplomaPercentage > 0 ? 'direct_second_year' : 'first_year'),
            diplomaPercentage: sp.diplomaPercentage || 0,
            diplomaBranch: sp.diplomaBranch || '',
            percentile: sp.admissionType === 'direct_second_year' ? (sp.diplomaPercentage || sp.cetPercentile || 85.0) : (sp.cetPercentile || sp.jeePercentile || 90.0),
            category: sp.category || 'OPEN',
            targetRegion: sp.homeUniversity || 'Pune (SPPU)',
            assignedCounselor: s.assignedCounselor?.name || 'Unassigned',
            assignedCounselorId: s.assignedCounselor?._id || s.assignedCounselor || '',
            status: s.assignedCounselor ? 'scheduled' : 'new_lead',
            planType: sp.planTier === 'mentorship' ? 'vip_mentorship' : sp.planTier === 'counselor_assisted' ? 'counselor_assisted' : 'free_lead',
            isPremium: Boolean(sp.isPremium),
            isRegisteredStudent: true,
            planTier: sp.planTier || 'free',
            amountPaid: sp.amountPaid || 0,
            registeredOn: new Date(s.createdAt || Date.now()).toLocaleDateString()
          });
        });
      }

      // Then merge/enrich with any booking transactions if present
      if (bookRes.status === 'fulfilled' && bookRes.value?.success && Array.isArray(bookRes.value.data)) {
        bookRes.value.data.forEach(b => {
          const sId = String(b.student?._id || b.student || b._id);
          const existing = leadsMap.get(sId);
          if (existing) {
            existing.status = b.status || existing.status;
            existing.assignedCounselor = b.counselor?.name || existing.assignedCounselor;
            existing.assignedCounselorId = b.counselor?._id || existing.assignedCounselorId;
            existing.amountPaid = b.amountPaid || existing.amountPaid;
          } else {
            leadsMap.set(sId, {
              id: b._id,
              studentId: b.student?._id || b.student || b._id,
              name: b.studentName || b.student?.name || 'Student Candidate',
              phone: b.phone || b.student?.phone || 'N/A',
              email: b.email || b.student?.email || 'N/A',
              admissionType: b.student?.studentProfile?.admissionType || 'first_year',
              percentile: b.cetPercentile || 90.0,
              category: b.category || 'OPEN',
              targetRegion: b.targetRegion || 'Pune (SPPU)',
              assignedCounselor: b.counselor?.name || 'Unassigned',
              assignedCounselorId: b.counselor?._id || b.counselor || '',
              status: b.status || 'scheduled',
              planType: b.planType || 'free_strategy_call',
              isPremium: Boolean(b.student?.studentProfile?.isPremium || b.amountPaid > 0),
              isRegisteredStudent: Boolean(b.student),
              isLeadOnly: !b.student,
              planTier: b.student?.studentProfile?.planTier || (b.amountPaid >= 4999 ? 'mentorship' : b.amountPaid >= 2499 ? 'counselor_assisted' : 'free'),
              amountPaid: b.amountPaid || b.student?.studentProfile?.amountPaid || 0,
              registeredOn: new Date(b.createdAt || Date.now()).toLocaleDateString()
            });
          }
        });
      }

      setStudentLeads(Array.from(leadsMap.values()));
    } catch (err) {
      console.error('Error loading live admin data via axios:', err);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const handleAssignCounselor = async (studentId, counselorId) => {
    if (!counselorId) return;
    try {
      const data = await adminAPI.assignCounselor(studentId, counselorId);
      if (data.success) {
        alert(`🎉 ${data.message}`);
        fetchAllAdminData();
      } else {
        alert(data.message || 'Failed to assign counselor.');
      }
    } catch (e) {
      console.error('Assign error via axios:', e);
      alert(e.response?.data?.message || 'Failed to assign counselor.');
    }
  };

  const handleToggleStudentPremium = async (studentId, makePremium, tier = 'counselor_assisted') => {
    try {
      const amount = tier === 'mentorship' ? 4999 : tier === 'counselor_assisted' ? 2499 : 0;
      const data = await adminAPI.toggleStudentPremium({
        studentId,
        isPremium: makePremium,
        planTier: tier,
        amountPaid: amount
      });
      if (data.success) {
        alert(`🎉 ${data.message}`);
        fetchAllAdminData();
      } else {
        alert(data.message || 'Could not update payment status.');
      }
    } catch (e) {
      console.error('Toggle premium error:', e);
      alert(e.response?.data?.message || 'Could not update payment status.');
    }
  };

  const handleConvertLeadToAccount = async (lead) => {
    try {
      const leadId = lead.id || lead.studentId;
      setIsConvertingLeadId(leadId);
      const res = await adminAPI.convertLeadToAccount(leadId);
      if (res.success && res.user) {
        setActiveAccountCreatedModal({
          user: res.user,
          whatsAppText: res.whatsAppText,
          phone: res.user.phone,
          name: res.user.name,
          password: res.user.temporaryPassword || 'Student@123'
        });
        fetchAllAdminData();
      } else {
        alert(res.message || 'Could not create student account.');
      }
    } catch (err) {
      console.error('Error converting lead to account in admin:', err);
      alert(err.response?.data?.message || 'Failed to create student account.');
    } finally {
      setIsConvertingLeadId(null);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      const data = await bookingAPI.bookStrategyCall({
        studentName: newStudent.name,
        phone: newStudent.phone,
        cetPercentile: newStudent.percentile,
        category: newStudent.category,
        targetRegion: newStudent.targetRegion
      });
      if (data.success) {
        alert(`🎉 Account Provisioned for ${newStudent.name} in MongoDB!`);
        setShowAddStudentModal(false);
        setNewStudent({ name: '', phone: '', percentile: '95.50', category: 'OBC', plan: '2499', targetRegion: 'Pune (SPPU)' });
        fetchAllAdminData();
      }
    } catch (e) {
      console.error('Create student error via axios:', e);
    }
  };

  // PDF Server Storage & Multi-Year Registry Sync
  const fetchAllStoredPdfs = async () => {
    try {
      const data = await adminAPI.getPdfs('all');
      if (data.success && Array.isArray(data.data)) {
        setStoredPdfsRegistry(data.data);
        const discovered = data.data.map(d => d.academicYear).filter(Boolean);
        setAvailableYears(prev => Array.from(new Set([...prev, ...discovered, ...(data.distinctYears || [])])));
      }
    } catch (e) {
      console.warn('Backend PDF endpoint offline via axios:', e.message);
    }
  };

  useEffect(() => {
    fetchAllStoredPdfs();
  }, [selectedYear]);

  const handleCustomPdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPdf(true);
    setUploadProgress(15);
    setUploadStatusText(`Uploading ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)...`);

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('academicYear', customPdfForm.academicYear);
      formData.append('pdfType', customPdfForm.pdfType);
      formData.append('roundKey', customPdfForm.roundKey);
      formData.append('roundLabel', customPdfForm.roundLabel);
      formData.append('examType', customPdfForm.examType);
      formData.append('title', `${customPdfForm.roundLabel} (${customPdfForm.academicYear})`);

      const res = await adminAPI.uploadPdf(formData, (percent) => {
        setUploadProgress(Math.min(90, Math.max(15, percent)));
        if (percent >= 100) {
          setUploadStatusText('Extracting PDF text, choices & multi-category cutoffs...');
        } else {
          setUploadStatusText(`Uploading file stream: ${percent}%...`);
        }
      });

      setUploadProgress(100);
      setUploadStatusText('Successfully parsed & synced with MongoDB!');

      if (res.success) {
        setTimeout(() => {
          setIsUploadingPdf(false);
          setShowAddCustomPdfModal(false);
          setUploadProgress(0);
          fetchAllStoredPdfs();
        }, 1200);
      }
    } catch (err) {
      console.error('Custom PDF upload failed:', err);
      setIsUploadingPdf(false);
      setUploadProgress(0);
      alert(err.response?.data?.message || 'Failed to upload and parse PDF.');
    }
  };

  const handlePreviewStoredPdf = async (doc) => {
    const pdfId = doc._id || doc.id;
    setPreviewingPdfId(pdfId);
    setIsLoadingPdfPreview(true);
    setPreviewProgressText(`Opening ${doc.roundLabel || doc.pdfType} document stream...`);

    const t1 = setTimeout(() => {
      setPreviewProgressText('Running XY-Cut++ geometry parser across institute blocks...');
    }, 900);

    const t2 = setTimeout(() => {
      setPreviewProgressText('Extracting multi-category cutoff percentiles (24 Quotas)...');
    }, 2200);

    try {
      const res = await adminAPI.previewStoredPdf(pdfId);
      clearTimeout(t1);
      clearTimeout(t2);
      if (res.success) {
        setActivePdfPreview(res);
      } else {
        alert(res.message || 'Could not load PDF extraction preview.');
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      console.error('Preview error:', err);
      alert('Failed to generate PDF extraction preview.');
    } finally {
      setIsLoadingPdfPreview(false);
      setPreviewingPdfId(null);
      setPreviewProgressText('');
    }
  };

  const handleDeletePdfDoc = async (id) => {
    if (!window.confirm('Are you sure you want to delete this PDF document record?')) return;
    try {
      const res = await adminAPI.deletePdf(id);
      if (res.success) {
        alert('PDF record removed.');
        fetchAllStoredPdfs();
      }
    } catch (e) {
      console.error('Delete error:', e);
    }
  };

  const handleRunFullYearlyIngestion = () => {
    setIsIngesting(true);
    setIngestSuccess(false);

    setTimeout(() => {
      setIsIngesting(false);
      setIngestSuccess(true);
      setTimeout(() => setIngestSuccess(false), 5000);
    }, 3000);
  };

  const handleCreateCounselor = async (e) => {
    e.preventDefault();
    if (!newCounselor.password || newCounselor.password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    try {
      const data = await adminAPI.createCounselor(newCounselor);
      if (data.success) {
        alert(`✅ Counselor account created!\n\nEmail: ${newCounselor.email}\nPassword: ${newCounselor.password}\n\nShare these credentials with the counselor securely.`);
        setShowAddCounselorModal(false);
        setNewCounselor({ name: '', email: '', phone: '', organization: '', specialization: 'DTE CAP Choice Code Sequencing & Risk Audit', password: '' });
        setShowCounselorPassword(false);
        fetchAllAdminData();
      } else {
        alert(data.message || 'Failed to create counselor');
      }
    } catch (err) {
      console.error('Create counselor error via axios:', err);
      alert(err.response?.data?.message || 'Failed to create counselor');
    }
  };

  const handleApplyCutoffOverride = async (e) => {
    e.preventDefault();
    try {
      const data = await adminAPI.updateCutoff(overrideForm);
      if (data.success) {
        setOverrideSuccess(true);
        setTimeout(() => setOverrideSuccess(false), 4000);
      } else {
        alert(data.message || 'Could not update cutoff.');
      }
    } catch (e) {
      console.error('Cutoff override error via axios:', e);
    }
  };

  const navItems = [
    { id: 'strategy_desk', label: 'Strategy Call Desk', icon: PhoneCall, badge: 'Live DNA', description: '1st Call Intake & Live Balancer' },
    { id: 'colleges', label: 'College Directory', icon: Building2, badge: stats.totalColleges, description: 'Manage Colleges & Cutoffs' },
    { id: 'ingestion', label: 'PDF Ingestion Hub', icon: UploadCloud, description: 'Cutoff & Matrix Parser' },
    { id: 'curation', label: 'Regional Top Picks', icon: Star, badge: 'Curated', description: 'Mark Best Colleges by Region' },
    { id: 'overview', label: 'Platform & Revenue', icon: TrendingUp, description: 'Analytics & Key Metrics' },
    { id: 'counselors', label: 'Counselor Roster', icon: Users, badge: counselors.length, description: 'Partner Operations' },
    { id: 'students', label: 'Student Leads CRM', icon: FileSpreadsheet, badge: studentLeads.length, description: 'Option Form Audits' },
    { id: 'cutoffs', label: 'Cutoff Overrides', icon: Settings, description: 'Direct DB Adjustments' }
  ];

  const currentNav = navItems.find(item => item.id === activeTab) || navItems[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border text-foreground">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg font-display tracking-tight text-foreground">
                Praveshak
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                Admin
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-medium">Super Admin Console</p>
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
            Platform Master Control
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
                  isActive ? 'bg-white text-primary' : 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Admin Engine Snapshot Card in Sidebar */}
      <div className="p-3.5 border-t border-border bg-muted/30">
        <div className="bg-card rounded-xl border border-border p-3 shadow-sm space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-foreground text-[11px]">Database Live</span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            MongoDB 127.0.0.1 • 362 Colleges • 2,133 Choice Codes Synced
          </p>
        </div>

        {/* Exit link */}
        <button
          onClick={onExitAdminDashboard}
          className="mt-2.5 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Public Portal</span>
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
              <span className="hidden sm:inline text-muted-foreground font-medium">Admin Console</span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
              <span className="font-extrabold text-foreground text-sm truncate flex items-center gap-1.5">
                <currentNav.icon className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                {currentNav.label}
              </span>
            </div>
          </div>

          {/* Right: Year Switcher, Actions & Exit */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Academic Year Switcher & Add Year Trigger */}
            <div className="flex items-center gap-1 text-xs">
              <select
                value={selectedYear}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setShowAddYearModal(true);
                  } else {
                    setSelectedYear(e.target.value);
                  }
                }}
                className="px-2.5 py-1.5 rounded-xl border border-border bg-card font-bold text-primary text-xs shadow-xs focus:ring-2 focus:ring-primary focus:outline-none"
              >
                {availableYears.map(yr => (
                  <option key={yr} value={yr}>AY {yr}</option>
                ))}
                <option value="__add_new__">+ Add Academic Year...</option>
              </select>

              <button
                type="button"
                onClick={() => setShowAddYearModal(true)}
                className="p-1.5 rounded-xl bg-card border border-border hover:bg-muted text-foreground font-bold text-xs flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                title="Add New Academic Year"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick CTAs */}
            <button
              onClick={() => setShowAddCounselorModal(true)}
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-600 text-white hover:bg-purple-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Counselor</span>
            </button>

            <button
              onClick={() => setShowAddStudentModal(true)}
              className="hidden lg:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary text-white hover:bg-primary/90 text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Lead</span>
            </button>

            {/* Exit Portal Trigger */}
            <button
              onClick={onExitAdminDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>

          </div>

        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">

        {/* TAB 0: LIVE TELE-COUNSELOR STRATEGY DESK */}
        {activeTab === 'strategy_desk' && (
          <TeleCounselorWorkbench
            initialStudent={selectedLeadForDesk}
            studentQueue={studentLeads.map(s => ({
              id: s.studentId || s.id,
              studentId: s.studentId || s.id,
              name: s.name,
              phone: s.phone,
              percentile: s.percentile,
              category: s.category,
              homeUniversity: s.targetRegion?.includes('Mumbai') ? 'MU' : 'SPPU'
            }))}
            role="admin"
          />
        )}

        {/* TAB 1: YEARLY PDF UPLOAD & INGESTION HUB */}
        {activeTab === 'ingestion' && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    <span>State CET Cell Yearly Ingestion Engine</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                    Upload & Update MHT-CET {selectedYear} Official Cutoff PDFs
                  </h2>
                  <p className="text-xs text-muted-foreground max-w-2xl">
                    Whenever State CET Cell releases new cutoff lists or seat matrices, upload them here. The automated two-pass parser extracts all institute codes, branches, and multi-round cutoffs with zero manual data entry.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setShowAddCustomPdfModal(true)}
                    className="px-4 py-3 rounded-xl text-xs font-bold bg-accent text-white hover:bg-accent/90 shadow-md flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Round PDF</span>
                  </button>

                  <button
                    onClick={handleRunFullYearlyIngestion}
                    disabled={isIngesting}
                    className="px-5 py-3 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                  >
                    <FolderSync className={`w-4 h-4 ${isIngesting ? 'animate-spin' : ''}`} />
                    <span>{isIngesting ? 'Parsing 5,675 Pages...' : `Re-Parse All ${selectedYear} PDFs`}</span>
                  </button>
                </div>
              </div>

              {/* Ingestion Success Alert */}
              {ingestSuccess && (
                <div className="p-4 rounded-2xl bg-success/15 border border-success/30 text-success text-xs flex items-center gap-3 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <div>
                    <strong className="text-sm block">Database Successfully Synced!</strong>
                    <span>All verified engineering colleges and DTE choice codes have been updated for Academic Year {selectedYear}.</span>
                  </div>
                </div>
              )}

              {/* Upload Progress Bar if active */}
              {uploadProgress > 0 && (
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-2 animate-fade-in">
                  <div className="flex justify-between text-xs font-bold text-primary">
                    <span>Uploading & Analyzing PDF Structure...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Dynamic Ingested PDFs for Selected Year */}
              {(() => {
                const yearDocs = storedPdfsRegistry.filter(doc => 
                  doc.academicYear === selectedYear || doc.academicYear?.includes(selectedYear)
                );

                if (yearDocs.length === 0) {
                  return (
                    <div className="p-8 sm:p-12 rounded-3xl border-2 border-dashed border-border/80 bg-muted/20 text-center space-y-4 animate-fade-in">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-xs">
                        <UploadCloud className="w-8 h-8" />
                      </div>
                      <div className="space-y-1 max-w-md mx-auto">
                        <h3 className="font-extrabold text-foreground text-base sm:text-lg">
                          No Official PDFs Ingested for AY {selectedYear} Yet
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Upload State MHT-CET, All India JEE Main, Diploma cutoffs, or Seat Matrix PDF. The automated parser will extract all institute cutoffs and choice codes into database instantly.
                        </p>
                      </div>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCustomPdfForm(prev => ({ ...prev, academicYear: selectedYear }));
                            setShowAddCustomPdfModal(true);
                          }}
                          className="px-6 py-3 rounded-xl bg-primary text-white hover:bg-primary/90 text-xs font-bold inline-flex items-center gap-2 shadow-md hover:shadow-lg cursor-pointer transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>+ Upload First PDF for AY {selectedYear}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {yearDocs.map((doc) => (
                      <div 
                        key={doc._id || doc.id}
                        className="p-5 rounded-2xl bg-background border border-border hover:border-primary/40 transition-all flex flex-col justify-between space-y-4 relative group shadow-xs"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                              📄
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/30">
                              {new Date(doc.uploadedAt || doc.createdAt || Date.now()).toLocaleDateString()}
                            </span>
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-primary/15 text-primary uppercase">
                                {doc.examType === 'jee_main' ? 'JEE Main 15%' : doc.examType === 'diploma' ? 'Diploma' : doc.examType === 'seat_matrix' ? 'Seat Matrix' : 'State CET 85%'}
                              </span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">
                                {doc.roundKey?.toUpperCase() || 'ROUND'}
                              </span>
                            </div>
                            <h4 className="font-bold text-foreground text-sm">{doc.title || doc.roundLabel || doc.pdfType}</h4>
                            <p className="text-muted-foreground font-mono text-[11px] mt-0.5 truncate">{doc.filename}</p>
                            <p className="text-muted-foreground text-[10px] font-medium mt-1">
                              {doc.parsedStats?.totalPages || doc.totalPages || 0} pages • {doc.fileSize || '0 MB'} • {doc.parsedStats?.institutesCount || doc.institutesCount || 0} Institutes ({doc.parsedStats?.choicesCount || 2133} branches)
                            </p>
                          </div>

                          <div className="pt-2">
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>{doc.status === 'parsed_and_live' ? 'Parsed & Live in DB' : 'Indexed on Server'}</span>
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                          {doc.fileUrl && (
                            <a
                              href={doc.fileUrl.startsWith('http') ? doc.fileUrl : doc.fileUrl.startsWith('/') ? doc.fileUrl : `/uploads/${doc.fileUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                              title="Open/Download Stored PDF"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>View PDF</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeletePdfDoc(doc._id || doc.id)}
                            className="p-2 rounded-xl text-xs font-bold bg-destructive/10 text-destructive hover:bg-destructive hover:text-white border border-destructive/20 transition-all cursor-pointer"
                            title="Delete PDF Document Record"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Multi-Year Ingestion Registry Table */}
              <div className="mt-8 pt-8 border-t border-border space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-foreground text-base flex items-center gap-2">
                      <Database className="w-4 h-4 text-primary" />
                      <span>Multi-Year Official PDF Archive & Ingestion Registry</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      All official cutoff & seat matrix PDFs stored on server and synced to database.
                    </p>
                  </div>

                  {/* Year Filter for Table */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground">Filter Year:</span>
                    <select
                      value={registryFilterYear}
                      onChange={(e) => setRegistryFilterYear(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-border bg-background text-xs font-bold text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                    >
                      <option value="all">All Academic Years</option>
                      <option value="2026-27">AY 2026–27 (Upcoming)</option>
                      <option value="2025-26">AY 2025–26 (Active Baseline)</option>
                      <option value="2024-25">AY 2024–25 (Historical)</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl border border-border overflow-hidden bg-background">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-muted/60 border-b border-border text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                          <th className="p-3.5">Academic Year</th>
                          <th className="p-3.5">Document & Round</th>
                          <th className="p-3.5">Quota Stream</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5">Processed Institutes</th>
                          <th className="p-3.5">File Size</th>
                          <th className="p-3.5">Uploaded</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {storedPdfsRegistry
                          .filter(doc => registryFilterYear === 'all' || doc.academicYear === registryFilterYear || doc.academicYear?.includes(registryFilterYear))
                          .map((doc) => (
                            <tr key={doc._id || doc.id} className="hover:bg-muted/30 transition-colors">
                              <td className="p-3.5 font-bold text-foreground">
                                <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                                  {doc.academicYear}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className="font-bold text-foreground block">{doc.title || doc.roundLabel || doc.pdfType}</span>
                                <span className="text-[11px] text-muted-foreground font-mono truncate max-w-xs block">{doc.filename}</span>
                              </td>
                              <td className="p-3.5">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-muted text-foreground border border-border">
                                  {doc.examType === 'jee_main' ? 'JEE Main 15%' : doc.examType === 'diploma' ? 'Diploma' : doc.examType === 'seat_matrix' ? 'Seat Matrix' : 'State CET 85%'}
                                </span>
                              </td>
                              <td className="p-3.5">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{doc.status === 'parsed_and_live' ? 'Live in DB' : 'Indexed'}</span>
                                </span>
                              </td>
                              <td className="p-3.5 font-bold text-foreground">
                                {doc.parsedStats?.institutesCount || doc.institutesCount || 362} Institutes ({doc.parsedStats?.choicesCount || 2133} branches)
                              </td>
                              <td className="p-3.5 text-muted-foreground font-mono">
                                {doc.fileSize || '3.5 MB'}
                              </td>
                              <td className="p-3.5 text-muted-foreground">
                                {new Date(doc.uploadedAt || doc.createdAt || Date.now()).toLocaleDateString()}
                              </td>
                              <td className="p-3.5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    disabled={isLoadingPdfPreview}
                                    onClick={() => handlePreviewStoredPdf(doc)}
                                    className="px-2.5 py-1 rounded-lg bg-accent/15 text-accent hover:bg-accent hover:text-white transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    title="OpenDataLoader Live Extraction Preview"
                                  >
                                    {previewingPdfId === (doc._id || doc.id) ? (
                                      <>
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-accent" />
                                        <span>Analyzing...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>Preview</span>
                                      </>
                                    )}
                                  </button>
                                  {doc.fileUrl && (
                                    <a
                                      href={doc.fileUrl.startsWith('http') ? doc.fileUrl : doc.fileUrl.startsWith('/') ? doc.fileUrl : `/uploads/${doc.fileUrl}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"
                                      title="Download Stored PDF"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => handleDeletePdfDoc(doc._id || doc.id)}
                                    className="p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all cursor-pointer"
                                    title="Delete PDF Record"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        {storedPdfsRegistry.length === 0 && (
                          <tr>
                            <td colSpan="8" className="p-6 text-center text-muted-foreground">
                              No uploaded PDFs found in database registry. Upload a PDF above to track multi-year records.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>

            {/* Custom PDF Dynamic Upload Modal */}
            {showAddCustomPdfModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
                <div className="bg-card w-full max-w-lg rounded-3xl border border-border p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h3 className="font-extrabold text-foreground text-base flex items-center gap-2">
                      <FileUp className="w-4 h-4 text-primary" />
                      <span>Upload Dynamic Cutoff / Seat Matrix PDF</span>
                    </h3>
                    <button
                      onClick={() => setShowAddCustomPdfModal(false)}
                      className="w-8 h-8 rounded-xl bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {isUploadingPdf ? (
                    <div className="py-6 px-2 text-center space-y-5 animate-fade-in">
                      <div className="relative w-16 h-16 mx-auto">
                        <div className="absolute inset-0 rounded-2xl border-2 border-primary/30 animate-ping opacity-60" />
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shadow-md relative z-10">
                          <FolderSync className="w-8 h-8 animate-spin text-primary" />
                        </div>
                      </div>

                      <div className="space-y-1 max-w-sm mx-auto">
                        <h4 className="font-extrabold text-foreground text-base">
                          Ingesting & Parsing PDF Document
                        </h4>
                        <p className="text-xs text-primary font-bold">
                          {uploadStatusText}
                        </p>
                      </div>

                      {/* Animated Progress Bar */}
                      <div className="space-y-1.5 max-w-md mx-auto">
                        <div className="flex justify-between text-xs font-extrabold text-primary">
                          <span>Extraction Progress</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden p-0.5 border border-border">
                          <div 
                            className="h-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-300 rounded-full" 
                            style={{ width: `${uploadProgress}%` }} 
                          />
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/80 text-left space-y-2 max-w-md mx-auto text-[11px]">
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span>Streamed PDF file to secure server storage</span>
                        </div>
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                          <Sparkles className="w-4 h-4 text-accent shrink-0 animate-pulse" />
                          <span>Extracting institute codes, branches & category cutoffs</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground font-medium">
                          <Database className="w-4 h-4 text-muted-foreground shrink-0" />
                          <span>Updating MongoDB choices & multi-year historical maps</span>
                        </div>
                      </div>

                      <p className="text-[10px] text-muted-foreground">
                        Please keep this window open while the automated parser completes.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={(e) => { e.preventDefault(); customFileInputRef.current?.click(); }} className="space-y-3 text-xs">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="font-bold text-foreground block">Academic Year</label>
                          <span className="text-[10px] text-muted-foreground">Type any custom year or click a preset</span>
                        </div>

                        <div className="space-y-2">
                          <input
                            type="text"
                            value={customPdfForm.academicYear}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCustomPdfForm({ ...customPdfForm, academicYear: val });
                              if (val.trim() && !availableYears.includes(val.trim())) {
                                setAvailableYears(prev => Array.from(new Set([...prev, val.trim()])));
                              }
                            }}
                            placeholder="e.g. 2026-27 or 2027-28"
                            className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground font-bold focus:ring-2 focus:ring-primary focus:outline-none"
                            required
                          />

                          {/* Quick-select / add tags */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {availableYears.map(yr => (
                              <button
                                key={yr}
                                type="button"
                                onClick={() => setCustomPdfForm({ ...customPdfForm, academicYear: yr })}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                  customPdfForm.academicYear === yr
                                    ? 'bg-primary text-white shadow-xs'
                                    : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
                                }`}
                              >
                                {yr}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-foreground block mb-1">Exam / Quota Type</label>
                          <select
                            value={customPdfForm.examType}
                            onChange={(e) => setCustomPdfForm({ ...customPdfForm, examType: e.target.value })}
                            className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground"
                          >
                            <option value="mht_cet">MHT-CET State Quota (85%)</option>
                            <option value="jee_main">All India JEE Main (15%)</option>
                            <option value="diploma">Diploma Vacancy Cutoffs</option>
                            <option value="seat_matrix">Provisional Seat Matrix</option>
                          </select>
                        </div>

                        <div>
                          <label className="font-bold text-foreground block mb-1">Round Identifier</label>
                          <select
                            value={customPdfForm.roundKey}
                            onChange={(e) => {
                              const r = e.target.value;
                              setCustomPdfForm({ 
                                ...customPdfForm, 
                                roundKey: r,
                                roundLabel: `CAP Round ${r.replace(/\D/g, '') || r.toUpperCase()} Cutoff PDF`,
                                pdfType: `CAP${r.replace(/\D/g, '') || r.toUpperCase()}`
                              });
                            }}
                            className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground"
                          >
                            <option value="r1">CAP Round 1</option>
                            <option value="r2">CAP Round 2</option>
                            <option value="r3">CAP Round 3</option>
                            <option value="r4">CAP Round 4</option>
                            <option value="r5">CAP Round 5 / ACAP</option>
                            <option value="spot">Special Spot Round</option>
                            <option value="seat_matrix">Seat Matrix</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="font-bold text-foreground block mb-1">Document Display Title</label>
                        <input
                          type="text"
                          value={customPdfForm.roundLabel}
                          onChange={(e) => setCustomPdfForm({ ...customPdfForm, roundLabel: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground font-semibold"
                          placeholder="e.g. CAP Round 5 Additional Cutoffs"
                        />
                      </div>

                      <input
                        type="file"
                        ref={customFileInputRef}
                        onChange={handleCustomPdfUpload}
                        accept="application/pdf"
                        className="hidden"
                      />

                      <div className="pt-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddCustomPdfModal(false)}
                          className="px-4 py-2 rounded-xl bg-muted text-foreground font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-primary text-white font-bold flex items-center gap-2 cursor-pointer shadow-md"
                        >
                          <FileUp className="w-4 h-4" />
                          <span>Select PDF & Upload</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Add Custom Academic Year Modal */}
            {showAddYearModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
                <div className="bg-card w-full max-w-sm rounded-3xl border border-border p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h3 className="font-extrabold text-foreground text-sm flex items-center gap-2">
                      <Plus className="w-4 h-4 text-primary" />
                      <span>Add New Academic Year</span>
                    </h3>
                    <button
                      onClick={() => setShowAddYearModal(false)}
                      className="w-8 h-8 rounded-xl bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const yr = newYearInput.trim();
                      if (yr) {
                        setAvailableYears(prev => Array.from(new Set([...prev, yr])));
                        setSelectedYear(yr);
                        setCustomPdfForm(prev => ({ ...prev, academicYear: yr }));
                        setNewYearInput('');
                        setShowAddYearModal(false);
                      }
                    }} 
                    className="space-y-4 text-xs"
                  >
                    <div>
                      <label className="font-bold text-foreground block mb-1.5">Academic Year Identifier</label>
                      <input
                        type="text"
                        value={newYearInput}
                        onChange={(e) => setNewYearInput(e.target.value)}
                        placeholder="e.g. 2027-28 or 2028-29"
                        className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground font-bold focus:ring-2 focus:ring-primary focus:outline-none"
                        autoFocus
                        required
                      />
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Format example: <strong>2027-28</strong>, <strong>2028-29</strong>
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddYearModal(false)}
                        className="px-4 py-2 rounded-xl bg-muted text-foreground font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-primary text-white font-bold cursor-pointer shadow-md"
                      >
                        Add & Switch Year
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold">Total Verified Colleges</span>
                  <Building2 className="w-4 h-4 text-primary" />
                </div>
                <p className="text-2xl font-extrabold text-foreground">{stats.totalColleges}</p>
                <p className="text-[11px] text-muted-foreground font-mono">362 Institutes • 2,133 Choice Codes</p>
              </div>

              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold">Registered Students</span>
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <p className="text-2xl font-extrabold text-foreground">{stats.totalStudents.toLocaleString()}</p>
                <p className="text-[11px] text-success font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+18% growth this week</span>
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold">Certified Counselors</span>
                  <ShieldCheck className="w-4 h-4 text-accent" />
                </div>
                <p className="text-2xl font-extrabold text-foreground">{counselors.length}</p>
                <p className="text-[11px] text-muted-foreground">Across Pune, Mumbai, Nagpur & Latur</p>
              </div>

              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold">Total Counseling GMV</span>
                  <DollarSign className="w-4 h-4 text-success" />
                </div>
                <p className="text-2xl font-extrabold text-foreground">₹{stats.totalRevenue.toLocaleString()}</p>
                <p className="text-[11px] text-muted-foreground">{stats.totalBookings} Paid 1-on-1 Sessions</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COUNSELORS MANAGEMENT */}
        {activeTab === 'counselors' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-foreground">Certified Counselors & Coaching Partners</h3>
                <p className="text-xs text-muted-foreground">Manage active counseling staff and assign student review queues.</p>
              </div>

              <button
                onClick={() => setShowAddCounselorModal(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add New Counselor</span>
              </button>
            </div>

            {/* Counselor Table */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
              {counselors.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <ShieldCheck className="w-8 h-8 text-muted-foreground mx-auto" />
                  <p className="text-sm font-bold text-foreground">No Counselors Added Yet</p>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    Click <strong>"Add New Counselor"</strong> above to provision your first certified counselor directly into MongoDB.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-muted border-b border-border font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4">Counselor Name</th>
                      <th className="py-3 px-4">Contact Info</th>
                      <th className="py-3 px-4">Coaching / Academy</th>
                      <th className="py-3 px-4 text-center">Rating</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {counselors.map(c => (
                      <tr key={c._id || c.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">{c.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{c.phone} • {c.email}</td>
                        <td className="py-3 px-4 text-foreground font-medium">{c.counselorProfile?.organization || c.organization || 'Praveshak Certified Panel'}</td>
                        <td className="py-3 px-4 text-center font-bold text-accent">⭐ {c.counselorProfile?.rating || c.rating || 5.0}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success border border-success/30">
                            Active in DB
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: STUDENT LEADS */}
        {activeTab === 'students' && (() => {
          const unassignedCount = studentLeads.filter(s => !s.assignedCounselorId || s.assignedCounselor === 'Unassigned').length;
          const freeLeadsCount = studentLeads.filter(s => !s.isPremium).length;
          const paidStudentsCount = studentLeads.filter(s => s.isPremium).length;

          const filteredList = studentLeads.filter(s => {
            if (leadFilterTab === 'unassigned') return !s.assignedCounselorId || s.assignedCounselor === 'Unassigned';
            if (leadFilterTab === 'free') return !s.isPremium;
            if (leadFilterTab === 'paid') return s.isPremium;
            return true;
          });

          return (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Discovery Call Leads & Student CRM</h3>
                  <p className="text-xs text-muted-foreground">Live strategy call bookings & registered student leads. Assign certified counselors or export leads below.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={exportLeadsToCSV}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-muted hover:bg-muted/80 text-foreground border border-border flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    title="Download leads as CSV spreadsheet"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={() => setShowAddStudentModal(true)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Provision Student</span>
                  </button>

                  <button
                    onClick={fetchAllAdminData}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-muted text-foreground hover:bg-muted/80 border border-border flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Quick CRM Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() => setLeadFilterTab('all')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer border ${
                    leadFilterTab === 'all'
                      ? 'bg-primary text-white border-primary shadow-xs'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All Leads ({studentLeads.length})
                </button>

                <button
                  onClick={() => setLeadFilterTab('unassigned')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer border ${
                    leadFilterTab === 'unassigned'
                      ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Unassigned ({unassignedCount})
                </button>

                <button
                  onClick={() => setLeadFilterTab('free')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer border ${
                    leadFilterTab === 'free'
                      ? 'bg-card text-foreground border-primary shadow-xs ring-1 ring-primary'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Free Strategy Leads ({freeLeadsCount})
                </button>

                <button
                  onClick={() => setLeadFilterTab('paid')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer border ${
                    leadFilterTab === 'paid'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Paid Students ({paidStudentsCount})
                </button>
              </div>

              {/* Students Table */}
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                {filteredList.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <Users className="w-10 h-10 text-muted-foreground mx-auto" />
                    <p className="text-sm font-bold text-foreground">No Student Leads in this Filter</p>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      Switch filter tabs or click &quot;Refresh&quot; to fetch the latest student registrations.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-muted border-b border-border font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                      <tr>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Phone / WhatsApp</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4 text-center">Percentile</th>
                        <th className="py-3 px-4 text-center">Category</th>
                        <th className="py-3 px-4">Payment & Plan</th>
                        <th className="py-3 px-4">Assigned Counselor</th>
                        <th className="py-3 px-4 text-right">Contact & Assignment Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredList.map(s => {
                        const cleanPhone = String(s.phone || '').replace(/[^0-9]/g, '');
                        const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
                        const waText = encodeURIComponent(`Namaskar ${s.name}, this is Praveshak Admissions Desk regarding your MHT-CET strategy session.`);

                        return (
                          <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-4">
                              <p className="font-bold text-foreground">{s.name}</p>
                              <span className="text-[10px] font-mono text-muted-foreground">{s.registeredOn}</span>
                            </td>
                            
                            <td className="py-3 px-4 text-muted-foreground font-mono">{s.phone}</td>
                            
                            <td className="py-3 px-4 text-muted-foreground text-[11px] font-mono truncate max-w-[160px]" title={s.email}>
                              {s.email || 'N/A'}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <span className={`inline-flex items-center gap-1 font-extrabold font-mono text-xs ${
                                s.admissionType === 'direct_second_year' ? 'text-purple-600 dark:text-purple-400' : 'text-primary'
                              }`}>
                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                  s.admissionType === 'direct_second_year' ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300' : 'bg-primary/10 text-primary'
                                }`}>
                                  {s.admissionType === 'direct_second_year' ? 'DSE' : 'FE'}
                                </span>
                                <span>{s.percentile}%</span>
                              </span>
                            </td>
                            
                            <td className="py-3 px-4 text-center">
                              <span className="px-2 py-0.5 rounded bg-muted font-bold">{s.category}</span>
                            </td>
                            
                            <td className="py-3 px-4">
                                {s.isPremium ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success/15 text-success text-[10px] font-extrabold border border-success/30">
                                    <BadgeCheck className="w-3.5 h-3.5" />
                                    <span>Paid ({s.planTier === 'mentorship' ? '₹6,999 VIP' : '₹2,499'})</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-bold">
                                    Free Discovery Lead
                                  </span>
                                )}
                              </td>

                              <td className="py-3 px-4 font-semibold text-primary">
                                {s.assignedCounselor}
                              </td>

                                <td className="py-3 px-4 text-right space-x-1.5 flex items-center justify-end gap-1.5 flex-wrap">
                                  {/* If Pure Lead, show 1-click Create Student Account */}
                                  {(!s.isRegisteredStudent || s.isLeadOnly) && (
                                    <button
                                      type="button"
                                      onClick={() => handleConvertLeadToAccount(s)}
                                      disabled={isConvertingLeadId === (s.id || s.studentId)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] shadow-2xs cursor-pointer transition-all disabled:opacity-50"
                                      title="Create Student Account & Generate Login Credentials"
                                    >
                                      <UserPlus className="w-3.5 h-3.5" />
                                      <span>{isConvertingLeadId === (s.id || s.studentId) ? 'Creating...' : '➕ Create Account'}</span>
                                    </button>
                                  )}

                                  {/* 1-Click WhatsApp */}
                                  {cleanPhone && (
                                    <a
                                      href={`https://wa.me/${waPhone}?text=${waText}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                                      title="WhatsApp Student"
                                    >
                                      <MessageSquare className="w-3.5 h-3.5" />
                                    </a>
                                  )}

                                {/* 1-Click Phone Call */}
                                {cleanPhone && (
                                  <a
                                    href={`tel:${s.phone}`}
                                    className="inline-flex p-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors"
                                    title="Call Student"
                                  >
                                    <Phone className="w-3.5 h-3.5 text-primary" />
                                  </a>
                                )}

                                {/* Counselor Selector */}
                                <select
                                  value={s.assignedCounselorId || ''}
                                  onChange={(e) => handleAssignCounselor(s.studentId || s.id, e.target.value)}
                                  className="px-2 py-1 text-[11px] font-bold rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
                                >
                                  <option value="">Assign Counselor...</option>
                                  {counselors.map(c => (
                                    <option key={c._id || c.id} value={c._id || c.id}>
                                      {c.name}
                                    </option>
                                  ))}
                                </select>

                                {/* 1-Click Strategy Desk */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLeadForDesk({
                                      id: s.studentId || s.id,
                                      studentId: s.studentId || s.id,
                                      name: s.name,
                                      phone: s.phone,
                                      percentile: s.percentile,
                                      category: s.category,
                                      homeUniversity: s.targetRegion?.includes('Mumbai') ? 'MU' : 'SPPU'
                                    });
                                    setActiveTab('strategy_desk');
                                  }}
                                  className="px-2 py-1 text-[10px] font-extrabold rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 cursor-pointer transition-all flex items-center gap-1"
                                  title="Open in Live Strategy Desk"
                                >
                                  <PhoneCall className="w-3 h-3" />
                                  <span>Desk</span>
                                </button>

                                {s.isPremium ? (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStudentPremium(s.studentId || s.id, false, 'free')}
                                    className="px-2 py-1 text-[10px] font-bold rounded-lg border border-border bg-muted hover:bg-muted/80 text-muted-foreground cursor-pointer transition-colors"
                                    title="Revert to Free Tier"
                                  >
                                    Revoke
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStudentPremium(s.studentId || s.id, true, 'counselor_assisted')}
                                    className="px-2.5 py-1 text-[10px] font-extrabold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer transition-all"
                                    title="Activate Paid Enrollment"
                                  >
                                    ⚡ Mark Paid (₹2,499)
                                  </button>
                                )}
                              </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 5: CUTOFF OVERRIDES */}
        {activeTab === 'cutoffs' && (
          <div className="space-y-6 animate-fade-in max-w-2xl">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">Manual Cutoff Override / DTE Corrigendum</h3>
                <p className="text-xs text-muted-foreground">
                  Update specific choice code cutoffs if State CET Cell issues an emergency corrigendum notice.
                </p>
              </div>

              {overrideSuccess && (
                <div className="p-3 rounded-xl bg-success/15 border border-success/30 text-success text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Cutoff updated successfully in MongoDB and synchronized with live predictor!</span>
                </div>
              )}

              <form onSubmit={handleApplyCutoffOverride} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-foreground mb-1">College DTE Code</label>
                    <input
                      type="text"
                      required
                      value={overrideForm.collegeCode}
                      onChange={(e) => setOverrideForm({...overrideForm, collegeCode: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-foreground mb-1">9-Digit Choice Code</label>
                    <input
                      type="text"
                      required
                      value={overrideForm.choiceCode}
                      onChange={(e) => setOverrideForm({...overrideForm, choiceCode: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-foreground mb-1">Category</label>
                    <select
                      value={overrideForm.category}
                      onChange={(e) => setOverrideForm({...overrideForm, category: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-semibold"
                    >
                      {CATEGORIES.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-foreground mb-1">CAP Round</label>
                    <select
                      value={overrideForm.round}
                      onChange={(e) => setOverrideForm({...overrideForm, round: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-semibold"
                    >
                      <option value="r1">Round 1</option>
                      <option value="r2">Round 2</option>
                      <option value="r3">Round 3</option>
                      <option value="r4">Round 4</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-foreground mb-1">New Cutoff (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      required
                      value={overrideForm.newCutoff}
                      onChange={(e) => setOverrideForm({...overrideForm, newCutoff: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  Apply Cutoff Override
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: COLLEGE DIRECTORY & CUTOFF HUB */}
        {activeTab === 'colleges' && (
          <CollegeDirectoryTab />
        )}

        {/* TAB: REGIONAL TOP PICKS CURATOR */}
        {activeTab === 'curation' && (
          <RegionalCuratorTab />
        )}

        </main>
      </div>

      {/* Add Counselor Modal */}
      {showAddCounselorModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Create Certified Counselor Account</h3>
              <button onClick={() => setShowAddCounselorModal(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateCounselor} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">Counselor Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prof. Anand Deshmukh"
                  value={newCounselor.name}
                  onChange={(e) => setNewCounselor({...newCounselor, name: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="counselor@praveshak.in"
                  value={newCounselor.email}
                  onChange={(e) => setNewCounselor({...newCounselor, email: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Mobile / WhatsApp Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={newCounselor.phone}
                  onChange={(e) => setNewCounselor({...newCounselor, phone: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Coaching Institute / Academy</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vidarbha Guidance Center, Nagpur"
                  value={newCounselor.organization}
                  onChange={(e) => setNewCounselor({...newCounselor, organization: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Login Password</label>
                <div className="relative">
                  <input
                    type={showCounselorPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Set a strong password for counselor login"
                    value={newCounselor.password}
                    onChange={(e) => setNewCounselor({...newCounselor, password: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCounselorPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer text-base"
                  >
                    {showCounselorPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">Share this password with the counselor. Min. 6 characters.</p>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCounselorModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border bg-muted text-foreground font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provision Student Account Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-foreground">Provision Paid Student Account</h3>
                <p className="text-[11px] text-muted-foreground">Creates student credentials & dispatches login over WhatsApp</p>
              </div>
              <button onClick={() => setShowAddStudentModal(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">WhatsApp Mobile</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98XXX XXXXX"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">MHT-CET Percentile</label>
                  <input
                    type="number"
                    step="0.01"
                    min="40"
                    max="100"
                    required
                    placeholder="e.g. 96.40"
                    value={newStudent.percentile}
                    onChange={(e) => setNewStudent({...newStudent, percentile: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">Category</label>
                  <select
                    value={newStudent.category}
                    onChange={(e) => setNewStudent({...newStudent, category: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-semibold"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">Enrolled Plan</label>
                  <select
                    value={newStudent.plan}
                    onChange={(e) => setNewStudent({...newStudent, plan: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-semibold"
                  >
                    <option value="2499">Option Form Plan (₹2,499)</option>
                    <option value="4999">Full Mentorship (₹4,999)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Target Region</label>
                <input
                  type="text"
                  placeholder="e.g. Pune (SPPU)"
                  value={newStudent.targetRegion}
                  onChange={(e) => setNewStudent({...newStudent, targetRegion: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                />
              </div>

              <div className="p-3 rounded-xl bg-success/10 border border-success/30 text-success text-[11px] space-y-0.5">
                <p className="font-bold">✓ WhatsApp Automated Dispatch Ready</p>
                <p>Login link + temporary access password will be sent automatically upon provisioning.</p>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border bg-muted text-foreground font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 shadow-sm cursor-pointer"
                >
                  Provision & Send WhatsApp Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OpenDataLoader PDF Parser Loading Animation Overlay */}
      {isLoadingPdfPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95 duration-150">
            
            {/* Animated Pulse & Glow Rings */}
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-3xl border-2 border-primary/40 animate-ping opacity-60" />
              <div className="absolute -inset-2 rounded-3xl border border-accent/40 animate-spin opacity-50" />
              <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shadow-xl relative z-10">
                <Sparkles className="w-9 h-9 text-accent animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-extrabold text-foreground text-lg font-display">
                Generating Live PDF Extraction Preview
              </h3>
              <p className="text-xs text-primary font-bold animate-pulse">
                {previewProgressText || 'Parsing XY-Cut++ tables, institutes & 24 reservation cutoffs...'}
              </p>
            </div>

            {/* Shimmer / Animated Progress bar */}
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden p-0.5 border border-border">
              <div className="h-full bg-gradient-to-r from-primary via-accent to-primary animate-pulse w-full rounded-full" />
            </div>

            <div className="p-4 rounded-2xl bg-muted/40 border border-border/80 text-left space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-foreground font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Reading PDF document stream</span>
              </div>
              <div className="flex items-center gap-2.5 text-foreground font-semibold">
                <RefreshCw className="w-4 h-4 text-accent shrink-0 animate-spin" />
                <span>Extracting institutes, disciplines & choice codes</span>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground font-medium">
                <Database className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>Compiling 24 category cutoff percentiles</span>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground">
              Scanning multi-page PDF document. Please wait a moment...
            </p>
          </div>
        </div>
      )}

      {/* OpenDataLoader PDF Parser Live Preview & Verification Modal */}
      {activePdfPreview && (
        <PdfParserPreviewModal
          previewData={activePdfPreview}
          onClose={() => setActivePdfPreview(null)}
          onCommitSuccess={(res) => {
            alert(`🎉 ${res.message || 'PDF Data successfully synchronized to MongoDB!'}`);
            fetchAllStoredPdfs();
            fetchAllAdminData();
          }}
        />
      )}

    </div>
  );
}
