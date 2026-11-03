import { useState, useMemo, useEffect } from 'react';
import {
  PhoneCall,
  Sparkles,
  ShieldCheck,
  Zap,
  Copy,
  Printer,
  Save,
  MessageSquare,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Building2,
  GraduationCap,
  Award,
  DollarSign,
  Send,
  X,
  Plus,
  Compass,
  Check,
  Flame,
  ArrowRight,
  Sliders,
  ExternalLink,
  Video,
  Crown,
  UserPlus
} from 'lucide-react';
import { 
  UNIVERSITIES, 
  UNIVERSITY_DISTRICTS, 
  CATEGORIES, 
  TARGET_BRANCH_OPTIONS, 
  REGIONS,
  getDistrictsForUniversities
} from '../../data/constants';
import { useCollegeExplorerStore } from '../../store/useCollegeExplorerStore';
import { generateAutoBalancedChoiceList } from '../../utils/autoBalancer';
import { getDefaultTopColleges } from '../../utils/dynamicFilters';
import DteOptionFormPdfModal from '../dashboard/DteOptionFormPdfModal';
import { counselorAPI } from '../../api/apiClient';

export default function TeleCounselorWorkbench({ 
  initialStudent = null, 
  studentQueue = [], 
  onUpdateStudentOutcome = null,
  role = 'counselor' // 'counselor' | 'admin'
}) {
  const { collegesData, fetchColleges, isLoadingColleges } = useCollegeExplorerStore();

  // Load colleges if not already in Zustand store
  useEffect(() => {
    if (!collegesData || collegesData.length === 0) {
      fetchColleges();
    }
  }, [collegesData?.length, fetchColleges]);

  const [selectedLeadId, setSelectedLeadId] = useState(initialStudent?.id || initialStudent?.studentId || 'new');
  const [activeAccountCreatedModal, setActiveAccountCreatedModal] = useState(null);
  const [isConvertingLead, setIsConvertingLead] = useState(false);
  
  // Interactive DNA Form State
  const [formData, setFormData] = useState({
    name: initialStudent?.name || '',
    phone: initialStudent?.phone || '',
    dteApplicationId: initialStudent?.dteApplicationId || '',
    cetPercentile: initialStudent?.percentile !== undefined ? initialStudent.percentile : 88.5,
    jeePercentile: initialStudent?.jeePercentile || 0,
    cetMeritRank: initialStudent?.meritRank || null,
    examType: 'mht_cet',
    category: initialStudent?.category || 'OBC',
    gender: initialStudent?.gender || 'General',
    isTFWS: initialStudent?.isTFWS !== undefined ? initialStudent.isTFWS : true,
    isPWD: false,
    isDEF: false,
    homeUniversity: initialStudent?.homeUniversity || 'SPPU',
    targetUniversities: ['SPPU'],
    targetDistricts: ['pune'],
    targetBranches: ['computer_engg', 'cse', 'it', 'aids', 'aiml'],
    targetColleges: [],
    strategyMode: 'round1_anchor', // 'round1_anchor' | 'branch_first' | 'college_first' | 'aggressive_upgrade'
    sequencingStrategy: 'branch_first', // 'branch_first' | 'college_first'
    enableTfwsPairing: true,
    targetChoiceCount: 30,
    counselorNotes: ''
  });

  const [filterTier, setFilterTier] = useState('all'); // 'all' | 'ambitious' | 'moderate' | 'safe'
  const [searchFilter, setSearchFilter] = useState('');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Sync when initialStudent prop changes
  useEffect(() => {
    if (initialStudent) {
      setSelectedLeadId(initialStudent.id || initialStudent.studentId || 'lead');
      setFormData(prev => ({
        ...prev,
        name: initialStudent.name || prev.name,
        phone: initialStudent.phone || prev.phone,
        dteApplicationId: initialStudent.dteApplicationId || prev.dteApplicationId,
        cetPercentile: initialStudent.percentile !== undefined ? initialStudent.percentile : prev.cetPercentile,
        category: initialStudent.category || prev.category,
        homeUniversity: initialStudent.homeUniversity || prev.homeUniversity,
        counselorNotes: initialStudent.counselorNotes || initialStudent.notes || prev.counselorNotes
      }));
    }
  }, [initialStudent]);

  // Derive active student object & plan tier
  const activeStudentObj = useMemo(() => {
    if (selectedLeadId === 'new') return null;
    return studentQueue.find(s => (s.id || s.studentId) === selectedLeadId) || initialStudent;
  }, [selectedLeadId, studentQueue, initialStudent]);

  const activeStudentPlanTier = activeStudentObj?.planTier || (activeStudentObj?.isPremium ? 'counselor_assisted' : 'free_strategy_call');
  const isVipStudent = activeStudentPlanTier === 'VIP Mentorship' || activeStudentPlanTier === 'full_mentorship' || activeStudentPlanTier === 'mentorship';
  const isAssistedStudent = !isVipStudent && (activeStudentObj?.isPremium || activeStudentPlanTier === 'counselor_assisted' || activeStudentPlanTier === 'Counselor-Assisted');

  // Video session meet URL
  const videoMeetUrl = `https://meet.google.com/pvr-${(formData.dteApplicationId || 'cap26').toLowerCase().slice(-6)}-opt`;

  // Handle switching student lead from dropdown
  const handleSelectLead = (leadId) => {
    setSelectedLeadId(leadId);
    if (leadId === 'new') {
      setFormData({
        name: '',
        phone: '',
        dteApplicationId: '',
        cetPercentile: 88.5,
        jeePercentile: 0,
        cetMeritRank: null,
        examType: 'mht_cet',
        category: 'OBC',
        gender: 'General',
        isTFWS: true,
        isPWD: false,
        isDEF: false,
        homeUniversity: 'SPPU',
        targetUniversities: ['SPPU'],
        targetDistricts: ['pune'],
        targetBranches: ['computer_engg', 'cse', 'it', 'aids', 'aiml'],
        targetColleges: [],
        strategyMode: 'round1_anchor',
        sequencingStrategy: 'branch_first',
        enableTfwsPairing: true,
        targetChoiceCount: 30,
        counselorNotes: ''
      });
      return;
    }

    const lead = studentQueue.find(s => String(s.id || s.studentId) === String(leadId));
    if (lead) {
      setFormData(prev => ({
        ...prev,
        name: lead.name || '',
        phone: lead.phone || '',
        dteApplicationId: lead.dteApplicationId || '',
        cetPercentile: lead.percentile !== undefined ? lead.percentile : 88.5,
        category: lead.category || 'OPEN',
        homeUniversity: lead.homeUniversity || 'SPPU',
        counselorNotes: lead.counselorNotes || lead.notes || ''
      }));
    }
  };

  // Available districts for chosen university
  const availableDistricts = useMemo(() => {
    return getDistrictsForUniversities(formData.targetUniversities);
  }, [formData.targetUniversities]);

  // Filtered colleges list matching current district/uni
  const filteredAvailableColleges = useMemo(() => {
    if (!collegesData || collegesData.length === 0) return [];
    return getDefaultTopColleges(collegesData, formData.targetUniversities, formData.targetDistricts);
  }, [collegesData, formData.targetUniversities, formData.targetDistricts]);

  // 1-Click Branch Presets
  const applyBranchPreset = (presetType) => {
    if (presetType === 'all_tech') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['computer_engg', 'cse', 'it', 'aids', 'aiml', 'data_science', 'cyber_iot']
      }));
    } else if (presetType === 'cs_it') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['computer_engg', 'cse', 'it']
      }));
    } else if (presetType === 'ai_ds') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['aids', 'aiml', 'data_science']
      }));
    } else if (presetType === 'electronics_tech') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['computer_engg', 'it', 'electronics_cs', 'entc']
      }));
    } else if (presetType === 'core') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['mech', 'electrical', 'civil', 'robotics']
      }));
    } else if (presetType === 'all') {
      setFormData(prev => ({
        ...prev,
        targetBranches: ['all']
      }));
    }
  };

  // Toggle Branch selection
  const handleToggleBranch = (branchKey) => {
    setFormData(prev => {
      const current = prev.targetBranches.includes('all') ? [] : [...prev.targetBranches];
      if (current.includes(branchKey)) {
        const next = current.filter(k => k !== branchKey);
        return { ...prev, targetBranches: next.length === 0 ? ['all'] : next };
      } else {
        return { ...prev, targetBranches: [...current, branchKey] };
      }
    });
  };

  // Toggle University selection
  const handleToggleUniversity = (uniCode) => {
    setFormData(prev => {
      const current = prev.targetUniversities.includes('all') ? [] : [...prev.targetUniversities];
      let nextUnis;
      if (current.includes(uniCode)) {
        nextUnis = current.filter(u => u !== uniCode);
        if (nextUnis.length === 0) nextUnis = ['all'];
      } else {
        nextUnis = [...current, uniCode];
      }
      
      const newDists = getDistrictsForUniversities(nextUnis).map(d => d.id);
      return {
        ...prev,
        targetUniversities: nextUnis,
        targetDistricts: newDists
      };
    });
  };

  // Toggle District selection
  const handleToggleDistrict = (distId) => {
    setFormData(prev => {
      const current = [...prev.targetDistricts];
      if (current.includes(distId)) {
        return { ...prev, targetDistricts: current.filter(d => d !== distId) };
      } else {
        return { ...prev, targetDistricts: [...current, distId] };
      }
    });
  };

  // Helper to compare 4/5 digit college codes
  const isSameCollegeCode = (a, b) => {
    const sA = String(a || '').trim();
    const sB = String(b || '').trim();
    return sA === sB || sA.replace(/^0+/, '') === sB.replace(/^0+/, '');
  };

  // Toggle Target College Pinning
  const handleToggleTargetCollege = (college) => {
    setFormData(prev => {
      const current = prev.targetColleges || [];
      const exists = current.some(c => isSameCollegeCode(c.code || c.collegeCode, college.code));
      if (exists) {
        return {
          ...prev,
          targetColleges: current.filter(c => !isSameCollegeCode(c.code || c.collegeCode, college.code))
        };
      } else {
        return {
          ...prev,
          targetColleges: [...current, {
            code: college.code,
            collegeCode: college.code,
            name: college.name,
            shortName: college.shortName || college.name,
            uni: college.homeUniversity
          }]
        };
      }
    });
  };

  // 🎯 Live Auto-Balancer Calculation (Reuses core autoBalancer.js)
  const balancedResult = useMemo(() => {
    if (!collegesData || collegesData.length === 0) {
      return { success: false, totalGenerated: 0, counts: { dream: 0, target: 0, safe: 0 }, choices: [] };
    }

    return generateAutoBalancedChoiceList({
      percentile: parseFloat(formData.cetPercentile) || 0,
      meritRank: formData.cetMeritRank,
      category: formData.category,
      gender: formData.gender,
      homeUniversity: formData.homeUniversity,
      targetBranches: formData.targetBranches,
      targetUniversities: formData.targetUniversities,
      targetDistricts: formData.targetDistricts,
      targetColleges: formData.targetColleges,
      strategyMode: formData.strategyMode,
      sequencingStrategy: formData.sequencingStrategy,
      enableTfwsPairing: formData.enableTfwsPairing,
      targetChoiceCount: formData.targetChoiceCount,
      isTFWS: Boolean(formData.isTFWS) && formData.examType === 'mht_cet',
      isPWD: Boolean(formData.isPWD),
      isDEF: Boolean(formData.isDEF),
      examType: formData.examType,
      collegesSource: collegesData
    });
  }, [
    collegesData,
    formData.cetPercentile,
    formData.cetMeritRank,
    formData.category,
    formData.gender,
    formData.homeUniversity,
    formData.targetBranches,
    formData.targetUniversities,
    formData.targetDistricts,
    formData.targetColleges,
    formData.strategyMode,
    formData.sequencingStrategy,
    formData.enableTfwsPairing,
    formData.targetChoiceCount,
    formData.isTFWS,
    formData.isPWD,
    formData.isDEF,
    formData.examType
  ]);

  const choicesList = balancedResult.choices || [];

  // Filtered Choices according to active tier tab & search query
  const displayedChoices = useMemo(() => {
    let list = choicesList;
    if (filterTier === 'ambitious') {
      list = list.filter(c => c.classification === 'ambitious');
    } else if (filterTier === 'moderate') {
      list = list.filter(c => c.classification === 'moderate');
    } else if (filterTier === 'safe') {
      list = list.filter(c => c.classification === 'safe');
    }

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase().trim();
      list = list.filter(c => 
        (c.collegeName || '').toLowerCase().includes(q) ||
        (c.shortName || '').toLowerCase().includes(q) ||
        (c.branchName || '').toLowerCase().includes(q) ||
        (c.choiceCode || '').includes(q) ||
        (c.collegeCode || '').includes(q)
      );
    }
    return list;
  }, [choicesList, filterTier, searchFilter]);

  // AI Tele-Counselor Tele-Prompter Insights
  const telePrompterInsights = useMemo(() => {
    const insights = [];
    const topChoice = choicesList[0];

    // 1. Auto-Freeze Risk Warning
    if (topChoice && topChoice.classification === 'safe') {
      insights.push({
        type: 'danger',
        icon: AlertTriangle,
        title: '⚠️ Auto-Freeze Trap Risk at Preference #1',
        text: `Top choice is "${topChoice.shortName || topChoice.collegeName}" (${topChoice.branchName}) with 95%+ guarantee. Explain to student: If allotted #1 in Round 1, DTE will mandatorily Auto-Freeze them out of Round 2/3 Betterment.`
      });
    }

    // 2. TFWS Fee Waiver Savings Opportunity
    if (formData.isTFWS && formData.examType === 'mht_cet') {
      const tfwsChoicesCount = choicesList.filter(c => c.isTFWSRow || c.choiceCode.endsWith('T')).length;
      insights.push({
        type: 'success',
        icon: DollarSign,
        title: `💡 ₹4.5L – ₹6.0L TFWS Tuition Waiver Opportunity`,
        text: `Student is eligible for 100% Tuition Fee Waiver under TFWS (< ₹8L income). Found ${tfwsChoicesCount} paired zero-tuition choices placed directly ahead of regular seats.`
      });
    }

    // 3. Home University vs OHU Quota Advantage
    if (formData.homeUniversity && formData.homeUniversity !== 'all') {
      insights.push({
        type: 'info',
        icon: Compass,
        title: `🏛️ 70% Home University (HU) Advantage in ${formData.homeUniversity}`,
        text: `Candidate has Home Quota priority for all colleges under ${formData.homeUniversity}. Applying to Mumbai/Other regions will utilize the 30% OHU quota where cutoffs are 2-4% higher.`
      });
    }

    // 4. Top Recommended Stretch Target
    const topDream = choicesList.find(c => c.classification === 'ambitious');
    const topSafe = choicesList.find(c => c.classification === 'safe');
    if (topDream && topSafe) {
      insights.push({
        type: 'pitch',
        icon: Sparkles,
        title: `🎯 Quick Pitch Directives for Parent`,
        text: `Aspirational Stretch: "${topDream.shortName} - ${topDream.branchName}" (closing at ${topDream.cutoff}%) • Safety Net: "${topSafe.shortName} - ${topSafe.branchName}" (closing at ${topSafe.cutoff}%).`
      });
    }

    return insights;
  }, [choicesList, formData.isTFWS, formData.examType, formData.homeUniversity]);

  // Formatted WhatsApp Strategy Pitch Text
  const whatsAppPitchText = useMemo(() => {
    const dreamChoices = choicesList.filter(c => c.classification === 'ambitious').slice(0, 3);
    const targetChoices = choicesList.filter(c => c.classification === 'moderate').slice(0, 3);
    const safeChoices = choicesList.filter(c => c.classification === 'safe').slice(0, 2);

    const dreamLines = dreamChoices.map((c, i) => `  ${i + 1}. [${c.choiceCode}] ${c.shortName || c.collegeName} - ${c.branchName} (${c.cutoff}%)`).join('\n');
    const targetLines = targetChoices.map((c, i) => `  ${i + 1}. [${c.choiceCode}] ${c.shortName || c.collegeName} - ${c.branchName} (${c.cutoff}%)`).join('\n');
    const safeLines = safeChoices.map((c, i) => `  • [${c.choiceCode}] ${c.shortName || c.collegeName} - ${c.branchName} (${c.cutoff}%)`).join('\n');

    return `🎓 *PRAVESHAK CAP ADMISSION STRATEGY REPORT*
--------------------------------------------
Hello *${formData.name || 'Candidate'}*, here is your verified 1st Strategy Call admission blueprint curated by Praveshak Counselors:

📊 *Candidate DNA Scorecard:*
• Percentile: *${formData.cetPercentile}%*
• Category: *${formData.category}* (${formData.gender})
• Home University: *${formData.homeUniversity}*
• TFWS 100% Fee Waiver: *${formData.isTFWS ? 'Eligible (Yes)' : 'No'}*

🎯 *1. Top Aspirational Dream Stretch (CAP R2/R3 Targets):*
${dreamLines || '  • Custom Dream Targets mapped in full portal'}

🎯 *2. Golden Target Sweet-Spot (High Match Probability):*
${targetLines || '  • Custom Target Matches mapped in full portal'}

🛡️ *3. 100% Guaranteed Zero-Risk Safety Backups:*
${safeLines || '  • Zero-allotment safety choices assigned'}

⚠️ *Crucial DTE Rule Directive:*
Do NOT place an easily achievable safety college at Preference #1 in your option form. If #1 is allotted in Round 1, DTE will mandatorily Auto-Freeze it, barring you from Round 2/3 Betterment!

📄 *Access your 300-Choice Option Form & Certified Audit PDF:*
https://praveshak.in/dashboard

Counselor Desk • Praveshak AI Platform`;
  }, [formData, choicesList]);

  // Copy WhatsApp Text to Clipboard
  const handleCopyWhatsApp = () => {
    navigator.clipboard.writeText(whatsAppPitchText);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  // Direct WhatsApp Web Link
  const handleOpenWhatsAppWeb = () => {
    const cleanPhone = (formData.phone || '').replace(/\D/g, '');
    const phoneParam = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const url = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(whatsAppPitchText)}`;
    window.open(url, '_blank');
  };

  const handleConvertLeadToAccount = async () => {
    if (!selectedLeadId || selectedLeadId === 'new') return;
    try {
      setIsConvertingLead(true);
      const res = await counselorAPI.convertLeadToAccount(selectedLeadId);
      if (res.success && res.user) {
        if (onUpdateStudentOutcome) {
          onUpdateStudentOutcome(selectedLeadId, 'Account Activated & Login Sent');
        }
        setFormData(prev => ({
          ...prev,
          dteApplicationId: res.user.dteApplicationId || prev.dteApplicationId
        }));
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
      console.error('Error converting lead to account in workbench:', err);
      alert(err.response?.data?.message || 'Failed to create student account.');
    } finally {
      setIsConvertingLead(false);
    }
  };

  // Save to Student Profile & Choice List in MongoDB
  const handleSaveToMongoDB = async () => {
    if (!selectedLeadId || selectedLeadId === 'new') {
      alert('Please select an existing student from the queue, or enter student details to link with their profile.');
      return;
    }

    setIsSaving(true);
    setSaveSuccessMsg('');
    try {
      const payload = {
        studentId: selectedLeadId,
        choices: choicesList,
        dnaMetadata: {
          percentile: formData.cetPercentile,
          category: formData.category,
          homeUniversity: formData.homeUniversity,
          targetUniversities: formData.targetUniversities,
          targetDistricts: formData.targetDistricts,
          targetBranches: formData.targetBranches,
          strategyMode: formData.strategyMode,
          sequencingStrategy: formData.sequencingStrategy,
          isTFWS: formData.isTFWS
        },
        studentProfileUpdate: {
          cetPercentile: parseFloat(formData.cetPercentile) || 0,
          cetMeritRank: formData.cetMeritRank,
          category: formData.category,
          gender: formData.gender,
          homeUniversity: formData.homeUniversity,
          isTFWS: Boolean(formData.isTFWS),
          targetBranches: formData.targetBranches,
          targetColleges: formData.targetColleges,
          counselorNotes: formData.counselorNotes
        }
      };

      const res = await counselorAPI.syncStudentChoices(payload);
      if (res.success) {
        setSaveSuccessMsg(`✓ Saved ${choicesList.length} choices to ${formData.name || 'student'}'s profile in MongoDB!`);
        setTimeout(() => setSaveSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error saving choices to MongoDB:', err);
      alert('Error synchronizing with MongoDB. Choices updated locally in session.');
    } finally {
      setIsSaving(false);
    }
  };

  // Update Call Outcome
  const handleLogCallOutcome = async (outcomeLabel) => {
    if (!selectedLeadId || selectedLeadId === 'new') return;
    try {
      await counselorAPI.updateCallOutcome(selectedLeadId, outcomeLabel);
      if (onUpdateStudentOutcome) {
        onUpdateStudentOutcome(selectedLeadId, outcomeLabel);
      }
      alert(`Call outcome logged as: "${outcomeLabel}"`);
    } catch (err) {
      console.error('Error logging outcome:', err);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in pb-12">
      
      {/* 📞 Top Master Control Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 bg-linear-to-r from-primary/5 via-card to-accent/5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-md shrink-0">
            <PhoneCall className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-foreground tracking-tight">
                Live Tele-Counselor Strategy Workbench
              </h2>
              {isVipStudent ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>👑 VIP Mentorship (₹4,999)</span>
                </span>
              ) : isAssistedStudent ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>₹2,499 Counselor-Assisted</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Free Strategy Call Lead</span>
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Fill candidate DNA during phone calls for instant sub-millisecond 3-tier auto-balanced choices &amp; tele-prompter talking points.
            </p>
          </div>
        </div>

        {/* Lead Picker Dropdown & Quick Plan Tools */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* If VIP student, show direct 1-click Google Meet video launcher */}
          {isVipStudent && (
            <button
              type="button"
              onClick={() => window.open(videoMeetUrl, '_blank')}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm hover:shadow-glow cursor-pointer transition-all animate-pulse"
              title="Launch 1-on-1 Google Meet Room"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Launch Live Meet</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </button>
          )}

          {/* If lead is pure discovery lead without account, show 1-click Create Student Account */}
          {activeStudentObj?.isLeadOnly && (
            <button
              type="button"
              onClick={handleConvertLeadToAccount}
              disabled={isConvertingLead}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all disabled:opacity-50"
              title="Create Student Portal Account & WhatsApp Credentials"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isConvertingLead ? 'Activating...' : '➕ Create Student Account'}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">Active Lead:</span>
            <select
              value={selectedLeadId}
              onChange={(e) => handleSelectLead(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-background border border-border text-foreground shadow-2xs focus:ring-2 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="new">➕ New Caller / Walk-in Lead</option>
              {studentQueue.map(s => {
                const sPlan = s.planTier === 'VIP Mentorship' ? '👑 VIP' : s.isPremium ? '₹2.4k' : 'Free';
                return (
                  <option key={s.id || s.studentId} value={s.id || s.studentId}>
                    [{sPlan}] {s.name} ({s.percentile}% - {s.category || 'OPEN'})
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="button"
            onClick={() => handleSelectLead('new')}
            className="px-3 py-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border border-border"
            title="Reset Form"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* =========================================================================
            LEFT COLUMN (5 Cols): Interactive Discovery Questionnaire / DNA Intake
           ========================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-4">
            
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span>1. Candidate Identity & Scorecard DNA</span>
              </h3>
              <span className="text-[10px] text-muted-foreground font-mono">Live Sync</span>
            </div>

            {/* Quick Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Student Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Aryan Sharma"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. 9823012345"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono font-bold"
                />
              </div>
            </div>

            {/* Scorecard Inputs */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-foreground">MHT-CET %ile</label>
                  <span className="text-[9px] font-bold text-primary font-mono">Primary</span>
                </div>
                <input
                  type="number"
                  step="0.00001"
                  min="0"
                  max="100"
                  value={formData.cetPercentile !== undefined ? formData.cetPercentile : ''}
                  onChange={(e) => setFormData({ ...formData, cetPercentile: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-primary/40 bg-primary/5 text-primary text-sm font-black font-mono focus:ring-2 focus:ring-primary outline-none"
                  placeholder="e.g. 89.45"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">State Rank (SML)</label>
                <input
                  type="number"
                  value={formData.cetMeritRank || ''}
                  onChange={(e) => setFormData({ ...formData, cetMeritRank: e.target.value === '' ? null : parseInt(e.target.value, 10) })}
                  placeholder="e.g. 24100"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono font-bold"
                />
              </div>
            </div>

            {/* Category & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Category Quota</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Gender Quota</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  <option value="General">General / All (GOPEN / GOBC)</option>
                  <option value="Ladies">Ladies Seat (LOPEN / LOBC)</option>
                </select>
              </div>
            </div>

            {/* Special Quota Checkboxes (TFWS, EWS, PWD, DEF) */}
            <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                Special Reservations & Waivers:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-muted/60">
                  <input
                    type="checkbox"
                    checked={formData.isTFWS}
                    onChange={(e) => setFormData({ ...formData, isTFWS: e.target.checked })}
                    className="rounded text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">TFWS (Income &lt; ₹8L)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-muted/60">
                  <input
                    type="checkbox"
                    checked={formData.category === 'EWS'}
                    onChange={(e) => setFormData({ ...formData, category: e.target.checked ? 'EWS' : 'OPEN' })}
                    className="rounded text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="font-bold text-foreground">EWS (10% Quota)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-muted/60">
                  <input
                    type="checkbox"
                    checked={formData.isPWD}
                    onChange={(e) => setFormData({ ...formData, isPWD: e.target.checked })}
                    className="rounded text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="text-foreground">PWD (Divyang 5%)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-muted/60">
                  <input
                    type="checkbox"
                    checked={formData.isDEF}
                    onChange={(e) => setFormData({ ...formData, isDEF: e.target.checked })}
                    className="rounded text-primary focus:ring-primary w-4 h-4"
                  />
                  <span className="text-foreground">Defence (DEF 5%)</span>
                </label>
              </div>
            </div>

          </div>

          {/* 2. Target Branches & Discipline Presets */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>2. Target Branches & Disciplines</span>
              </h3>
              <span className="text-[10px] text-primary font-bold">
                {formData.targetBranches.includes('all') ? 'All Selected' : `${formData.targetBranches.length} Selected`}
              </span>
            </div>

            {/* Quick Bundle Preset Buttons */}
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => applyBranchPreset('all_tech')}
                className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-bold border border-primary/20 cursor-pointer"
              >
                💻 All Tech (CS/IT/AI)
              </button>
              <button
                type="button"
                onClick={() => applyBranchPreset('cs_it')}
                className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-semibold border border-border cursor-pointer"
              >
                CS + IT Only
              </button>
              <button
                type="button"
                onClick={() => applyBranchPreset('ai_ds')}
                className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-semibold border border-border cursor-pointer"
              >
                AI &amp; Data Science
              </button>
              <button
                type="button"
                onClick={() => applyBranchPreset('core')}
                className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-semibold border border-border cursor-pointer"
              >
                ⚙️ Core Engg
              </button>
              <button
                type="button"
                onClick={() => applyBranchPreset('all')}
                className="px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground font-semibold border border-border cursor-pointer"
              >
                All Branches
              </button>
            </div>

            {/* Individual Branch Selectable Pills */}
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {TARGET_BRANCH_OPTIONS.map(b => {
                const isSelected = formData.targetBranches.includes('all') || formData.targetBranches.includes(b.key);
                return (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => handleToggleBranch(b.key)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-2xs'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Geographic Regions & Home University */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-500" />
                <span>3. University &amp; Target Districts</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Student's Home University</label>
                <select
                  value={formData.homeUniversity}
                  onChange={(e) => setFormData({ ...formData, homeUniversity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  {UNIVERSITIES.map(u => (
                    <option key={u.id} value={u.code}>{u.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Target University Filter</label>
                <div className="flex flex-wrap gap-1">
                  {['SPPU', 'MU', 'SUK', 'BATU', 'ALL'].map(uCode => {
                    const isSelected = formData.targetUniversities.includes(uCode) || formData.targetUniversities.includes('all');
                    return (
                      <button
                        key={uCode}
                        type="button"
                        onClick={() => handleToggleUniversity(uCode)}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-background border-border text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {uCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Target Districts Pills */}
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Target Districts Filter:
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {availableDistricts.map(d => {
                  const isSelected = formData.targetDistricts.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleToggleDistrict(d.id)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-foreground text-background border-foreground font-bold'
                          : 'bg-background border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {d.shortLabel || d.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Priority Brand Colleges Pinned & Sequencing Strategy */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                <span>4. Priority Brand Institutes &amp; Strategy</span>
              </h3>
              <span className="text-[10px] font-bold text-primary">
                {(formData.targetColleges || []).length} Pinned
              </span>
            </div>

            {/* Pinned Colleges List */}
            {(formData.targetColleges || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-primary/5 border border-primary/20">
                {formData.targetColleges.map((c, idx) => (
                  <span
                    key={c.code || idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/15 text-primary text-[10px] font-extrabold border border-primary/30"
                  >
                    <span>#{idx + 1} {c.shortName || c.name}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleTargetCollege(c)}
                      className="hover:text-destructive cursor-pointer ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick Pick Top Colleges */}
            <div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Quick Toggle Top-Tier Institutes:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                {filteredAvailableColleges.slice(0, 14).map(c => {
                  const isPinned = (formData.targetColleges || []).some(tc => isSameCollegeCode(tc.code || tc.collegeCode, c.code));
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleToggleTargetCollege(c)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                        isPinned
                          ? 'bg-primary text-white border-primary shadow-2xs'
                          : 'bg-background border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                      }`}
                    >
                      <span className="font-mono opacity-75">[{c.code}]</span>
                      <span>{c.shortName || c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sequencing Mode & Choice Depth */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-border">
              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Counselor Strategy</label>
                <select
                  value={formData.strategyMode}
                  onChange={(e) => setFormData({ ...formData, strategyMode: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  <option value="round1_anchor">🎯 Round 1 Betterment Anchor</option>
                  <option value="aggressive_upgrade">🚀 Aggressive Betterment Climb</option>
                  <option value="conservative_safety">🛡️ Guaranteed Safety Net</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Sequencing Style</label>
                <select
                  value={formData.sequencingStrategy}
                  onChange={(e) => setFormData({ ...formData, sequencingStrategy: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  <option value="branch_first">Branch-First (Top branch in any college)</option>
                  <option value="college_first">College-First (All branches in top college)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">Choice Depth</label>
                <select
                  value={formData.targetChoiceCount}
                  onChange={(e) => setFormData({ ...formData, targetChoiceCount: parseInt(e.target.value, 10) })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs font-bold cursor-pointer"
                >
                  <option value="30">Top 30 Choices (Standard Proforma)</option>
                  <option value="60">Top 60 Choices (Extended)</option>
                  <option value="100">Top 100 Choices (Deep Backup)</option>
                  <option value="300">Full 300 Choices (Max DTE Limit)</option>
                </select>
              </div>
            </div>

          </div>

          {/* Internal Counselor Notes during Call */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-xs space-y-2">
            <label className="block text-[11px] font-extrabold text-foreground flex items-center justify-between">
              <span>Internal Call Notes &amp; Strategy Directives:</span>
              <span className="text-[10px] text-muted-foreground font-normal">Saves to student record</span>
            </label>
            <textarea
              rows={2}
              value={formData.counselorNotes}
              onChange={(e) => setFormData({ ...formData, counselorNotes: e.target.value })}
              placeholder="e.g. Spoke with mother Mrs. Sharma. Strict on Pune location. Family income ₹6.2L (eligible for TFWS). Advised to place PCCOE TFWS above regular."
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs leading-relaxed"
            />
          </div>

        </div>


        {/* =========================================================================
            RIGHT COLUMN (7 Cols): Real-Time 3-Tier Strategy Matrix & Action Hub
           ========================================================================= */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* 🎯 3-Tier Live Counter Pill Banner */}
          <div className="bg-card rounded-2xl border border-primary/20 p-4 shadow-sm bg-linear-to-r from-primary/5 via-card to-accent/5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary block">
                Real-Time Auto-Balancer Output:
              </span>
              <p className="text-sm font-extrabold text-foreground mt-0.5">
                {choicesList.length} Balanced Choices Generated
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setFilterTier('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  filterTier === 'all'
                    ? 'bg-foreground text-background shadow-xs'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                All ({choicesList.length})
              </button>

              <button
                type="button"
                onClick={() => setFilterTier('ambitious')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                  filterTier === 'ambitious'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 hover:bg-purple-500/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Dream ({balancedResult.counts?.dream || choicesList.filter(c => c.classification === 'ambitious').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterTier('moderate')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                  filterTier === 'moderate'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Target ({balancedResult.counts?.target || choicesList.filter(c => c.classification === 'moderate').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterTier('safe')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                  filterTier === 'safe'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Safe ({balancedResult.counts?.safe || choicesList.filter(c => c.classification === 'safe').length})</span>
              </button>
            </div>
          </div>

          {/* 💡 AI Tele-Prompter Talking Points (Instant Guidance during Call) */}
          {telePrompterInsights.length > 0 && (
            <div className="space-y-2">
              {telePrompterInsights.map((insight, idx) => {
                const Icon = insight.icon;
                const isDanger = insight.type === 'danger';
                const isSuccess = insight.type === 'success';
                const isPitch = insight.type === 'pitch';

                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border text-xs flex items-start gap-3 shadow-2xs ${
                      isDanger
                        ? 'bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200'
                        : isSuccess
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
                        : isPitch
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
                        : 'bg-blue-500/10 border-blue-500/30 text-blue-950 dark:text-blue-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isDanger ? 'text-red-600' : isSuccess ? 'text-emerald-600' : isPitch ? 'text-amber-600' : 'text-blue-600'
                    }`} />
                    <div className="space-y-0.5 flex-1">
                      <strong className="font-extrabold block">{insight.title}</strong>
                      <p className="text-[11px] leading-relaxed opacity-90">{insight.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 📋 Interactive Live Choices Table */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
            
            {/* Table Header & Search Filter */}
            <div className="p-3.5 bg-muted/40 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-foreground">
                  Sequenced Option Form Preview ({displayedChoices.length} options):
                </span>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter college or branch..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Scrollable Table */}
            <div className="max-h-[480px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-muted text-muted-foreground font-bold text-[11px] border-b border-border z-10">
                  <tr>
                    <th className="px-3 py-2 text-center w-12">Pref</th>
                    <th className="px-3 py-2 w-28">DTE Code</th>
                    <th className="px-3 py-2">Institute &amp; Branch</th>
                    <th className="px-2.5 py-2 text-center w-16">Quota</th>
                    <th className="px-2.5 py-2 text-center w-16">Cutoff</th>
                    <th className="px-2.5 py-2 text-center w-20">Admission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {displayedChoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-muted-foreground italic text-xs">
                        {isLoadingColleges ? 'Calculating live choices...' : 'No matching choices found for current filters.'}
                      </td>
                    </tr>
                  ) : (
                    displayedChoices.map((choice, idx) => {
                      const isDream = choice.classification === 'ambitious';
                      const isTarget = choice.classification === 'moderate';
                      const isSafe = choice.classification === 'safe';
                      const isTfws = choice.isTFWSRow || choice.choiceCode.endsWith('T');

                      return (
                        <tr 
                          key={choice.choiceCode || idx}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          {/* Pref Number */}
                          <td className="px-3 py-2 text-center font-bold font-mono text-muted-foreground">
                            {idx + 1}
                          </td>

                          {/* DTE Choice Code (10-char with leading zero) */}
                          <td className="px-3 py-2 font-mono font-bold text-foreground text-[11px] whitespace-nowrap">
                            <span className={isTfws ? 'text-emerald-600 dark:text-emerald-400' : ''}>
                              {choice.choiceCode}
                            </span>
                          </td>

                          {/* College Name & Branch */}
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-foreground">
                                {choice.shortName || choice.collegeName}
                              </span>
                              {choice.isTopPick && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black">
                                  ⭐ Top
                                </span>
                              )}
                              {choice.city && (
                                <span className="text-[9px] px-1 rounded bg-muted text-muted-foreground">
                                  {choice.city}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <span>{choice.branchName}</span>
                              {choice.avgPackage && choice.avgPackage !== '-' && (
                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">
                                  • Avg {choice.avgPackage}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Quota */}
                          <td className="px-2.5 py-2 text-center font-mono font-bold text-[10px] text-muted-foreground">
                            {choice.seatCode || (isTfws ? 'TFWS' : `G${formData.category}S`)}
                          </td>

                          {/* Cutoff */}
                          <td className="px-2.5 py-2 text-center font-mono font-bold text-foreground">
                            {choice.cutoff || choice.activeCutoff || '-'}%
                          </td>

                          {/* Admission Probability Pill */}
                          <td className="px-2.5 py-2 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                              isDream
                                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25'
                                : isTarget
                                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                            }`}>
                              {isDream ? 'Dream' : isTarget ? 'Target' : 'Safe'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>

          {/* 🚀 Post-Call Action Hub (1-Click Deliverables) */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-sm space-y-3.5 bg-linear-to-r from-card via-primary/5 to-card">
            
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>1-Click Post-Call Deliverables &amp; Conversions:</span>
              </h4>
              {saveSuccessMsg && (
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 animate-pulse">
                  {saveSuccessMsg}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              
              {/* 1. WhatsApp Summary Generator */}
              <button
                type="button"
                onClick={() => setIsWhatsAppModalOpen(true)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send WhatsApp Report</span>
              </button>

              {/* 2. Save & Sync to Student Profile */}
              <button
                type="button"
                onClick={handleSaveToMongoDB}
                disabled={isSaving}
                className="py-2.5 px-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Syncing...' : 'Save & Sync to Student'}</span>
              </button>

              {/* 3. Official DTE Proforma (A4 PDF) */}
              <button
                type="button"
                onClick={() => setIsPdfModalOpen(true)}
                className="py-2.5 px-3 rounded-xl bg-background hover:bg-muted text-foreground border border-border font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-primary" />
                <span>Official DTE Proforma (A4)</span>
              </button>

            </div>

            {/* Quick Call Outcome Log */}
            <div className="pt-2 border-t border-border flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-muted-foreground">Log Outcome:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleLogCallOutcome('Completed - Strategy Shared')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-success/15 text-success border border-success/30 hover:bg-success/25 cursor-pointer"
                >
                  ✓ Strategy Call Done
                </button>
                <button
                  type="button"
                  onClick={() => handleLogCallOutcome('Follow-up Required')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-warning/15 text-warning border border-warning/30 hover:bg-warning/25 cursor-pointer"
                >
                  ⏳ Follow-up Required
                </button>
                <button
                  type="button"
                  onClick={() => handleLogCallOutcome('Upgraded to Paid Plan (₹2,499)')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer"
                >
                  👑 Enrolled ₹2,499 Plan
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* =========================================================================
          MODAL 1: WhatsApp Strategy Pitch Preview & Direct Sender
         ========================================================================= */}
      {isWhatsAppModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-card w-full max-w-2xl rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-4 sm:p-5 bg-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base">Personalized WhatsApp Strategy Pitch</h3>
                  <p className="text-[11px] opacity-90">Ready-to-send summary for {formData.name || 'Parent'} ({formData.phone || 'Phone'})</p>
                </div>
              </div>
              <button
                onClick={() => setIsWhatsAppModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              <p className="text-xs text-muted-foreground">
                Copy this formatted summary to your clipboard or open WhatsApp directly to send to the parent:
              </p>

              <pre className="p-4 rounded-2xl bg-muted font-mono text-xs text-foreground whitespace-pre-wrap leading-relaxed border border-border max-h-72 overflow-y-auto select-all">
                {whatsAppPitchText}
              </pre>
            </div>

            <div className="p-4 bg-muted/60 border-t border-border flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="px-4 py-2 rounded-xl bg-card border border-border text-foreground hover:bg-muted text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
              >
                {copiedWhatsApp ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedWhatsApp ? 'Copied to Clipboard!' : 'Copy Summary Text'}</span>
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsAppWeb}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Open WhatsApp Web &amp; Send</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: Official A4 DTE Option Form PDF Proforma
         ========================================================================= */}
      {isPdfModalOpen && (
        <DteOptionFormPdfModal
          isOpen={isPdfModalOpen}
          onClose={() => setIsPdfModalOpen(false)}
          studentProfile={{
            name: formData.name,
            dteApplicationId: formData.dteApplicationId,
            cetPercentile: formData.cetPercentile,
            jeePercentile: formData.jeePercentile,
            category: formData.category,
            gender: formData.gender,
            homeUniversity: formData.homeUniversity,
            counselorNotes: formData.counselorNotes
          }}
          choiceList={choicesList}
        />
      )}

      {/* =========================================================================
          MODAL 3: STUDENT ACCOUNT CREATED & CREDENTIALS SHARE MODAL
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
                The student account is now active in MongoDB. Tell the student/parent they can log in at <strong>https://praveshak.in</strong> to review their 300 choices and complete plan enrollment directly on their dashboard.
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
