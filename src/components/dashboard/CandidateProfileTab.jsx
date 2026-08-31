import { useState, useMemo, useEffect } from 'react';
import {
  User,
  Sparkles,
  Search,
  Building2,
  Check,
  Save,
  Award,
  GraduationCap,
  MapPin,
  X,
  Sliders,
  ChevronRight
} from 'lucide-react';
import {
  CATEGORIES,
  UNIVERSITIES,
  getDistrictsForUniversities,
  TARGET_BRANCH_OPTIONS
} from '../../data/constants';
import { useCollegeExplorerStore } from '../../store/useCollegeExplorerStore';
import { useOptionFormStore } from '../../store/useOptionFormStore';
import { isUniversityMatch, generateAutoBalancedChoiceList } from '../../utils/autoBalancer';
import { isDistrictMatch, getDefaultTopColleges } from '../../utils/dynamicFilters';

export default function CandidateProfileTab({ 
  studentProfile, 
  onSaveProfile,
  setActiveTab
}) {
  const { collegesData, fetchColleges, isLoadingColleges } = useCollegeExplorerStore();
  const [collegeSearchQuery, setCollegeSearchQuery] = useState('');
  const [collegeScopeFilter, setCollegeScopeFilter] = useState('target_unis'); // 'target_unis' | 'premier_govt' | 'all_state'
  const [selectedDistrictScope, setSelectedDistrictScope] = useState('all'); // 'all' | specific district ID
  const [isSavedRecently, setIsSavedRecently] = useState(false);

  useEffect(() => {
    if (!collegesData || collegesData.length === 0) {
      fetchColleges();
    }
  }, [collegesData, fetchColleges]);

  const [formData, setFormData] = useState({
    ...studentProfile,
    targetUniversities: Array.isArray(studentProfile?.targetUniversities)
      ? studentProfile.targetUniversities 
      : [],
    targetDistricts: Array.isArray(studentProfile?.targetDistricts)
      ? studentProfile.targetDistricts
      : [],
    strictLocation: typeof studentProfile?.strictLocation === 'boolean' ? studentProfile.strictLocation : true,
    targetBranches: Array.isArray(studentProfile?.targetBranches)
      ? studentProfile.targetBranches 
      : [],
    targetColleges: Array.isArray(studentProfile?.targetColleges)
      ? studentProfile.targetColleges
      : []
  });

  useEffect(() => {
    setFormData({
      ...studentProfile,
      targetUniversities: Array.isArray(studentProfile?.targetUniversities) ? studentProfile.targetUniversities : [],
      targetDistricts: Array.isArray(studentProfile?.targetDistricts) ? studentProfile.targetDistricts : [],
      strictLocation: typeof studentProfile?.strictLocation === 'boolean' ? studentProfile.strictLocation : true,
      targetBranches: Array.isArray(studentProfile?.targetBranches) ? studentProfile.targetBranches : [],
      targetColleges: Array.isArray(studentProfile?.targetColleges) ? studentProfile.targetColleges : []
    });
  }, [studentProfile]);

  // Master list of all 363 institutes with full ratings, packages and cutoffs
  const allMaharashtraColleges = useMemo(() => {
    if (Array.isArray(collegesData) && collegesData.length > 0) {
      return collegesData.map(c => {
        const branchCutoffs = (c.branches || [])
          .map(b => parseFloat(b.cutoff || b.r1Cutoff || 0))
          .filter(n => !isNaN(n) && n > 0);
        const topCutoff = branchCutoffs.length > 0 ? Math.max(...branchCutoffs) : 0;

        return {
          code: String(c.code),
          name: c.name,
          shortName: c.shortName || c.name,
          homeUniversity: c.homeUniversity || c.university || 'SPPU',
          uni: c.homeUniversity || c.university || 'SPPU',
          city: c.city || '',
          region: c.region || '',
          type: c.type || '',
          isTopPick: Boolean(c.isTopPick),
          stars: typeof c.stars === 'number' && c.stars > 0 ? c.stars : null,
          avgPackage: c.avgPackage || '',
          counselorNote: c.counselorNote || '',
          topCutoff
        };
      });
    }
    return [];
  }, [collegesData]);

  const filteredColleges = useMemo(() => {
    const query = (collegeSearchQuery || '').toLowerCase().trim();
    const targetUnis = (formData.targetUniversities || []).map(u => u.toUpperCase());
    const isAllUnis = targetUnis.includes('ALL') || targetUnis.length === 0;

    const list = allMaharashtraColleges.filter(c => {
      // If user is searching text: SEARCH ALL 363 COLLEGES ACROSS ENTIRE STATE!
      if (query) {
        return (
          c.code.toLowerCase().includes(query) ||
          c.name.toLowerCase().includes(query) ||
          (c.shortName && c.shortName.toLowerCase().includes(query)) ||
          (c.city && c.city.toLowerCase().includes(query)) ||
          (c.uni && c.uni.toLowerCase().includes(query)) ||
          (c.counselorNote && c.counselorNote.toLowerCase().includes(query))
        );
      }

      // If viewing category tabs:
      if (collegeScopeFilter === 'premier_govt') {
        const isGovtOrAutonomous = c.isTopPick || 
          (c.type && (c.type.toLowerCase().includes('govt') || c.type.toLowerCase().includes('autonomous') || c.type.toLowerCase().includes('aided'))) ||
          ['6006', '3012', '3014', '6271', '6175', '6273', '6007', '6005', '2008', '1002', '4025', '4115', '3036', '3199', '2020', '5121', '6276'].includes(c.code);
        return isGovtOrAutonomous;
      }

      if (collegeScopeFilter === 'all_state') {
        if (selectedDistrictScope !== 'all') {
          return isDistrictMatch(c, [selectedDistrictScope]);
        }
        return true;
      }

      // Default 'target_unis': Matches student's chosen universities & districts
      const matchUni = isAllUnis || targetUnis.some(target => isUniversityMatch(c.uni, c.region, c.city, target));
      if (!matchUni) return false;

      if (selectedDistrictScope !== 'all') {
        return isDistrictMatch(c, [selectedDistrictScope]);
      }

      if (Array.isArray(formData.targetDistricts) && formData.targetDistricts.length > 0 && !formData.targetDistricts.includes('all')) {
        return isDistrictMatch(c, formData.targetDistricts);
      }

      return true;
    });

    // Sort by rating & prestige first so top colleges are immediately obvious
    return list.sort((a, b) => {
      if (a.isTopPick && !b.isTopPick) return -1;
      if (!a.isTopPick && b.isTopPick) return 1;
      if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
      return (b.topCutoff || 0) - (a.topCutoff || 0);
    });
  }, [allMaharashtraColleges, collegeSearchQuery, formData.targetUniversities, formData.targetDistricts, collegeScopeFilter, selectedDistrictScope]);

  const handleToggleTargetUni = (uniCode) => {
    const current = (formData.targetUniversities || []).filter(u => u !== 'all');
    let updatedUnis = [];
    if (current.includes(uniCode)) {
      updatedUnis = current.filter(u => u !== uniCode);
    } else {
      updatedUnis = [...current, uniCode];
    }
    
    // Auto-update candidate districts for selected universities
    const availableDistricts = updatedUnis.length > 0 ? getDistrictsForUniversities(updatedUnis).map(d => d.id) : [];
    const existingSelected = (formData.targetDistricts || []).filter(d => availableDistricts.includes(d));

    setFormData({
      ...formData,
      targetUniversities: updatedUnis,
      targetDistricts: existingSelected
    });
  };

  const handleToggleTargetDistrict = (distId) => {
    const current = (formData.targetDistricts || []).filter(d => d !== 'all');
    let updatedDistricts = [];
    if (current.includes(distId)) {
      updatedDistricts = current.filter(d => d !== distId);
    } else {
      updatedDistricts = [...current, distId];
    }

    setFormData({
      ...formData,
      targetDistricts: updatedDistricts
    });
  };

  const handleAutoFillTopColleges = () => {
    const autoTopColleges = getDefaultTopColleges(collegesData, formData.targetUniversities, formData.targetDistricts);
    setFormData({
      ...formData,
      targetColleges: autoTopColleges
    });
  };

  const handleClearTargetColleges = () => {
    setFormData({
      ...formData,
      targetColleges: []
    });
  };

  const handleToggleTargetBranch = (branchKey) => {
    const current = (formData.targetBranches || []).filter(b => b !== 'all');
    if (current.includes(branchKey)) {
      const filtered = current.filter(b => b !== branchKey);
      setFormData({ ...formData, targetBranches: filtered });
    } else {
      setFormData({ ...formData, targetBranches: [...current, branchKey] });
    }
  };

  const isSameCollegeCode = (a, b) => {
    const sA = String(a || '').trim();
    const sB = String(b || '').trim();
    return sA === sB || sA.replace(/^0+/, '') === sB.replace(/^0+/, '');
  };

  const handleToggleTargetCollege = (collegeObj) => {
    const current = formData.targetColleges || [];
    const isAlready = current.some(c => isSameCollegeCode(c.code || c.collegeCode, collegeObj.code));
    if (isAlready) {
      setFormData({
        ...formData,
        targetColleges: current.filter(c => !isSameCollegeCode(c.code || c.collegeCode, collegeObj.code))
      });
    } else {
      setFormData({
        ...formData,
        targetColleges: [...current, {
          collegeCode: collegeObj.code,
          code: collegeObj.code,
          name: collegeObj.name,
          shortName: collegeObj.shortName,
          homeUniversity: collegeObj.uni
        }]
      });
    }
  };

  const handleRemoveTargetCollege = (collegeCode) => {
    const current = formData.targetColleges || [];
    setFormData({
      ...formData,
      targetColleges: current.filter(c => !isSameCollegeCode(c.code || c.collegeCode, collegeCode))
    });
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (onSaveProfile) {
      onSaveProfile(formData);
      setIsSavedRecently(true);
      setTimeout(() => setIsSavedRecently(false), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      
      {/* Top Header Banner */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Candidate Profile & Admission DNA
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure your DTE CAP candidature, exam percentiles, and priority preferences that automatically power the AI Option Form Auto-Balancer.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSavedRecently && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 animate-fade-in">
              <Check className="w-4 h-4" />
              <span>Profile Synced Successfully</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl font-extrabold text-xs bg-primary text-white hover:bg-primary/90 shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile DNA</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Main Grid: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Column: Academic & Candidature Details (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Stream Selector Card */}
            {/* Candidate Identity Card */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-bold text-sm text-foreground flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <span>First Year Engineering (12th Pass) Profile</span>
                </span>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold border border-primary/20">
                  {formData.dteApplicationId ? `DTE ID: ${formData.dteApplicationId}` : 'DTE Registration: In-Progress'}
                </span>
              </div>

              {/* Personal Details & Editable DTE Application ID */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Candidate Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs font-medium"
                    placeholder="Candidate Name as per CET Scorecard"
                  />
                </div>
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Mobile / WhatsApp Number</label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-mono text-xs"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-bold text-foreground text-xs">DTE Application ID (EN...)</label>
                    <span className="text-[10px] text-muted-foreground font-normal">Optional</span>
                  </div>
                  <input
                    type="text"
                    value={formData.dteApplicationId || ''}
                    onChange={(e) => setFormData({ ...formData, dteApplicationId: e.target.value.toUpperCase() })}
                    placeholder="e.g. EN26104892 (or leave blank if pending)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Score & Category Quotas Card */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  <span>Merit Scores & Reservation Category</span>
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-bold">
                  MHT-CET Quotas
                </span>
              </div>

              {/* MHT-CET, State Merit Rank, and JEE Scores */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-bold text-foreground text-xs">MHT-CET Percentile</label>
                    <span className="text-[10px] text-muted-foreground">Up to 7 Decimals</span>
                  </div>
                  <input
                    type="number"
                    step="0.0000001"
                    min="0"
                    max="100"
                    required
                    value={formData.cetPercentile !== undefined ? formData.cetPercentile : ''}
                    onChange={(e) => setFormData({ ...formData, cetPercentile: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    placeholder="e.g. 73.8000589"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-primary font-bold font-mono text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Exact scorecard percentile with all decimal digits.</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-bold text-foreground text-xs">State General Merit Rank (SML)</label>
                    <span className="text-[10px] text-primary font-bold">State Rank</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="500000"
                    value={formData.cetMeritRank || ''}
                    onChange={(e) => setFormData({ ...formData, cetMeritRank: e.target.value === '' ? '' : parseInt(e.target.value, 10) })}
                    placeholder="e.g. 28216 (from Final Merit List)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-bold font-mono text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Used for 100% accurate closing rank matching.</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-bold text-foreground text-xs">JEE Main Percentile (AI)</label>
                    <span className="text-[10px] text-muted-foreground">15% AI Quota</span>
                  </div>
                  <input
                    type="number"
                    step="0.0000001"
                    min="0"
                    max="100"
                    value={formData.jeePercentile !== undefined ? formData.jeePercentile : ''}
                    onChange={(e) => setFormData({ ...formData, jeePercentile: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    placeholder="e.g. 92.4501234 (Optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-mono text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Evaluates All India JEE 15% quota seats.</p>
                </div>
              </div>

              {/* Category, Gender, Home University, Income */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Candidature Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs font-semibold"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Gender Quota</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs font-semibold"
                  >
                    <option value="General">General / All Seats</option>
                    <option value="Ladies">Ladies (30% Horizontal Quota)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Home University (70% HU Quota)</label>
                  <select
                    value={formData.homeUniversity}
                    onChange={(e) => setFormData({ ...formData, homeUniversity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs"
                  >
                    {UNIVERSITIES.filter(u => u.id !== 'all').map(u => (
                      <option key={u.id} value={u.code}>{u.name} ({u.districts})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-foreground text-xs mb-1.5">Annual Family Income</label>
                  <input
                    type="text"
                    value={formData.annualFamilyIncome}
                    onChange={(e) => setFormData({ ...formData, annualFamilyIncome: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs"
                    placeholder="e.g. ₹5,50,000"
                  />
                </div>
              </div>

              {/* TFWS Waiver Switch */}
              <div className="p-3.5 rounded-xl bg-secondary/50 border border-secondary flex items-center justify-between">
                <div>
                  <p className="font-bold text-secondary-foreground text-xs">TFWS (Tuition Fee Waiver Scheme - 100% Free Tuition)</p>
                  <p className="text-[10px] text-muted-foreground">Requires verified income certificate under ₹8.00 Lakh per annum</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.isTFWS} 
                    onChange={(e) => setFormData({ ...formData, isTFWS: e.target.checked })} 
                    className="sr-only peer" 
                  />
                  <div className="w-10 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>

          </div>

          {/* Right Column: 🎯 Target Admission DNA (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-card rounded-2xl border border-primary/20 p-5 shadow-xs space-y-5 bg-linear-to-b from-primary/5 to-transparent">
              
              <div className="flex items-center justify-between border-b border-primary/20 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="font-extrabold text-sm text-foreground">
                    Target Admission DNA
                  </span>
                </div>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold border border-primary/20">
                  AI Auto-Feeder
                </span>
              </div>

              {/* Step 1: Target Branches in Order */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-foreground text-xs flex items-center gap-1.5">
                    <span>1. Target Engineering Branches:</span>
                    <span className="text-[10px] text-muted-foreground font-normal">Click in order #1, #2...</span>
                  </label>
                  {(formData.targetBranches || []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, targetBranches: [] })}
                      className="text-[10px] text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Clear ({formData.targetBranches.length})
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {TARGET_BRANCH_OPTIONS.map(b => {
                    const rankIdx = (formData.targetBranches || []).indexOf(b.key);
                    const isSelected = rankIdx !== -1;
                    return (
                      <button
                        key={b.key}
                        type="button"
                        onClick={() => handleToggleTargetBranch(b.key)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected 
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs' 
                            : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-white text-primary text-[10px] font-black flex items-center justify-center shadow-xs">
                            {rankIdx + 1}
                          </span>
                        )}
                        <span>{b.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Target Universities & Granular Districts */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-foreground text-xs flex items-center gap-1.5">
                    <span>2. Target Maharashtra Universities:</span>
                    <span className="text-[10px] text-muted-foreground font-normal">Click in order #1, #2...</span>
                  </label>
                  {(formData.targetUniversities || []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, targetUniversities: [], targetDistricts: [] })}
                      className="text-[10px] text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Clear ({formData.targetUniversities.length})
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                  {[
                    { key: 'SPPU', label: 'SPPU (Pune)' },
                    { key: 'MU', label: 'MU (Mumbai)' },
                    { key: 'BATU', label: 'BATU (Statewide)' },
                    { key: 'DBAMU', label: 'DBAMU (Chh. Sambhajinagar)' },
                    { key: 'RTMNU', label: 'RTMNU (Nagpur)' },
                    { key: 'SUK', label: 'SUK (Kolhapur)' },
                    { key: 'SGBAU', label: 'SGBAU (Amravati)' },
                    { key: 'KBCNMU', label: 'KBCNMU (Jalgaon)' },
                    { key: 'SRTMUN', label: 'SRTMUN (Nanded)' },
                    { key: 'PAHSU', label: 'PAHSU (Solapur)' },
                    { key: 'GUG', label: 'GUG (Gadchiroli & Chandrapur)' }
                  ].map(u => {
                    const rankIdx = (formData.targetUniversities || []).indexOf(u.key);
                    const isSelected = rankIdx !== -1;
                    return (
                      <button
                        key={u.key}
                        type="button"
                        onClick={() => handleToggleTargetUni(u.key)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected 
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs' 
                            : 'bg-card text-muted-foreground border-border hover:text-foreground'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-3.5 h-3.5 rounded-full bg-white text-primary text-[9px] font-black flex items-center justify-center">
                            {rankIdx + 1}
                          </span>
                        )}
                        <span>{u.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Granular Sub-Districts for Selected Universities - Only shown when universities are selected */}
                {Array.isArray(formData.targetUniversities) && formData.targetUniversities.length > 0 ? (
                  <div className="p-2.5 rounded-xl bg-muted/40 border border-border/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-foreground flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        <span>Target Districts / Sub-Regions:</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {(formData.targetDistricts || []).length > 0 && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, targetDistricts: [] })}
                            className="text-[10px] text-destructive hover:underline font-semibold cursor-pointer"
                          >
                            Clear ({formData.targetDistricts.length})
                          </button>
                        )}
                        <span className="text-[10px] text-muted-foreground">Select preferred districts</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {getDistrictsForUniversities(formData.targetUniversities).map(d => {
                        const isSelected = (formData.targetDistricts || []).includes(d.id);
                        const liveCount = (collegesData || []).filter(c => {
                          const cUni = String(c.homeUniversity || c.university || '').toUpperCase().trim();
                          const uniMatch = (formData.targetUniversities || []).some(u => u.toUpperCase() === 'ALL' || u.toUpperCase() === cUni);
                          return uniMatch && isDistrictMatch(c, [d.id]);
                        }).length;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => handleToggleTargetDistrict(d.id)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                : 'bg-card text-muted-foreground border-border hover:text-foreground'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                            <span>{d.name}</span>
                            <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                              isSelected ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'
                            }`}>
                              {liveCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Strict Location Lock Checkbox */}
                    <label className="flex items-center gap-2 pt-1 cursor-pointer select-none border-t border-border/50">
                      <input
                        type="checkbox"
                        checked={Boolean(formData.strictLocation)}
                        onChange={(e) => setFormData({ ...formData, strictLocation: e.target.checked })}
                        className="w-3.5 h-3.5 rounded text-primary focus:ring-primary border-border"
                      />
                      <span className="text-[11px] font-bold text-foreground flex items-center gap-1">
                        <span>🔒 Strict Location Lock</span>
                        <span className="text-[10px] text-muted-foreground font-normal">
                          (Exclude colleges from unselected districts when auto-balancing choice list)
                        </span>
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-muted/20 border border-dashed border-border/70 text-center">
                    <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground/60" />
                      <span>Select target universities above to filter specific districts</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Step 3: Target Priority Colleges */}
              <div className="space-y-2.5 pt-2 border-t border-primary/15">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-foreground text-xs flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-primary" />
                    <span>3. Target Priority Colleges (Priority Order #1, #2...):</span>
                  </label>
                  {(formData.targetColleges || []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, targetColleges: [] })}
                      className="text-[10px] text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Clear Selected ({formData.targetColleges.length})
                    </button>
                  )}
                </div>

                {/* Instant Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search ANY of 363 colleges by name or 4-digit code (e.g. 3012, VJTI, Walchand, 6006)..."
                    value={collegeSearchQuery}
                    onChange={(e) => setCollegeSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-border bg-card text-foreground text-xs placeholder:text-muted-foreground/60"
                  />
                  {collegeSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setCollegeSearchQuery('')}
                      className="absolute right-2.5 top-2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Scope Filter Tabs */}
                <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-xl text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCollegeScopeFilter('target_unis')}
                    className={`flex-1 py-1 px-2 rounded-lg transition-all cursor-pointer truncate flex items-center justify-center gap-1 ${
                      collegeScopeFilter === 'target_unis'
                        ? 'bg-card text-foreground shadow-xs font-extrabold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>Target Unis ({(formData.targetUniversities || []).join(', ') || 'All'})</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-mono ${
                      collegeScopeFilter === 'target_unis' ? 'bg-primary/15 text-primary font-black' : 'bg-muted text-muted-foreground'
                    }`}>
                      {filteredColleges.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollegeScopeFilter('premier_govt')}
                    className={`flex-1 py-1 px-2 rounded-lg transition-all cursor-pointer truncate flex items-center justify-center gap-1 ${
                      collegeScopeFilter === 'premier_govt'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-xs font-extrabold border border-amber-500/20'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>⭐ Premier / Govt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollegeScopeFilter('all_state')}
                    className={`py-1 px-2 rounded-lg transition-all cursor-pointer truncate flex items-center justify-center gap-1 ${
                      collegeScopeFilter === 'all_state'
                        ? 'bg-card text-foreground shadow-xs font-extrabold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>All 363</span>
                  </button>
                </div>

                {/* Selected Ranked Colleges Display */}
                <div className="space-y-2 bg-card/90 p-3.5 rounded-2xl border border-border shadow-2xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-[11px] text-foreground font-black tracking-tight flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-primary" />
                        <span>Priority Institutes ({(formData.targetColleges || []).length}):</span>
                      </p>
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Placed First in Auto-Balancer
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleAutoFillTopColleges}
                        className="text-[10px] font-extrabold text-primary hover:text-primary-foreground hover:bg-primary bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/30 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                        title="Auto-fill top-rated premier colleges for your university & district selection"
                      >
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>✨ Auto-Select Top Picks</span>
                      </button>
                      {(formData.targetColleges || []).length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearTargetColleges}
                          className="text-[10px] font-bold text-muted-foreground hover:text-destructive px-2 py-1 rounded hover:bg-destructive/10 transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {(formData.targetColleges || []).length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pt-1">
                      {formData.targetColleges.map((c, idx) => (
                        <span
                          key={c.code || c.collegeCode || idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs font-bold shadow-2xs hover:bg-primary/15 transition-colors"
                        >
                          <span className="w-4 h-4 rounded-full bg-primary text-white text-[9px] flex items-center justify-center font-black shrink-0">
                            {idx + 1}
                          </span>
                          <span className="truncate max-w-50 sm:max-w-none">{c.shortName || c.name || c.collegeName}</span>
                          <span className="text-[9px] opacity-75 font-mono">({c.homeUniversity || c.uni || 'MAHA'})</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTargetCollege(c.code || c.collegeCode)}
                            className="hover:text-destructive cursor-pointer ml-0.5"
                            title="Remove college"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground italic py-1">
                      No priority colleges selected. Auto-Balancer will sequence choices across all eligible institutes in your selected districts.
                    </p>
                  )}
                </div>

                {/* Quick Pick Accredited Colleges with Ratings & Packages */}
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {filteredColleges.map(c => {
                    const rankIdx = (formData.targetColleges || []).findIndex(tc => isSameCollegeCode(tc.code || tc.collegeCode, c.code));
                    const isSelected = rankIdx !== -1;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleToggleTargetCollege(c)}
                        className={`w-full p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                          isSelected 
                            ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30' 
                            : 'bg-card border-border hover:border-primary/50 hover:bg-muted/30'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {/* Priority Rank or Add Icon */}
                          <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 ${
                            isSelected ? 'bg-primary text-white shadow-xs' : 'border border-border text-muted-foreground bg-muted/40'
                          }`}>
                            {isSelected ? rankIdx + 1 : '+'}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono font-bold text-[11px] text-muted-foreground">[{c.code}]</span>
                              <p className="font-bold text-foreground text-xs truncate" title={c.name}>
                                {c.shortName || c.name}
                              </p>
                              {c.isTopPick && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                                  ⭐ Top Pick
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                              <span className="font-semibold px-1 rounded bg-muted text-foreground">{c.uni}</span>
                              {c.avgPackage && (
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">Avg {c.avgPackage}</span>
                              )}
                              {c.counselorNote ? (
                                <span className="truncate opacity-80 italic max-w-50 sm:max-w-65">"{c.counselorNote}"</span>
                              ) : c.topCutoff > 0 ? (
                                <span>Cutoff up to {c.topCutoff.toFixed(1)}%</span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        {/* Star Rating Badge (Only for verified / rated colleges) */}
                        <div className="shrink-0 flex flex-col items-end gap-0.5">
                          {c.stars && c.stars > 0 ? (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center gap-0.5">
                              <span>⭐</span>
                              <span>{Number(c.stars).toFixed(1)}</span>
                            </span>
                          ) : null}
                          {c.type && (
                            <span className="text-[9px] text-muted-foreground font-medium truncate max-w-18.75">
                              {c.type.includes('Govt') ? 'Govt' : c.type.includes('Autonomous') ? 'Autonomous' : 'Private'}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Sequencing Strategy (Branch-First vs College/Brand-First) */}
              {/* 1-Click Action to Save DNA and Auto-Generate Option Form */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleSubmit({ preventDefault: () => {} });
                    
                    // Auto-generate choices immediately from saved DNA
                    const isDiploma = formData.admissionType === 'direct_second_year';
                    const isJee = formData.primaryExam === 'jee_main';
                    const activeExam = isJee ? 'jee_main' : isDiploma ? 'diploma' : 'mht_cet';
                    const currentPercentile = isJee 
                      ? (formData.jeePercentile || 92.5)
                      : isDiploma
                      ? (formData.diplomaPercentage || 75.0)
                      : (formData.cetPercentile || 95.0);

                    const listSource = Array.isArray(collegesData) && collegesData.length > 0 ? collegesData : [];
                    const hasSpecificUnis = Array.isArray(formData.targetUniversities) && formData.targetUniversities.length > 0;
                    const hasSpecificDistricts = Array.isArray(formData.targetDistricts) && formData.targetDistricts.length > 0;

                    const result = generateAutoBalancedChoiceList({
                      percentile: currentPercentile,
                      category: formData.category || 'OPEN',
                      gender: formData.gender || 'General',
                      homeUniversity: formData.homeUniversity || 'all',
                      targetBranches: Array.isArray(formData.targetBranches) && formData.targetBranches.length > 0 ? formData.targetBranches : ['cs'],
                      targetUniversities: hasSpecificUnis ? formData.targetUniversities : [],
                      targetDistricts: hasSpecificDistricts ? formData.targetDistricts : [],
                      strictLocation: hasSpecificUnis || hasSpecificDistricts ? Boolean(formData.strictLocation) : false,
                      targetColleges: formData.targetColleges || [],
                      strategyMode: 'balanced',
                      sequencingStrategy: 'branch_first',
                      enableTfwsPairing: true,
                      targetChoiceCount: 300,
                      isTFWS: Boolean(formData.isTFWS) && activeExam === 'mht_cet',
                      examType: activeExam,
                      collegesSource: listSource
                    });

                    if (result && Array.isArray(result.choices) && result.choices.length > 0) {
                      useOptionFormStore.getState().setChoices(result.choices);
                    }

                    if (setActiveTab) setActiveTab('choice_builder');
                  }}
                  className="w-full py-3 px-4 rounded-xl text-xs font-extrabold bg-linear-to-r from-primary via-primary/90 to-accent text-white shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>Save DNA & Generate 300-Choice Option Form</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
}
