import React, { useState, useMemo, useEffect } from 'react';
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
  MapPin,
  LayoutGrid,
  Table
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

  // Teaser: Show top 5 choices unlocked, preview next 10 blurred with inline upgrade banner
  const TEASER_LIMIT = 5;
  const visibleTeaserResults = allFilteredResults.slice(0, Math.min(allFilteredResults.length, 15));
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Column: Filter & Profile Configuration */}
          <div className="lg:col-span-4 bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-md lg:sticky lg:top-24 space-y-5 sm:space-y-6">
            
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
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted/60 border border-border">
                <button
                  type="button"
                  onClick={() => { setExamType('mht_cet'); setPercentile('95.0'); }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer text-center ${
                    examType === 'mht_cet' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  CET (85%)
                </button>
                <button
                  type="button"
                  onClick={() => { setExamType('jee_main'); setPercentile('92.0'); }}
                  className={`py-1.5 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer text-center ${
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
                    className="px-2.5 py-1.5 rounded-xl border border-border bg-background text-foreground font-semibold text-xs"
                  >
                    <option value="recommended">Best Match</option>
                    <option value="cutoff_desc">Cutoff (High to Low)</option>
                    <option value="cutoff_asc">Cutoff (Low to High)</option>
                    <option value="name_asc">Name (A-Z)</option>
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
              <div className="space-y-6">
                {/* ================= Table Row View (Clean & Compact) ================= */}
                <div className="overflow-x-auto -mx-2 sm:mx-0 px-2 sm:px-0">
                  <div className="min-w-[920px] space-y-2">
                    {/* Table Column Headers */}
                    <div className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-muted/70 border border-border text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider">
                      <div className="w-16 shrink-0 flex items-center gap-1">Pref #</div>
                      <div className="flex-1 min-w-[220px]">Institute / College Name</div>
                      <div className="w-48 shrink-0">Branch Discipline</div>
                      <div className="w-28 shrink-0 text-center">Choice Code</div>
                      <div className="w-20 shrink-0 text-right">Cutoff %</div>
                      <div className="w-24 shrink-0 text-center">Region & Status</div>
                    </div>

                    {/* Row List */}
                    <div className="space-y-2">
                      {visibleTeaserResults.map((item, idx) => {
                        const isLocked = idx >= TEASER_LIMIT;

                        return (
                          <React.Fragment key={`${item.collegeId}-${item.branchId}-${idx}`}>
                            {/* Inline Paywall / Upgrade CTA displayed right before choice #6 */}
                            {idx === TEASER_LIMIT && allFilteredResults.length > TEASER_LIMIT && (
                              <div className="my-4 p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-primary/10 to-transparent border-2 border-dashed border-primary/40 shadow-lg text-center space-y-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>{allFilteredResults.length - TEASER_LIMIT} More Predicted College Matches Locked</span>
                                </div>
                                <h4 className="text-base font-extrabold text-foreground">
                                  Unlock All {allFilteredResults.length} Eligible College Choices & Cutoff Trends
                                </h4>
                                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                                  Upgrade to Counselor-Assisted Package to unlock complete multi-round cutoffs, auto-freeze safety audit, multi-year trends, and official DTE choice codes.
                                </p>
                                <button
                                  type="button"
                                  onClick={onOpenCounselorModal}
                                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-extrabold text-xs shadow-md hover:shadow-lg transition-all transform hover:scale-[1.02] cursor-pointer inline-flex items-center gap-2"
                                >
                                  <Sparkles className="w-4 h-4 text-yellow-300" />
                                  <span>Unlock All {allFilteredResults.length} Colleges (₹2,499)</span>
                                </button>
                              </div>
                            )}

                            {/* Table Row: Interactive for 1-5; Blurred Preview for 6+ */}
                            <div 
                              onClick={isLocked ? onOpenCounselorModal : undefined}
                              className={`w-full p-3 rounded-2xl transition-all text-xs box-border ${
                                isLocked
                                  ? 'bg-muted/20 border border-dashed border-border/70 opacity-70 hover:opacity-90 hover:border-primary/50 cursor-pointer select-none'
                                  : 'bg-card border border-border hover:border-primary hover:shadow-md'
                              }`}
                            >
                              <div className="flex items-center gap-3 w-full">
                                
                                {/* Col 1: Pref Badge */}
                                <div className="w-16 shrink-0 flex items-center gap-1.5">
                                  {isLocked ? (
                                    <div className="p-1.5 rounded-lg text-muted-foreground/40 bg-muted/40 flex items-center justify-center shrink-0 border border-border/40">
                                      <Lock className="w-3.5 h-3.5" />
                                    </div>
                                  ) : (
                                    <div className="w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs bg-primary/10 text-primary border border-primary/20">
                                      #{idx + 1}
                                    </div>
                                  )}
                                  {isLocked && (
                                    <div className="w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs bg-muted text-muted-foreground border border-border">
                                      #{idx + 1}
                                    </div>
                                  )}
                                </div>

                                {/* Col 2: Institute / College Name */}
                                <div className="flex-1 min-w-[220px]">
                                  {isLocked ? (
                                    <div className="blur-[4px] select-none pointer-events-none opacity-60">
                                      <p className="font-bold text-foreground text-xs leading-tight">
                                        {item.collegeName || 'Government / Autonomous Engineering College'}
                                      </p>
                                      <span className="text-[10px] text-muted-foreground">{item.city || 'Maharashtra'}</span>
                                    </div>
                                  ) : (
                                    <>
                                      <p className="font-bold text-foreground text-xs leading-tight truncate" title={item.collegeName}>
                                        {item.collegeName}
                                      </p>
                                      <span className="text-[10px] text-muted-foreground uppercase font-medium">
                                        {item.city || item.homeUniversity || 'Maharashtra'}
                                      </span>
                                    </>
                                  )}
                                </div>

                                {/* Col 3: Branch Discipline */}
                                <div className="w-48 shrink-0 min-w-0">
                                  {isLocked ? (
                                    <p className="font-semibold text-emerald-600/60 dark:text-emerald-400/60 text-xs blur-[4px] select-none pointer-events-none opacity-60 truncate">
                                      {item.branchName || 'Computer Engineering / AI & Data Science'}
                                    </p>
                                  ) : (
                                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs truncate" title={item.branchName}>
                                      {item.branchName}
                                    </p>
                                  )}
                                </div>

                                {/* Col 4: Choice Code */}
                                <div className="w-28 shrink-0 text-center">
                                  {isLocked ? (
                                    <code className="font-mono text-muted-foreground/60 font-bold text-xs bg-muted/60 px-2 py-0.5 rounded border border-border/40 inline-block blur-[3px] select-none">
                                      ••••••••••
                                    </code>
                                  ) : (
                                    <div className="inline-flex items-center gap-1 bg-muted/80 px-2 py-0.5 rounded border border-border/60">
                                      <code className="font-mono text-foreground font-bold text-xs whitespace-nowrap">
                                        {item.choiceCode}
                                      </code>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleCopyChoiceCode(item.choiceCode);
                                        }}
                                        className="text-muted-foreground hover:text-foreground cursor-pointer"
                                        title="Copy Choice Code"
                                      >
                                        {copiedCode === item.choiceCode ? (
                                          <Check className="w-3 h-3 text-success" />
                                        ) : (
                                          <Copy className="w-3 h-3" />
                                        )}
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Col 5: Cutoff % */}
                                <div className="w-20 shrink-0 text-right">
                                  {isLocked ? (
                                    <span className="font-bold text-muted-foreground/60 text-xs blur-[3px] select-none">
                                      ••.•%
                                    </span>
                                  ) : (
                                    <>
                                      <span className="font-black text-foreground text-xs block whitespace-nowrap">
                                        {item.activeCutoff !== '-' ? `${item.activeCutoff}%` : '-'}
                                      </span>
                                      <span className="text-[9px] text-muted-foreground">
                                        {item.quotaLabel}
                                      </span>
                                    </>
                                  )}
                                </div>

                                {/* Col 6: Region & Status */}
                                <div className="w-24 shrink-0 text-center flex flex-col items-center justify-center gap-0.5">
                                  {isLocked ? (
                                    <span className="text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30 flex items-center gap-1">
                                      <Lock className="w-2.5 h-2.5" /> Unlock
                                    </span>
                                  ) : (
                                    <>
                                      <span className="text-[10px] text-muted-foreground font-medium uppercase">
                                        {item.homeUniversity || 'SPPU'}
                                      </span>
                                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${item.badgeColor}`}>
                                        {item.statusText}
                                      </span>
                                    </>
                                  )}
                                </div>

                              </div>
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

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
