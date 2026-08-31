import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  PhoneCall,
  Phone,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Clock,
  ChevronRight,
  Plus,
  Crown,
  Calendar,
  AlertCircle,
  FileText,
  UserCheck,
  CheckSquare,
  Square,
  Lock,
  ArrowRight,
  Columns,
  List,
  Edit3,
  History,
  MoreVertical,
  X,
  Send,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  ExternalLink,
  Video
} from 'lucide-react';
import { counselorAPI } from '../../api/apiClient';

const PIPELINE_COLUMNS = [
  { id: 'assigned', label: 'Assigned (New)', accentBg: 'bg-emerald-500', badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', desc: 'Pending 1st Strategy Call' },
  { id: 'in_discussion', label: 'In Discussion', accentBg: 'bg-amber-500', badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', desc: 'Active Multi-Call Follow-ups' },
  { id: 'form_in_progress', label: 'Form In Progress', accentBg: 'bg-blue-500', badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', desc: 'Choice List Being Curated' },
  { id: 'assisted_filing', label: '👑 VIP Assisted Filing', accentBg: 'bg-purple-500', badgeColor: 'bg-purple-500/15 text-purple-600 dark:text-purple-400', desc: '₹4,999 Form Filled on Behalf' },
  { id: 'completed', label: 'Certified & Locked', accentBg: 'bg-teal-500', badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400', desc: 'Audit Certified & DTE Locked' }
];

export default function CounselorPipelineTab({
  students = [],
  onSelectStudent,
  onStartStrategyCall,
  onUpdateStudentData
}) {
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'today' | 'vip_filing' | 'followup' | 'completed'
  
  // Drag and drop state
  const [draggedStudentId, setDraggedStudentId] = useState(null);
  const [dragOverColumnId, setDragOverColumnId] = useState(null);

  // Modals state
  const [activeCallLogStudent, setActiveCallLogStudent] = useState(null);
  const [activeVipFilingStudent, setActiveVipFilingStudent] = useState(null);
  const [activeWhatsAppStudent, setActiveWhatsAppStudent] = useState(null);
  const [activeDocsAuditStudent, setActiveDocsAuditStudent] = useState(null);
  const [activeAccountCreatedModal, setActiveAccountCreatedModal] = useState(null);
  const [isConvertingLeadId, setIsConvertingLeadId] = useState(null);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // New Walk-in Lead Form State
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    cetPercentile: 92.5,
    category: 'OPEN',
    targetRegion: 'Pune (SPPU)',
    planTier: 'free_strategy_call',
    notes: ''
  });
  const [isCreatingLead, setIsCreatingLead] = useState(false);

  // New Call Log Form State
  const [newCallLog, setNewCallLog] = useState({
    outcome: 'Discussed Option Form Choices',
    notes: '',
    nextCallbackDate: ''
  });
  const [isLoggingCall, setIsLoggingCall] = useState(false);

  // VIP Filing Form State
  const [vipFilingState, setVipFilingState] = useState({
    isFilledOnBehalf: false,
    dteAppId: '',
    dtePasswordStored: false,
    choiceCountFilled: 30,
    isOtpVerified: false,
    isLocked: false,
    filingNotes: ''
  });
  const [isSavingFiling, setIsSavingFiling] = useState(false);

  // WhatsApp Smart Template Selector
  const [selectedWaTemplateKey, setSelectedWaTemplateKey] = useState('invite');
  const [customWaMessage, setCustomWaMessage] = useState('');

  // Document Audit Form State
  const [docsAuditState, setDocsAuditState] = useState({
    casteCert: true,
    casteValidity: false,
    nclValid: false,
    incomeCert: false,
    ewsProforma: false
  });
  const [isSavingDocs, setIsSavingDocs] = useState(false);

  // Filtered Students List
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (s.name || '').toLowerCase().includes(q);
        const matchPhone = (s.phone || '').includes(q);
        const matchId = (s.id || s.studentId || '').toLowerCase().includes(q);
        const matchCat = (s.category || '').toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchId && !matchCat) return false;
      }

      // 2. Filter Mode
      if (filterMode === 'today') {
        const slot = s.callSlot || '';
        return slot.toLowerCase().includes('today') || slot.toLowerCase().includes('immediate');
      }
      if (filterMode === 'vip_filing') {
        return s.planTier === 'VIP Mentorship' || s.pipelineStage === 'assisted_filing';
      }
      if (filterMode === 'followup') {
        return s.reviewStatus?.includes('Follow-up') || s.pipelineStage === 'in_discussion';
      }
      if (filterMode === 'completed') {
        return s.pipelineStage === 'completed' || s.reviewStatus === 'Certified Safe';
      }

      return true;
    });
  }, [students, searchQuery, filterMode]);

  // Group Students by Pipeline Stage for Kanban
  const kanbanColumns = useMemo(() => {
    const map = {
      assigned: [],
      in_discussion: [],
      form_in_progress: [],
      assisted_filing: [],
      completed: []
    };

    filteredStudents.forEach(s => {
      const stage = s.pipelineStage || 'assigned';
      if (map[stage]) {
        map[stage].push(s);
      } else {
        map.assigned.push(s);
      }
    });

    return map;
  }, [filteredStudents]);

  // Move Student to New Pipeline Stage
  const handleMoveStage = async (studentId, newStage) => {
    try {
      await counselorAPI.updatePipelineStage({ studentId, pipelineStage: newStage });
      if (onUpdateStudentData) {
        onUpdateStudentData(studentId, { pipelineStage: newStage });
      }
    } catch (err) {
      console.error('Error updating stage:', err);
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, studentId) => {
    e.dataTransfer.setData('text/plain', studentId);
    setDraggedStudentId(studentId);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    if (dragOverColumnId !== colId) {
      setDragOverColumnId(colId);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumnId(null);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    const studentId = e.dataTransfer.getData('text/plain');
    if (studentId) {
      handleMoveStage(studentId, colId);
    }
    setDraggedStudentId(null);
    setDragOverColumnId(null);
  };

  // Open Multi-Call Log Modal
  const handleOpenCallLogModal = (student) => {
    setActiveCallLogStudent(student);
    setNewCallLog({
      outcome: 'Discussed Option Form Choices',
      notes: '',
      nextCallbackDate: ''
    });
  };

  // Submit New Call Log
  const handleSaveCallLog = async (e) => {
    e.preventDefault();
    if (!activeCallLogStudent) return;
    setIsLoggingCall(true);
    try {
      const payload = {
        studentId: activeCallLogStudent.id || activeCallLogStudent.studentId,
        outcome: newCallLog.outcome,
        notes: newCallLog.notes,
        nextCallbackDate: newCallLog.nextCallbackDate
      };
      const res = await counselorAPI.addCallLog(payload);
      if (res.success && onUpdateStudentData) {
        onUpdateStudentData(activeCallLogStudent.id, {
          callHistory: res.callHistory,
          pipelineStage: 'in_discussion',
          reviewStatus: newCallLog.outcome
        });
      }
      setActiveCallLogStudent(null);
    } catch (err) {
      console.error('Error adding call log:', err);
    } finally {
      setIsLoggingCall(false);
    }
  };

  // Open VIP Filing Checklist Modal
  const handleOpenVipFilingModal = (student) => {
    setActiveVipFilingStudent(student);
    const existing = student.assistedFiling || {};
    setVipFilingState({
      isFilledOnBehalf: existing.isFilledOnBehalf || false,
      dteAppId: existing.dteAppId || student.dteApplicationId || '',
      dtePasswordStored: existing.dtePasswordStored || false,
      choiceCountFilled: existing.choiceCountFilled || student.choiceCount || 30,
      isOtpVerified: existing.isOtpVerified || false,
      isLocked: existing.isLocked || false,
      filingNotes: existing.filingNotes || ''
    });
  };

  // Save VIP Filing Checklist
  const handleSaveVipFiling = async (e) => {
    e.preventDefault();
    if (!activeVipFilingStudent) return;
    setIsSavingFiling(true);
    try {
      const payload = {
        studentId: activeVipFilingStudent.id || activeVipFilingStudent.studentId,
        assistedFiling: vipFilingState
      };
      const res = await counselorAPI.updateAssistedFiling(payload);
      if (res.success && onUpdateStudentData) {
        onUpdateStudentData(activeVipFilingStudent.id, {
          assistedFiling: res.assistedFiling,
          pipelineStage: vipFilingState.isLocked ? 'completed' : 'assisted_filing',
          reviewStatus: vipFilingState.isLocked ? 'Form Locked on Portal' : 'VIP Filing in Progress'
        });
      }
      setActiveVipFilingStudent(null);
    } catch (err) {
      console.error('Error updating VIP filing status:', err);
    } finally {
      setIsSavingFiling(false);
    }
  };

  // Open WhatsApp Smart Templates Modal
  const handleOpenWhatsAppModal = (student) => {
    setActiveWhatsAppStudent(student);
    setSelectedWaTemplateKey('invite');
    const msg = `Namaste ${student.name}, I am your Praveshak CAP Counseling Specialist. I am calling to discuss your MHT-CET ${student.percentile}% option form strategy and finalize your top 30 college choices. Please join our 1-on-1 session: https://meet.google.com/pvr-cap26-opt`;
    setCustomWaMessage(msg);
  };

  const handleSelectWaTemplate = (tplKey, student) => {
    setSelectedWaTemplateKey(tplKey);
    let msg = '';
    if (tplKey === 'invite') {
      msg = `Namaste ${student.name}, I am your Praveshak CAP Counseling Specialist. I am calling to discuss your MHT-CET ${student.percentile}% option form strategy and finalize your top 30 college choices. Please join our 1-on-1 session: https://meet.google.com/pvr-cap26-opt`;
    } else if (tplKey === 'summary') {
      msg = `Namaste ${student.name}, here is your Praveshak CAP Strategy Summary based on your ${student.percentile}% in ${student.category} category. We have balanced your choices with Top Dream choices, High-Probability Targets, and 100% Safe Backups. Please review your draft proforma PDF on the portal.`;
    } else if (tplKey === 'vip_otp') {
      msg = `URGENT - CAP Option Form Lock: Namaste! I have filled all ${student.choiceCount || 30} choice codes on the official State CET Cell candidate portal for ${student.name}. Kindly share the 6-digit confirmation OTP sent by DTE to your mobile so I can finalize and lock the option form.`;
    } else if (tplKey === 'docs_alert') {
      msg = `Important CAP Verification Alert: Kindly keep your ${student.category} category certificates ready (Caste Validity / Non-Creamy Layer valid till 31 March / Income Certificate < 8L) to ensure zero risk of seat cancellation during CAP Round 1 allotment.`;
    }
    setCustomWaMessage(msg);
  };

  // Open Document Audit Modal
  const handleOpenDocsAuditModal = (student) => {
    setActiveDocsAuditStudent(student);
    const isReserved = student.category && student.category !== 'OPEN';
    setDocsAuditState({
      casteCert: isReserved,
      casteValidity: isReserved ? (student.docReadiness > 80) : false,
      nclValid: isReserved ? (student.docReadiness >= 100) : false,
      incomeCert: student.category === 'EWS' || student.isTFWS || false,
      ewsProforma: student.category === 'EWS' || false
    });
  };

  const handleSaveDocsAudit = async (e) => {
    e.preventDefault();
    if (!activeDocsAuditStudent) return;
    setIsSavingDocs(true);
    try {
      const isReserved = activeDocsAuditStudent.category && activeDocsAuditStudent.category !== 'OPEN';
      let readyPercent = 100;
      if (isReserved) {
        let count = 0;
        if (docsAuditState.casteCert) count++;
        if (docsAuditState.casteValidity) count++;
        if (docsAuditState.nclValid) count++;
        readyPercent = Math.round((count / 3) * 100);
      }
      await counselorAPI.updateDocsAudit({
        studentId: activeDocsAuditStudent.id || activeDocsAuditStudent.studentId,
        docChecklist: docsAuditState
      });
      if (onUpdateStudentData) {
        onUpdateStudentData(activeDocsAuditStudent.id, { docReadiness: readyPercent });
      }
      setActiveDocsAuditStudent(null);
    } catch (err) {
      console.error('Error saving docs audit:', err);
    } finally {
      setIsSavingDocs(false);
    }
  };

  // Convert Lead to Student Account Handler
  const handleConvertLeadToAccount = async (student) => {
    try {
      setIsConvertingLeadId(student.id);
      const res = await counselorAPI.convertLeadToAccount(student.id);
      if (res.success && res.user) {
        if (onUpdateStudentData) {
          onUpdateStudentData(student.id, {
            ...student,
            isLeadOnly: false,
            planTier: 'Counselor-Assisted',
            dteApplicationId: res.user.dteApplicationId,
            studentId: res.user.id
          });
        }
        setActiveAccountCreatedModal({
          user: res.user,
          whatsAppText: res.whatsAppText,
          phone: res.user.phone,
          name: res.user.name,
          password: res.user.temporaryPassword || 'Student@123'
        });
      } else {
        alert(res.message || 'Could not create student account.');
      }
    } catch (err) {
      console.error('Error converting lead to account:', err);
      alert(err.response?.data?.message || 'Failed to create student account.');
    } finally {
      setIsConvertingLeadId(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      
      {/* 🧭 Top Operations Header & Quick Filter Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-foreground tracking-tight flex items-center gap-2 flex-wrap">
              <span>Counselor CRM &amp; Pipeline Operations</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-primary/10 text-primary border border-primary/20">
                {filteredStudents.length} {filteredStudents.length === 1 ? 'Active Candidate' : 'Active Candidates'}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Drag-and-drop candidate stages, log multi-call timeline notes, trigger 1-click WhatsApp pitches, and execute ₹4,999 on-behalf form filing.
            </p>
          </div>

          {/* Action Buttons: Add Walk-in Lead & View Mode Toggle */}
          <div className="flex items-center gap-2.5 flex-wrap self-start md:self-auto">
            {/* + Add Walk-in Lead */}
            <button
              type="button"
              onClick={() => setShowAddLeadModal(true)}
              className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold flex items-center gap-1.5 shadow-2xs hover:bg-primary/90 cursor-pointer transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Add Walk-in Lead</span>
            </button>

            {/* View Mode Toggle (Kanban vs Table) */}
            <div className="bg-muted p-1 rounded-xl border border-border flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-card text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Kanban Board</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-card text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search & Quick Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by student name, phone, application ID or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filterMode === 'all' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All ({students.length})
            </button>
            <button
              onClick={() => setFilterMode('today')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filterMode === 'today' ? 'bg-accent text-white' : 'bg-accent/10 text-accent border border-accent/20'
              }`}
            >
              📞 Calls Today
            </button>
            <button
              onClick={() => setFilterMode('vip_filing')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filterMode === 'vip_filing' ? 'bg-purple-600 text-white' : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
              }`}
            >
              👑 VIP ₹4,999 Filing
            </button>
            <button
              onClick={() => setFilterMode('followup')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filterMode === 'followup' ? 'bg-warning text-warning-foreground' : 'bg-warning/10 text-warning border border-warning/20'
              }`}
            >
              ⏳ Follow-ups
            </button>
            <button
              onClick={() => setFilterMode('completed')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                filterMode === 'completed' ? 'bg-success text-white' : 'bg-success/10 text-success border border-success/20'
              }`}
            >
              ✓ Certified &amp; Locked
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          VIEW 1: KANBAN PIPELINE BOARD (5 COLUMNS WITH DRAG & DROP)
         ========================================================================= */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 items-start overflow-x-auto pb-6 pt-1 px-1 scrollbar-thin">
          {PIPELINE_COLUMNS.map(col => {
            const colStudents = kanbanColumns[col.id] || [];
            const isColumnTarget = dragOverColumnId === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`w-72 sm:w-80 shrink-0 bg-card rounded-2xl border shadow-xs flex flex-col overflow-hidden transition-all ${
                  isColumnTarget
                    ? 'border-primary ring-2 ring-primary/40 bg-primary/5'
                    : 'border-border'
                }`}
              >
                {/* Column Top Accent Strip */}
                <div className={`h-1.5 w-full ${col.accentBg || 'bg-primary'}`} />

                {/* Column Header */}
                <div className="p-3.5 border-b border-border/80 flex items-center justify-between bg-muted/20">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-extrabold text-xs text-foreground">{col.label}</h3>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-black ${col.badgeColor}`}>
                        {colStudents.length}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">{col.desc}</p>
                  </div>
                </div>

                {/* Column Cards List */}
                <div className="p-3 space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto">
                  {colStudents.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground/60 text-[11px] italic">
                      Drag candidates here
                    </div>
                  ) : (
                    colStudents.map(student => {
                      const isVip = student.planTier === 'VIP Mentorship';
                      const isAssisted = student.isPremium || student.planTier === 'Counselor-Assisted';
                      const callLogsCount = student.callHistory ? student.callHistory.length : 0;
                      const assisted = student.assistedFiling || {};
                      const isDragging = draggedStudentId === student.id;
                      const isReserved = student.category && student.category !== 'OPEN';
                      const docsOk = student.docReadiness >= 100;

                      return (
                        <div
                          key={student.id}
                          draggable={true}
                          onDragStart={(e) => handleDragStart(e, student.id)}
                          className={`bg-card rounded-xl border border-border p-3.5 shadow-2xs hover:shadow-md hover:border-primary/40 transition-all space-y-2.5 group text-xs cursor-grab active:cursor-grabbing ${
                            isDragging ? 'opacity-40 scale-95 border-dashed border-primary' : ''
                          }`}
                        >
                          {/* Top: Name & Badges */}
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-1.5">
                              <h4 className="font-extrabold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                                {student.name}
                              </h4>
                              {isVip ? (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 shrink-0">
                                  👑 VIP
                                </span>
                              ) : isAssisted ? (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                                  ₹2.4k
                                </span>
                              ) : null}
                            </div>

                            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                              <strong className="text-primary">{student.percentile}%</strong>
                              <span>•</span>
                              <span>{student.category}</span>
                              <span>•</span>
                              <span>{student.homeUniversity}</span>
                            </p>
                          </div>

                          {/* Lead to Student Account Activation Banner */}
                          {student.isLeadOnly && (
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                  <span>📌 Discovery Lead</span>
                                </span>
                                <span className="text-[9px] text-muted-foreground">No Account Yet</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleConvertLeadToAccount(student)}
                                disabled={isConvertingLeadId === student.id}
                                className="w-full py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-all disabled:opacity-50"
                                title="Create Student Account & Portal Login"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>{isConvertingLeadId === student.id ? 'Creating Account...' : '➕ Create Student Account'}</span>
                              </button>
                            </div>
                          )}

                          {/* Category Document Readiness Check Indicator */}
                          {isReserved && (
                            <div className="flex items-center justify-between text-[10px] p-1.5 rounded-lg bg-muted/40 border border-border/60">
                              <span className="flex items-center gap-1 text-muted-foreground font-bold">
                                {docsOk ? (
                                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                                ) : (
                                  <ShieldAlert className="w-3 h-3 text-amber-500" />
                                )}
                                <span>{docsOk ? 'Docs 100% Ready' : 'Doc Audit Needed'}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenDocsAuditModal(student)}
                                className="text-primary hover:underline font-extrabold cursor-pointer text-[9px]"
                              >
                                Check
                              </button>
                            </div>
                          )}

                          {/* Call Notes & History Badge */}
                          <div className="p-2 rounded-lg bg-muted/40 border border-border/60 space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold text-muted-foreground flex items-center gap-1">
                                <History className="w-3 h-3 text-primary" />
                                <span>{callLogsCount > 0 ? `${callLogsCount} Calls Logged` : 'No Calls Yet'}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenCallLogModal(student)}
                                className="text-primary hover:underline font-extrabold cursor-pointer"
                              >
                                + Log Call
                              </button>
                            </div>

                            {/* Latest Call Note Snippet */}
                            {callLogsCount > 0 ? (
                              <p className="text-[10px] text-foreground/80 italic line-clamp-1">
                                "{student.callHistory[callLogsCount - 1].notes || student.callHistory[callLogsCount - 1].outcome}"
                              </p>
                            ) : (
                              <p className="text-[10px] text-muted-foreground italic line-clamp-1">
                                "{student.notes || '1st call scheduled'}"
                              </p>
                            )}
                          </div>

                          {/* VIP ₹4,999 Assisted Filing Status Indicator */}
                          {isVip && (
                            <div className="p-1.5 rounded-lg bg-purple-500/5 border border-purple-500/20 flex items-center justify-between text-[10px]">
                              <span className="font-extrabold text-purple-600 dark:text-purple-400 flex items-center gap-1">
                                <Crown className="w-3 h-3" />
                                <span>{assisted.isLocked ? '✓ Form Locked' : assisted.isFilledOnBehalf ? '⏳ Form Filled' : 'Filing Pending'}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenVipFilingModal(student)}
                                className="text-purple-600 dark:text-purple-400 hover:underline font-bold cursor-pointer"
                              >
                                Checklist
                              </button>
                            </div>
                          )}

                          {/* Quick Operations Strip */}
                          <div className="pt-1.5 border-t border-border/60 flex items-center justify-between gap-1 flex-wrap">
                            <div className="flex items-center gap-1">
                              {/* If VIP, show 1-click Video Meet */}
                              {isVip && (
                                <button
                                  type="button"
                                  onClick={() => window.open(`https://meet.google.com/pvr-${(student.dteApplicationId || 'cap26').toLowerCase().slice(-6)}-opt`, '_blank')}
                                  className="px-2 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                  title="Launch 1-on-1 Google Meet Video Room"
                                >
                                  <Video className="w-3 h-3" />
                                  <span>Meet</span>
                                </button>
                              )}

                              {/* 1-Click Strategy Desk */}
                              <button
                                type="button"
                                onClick={() => onStartStrategyCall(student)}
                                className="px-2 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 font-extrabold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                                title="Open Live Strategy Desk"
                              >
                                <PhoneCall className="w-3 h-3" />
                                <span>Desk</span>
                              </button>

                              {/* 1-Click WhatsApp Smart Pitch Templates */}
                              <button
                                type="button"
                                onClick={() => handleOpenWhatsAppModal(student)}
                                className="p-1 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 cursor-pointer transition-colors"
                                title="Open WhatsApp Smart Pitch"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Stage Mover Selector */}
                            <select
                              value={student.pipelineStage || col.id}
                              onChange={(e) => handleMoveStage(student.id, e.target.value)}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-background border border-border text-muted-foreground hover:text-foreground cursor-pointer outline-none"
                            >
                              <option value="assigned">Move: Assigned</option>
                              <option value="in_discussion">Move: In Discussion</option>
                              <option value="form_in_progress">Move: Form Progress</option>
                              <option value="assisted_filing">Move: VIP Filing</option>
                              <option value="completed">Move: Completed</option>
                            </select>
                          </div>

                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          VIEW 2: CRM TABLE / LIST VIEW
         ========================================================================= */}
      {viewMode === 'list' && (
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-muted text-muted-foreground font-bold text-[11px] border-b border-border">
                <tr>
                  <th className="px-4 py-3">Candidate &amp; Score</th>
                  <th className="px-3 py-3">Plan Tier</th>
                  <th className="px-3 py-3">Pipeline Stage</th>
                  <th className="px-3 py-3">Call History</th>
                  <th className="px-3 py-3">VIP Filing Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground italic">
                      No candidates found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(student => {
                    const isVip = student.planTier === 'VIP Mentorship';
                    const callLogsCount = student.callHistory ? student.callHistory.length : 0;
                    const assisted = student.assistedFiling || {};

                    return (
                      <tr key={student.id} className="hover:bg-muted/30 transition-colors">
                        {/* Student Name & Contact */}
                        <td className="px-4 py-3">
                          <div className="font-extrabold text-foreground">{student.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {student.percentile}% • {student.category} • {student.phone}
                          </div>
                        </td>

                        {/* Plan Tier */}
                        <td className="px-3 py-3">
                          {isVip ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                              👑 VIP (₹4,999)
                            </span>
                          ) : student.isPremium ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                              ₹2,499 Assisted
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                              Strategy Call
                            </span>
                          )}
                        </td>

                        {/* Pipeline Stage */}
                        <td className="px-3 py-3">
                          <select
                            value={student.pipelineStage || 'assigned'}
                            onChange={(e) => handleMoveStage(student.id, e.target.value)}
                            className="px-2 py-1 rounded-lg text-xs font-bold bg-background border border-border text-foreground cursor-pointer outline-none"
                          >
                            <option value="assigned">📥 1. Assigned</option>
                            <option value="in_discussion">📞 2. In Discussion</option>
                            <option value="form_in_progress">📝 3. Form Progress</option>
                            <option value="assisted_filing">👑 4. VIP Filing</option>
                            <option value="completed">✅ 5. Completed</option>
                          </select>
                        </td>

                        {/* Multi-Call Summary */}
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => handleOpenCallLogModal(student)}
                            className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-bold text-[11px] flex items-center gap-1.5 cursor-pointer border border-border"
                          >
                            <History className="w-3 h-3 text-primary" />
                            <span>{callLogsCount} Calls Logged</span>
                          </button>
                        </td>

                        {/* VIP Filing */}
                        <td className="px-3 py-3">
                          {isVip ? (
                            <button
                              type="button"
                              onClick={() => handleOpenVipFilingModal(student)}
                              className="px-2 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20 font-extrabold text-[10px] flex items-center gap-1 cursor-pointer border border-purple-500/20"
                            >
                              <Crown className="w-3 h-3" />
                              <span>{assisted.isLocked ? 'Locked' : assisted.isFilledOnBehalf ? 'Filled' : 'Checklist'}</span>
                            </button>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">N/A (Self)</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {student.isLeadOnly && (
                              <button
                                type="button"
                                onClick={() => handleConvertLeadToAccount(student)}
                                disabled={isConvertingLeadId === student.id}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1 cursor-pointer shadow-2xs disabled:opacity-50"
                                title="Create Student Account & Portal Access"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>{isConvertingLeadId === student.id ? 'Creating...' : 'Create Account'}</span>
                              </button>
                            )}

                            {isVip && (
                              <button
                                type="button"
                                onClick={() => window.open(`https://meet.google.com/pvr-${(student.dteApplicationId || 'cap26').toLowerCase().slice(-6)}-opt`, '_blank')}
                                className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs flex items-center gap-1 cursor-pointer shadow-2xs"
                                title="Launch VIP Video Meet Room"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Meet</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleOpenWhatsAppModal(student)}
                              className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 font-extrabold text-xs flex items-center gap-1 cursor-pointer"
                              title="Send WhatsApp Template"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onStartStrategyCall(student)}
                              className="px-3 py-1.5 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-1 cursor-pointer shadow-2xs hover:bg-primary/90"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>Desk</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectStudent(student)}
                              className="px-2.5 py-1.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-bold text-xs cursor-pointer border border-border"
                            >
                              Review Form
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 1: + ADD WALK-IN LEAD MODAL
         ========================================================================= */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 bg-primary text-primary-foreground flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">+ Register Walk-in / Direct Call Lead</h3>
                  <p className="text-[11px] opacity-90">Auto-assigns to your counseling desk in Assigned column</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddLeadModal(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWalkInLead} className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  placeholder="e.g. Atharva Kulkarni"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">WhatsApp Phone *</label>
                  <input
                    type="tel"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">CET Percentile *</label>
                  <input
                    type="number"
                    step="0.000001"
                    min="0"
                    max="100"
                    required
                    value={newLeadForm.cetPercentile}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, cetPercentile: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono font-bold text-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">Category</label>
                  <select
                    value={newLeadForm.category}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold"
                  >
                    <option value="OPEN">OPEN / General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                    <option value="VJ_DT">VJ / DT</option>
                    <option value="NT1">NT-1</option>
                    <option value="NT2">NT-2</option>
                    <option value="NT3">NT-3</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">Plan Tier</label>
                  <select
                    value={newLeadForm.planTier}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, planTier: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold"
                  >
                    <option value="free_strategy_call">Free Strategy Call</option>
                    <option value="counselor_assisted">₹2,499 Assisted</option>
                    <option value="full_mentorship">👑 ₹4,999 VIP Mentorship</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Initial Inquiry / Parent Notes</label>
                <textarea
                  rows={2}
                  value={newLeadForm.notes}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                  placeholder="e.g. Parent visited office. Target SPPU tech branches."
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isCreatingLead}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs shadow-xs cursor-pointer hover:bg-primary/90 disabled:opacity-50"
              >
                {isCreatingLead ? 'Registering Lead...' : 'Register Walk-in Candidate'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: 1-CLICK WHATSAPP SMART PITCH & REMINDERS
         ========================================================================= */}
      {activeWhatsAppStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-lg rounded-3xl border border-emerald-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 bg-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">WhatsApp Smart Pitch &amp; Follow-up</h3>
                  <p className="text-[11px] opacity-90">{activeWhatsAppStudent.name} • +91 {activeWhatsAppStudent.phone}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveWhatsAppStudent(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1.5">Select Message Template:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectWaTemplate('invite', activeWhatsAppStudent)}
                    className={`p-2 rounded-xl text-left font-bold text-[11px] border transition-all cursor-pointer ${
                      selectedWaTemplateKey === 'invite'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                        : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    🚀 1st Discovery Call Invite
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectWaTemplate('summary', activeWhatsAppStudent)}
                    className={`p-2 rounded-xl text-left font-bold text-[11px] border transition-all cursor-pointer ${
                      selectedWaTemplateKey === 'summary'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                        : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    📊 Strategy Summary
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectWaTemplate('vip_otp', activeWhatsAppStudent)}
                    className={`p-2 rounded-xl text-left font-bold text-[11px] border transition-all cursor-pointer ${
                      selectedWaTemplateKey === 'vip_otp'
                        ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500'
                        : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    👑 VIP Form Lock OTP Request
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectWaTemplate('docs_alert', activeWhatsAppStudent)}
                    className={`p-2 rounded-xl text-left font-bold text-[11px] border transition-all cursor-pointer ${
                      selectedWaTemplateKey === 'docs_alert'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500'
                        : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    🛡️ Document Alert Reminder
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Message Content (Editable)</label>
                <textarea
                  rows={5}
                  value={customWaMessage}
                  onChange={(e) => setCustomWaMessage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(customWaMessage);
                    setCopiedText(true);
                    setTimeout(() => setCopiedText(false), 2000);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer border border-border"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText ? 'Copied to Clipboard!' : 'Copy Text'}</span>
                </button>

                <a
                  href={`https://wa.me/91${(activeWhatsAppStudent.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(customWaMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: CATEGORY DOCUMENT AUDIT CHECKLIST
         ========================================================================= */}
      {activeDocsAuditStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 bg-blue-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">Category Document Audit</h3>
                  <p className="text-[11px] opacity-90">{activeDocsAuditStudent.name} • {activeDocsAuditStudent.category} Quota</p>
                </div>
              </div>
              <button
                onClick={() => setActiveDocsAuditStudent(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDocsAudit} className="p-5 overflow-y-auto space-y-4 text-xs">
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Check off verified documents to certify this student has zero risk of seat cancellation during CAP Round 1 verification.
              </p>

              <div className="space-y-2.5 p-3.5 rounded-2xl bg-muted/40 border border-border">
                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={docsAuditState.casteCert}
                    onChange={(e) => setDocsAuditState({ ...docsAuditState, casteCert: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>1. Caste Certificate (जातीचा दाखला)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={docsAuditState.casteValidity}
                    onChange={(e) => setDocsAuditState({ ...docsAuditState, casteValidity: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>2. Caste Validity Certificate (CVC / वैधता प्रमाणपत्र)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={docsAuditState.nclValid}
                    onChange={(e) => setDocsAuditState({ ...docsAuditState, nclValid: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>3. Non-Creamy Layer (Valid till 31 March 2027)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={docsAuditState.incomeCert}
                    onChange={(e) => setDocsAuditState({ ...docsAuditState, incomeCert: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>4. Annual Income Certificate (&lt; ₹8.00 Lakhs for TFWS)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={docsAuditState.ewsProforma}
                    onChange={(e) => setDocsAuditState({ ...docsAuditState, ewsProforma: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>5. EWS Proforma V Eligibility (if applicable)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSavingDocs}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingDocs ? 'Updating...' : 'Save Document Audit'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: MULTI-CALL HISTORY & COMMENTS LOGGER
         ========================================================================= */}
      {activeCallLogStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-xl rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-primary text-primary-foreground flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <History className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">Multi-Call History &amp; Log Notes</h3>
                  <p className="text-[11px] opacity-90">{activeCallLogStudent.name} • {activeCallLogStudent.phone}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveCallLogStudent(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              
              {/* Call History Timeline */}
              <div className="space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground block">
                  Past Calls Timeline ({(activeCallLogStudent.callHistory || []).length} Calls):
                </span>

                {(activeCallLogStudent.callHistory || []).length === 0 ? (
                  <p className="text-xs text-muted-foreground italic p-3 rounded-xl bg-muted/40 border border-border">
                    No past calls logged yet. Log the first discovery call below.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {activeCallLogStudent.callHistory.map((call, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-muted/40 border border-border text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <strong className="font-extrabold text-foreground">
                            Call #{call.callNumber || idx + 1}: {call.outcome}
                          </strong>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {new Date(call.date || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed text-[11px]">
                          {call.notes || 'No detailed notes logged.'}
                        </p>
                        {call.nextCallbackDate && (
                          <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                            📅 Next callback: {call.nextCallbackDate}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Log New Call Form */}
              <form onSubmit={handleSaveCallLog} className="p-4 rounded-2xl bg-card border border-primary/20 space-y-3">
                <span className="text-xs font-extrabold text-primary block">
                  + Record New Call Session:
                </span>

                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">Call Outcome</label>
                  <select
                    value={newCallLog.outcome}
                    onChange={(e) => setNewCallLog({ ...newCallLog, outcome: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                  >
                    <option value="1st Discovery Call Done">1st Discovery Call Done</option>
                    <option value="Discussed Option Form Choices">Discussed Option Form Choices</option>
                    <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                    <option value="Parent Verification Call">Parent Verification Call</option>
                    <option value="Form Filled on Portal">Form Filled on Portal</option>
                    <option value="No Answer / Call Rescheduled">No Answer / Call Rescheduled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">Counselor Discussion Notes</label>
                  <textarea
                    rows={3}
                    required
                    value={newCallLog.notes}
                    onChange={(e) => setNewCallLog({ ...newCallLog, notes: e.target.value })}
                    placeholder="e.g. Spoke with student. Finalized 30 colleges. Added PCCOE Comp at #2. Parent requested evening callback."
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-foreground mb-1">Next Callback Date / Time (Optional)</label>
                  <input
                    type="text"
                    value={newCallLog.nextCallbackDate}
                    onChange={(e) => setNewCallLog({ ...newCallLog, nextCallbackDate: e.target.value })}
                    placeholder="e.g. Tomorrow 4:00 PM"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingCall}
                  className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs shadow-xs cursor-pointer hover:bg-primary/90 disabled:opacity-50"
                >
                  {isLoggingCall ? 'Saving Call Note...' : 'Save Call Note to Timeline'}
                </button>
              </form>

            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 5: VIP ₹4,999 ASSISTED ON-BEHALF FORM FILING CHECKLIST
         ========================================================================= */}
      {activeVipFilingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-lg rounded-3xl border border-purple-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-4 sm:p-5 bg-purple-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">👑 VIP Mentorship Assisted Filing (₹4,999)</h3>
                  <p className="text-[11px] opacity-90">{activeVipFilingStudent.name} • DTE Choice Form Filling on Behalf</p>
                </div>
              </div>
              <button
                onClick={() => setActiveVipFilingStudent(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVipFiling} className="p-5 overflow-y-auto space-y-4 text-xs">
              <p className="text-muted-foreground leading-relaxed text-[11px]">
                Under the ₹4,999 VIP Mentorship plan, Praveshak counselors log into the official State CET Cell candidate portal and fill the entire 300-choice option form on the student's behalf.
              </p>

              <div className="space-y-2.5 p-3.5 rounded-2xl bg-muted/40 border border-border">
                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={vipFilingState.dtePasswordStored}
                    onChange={(e) => setVipFilingState({ ...vipFilingState, dtePasswordStored: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>1. Candidate DTE Application ID &amp; Password Verified</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={vipFilingState.isFilledOnBehalf}
                    onChange={(e) => setVipFilingState({ ...vipFilingState, isFilledOnBehalf: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>2. Entered {vipFilingState.choiceCountFilled} Choices into Official CET Portal</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={vipFilingState.isOtpVerified}
                    onChange={(e) => setVipFilingState({ ...vipFilingState, isOtpVerified: e.target.checked })}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>3. Called Parent for Final Confirmation OTP</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer font-extrabold text-emerald-600 dark:text-emerald-400">
                  <input
                    type="checkbox"
                    checked={vipFilingState.isLocked}
                    onChange={(e) => setVipFilingState({ ...vipFilingState, isLocked: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>4. Option Form Finalized &amp; Locked on DTE Portal</span>
                </label>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Filing Notes / Application Number</label>
                <textarea
                  rows={2}
                  value={vipFilingState.filingNotes}
                  onChange={(e) => setVipFilingState({ ...vipFilingState, filingNotes: e.target.value })}
                  placeholder="e.g. Logged in with EN26104892. Total 45 choices added. Verified with mother Mrs. Sharma on phone."
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingFiling}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingFiling ? 'Updating...' : 'Save VIP Filing Status'}
              </button>
            </form>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 6: STUDENT ACCOUNT CREATED & CREDENTIALS SHARE MODAL
         ========================================================================= */}
      {activeAccountCreatedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-md rounded-3xl border border-emerald-500/40 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-4 sm:p-5 bg-linear-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">Student Account Created!</h3>
                  <p className="text-[11px] opacity-90">{activeAccountCreatedModal.name} • Portal Access Activated</p>
                </div>
              </div>
              <button
                onClick={() => setActiveAccountCreatedModal(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-muted-foreground leading-relaxed text-[11px]">
                The student account is now active in MongoDB. The student can log in directly at <strong>https://praveshak.in</strong> to access their personalized 300-choice sequencer and complete payment on their dashboard.
              </p>

              {/* Login Credentials Box */}
              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Portal URL:</span>
                  <strong className="text-foreground">https://praveshak.in</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Mobile / Login ID:</span>
                  <strong className="text-primary font-extrabold">{activeAccountCreatedModal.phone}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Default Password:</span>
                  <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">{activeAccountCreatedModal.password}</strong>
                </div>
              </div>

              {/* Actions: Send WhatsApp & Copy */}
              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={`https://wa.me/91${activeAccountCreatedModal.phone.replace(/\D/g, '')}?text=${encodeURIComponent(activeAccountCreatedModal.whatsAppText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:shadow-glow"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Credentials on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(activeAccountCreatedModal.whatsAppText);
                    alert('✓ Credentials & login message copied to clipboard!');
                  }}
                  className="w-full py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Login Message</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
