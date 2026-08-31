import { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Plus,
  Trash2,
  ArrowUpDown,
  SlidersHorizontal,
  Building,
  PhoneCall,
  Info,
  Layers,
  RotateCcw,
  Lock,
  ArrowRight,
  Zap,
  MapPin
} from 'lucide-react';
import { calculateEligibility } from '../utils/matchingEngine';
import { matchesCollegeAlias } from '../utils/collegeAliases';
import { UNIVERSITIES, CATEGORIES, BRANCHES } from '../data/constants';
import { extractDynamicDistricts, isDistrictMatch } from '../utils/dynamicFilters';
import SeatMatrixModal from './SeatMatrixModal';
import { collegeAPI } from '../api/apiClient';

export default function InteractivePredictor({ 
  initialFilters, 
  onOpenCounselorModal,
  onUnlockInPortal 
}) {
  const [collegesData, setCollegesData] = useState([]);

  // Fetch live colleges from MongoDB API via axios
  useEffect(() => {
    collegeAPI.getAll(500)
      .then(data => {
        if (data.success && Array.isArray(data.data)) {
          setCollegesData(data.data);
        }
      })
      .catch(err => console.error('Error fetching colleges for predictor via axios:', err));
  }, []);

  // Dynamic Input state
  const [examType, setExamType] = useState('mht_cet'); // 'mht_cet' | 'jee_main' | 'diploma'
  const [percentile, setPercentile] = useState(initialFilters?.percentile || '95.0');
  const [category, setCategory] = useState(initialFilters?.category || 'OPEN');
  const [gender, setGender] = useState('General');
  const [university, setUniversity] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [selectedCollegeCode, setSelectedCollegeCode] = useState('all');
  const [branchFilter, setBranchFilter] = useState(initialFilters?.branch || 'all');
  const [instTypeFilter, setInstTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [isTFWS, setIsTFWS] = useState(false);
  const [targetRound, setTargetRound] = useState('r1');
  const [activeTab, setActiveTab] = useState('all');
  const [studentHomeUniversity, setStudentHomeUniversity] = useState('SPPU');
  const [isPWD, setIsPWD] = useState(false);
  const [isDEF, setIsDEF] = useState(false);
  const [pcmPercentage, setPcmPercentage] = useState('');
  const [showAdvancedEligibility, setShowAdvancedEligibility] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  // Dynamically extract all available unique engineering disciplines from live colleges
  const dynamicBranchList = useMemo(() => {
    const set = new Set();
    collegesData.forEach(c => {
      (c.branches || []).forEach(b => {
        if (b.name) set.add(b.name.trim());
      });
    });
    return Array.from(set).sort();
  }, [collegesData]);

  // Dynamically extract unique districts for selected university
  const dynamicDistricts = useMemo(() => {
    return extractDynamicDistricts(collegesData, university);
  }, [collegesData, university]);

  // Reset district filter when university changes
  useEffect(() => {
    setDistrictFilter('all');
  }, [university]);

  // Derive unique available colleges for dropdown based on current university & district
  const availableColleges = useMemo(() => {
    const list = collegesData.filter(c => {
      if (university !== 'ALL' && university !== 'all') {
        const cUni = (c.homeUniversity || '').toUpperCase();
        const target = university.toUpperCase();
        let matchUni = false;
        if (target === 'SPPU') matchUni = cUni === 'SPPU' || c.city === 'Pune' || c.city === 'Nashik' || c.city === 'Ahmednagar';
        else if (target === 'MU') matchUni = cUni === 'MU' || cUni === 'BATU' || c.city === 'Mumbai' || c.city === 'Thane' || c.city === 'Navi Mumbai';
        else if (target === 'BATU') matchUni = cUni === 'BATU';
        else if (target === 'DBAMU') matchUni = cUni === 'DBAMU' || c.city?.includes('Sambhajinagar') || c.city?.includes('Jalna');
        else if (target === 'RTMNU') matchUni = cUni === 'RTMNU' || cUni === 'GUG' || c.city === 'Nagpur';
        else if (target === 'SUK') matchUni = cUni === 'SUK' || c.city === 'Kolhapur' || c.city === 'Sangli' || c.city === 'Satara';
        else if (target === 'SGBAU') matchUni = cUni === 'SGBAU' || c.city === 'Amravati';
        else if (target === 'KBCNMU') matchUni = cUni === 'KBCNMU' || c.city === 'Jalgaon' || c.city === 'Dhule';
        else if (target === 'SRTMUN') matchUni = cUni === 'SRTMUN' || c.city === 'Nanded' || c.city === 'Latur';
        else if (target === 'PAHSU') matchUni = cUni === 'PAHSU' || c.city === 'Solapur';
        else if (target === 'GUG') matchUni = cUni === 'GUG' || c.city === 'Chandrapur' || c.city === 'Gadchiroli';
        else matchUni = cUni === target;

        if (!matchUni) return false;
      }

      if (districtFilter !== 'all') {
        if (!isDistrictMatch(c, [districtFilter])) return false;
      }

      return true;
    });
    return list.map(c => ({
      code: c.code,
      name: c.name,
      city: c.city,
      homeUniversity: c.homeUniversity,
      branchesCount: Array.isArray(c.branches) ? c.branches.length : 0
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [collegesData, university, districtFilter]);

  // Reset selected college if university/district changes and that college is not in list
  useEffect(() => {
    if (selectedCollegeCode !== 'all') {
      const exists = availableColleges.some(c => c.code === selectedCollegeCode);
      if (!exists) setSelectedCollegeCode('all');
    }
  }, [university, districtFilter, availableColleges, selectedCollegeCode]);

  // Seat Matrix Modal state
  const [selectedSeatMatrix, setSelectedSeatMatrix] = useState(null);

  // Shortlist (Mock Option Form) state
  const [shortlist, setShortlist] = useState([]);
  const [showShortlistDrawer, setShowShortlistDrawer] = useState(false);

  // Calculate results dynamically from live MongoDB data
  const rawResults = useMemo(() => {
    return calculateEligibility({
      percentile: parseFloat(percentile) || 0,
      category,
      gender,
      university,
      districtFilter,
      branchFilter,
      homeUniversity: studentHomeUniversity,
      isTFWS: examType === 'mht_cet' ? isTFWS : false,
      isPWD,
      isDEF,
      targetRound,
      examType,
      collegesSource: collegesData
    });
  }, [percentile, category, gender, university, districtFilter, branchFilter, studentHomeUniversity, isTFWS, isPWD, isDEF, targetRound, examType, collegesData]);

  // Filter and sort all results
  const allFilteredResults = useMemo(() => {
    let list = rawResults.filter(item => {
      // Filter by specific institution
      if (selectedCollegeCode !== 'all') {
        if (item.collegeCode !== selectedCollegeCode && item.code !== selectedCollegeCode) {
          return false;
        }
      }

      if (activeTab !== 'all' && item.classification !== activeTab) {
        return false;
      }

      if (instTypeFilter !== 'all') {
        const cName = (item.collegeName || '').toLowerCase();
        const cType = (item.type || '').toLowerCase();
        if (instTypeFilter === 'govt' && !cName.includes('government') && !cType.includes('government') && !cName.includes('govt')) return false;
        if (instTypeFilter === 'aided' && !cType.includes('aided') && !cName.includes('aided')) return false;
        if (instTypeFilter === 'autonomous' && !cType.includes('autonomous') && !cName.includes('autonomous')) return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchName = (item.collegeName || '').toLowerCase().includes(query);
        const matchBranch = (item.branchName || '').toLowerCase().includes(query);
        const matchCity = (item.city || '').toLowerCase().includes(query);
        const matchCode = (item.choiceCode || '').toLowerCase().includes(query) || (item.collegeCode || '').includes(query);
        const matchAlias = matchesCollegeAlias(item.collegeCode, item.collegeName, query);
        if (!matchName && !matchBranch && !matchCity && !matchCode && !matchAlias) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'recommended') {
        const order = { moderate: 3, safe: 2, ambitious: 1, low_chance: 0 };
        const oa = order[a.classification] ?? 0;
        const ob = order[b.classification] ?? 0;
        if (oa !== ob) return ob - oa;
        return Math.abs(a.percentileDiff ?? a.diff ?? 0) - Math.abs(b.percentileDiff ?? b.diff ?? 0);
      }
      if (sortBy === 'cutoff_desc') {
        const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : -1;
        const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : -1;
        return cB - cA;
      }
      if (sortBy === 'cutoff_asc') {
        const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : 999;
        const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : 999;
        return cA - cB;
      }
      if (sortBy === 'name_asc') {
        return (a.collegeName || '').localeCompare(b.collegeName || '');
      }
      if (sortBy === 'intake_desc') {
        const iA = parseInt(a.intake) || 0;
        const iB = parseInt(b.intake) || 0;
        return iB - iA;
      }
      return 0;
    });

    return list;
  }, [rawResults, activeTab, searchQuery, instTypeFilter, sortBy, selectedCollegeCode]);

  // Teaser: Show top 5 choices on landing page, gate the rest
  const TEASER_LIMIT = 5;
  const visibleTeaserResults = allFilteredResults.slice(0, TEASER_LIMIT);
  const remainingCount = Math.max(0, allFilteredResults.length - TEASER_LIMIT);

  // Counts for tabs
  const tabCounts = useMemo(() => {
    const counts = { all: rawResults.length, safe: 0, moderate: 0, ambitious: 0, low_chance: 0 };
    rawResults.forEach(r => {
      if (counts[r.classification] !== undefined) {
        counts[r.classification]++;
      }
    });
    return counts;
  }, [rawResults]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setUniversity('ALL');
    setSelectedCollegeCode('all');
    setBranchFilter('all');
    setInstTypeFilter('all');
    setSortBy('recommended');
    setActiveTab('all');
    setExamType('mht_cet');
    setPercentile('95.0');
    setCategory('OPEN');
    setGender('General');
    setIsTFWS(false);
    setTargetRound('r1');
  };

  const handleCopyChoiceCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleAddToShortlist = (item) => {
    const exists = shortlist.some(s => s.choiceCode === item.choiceCode);
    if (!exists) {
      setShortlist(prev => [...prev, item]);
    }
  };

  const handleRemoveFromShortlist = (choiceCode) => {
    setShortlist(prev => prev.filter(s => s.choiceCode !== choiceCode));
  };

  const handleMoveShortlist = (index, direction) => {
    const newShortlist = [...shortlist];
    const targetIndex = index + direction;
    if (targetIndex >= 0 && targetIndex < newShortlist.length) {
      const temp = newShortlist[index];
      newShortlist[index] = newShortlist[targetIndex];
      newShortlist[targetIndex] = temp;
      setShortlist(newShortlist);
    }
  };

  const handleTriggerUnlock = () => {
    if (onUnlockInPortal) {
      onUnlockInPortal({
        percentile,
        category,
        branch: branchFilter
      });
    }
  };

  return (
    <section id="predictor" className="relative pt-1 pb-6">
      <div className="w-full">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Interactive Multi-Round Cutoff Intelligence Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
            Live Maharashtra MHT-CET College Predictor
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
            Enter your CET score and category to preview your top eligible colleges. Unlock all <strong>{allFilteredResults.length}</strong> matching choices and the full Option Form Builder in the Student Portal.
          </p>
        </div>

        {/* Main Grid: Control Panel (Left) & Results View (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Filter & Profile Configuration */}
          <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-6 shadow-md sticky top-24 space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground">Your CAP Profile</h3>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-[11px] font-semibold text-muted-foreground hover:text-primary flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Admission Exam & Stream Toggle */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                Admission Stream & Quota
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted/60 border border-border">
                <button
                  type="button"
                  onClick={() => { setExamType('mht_cet'); setPercentile('95.0'); }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    examType === 'mht_cet' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  CET (85%)
                </button>
                <button
                  type="button"
                  onClick={() => { setExamType('jee_main'); setPercentile('92.0'); }}
                  className={`py-1.5 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    examType === 'jee_main' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  JEE Main (15% AI)
                </button>
              </div>
            </div>

            {/* Score Slider & Presets */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-foreground">
                  {examType === 'jee_main' ? 'JEE Main Percentile (All India 15%)' : examType === 'diploma' ? 'Diploma Percentage %' : 'MHT-CET Percentile (State Quota 85%)'}
                </label>
                <span className="text-sm font-extrabold text-primary tabular-nums">
                  {percentile}%
                </span>
              </div>
              <input
                type="range"
                min={examType === 'diploma' ? "50.00" : "40.00"}
                max="99.99"
                step="0.05"
                value={percentile}
                onChange={(e) => setPercentile(e.target.value)}
                className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer mb-2"
              />
              <div className="flex gap-1.5">
                {(examType === 'diploma' 
                  ? ['95.0', '90.0', '85.0', '80.0', '75.0'] 
                  : examType === 'jee_main'
                  ? ['98.0', '95.0', '90.0', '85.0', '75.0']
                  : ['99.5', '98.0', '95.0', '90.0', '85.0']
                ).map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setPercentile(val)}
                    className={`flex-1 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                      percentile === val 
                        ? 'bg-primary text-white border-primary shadow-sm' 
                        : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>

            {/* Home University (Domicile) Selector (D3 fix) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-foreground">
                  Your Home University (Domicile)
                </label>
                <span className="text-[10px] text-primary font-semibold">HU vs OHU</span>
              </div>
              <select
                value={studentHomeUniversity}
                onChange={(e) => setStudentHomeUniversity(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="SPPU">SPPU — Pune, Nashik, Ahmednagar (Ahilyanagar)</option>
                <option value="MU">MU — Mumbai, Thane, Raigad, Palghar</option>
                <option value="DBAMU">DBAMU — Sambhajinagar, Jalna, Beed, Dharashiv</option>
                <option value="RTMNU">RTMNU — Nagpur, Wardha, Bhandara, Gondia</option>
                <option value="SGBAU">SGBAU — Amravati, Akola, Buldhana, Yavatmal</option>
                <option value="SUK">SUK — Kolhapur, Sangli, Satara</option>
                <option value="KBCNMU">KBCNMU — Jalgaon, Dhule, Nandurbar</option>
                <option value="SRTMUN">SRTMUN — Nanded, Latur, Parbhani, Hingoli</option>
                <option value="PAHSU">PAHSU — Solapur</option>
                <option value="GUG">GUG — Chandrapur, Gadchiroli</option>
                <option value="all">Not Sure (Show State-Level Cutoffs)</option>
              </select>
              <p className="text-[10px] text-muted-foreground mt-1">
                Determines 70% Home University (HU) vs 30% Other-than-HU (OHU) quota eligibility.
              </p>
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Candidature Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Gender & Quotas */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  Gender Quota
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="General">General / All</option>
                  <option value="Ladies">Ladies (30% Quota)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1">
                  CAP Round
                </label>
                <select
                  value={targetRound}
                  onChange={(e) => setTargetRound(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="r1">CAP Round 1 (Initial Allotment)</option>
                  <option value="r2">CAP Round 2 (Betterment / Vacancy)</option>
                  <option value="r3">CAP Round 3 (Final Allotment)</option>
                  <option value="r4">CAP Round 4 (Vacancy Round)</option>
                </select>
              </div>
            </div>

            {/* 12th PCM Eligibility Check (B4 Fix) */}
            <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
              <button
                type="button"
                onClick={() => setShowAdvancedEligibility(prev => !prev)}
                className="w-full flex items-center justify-between text-xs font-bold text-foreground cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-primary" />
                  <span>12th HSC PCM Eligibility Check</span>
                </div>
                <span className="text-[10px] text-primary">{showAdvancedEligibility ? 'Hide' : 'Verify'}</span>
              </button>

              {showAdvancedEligibility && (
                <div className="space-y-2 pt-2 border-t border-border/60">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="e.g. 55"
                      value={pcmPercentage}
                      onChange={(e) => setPcmPercentage(e.target.value)}
                      className="w-24 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-border bg-background text-foreground"
                    />
                    <span className="text-xs text-muted-foreground font-medium">12th PCM Aggregate %</span>
                  </div>

                  {pcmPercentage && parseFloat(pcmPercentage) > 0 && parseFloat(pcmPercentage) < (category === 'OPEN' || category === 'EWS' ? 50 : 45) && (
                    <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Eligibility Alert:</strong> DTE requires minimum 50% in PCM (45% for Reserved categories). You may be disqualified during document verification.
                      </span>
                    </div>
                  )}

                  {pcmPercentage && parseFloat(pcmPercentage) >= (category === 'OPEN' || category === 'EWS' ? 50 : 45) && (
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>12th PCM eligibility criteria satisfied (≥ {category === 'OPEN' || category === 'EWS' ? '50%' : '45%'}).</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Horizontal Quotas (PWD / DEF / TFWS) */}
            <div className="space-y-2 pt-2 border-t border-border">
              <label className="block text-xs font-bold text-foreground">
                Horizontal Quotas & Sub-Categories
              </label>
              
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2 rounded-xl bg-muted/40 border border-border text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPWD}
                    onChange={(e) => setIsPWD(e.target.checked)}
                    className="accent-primary rounded cursor-pointer"
                  />
                  <span className="font-semibold text-[11px]">PWD (5% Quota)</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-xl bg-muted/40 border border-border text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDEF}
                    onChange={(e) => setIsDEF(e.target.checked)}
                    className="accent-primary rounded cursor-pointer"
                  />
                  <span className="font-semibold text-[11px]">Defence (DEF)</span>
                </label>
              </div>
            </div>

            {/* TFWS Quota Toggle */}
            {examType === 'mht_cet' && (
              <div className="p-3 rounded-xl bg-secondary/50 border border-secondary flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-secondary-foreground">TFWS (100% Tuition Fee Waiver)</p>
                  <p className="text-[10px] text-muted-foreground">Requires Family Income &lt; ₹8 Lakhs</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={isTFWS} 
                    onChange={(e) => setIsTFWS(e.target.checked)} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            )}

            {/* University Affiliation Filter */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                University Affiliation
              </label>
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                {UNIVERSITIES.map(u => (
                  <option key={u.id} value={u.code}>
                    {u.name} ({u.districts})
                  </option>
                ))}
              </select>
            </div>

            {/* Granular District Sub-Region Filter */}
            <div>
              <label className="text-xs font-bold text-foreground mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-primary" />
                <span>Target District / Sub-Region</span>
              </label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
              >
                <option value="all">📍 All Districts</option>
                {dynamicDistricts.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.count} Colleges)
                  </option>
                ))}
              </select>
            </div>

            {/* Specific Institute Filter */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Specific Institute / College
              </label>
              <select
                value={selectedCollegeCode}
                onChange={(e) => setSelectedCollegeCode(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
              >
                <option value="all">🏛️ All Institutes ({availableColleges.length})</option>
                {availableColleges.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code} - {c.name} ({c.branchesCount} Depts)
                  </option>
                ))}
              </select>
            </div>

            {/* Branch Filter with Dynamic Extracted Disciplines */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Engineering Discipline
              </label>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none max-w-full truncate"
              >
                <option value="all">🌟 All Disciplines & Branches</option>
                <optgroup label="Core Discipline Categories">
                  {BRANCHES.filter(b => b.id !== 'all').map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </optgroup>
                {dynamicBranchList.length > 0 && (
                  <optgroup label="Individual Departments">
                    {dynamicBranchList.map(bName => (
                      <option key={bName} value={bName}>{bName}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* Institute Type Filter */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Institute Type
              </label>
              <select
                value={instTypeFilter}
                onChange={(e) => setInstTypeFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="all">All Institute Types</option>
                <option value="govt">Government Colleges Only</option>
                <option value="aided">Govt-Aided Institutes</option>
                <option value="autonomous">Autonomous Colleges</option>
              </select>
            </div>

            {/* Direct Portal Launch Card */}
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 space-y-2">
              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>Want the Full 300-Choice Option Form?</span>
              </p>
              <p className="text-[11px] text-muted-foreground">
                Unlock all {allFilteredResults.length} colleges, Auto-Freeze risk analysis, and certified choice list audit.
              </p>
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="w-full py-2.5 px-3 rounded-lg text-xs font-bold bg-primary text-white hover:bg-primary/90 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span>Book Free Strategy Call</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

          {/* Right Column: Teaser Top 5 Results & Unlock Gate */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Search & Sorting Header Bar */}
            <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-4">
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Search in results */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by college name, branch, city or choice code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-1.5 shrink-0 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground font-medium">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground font-semibold"
                  >
                    <option value="recommended">Best Recommendation</option>
                    <option value="cutoff_desc">Highest Cutoff First</option>
                    <option value="cutoff_asc">Lowest Cutoff First</option>
                    <option value="name_asc">College Name (A-Z)</option>
                    <option value="intake_desc">Intake (High to Low)</option>
                  </select>
                </div>
              </div>

              {/* Classification Tabs */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      activeTab === 'all'
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-muted/60 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    All ({tabCounts.all})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('safe')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'safe'
                        ? 'bg-success text-white shadow-sm'
                        : 'bg-success/10 text-success hover:bg-success/20 border border-success/20'
                    }`}
                  >
                    <span>🟢 Safe ({tabCounts.safe})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('moderate')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'moderate'
                        ? 'bg-warning text-warning-foreground shadow-sm'
                        : 'bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20'
                    }`}
                  >
                    <span>🟡 Moderate ({tabCounts.moderate})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('ambitious')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'ambitious'
                        ? 'bg-accent text-white shadow-sm'
                        : 'bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20'
                    }`}
                  >
                    <span>🔴 Ambitious ({tabCounts.ambitious})</span>
                  </button>
                </div>

                <span className="text-[11px] font-semibold text-muted-foreground">
                  Showing top {visibleTeaserResults.length} of {allFilteredResults.length}
                </span>
              </div>

            </div>

            {/* Active Specific Institution Banner */}
            {selectedCollegeCode !== 'all' && (
              <div className="p-4 rounded-2xl bg-linear-to-r from-primary/15 via-primary/5 to-card border border-primary/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0 border border-primary/30">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-foreground text-sm">
                        {availableColleges.find(c => c.code === selectedCollegeCode)?.name || `Institute Code: ${selectedCollegeCode}`}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-primary text-white font-mono font-bold text-[10px]">
                        DTE #{selectedCollegeCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Showing all <strong>{allFilteredResults.length} departments / branches</strong> for this institute.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCollegeCode('all')}
                  className="px-3.5 py-2 rounded-xl bg-card border border-border text-foreground hover:bg-muted font-bold text-xs shrink-0 cursor-pointer shadow-xs transition-colors"
                >
                  ✕ View All Colleges
                </button>
              </div>
            )}

            {/* Results List: Top 5 Teaser Cards */}
            {visibleTeaserResults.length === 0 ? (
              <div className="bg-card rounded-2xl border border-border p-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-foreground">No matches for current filters</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Try adjusting your percentile, selecting "All Branches", or resetting filters to see choices.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-primary text-white hover:bg-primary/90 cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleTeaserResults.map((item, idx) => {
                  const isAdded = shortlist.some(s => s.choiceCode === item.choiceCode);
                  return (
                    <div 
                      key={`${item.collegeId}-${item.branchId}-${idx}`}
                      className="bg-card rounded-2xl border border-border/90 p-5 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                    >
                      {/* Left color bar indicator */}
                      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                        item.classification === 'safe' 
                          ? 'bg-success' 
                          : item.classification === 'moderate' 
                          ? 'bg-warning' 
                          : 'bg-accent'
                      }`} />

                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        
                        {/* College info */}
                        <div className="space-y-1.5 flex-1 pl-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-muted text-primary font-mono">
                              Code: {item.collegeCode}
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                              {item.type}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                            {item.collegeName}
                          </h3>

                          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                            <span>{item.branchName}</span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground">{item.city} ({item.homeUniversity} Region)</span>
                          </div>

                          {/* Choice Code badge with Copy button & Seat Matrix Link */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/80 border border-border text-xs">
                              <span className="text-muted-foreground text-[11px]">Official Choice Code:</span>
                              <span className="font-mono font-bold text-foreground tracking-wide">{item.choiceCode}</span>
                              <button
                                type="button"
                                onClick={() => handleCopyChoiceCode(item.choiceCode)}
                                className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                title="Copy Choice Code"
                              >
                                {copiedCode === item.choiceCode ? (
                                  <Check className="w-3.5 h-3.5 text-success" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedSeatMatrix({
                                college: { name: item.collegeName, code: item.collegeCode },
                                branch: { name: item.branchName, choiceCode: item.choiceCode, tfwsChoiceCode: item.tfwsChoiceCode, intake: item.intake, tfwsSeats: item.tfwsSeats }
                              })}
                              className="px-2.5 py-1 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Layers className="w-3 h-3 text-primary" />
                              <span>View Seat Matrix ({item.intake} Seats)</span>
                            </button>
                          </div>

                        </div>

                        {/* Right: Cutoff status & Probability badge */}
                        <div className="sm:text-right space-y-2 shrink-0 pl-2 sm:pl-0">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-bold ${item.badgeColor}`}>
                            <span>{item.statusText}</span>
                          </div>
                          
                          <div>
                            <div className="flex items-center sm:justify-end gap-1 text-[11px] text-muted-foreground">
                              <span>Cutoff ({targetRound.toUpperCase()}):</span>
                              <span className="font-bold text-foreground font-mono">{item.quotaLabel}</span>
                            </div>

                            <p className="text-lg font-extrabold text-foreground tabular-nums">
                              {item.activeCutoff !== '-' ? `${item.activeCutoff}%` : '-'}
                            </p>

                            {/* Multi-Year Prediction & Confidence Band */}
                            {item.blendedCutoff && item.blendedCutoff !== '-' && (
                              <div className="text-[10px] text-muted-foreground flex items-center sm:justify-end gap-1 flex-wrap">
                                <span className="px-1.5 py-0.5 rounded bg-muted font-medium text-foreground">
                                  Blended: {item.blendedCutoff}%
                                </span>
                                {item.cutoffTrend === 'rising' && <span className="text-amber-600 font-bold">↑ Rising Cutoff</span>}
                                {item.cutoffTrend === 'falling' && <span className="text-emerald-600 font-bold">↓ Falling Cutoff</span>}
                                {item.cutoffTrend === 'stable' && <span className="text-muted-foreground">→ Stable</span>}
                              </div>
                            )}

                            <p className="text-[11px] font-semibold text-muted-foreground">
                              {typeof item.percentileDiff === 'number' ? (
                                item.percentileDiff >= 0 ? (
                                  <span className="text-success">+{item.percentileDiff}% buffer</span>
                                ) : (
                                  <span className="text-accent">{item.percentileDiff}% gap</span>
                                )
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </p>
                          </div>
                        </div>

                      </div>

                      {/* Bottom Info Bar: Multi-Round Cutoffs & Actions */}
                      <div className="mt-4 pt-3 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs pl-2">
                        
                        {/* Round Breakdown */}
                        <div className="flex items-center gap-2 flex-wrap text-muted-foreground">
                          <span>Multi-Round Trend:</span>
                          <div className="flex items-center gap-1.5 font-mono text-[11px] flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
                              R1: {item.r1Cutoff !== '-' ? `${item.r1Cutoff}%` : '-'}
                            </span>
                            <span>→</span>
                            <span className="px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
                              R2: {item.r2Cutoff !== '-' ? `${item.r2Cutoff}%` : '-'}
                            </span>
                            <span>→</span>
                            <span className="px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
                              R3: {item.r3Cutoff !== '-' ? `${item.r3Cutoff}%` : '-'}
                            </span>
                            {item.r4Cutoff && item.r4Cutoff !== '-' && (
                              <>
                                <span>→</span>
                                <span className="px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
                                  R4: {item.r4Cutoff}%
                                </span>
                              </>
                            )}
                            {item.jeeCutoff && item.jeeCutoff !== '-' && (
                              <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-bold ml-1">
                                JEE: {item.jeeCutoff}%
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Placements & Region */}
                        <div className="flex items-center gap-4 text-muted-foreground">
                          {item.city && (
                            <div>
                              <span>City: </span>
                              <strong className="text-foreground">{item.city}</strong>
                            </div>
                          )}
                          {item.avgPackage && item.avgPackage !== '-' && (
                            <div>
                              <span>Avg CTC: </span>
                              <strong className="text-foreground">{item.avgPackage}</strong>
                            </div>
                          )}
                        </div>

                        {/* Add to Shortlist Button */}
                        <button
                          type="button"
                          onClick={() => isAdded ? handleRemoveFromShortlist(item.choiceCode) : handleAddToShortlist(item)}
                          className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                            isAdded
                              ? 'bg-success/15 text-success border border-success/30 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30'
                              : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Added to Mock Form</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Choice List</span>
                            </>
                          )}
                        </button>

                      </div>

                    </div>
                  );
                })}

                {/* HIGH-CONVERTING UNLOCK GATE CARD */}
                {remainingCount > 0 && (
                  <div className="relative rounded-3xl border-2 border-primary/30 p-8 text-center overflow-hidden bg-linear-to-b from-card via-card/95 to-primary/5 shadow-xl animate-fade-in">
                    {/* Background decorative lock glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />

                    <div className="max-w-xl mx-auto space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto shadow-glow">
                        <Lock className="w-6 h-6" />
                      </div>

                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs mb-2">
                          <Sparkles className="w-3.5 h-3.5 text-accent" />
                          <span>+{remainingCount} More Eligible Choices Available</span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                          Unlock Your Complete 300-Choice Option Form
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                          You are viewing a preview of 5 colleges. Unlock all <strong className="text-foreground">{allFilteredResults.length} matching colleges</strong>, Auto-Freeze risk analysis, and pre-submission audit certificate.
                        </p>
                      </div>

                      {/* Benefits Matrix */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left text-xs pt-2">
                        <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          <span>Complete Safe / Moderate / Ambitious distribution</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          <span>Auto-Freeze fatal mistake protection</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          <span>1-Click DTE Choice Code sequence copy</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          <span>ARC Document Vault & Scrutiny checklist</span>
                        </div>
                      </div>

                      {/* Dual CTA Actions */}
                      <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={onOpenCounselorModal}
                          className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Zap className="w-4 h-4" />
                          <span>Unlock All Choices & Book Free Strategy Call</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={handleTriggerUnlock}
                          className="w-full sm:w-auto px-5 py-3.5 rounded-xl text-xs font-bold text-foreground bg-background hover:bg-muted border border-border transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5 text-primary" />
                          <span>Already Enrolled? Sign In</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Need Human Review Banner */}
            <div className="p-5 rounded-2xl bg-linear-to-r from-primary/10 via-secondary to-accent/10 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-primary" />
                  Want a Certified Counselor to Sanity-Check This List?
                </h4>
                <p className="text-xs text-muted-foreground">
                  Avoid fatal Auto-Freeze mistakes before locking on DTE portal.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-primary hover:bg-primary/90 shadow-sm shrink-0 cursor-pointer"
              >
                Book 1-on-1 Review
              </button>
            </div>

          </div>

        </div>

        {/* Detailed Category-wise Seat Matrix Modal */}
        <SeatMatrixModal
          isOpen={!!selectedSeatMatrix}
          onClose={() => setSelectedSeatMatrix(null)}
          college={selectedSeatMatrix?.college}
          branch={selectedSeatMatrix?.branch}
        />

        {/* Mock Choice List Drawer */}
        {showShortlistDrawer && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-3xl rounded-2xl border border-border shadow-2xl overflow-hidden animate-scale-in max-h-[90vh] flex flex-col">
              
              <div className="p-5 border-b border-border flex items-center justify-between bg-muted/40">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                    📋
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      Mock Option Form (Choice List Simulator)
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Exact preference order for official DTE-CAP portal submission
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShortlistDrawer(false)}
                  className="px-3 py-1 rounded-lg text-xs font-bold text-muted-foreground hover:bg-muted cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {shortlist.length === 0 ? (
                  <div className="text-center py-10 space-y-3">
                    <p className="text-sm font-semibold text-foreground">Your mock choice list is empty</p>
                    <p className="text-xs text-muted-foreground">
                      Click "+ Add to Choice List" on any college card above to build your preference list.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>CAP Rule Alert:</strong> If you are allotted your <span className="font-bold underline">Preference #1</span> in Round 1, it is <em>Auto-Frozen</em> and you cannot participate in Round 2 / Round 3. Ensure your Dream college is #1!
                      </div>
                    </div>

                    {shortlist.map((item, index) => (
                      <div 
                        key={item.choiceCode} 
                        className="p-3.5 rounded-xl bg-background border border-border flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                            #{index + 1}
                          </span>
                          <div>
                            <p className="font-bold text-foreground">{item.collegeName}</p>
                            <p className="text-muted-foreground text-[11px]">
                              {item.branchName} • Choice Code: <span className="font-mono font-bold text-foreground">{item.choiceCode}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveShortlist(index, -1)}
                            className="p-1 rounded bg-muted hover:bg-muted/80 disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={index === shortlist.length - 1}
                            onClick={() => handleMoveShortlist(index, 1)}
                            className="p-1 rounded bg-muted hover:bg-muted/80 disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            ▼
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFromShortlist(item.choiceCode)}
                            className="p-1 rounded text-destructive hover:bg-destructive/10 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-border bg-muted/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  {shortlist.length} Options selected (Max allowed in DTE: 300)
                </p>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleTriggerUnlock}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold text-foreground bg-card border border-border hover:bg-muted cursor-pointer"
                  >
                    Open in Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowShortlistDrawer(false);
                      onOpenCounselorModal();
                    }}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-sm cursor-pointer"
                  >
                    Get Counselor Verification
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
