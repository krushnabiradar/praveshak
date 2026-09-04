import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  Check,
  GraduationCap,
  Copy,
  TrendingDown,
  Layers,
  RotateCcw,
  Table as TableIcon,
  LayoutGrid,
  Download,
  MapPin,
  Sparkles,
  Star,
  Scale,
  Loader2
} from 'lucide-react';
import { UNIVERSITIES, CATEGORIES, CANONICAL_BRANCH_STREAMS } from '../../data/constants';
import { calculateEligibility, normalizeCategory } from '../../utils/matchingEngine';
import { matchesCollegeAlias } from '../../utils/collegeAliases';
import SeatMatrixModal from '../SeatMatrixModal';
import CollegeComparatorModal from './CollegeComparatorModal';

import { useCollegeExplorerStore } from '../../store/useCollegeExplorerStore';
import { extractDynamicDistricts } from '../../utils/dynamicFilters';

function getCuratedColleges() {
  try {
    const raw = localStorage.getItem('praveshak_curated_colleges_v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function isCollegeTopPick(code, name, collegeObj = null) {
  const codeStr = String(code || '').trim();
  if (collegeObj?.isTopPick || (collegeObj?.stars && collegeObj.stars >= 4.5)) {
    return {
      isTopPick: Boolean(collegeObj.isTopPick || collegeObj.stars >= 4.5),
      tier: collegeObj.tier || (collegeObj.stars >= 4.8 ? 'Premier Tier 1' : 'Top Pick'),
      stars: collegeObj.stars || 4.5,
      avgPackage: collegeObj.avgPackage || '',
      counselorNote: collegeObj.counselorNote || '',
      badgeText: collegeObj.badgeText || 'Top Pick'
    };
  }
  const curations = getCuratedColleges();
  const found = curations.find(c => {
    if (codeStr && (String(c.collegeCode).trim() === codeStr || String(c.code).trim() === codeStr)) return true;
    if (name && c.collegeName && c.collegeName.toLowerCase() === name.toLowerCase()) return true;
    return false;
  });
  return found || null;
}

export default function CollegeExplorerTab({ 
  studentProfile = {}, 
  choiceList = [],
  onAddToChoiceList,
  onRemoveFromChoiceList,
  onAddChoice,
  userRole = 'student',
  onOpenUpgradeModal
}) {
  const { collegesData, fetchColleges, isLoadingColleges } = useCollegeExplorerStore();

  useEffect(() => {
    if (!collegesData || collegesData.length === 0) {
      fetchColleges();
    }
  }, [collegesData, fetchColleges]);

  // Helper to map student's home university
  const getInitialUni = (hu) => {
    if (!hu || hu.toLowerCase() === 'all') return 'ALL';
    return hu.toUpperCase();
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [universityFilter, setUniversityFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [instTypeFilter, setInstTypeFilter] = useState('all');
  const [curatedOnlyFilter, setCuratedOnlyFilter] = useState(false);
  const [curationVersion, setCurationVersion] = useState(0);
  
  // Dynamic Category & Quota Override (defaults to student's profile)
  const [activeCategory, setActiveCategory] = useState(() => studentProfile?.category || 'OPEN');
  const [activeGender, setActiveGender] = useState(() => studentProfile?.gender || 'General');
  const [targetRound, setTargetRound] = useState('r1');

  const [sortBy, setSortBy] = useState('cutoff_desc');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'safe', 'moderate', 'ambitious'
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [copiedCode, setCopiedCode] = useState(null);
  const [selectedSeatMatrix, setSelectedSeatMatrix] = useState(null);
  
  // Side-by-Side Comparison State (Up to 3 colleges)
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [isComparatorOpen, setIsComparatorOpen] = useState(false);
  const [roiModalCollege, setRoiModalCollege] = useState(null);

  // Extract all exact official branch names directly from MongoDB colleges dataset with counts (active Seat Matrix only)
  const exactBranchesList = useMemo(() => {
    const map = new Map();
    (collegesData || []).forEach(c => {
      if (c.activeInSeatMatrix === false || c.activeInCurrentSeatMatrix === false) return;
      (c.branches || []).forEach(b => {
        if (b.activeInSeatMatrix === false || b.activeInCurrentSeatMatrix === false) return;
        if (b.name) {
          const name = b.name.trim();
          map.set(name, (map.get(name) || 0) + 1);
        }
      });
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [collegesData]);

  const handleToggleCompare = (collegeCode) => {
    setSelectedForComparison(prev => {
      if (prev.includes(collegeCode)) {
        return prev.filter(c => c !== collegeCode);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 colleges side-by-side.');
        return prev;
      }
      return [...prev, collegeCode];
    });
  };

  const comparedCollegesData = useMemo(() => {
    return selectedForComparison.map(code => collegesData.find(c => c.code === code)).filter(Boolean);
  }, [selectedForComparison, collegesData]);

  // Extract dynamic districts for selected university
  const dynamicDistricts = useMemo(() => {
    return extractDynamicDistricts(collegesData, universityFilter);
  }, [collegesData, universityFilter]);

  // Reset district filter when university changes
  useEffect(() => {
    setDistrictFilter('all');
  }, [universityFilter]);

  // Listen for admin/counselor curation updates
  useEffect(() => {
    const handler = () => setCurationVersion(v => v + 1);
    window.addEventListener('praveshak_curations_updated', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('praveshak_curations_updated', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const [examType, setExamType] = useState(studentProfile?.primaryExam || 'mht_cet');

  const activePercentile = examType === 'jee_main' 
    ? (studentProfile?.jeePercentile || 92.5)
    : examType === 'diploma'
    ? (studentProfile?.diplomaPercentage || 75.0)
    : (studentProfile?.cetPercentile || 95.0);

  // Compute live matches dynamically based on percentile, exam, category, gender, round, university & district
  const results = useMemo(() => {
    return calculateEligibility({
      percentile: activePercentile,
      category: activeCategory,
      gender: activeGender,
      university: universityFilter,
      districtFilter: districtFilter,
      branchFilter: branchFilter,
      isTFWS: activeCategory === 'TFWS',
      targetRound: targetRound,
      examType,
      collegesSource: collegesData
    });
  }, [activePercentile, activeCategory, activeGender, universityFilter, districtFilter, branchFilter, targetRound, examType, collegesData]);

  const filteredResults = useMemo(() => {
    let list = results.filter(item => {
      if (activeTab !== 'all' && item.classification !== activeTab) return false;

      // Filter by Curated Top Picks Only
      if (curatedOnlyFilter) {
        const curation = isCollegeTopPick(item.collegeCode, item.collegeName, item);
        if (!curation?.isTopPick) return false;
      }

      if (instTypeFilter !== 'all') {
        const cName = (item.collegeName || '').toLowerCase();
        const cType = (item.type || '').toLowerCase();
        if (instTypeFilter === 'govt' && !cName.includes('government') && !cType.includes('government') && !cName.includes('govt')) return false;
        if (instTypeFilter === 'aided' && !cType.includes('aided') && !cName.includes('aided')) return false;
        if (instTypeFilter === 'autonomous' && !cType.includes('autonomous') && !cName.includes('autonomous')) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const m1 = (item.collegeName || '').toLowerCase().includes(q);
        const m2 = (item.branchName || '').toLowerCase().includes(q);
        const m3 = (item.city || '').toLowerCase().includes(q);
        const m4 = (item.choiceCode || '').includes(q) || (item.collegeCode || '').includes(q);
        const m5 = matchesCollegeAlias(item.collegeCode, item.collegeName, q);
        if (!m1 && !m2 && !m3 && !m4 && !m5) return false;
      }
      return true;
    });

    // Intelligent Sorting with Curated Top Picks Priority
    list.sort((a, b) => {
      if (sortBy === 'recommended') {
        const curationA = isCollegeTopPick(a.collegeCode, a.collegeName, a);
        const curationB = isCollegeTopPick(b.collegeCode, b.collegeName, b);
        const isTopA = curationA?.isTopPick ? 1 : 0;
        const isTopB = curationB?.isTopPick ? 1 : 0;

        // Group by eligibility band, but within the band, float Top Picks to the top!
        const scoreOrder = { 'moderate': 1, 'ambitious': 2, 'safe': 3, 'low_chance': 4 };
        const rankA = scoreOrder[a.classification] || 5;
        const rankB = scoreOrder[b.classification] || 5;

        if (rankA !== rankB) return rankA - rankB;
        if (isTopA !== isTopB) return isTopB - isTopA;

        const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : typeof a.r1Cutoff === 'number' ? a.r1Cutoff : -1;
        const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : typeof b.r1Cutoff === 'number' ? b.r1Cutoff : -1;
        return cB - cA;
      }
      if (sortBy === 'cutoff_desc') {
        const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : typeof a.r1Cutoff === 'number' ? a.r1Cutoff : -1;
        const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : typeof b.r1Cutoff === 'number' ? b.r1Cutoff : -1;
        return cB - cA;
      }
      if (sortBy === 'cutoff_asc') {
        const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : typeof a.r1Cutoff === 'number' ? a.r1Cutoff : 999;
        const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : typeof b.r1Cutoff === 'number' ? b.r1Cutoff : 999;
        return cA - cB;
      }
      if (sortBy === 'name_asc') {
        return (a.collegeName || '').localeCompare(b.collegeName || '');
      }
      return 0;
    });

    return list;
  }, [results, activeTab, searchQuery, instTypeFilter, sortBy, curatedOnlyFilter, curationVersion]);

  // Sync if student category changes in profile
  useEffect(() => {
    if (studentProfile?.category) {
      setActiveCategory(studentProfile.category);
    }
    if (studentProfile?.gender) {
      setActiveGender(studentProfile.gender);
    }
  }, [studentProfile?.category, studentProfile?.gender]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setUniversityFilter('ALL');
    setDistrictFilter('all');
    setBranchFilter('all');
    setInstTypeFilter('all');
    setCuratedOnlyFilter(false);
    setActiveCategory(studentProfile?.category || 'OPEN');
    setActiveGender(studentProfile?.gender || 'General');
    setTargetRound('r1');
    setSortBy('cutoff_desc');
    setActiveTab('all');
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleExportTableCSV = () => {
    const headers = ["College Code", "College Name", "City", "University", "Branch", "Choice Code", "Intake", "Tested Cutoff", "R1 Cutoff", "R2 Cutoff", "R3 Cutoff", "R4 Cutoff"];
    const rows = filteredResults.map(r => [
      `"${r.collegeCode}"`,
      `"${(r.collegeName || '').replace(/"/g, '""')}"`,
      `"${r.city || ''}"`,
      `"${r.homeUniversity || ''}"`,
      `"${(r.branchName || '').replace(/"/g, '""')}"`,
      `"${r.choiceCode}"`,
      `"${r.intake || 60}"`,
      `"${r.activeCutoff !== '-' ? r.activeCutoff : ''}"`,
      `"${r.r1Cutoff !== '-' ? r.r1Cutoff : ''}"`,
      `"${r.r2Cutoff !== '-' ? r.r2Cutoff : ''}"`,
      `"${r.r3Cutoff !== '-' ? r.r3Cutoff : ''}"`,
      `"${r.r4Cutoff !== '-' ? r.r4Cutoff : ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `praveshak_colleges_${universityFilter}_${activeCategory}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentUniObj = UNIVERSITIES.find(u => u.code === universityFilter || u.id === universityFilter) || UNIVERSITIES[0];
  const currentRegionName = currentUniObj.name;

  return (
    <div className="space-y-5 animate-fade-in">
      
      {/* Smart Personalized Banner */}
      <div className="p-3.5 rounded-2xl bg-linear-to-r from-primary/10 via-secondary to-accent/10 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <div className="space-y-0.5">
            <span className="font-extrabold text-foreground">
              Personalized for {studentProfile.name}: {activePercentile}% ({activeCategory})
            </span>
            <p className="text-muted-foreground text-[11px]">
              Affiliation: <strong className="text-foreground">{currentUniObj.name}</strong> ({currentUniObj.districts})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <div className="inline-flex p-0.5 rounded-xl bg-card border border-border shadow-xs">
            <button
              type="button"
              onClick={() => setExamType('mht_cet')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                examType === 'mht_cet' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              CET ({studentProfile?.cetPercentile || 95.0}%)
            </button>
            <button
              type="button"
              onClick={() => setExamType('jee_main')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                examType === 'jee_main' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              JEE Main 15% ({studentProfile?.jeePercentile || 92.5}%)
            </button>
            <button
              type="button"
              onClick={() => setExamType('diploma')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                examType === 'diploma' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Diploma ({studentProfile?.diplomaPercentage || 75.0}%)
            </button>
          </div>

          {universityFilter !== 'ALL' && universityFilter !== 'all' && (
            <button
              onClick={() => setUniversityFilter('ALL')}
              className="px-3 py-1.5 rounded-xl bg-card border border-border text-foreground hover:bg-muted font-bold text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>All Universities</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Filter & Control Desk */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4">
        
        {/* Row 1: Title & Search Bar & View Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                Maharashtra Engineering College Directory
              </h2>
              {isLoadingColleges || (!collegesData || collegesData.length === 0) ? (
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center gap-1.5 animate-pulse">
                  <Loader2 className="w-3 h-3 animate-spin text-primary" />
                  <span>Loading 380+ Institutes...</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                  {filteredResults.length} Matching Choices
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              University: <strong className="text-foreground">{currentUniObj.name}</strong> • Category Quota: <strong className="text-primary font-mono">{activeGender === 'Ladies' ? 'L' : 'G'}{normalizeCategory(activeCategory)}{examType === 'mht_cet' ? 'S' : ''}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search college, branch, code or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1 bg-background px-2.5 py-1.5 rounded-xl border border-border shrink-0">
              <TrendingDown className="w-3.5 h-3.5 text-primary shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-foreground font-bold focus:outline-none cursor-pointer text-xs"
              >
                <option value="cutoff_desc">📉 Cutoff (100% ➔ 0%)</option>
                <option value="cutoff_asc">📈 Cutoff (0% ➔ 100%)</option>
                <option value="recommended">⭐ Recommended</option>
                <option value="name_asc">🔤 College Name (A-Z)</option>
              </select>
            </div>

            {/* Export CSV Button */}
            <button
              onClick={handleExportTableCSV}
              className="px-3 py-2 text-xs font-bold rounded-xl bg-muted hover:bg-muted/80 text-foreground border border-border flex items-center gap-1.5 cursor-pointer shrink-0"
              title="Download filtered dataset to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* View Mode Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-muted border border-border shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'table' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Table View (Dense)"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'cards' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Cards Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Comprehensive Dynamic Multi-Filters & Chance Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-border text-xs">
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Target University Affiliation */}
            <div className="flex items-center gap-1 bg-background px-2.5 py-1.5 rounded-xl border border-border">
              <GraduationCap className="w-3.5 h-3.5 text-primary shrink-0" />
              <select
                value={universityFilter}
                onChange={(e) => setUniversityFilter(e.target.value)}
                className="bg-transparent text-foreground font-bold focus:outline-none cursor-pointer max-w-47.5 sm:max-w-55 truncate"
              >
                {UNIVERSITIES.map(u => (
                  <option key={u.id} value={u.code}>{u.name} ({u.districts})</option>
                ))}
              </select>
            </div>

            {/* Granular District Sub-Region Filter */}
            <div className="flex items-center gap-1 bg-background px-2.5 py-1.5 rounded-xl border border-border">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="bg-transparent text-foreground font-bold focus:outline-none cursor-pointer max-w-40 truncate"
              >
                <option value="all">📍 All Districts</option>
                {dynamicDistricts.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Branch / Exact Engineering Discipline Filter */}
            <div className="flex items-center gap-1 bg-background px-2.5 py-1.5 rounded-xl border border-border max-w-60">
              <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="bg-transparent text-foreground font-bold focus:outline-none cursor-pointer w-full truncate"
              >
                <option value="all">🌟 All Disciplines ({exactBranchesList.length} Exact PDF Branches)</option>
                
                <optgroup label="⚡ Quick Stream Clusters">
                  {CANONICAL_BRANCH_STREAMS.filter(s => s.id !== 'all').map(stream => (
                    <option key={stream.id} value={stream.id}>
                      {stream.name}
                    </option>
                  ))}
                </optgroup>

                <optgroup label="📑 Official DTE PDF Branches (Exact)">
                  {exactBranchesList.map(b => (
                    <option key={b.name} value={b.name}>
                      {b.name} ({b.count})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Institute Type */}
            <select
              value={instTypeFilter}
              onChange={(e) => setInstTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-border bg-background text-foreground font-medium cursor-pointer"
            >
              <option value="all">All Institute Types</option>
              <option value="govt">Government Colleges</option>
              <option value="aided">Govt-Aided Institutes</option>
              <option value="autonomous">Autonomous Colleges</option>
            </select>

            {/* Curated Top Picks Only Filter */}
            <button
              onClick={() => setCuratedOnlyFilter(!curatedOnlyFilter)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                curatedOnlyFilter 
                  ? 'bg-amber-500 text-white border-amber-600 shadow-xs' 
                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
              }`}
              title="Filter to only verified top-ranked regional colleges"
            >
              <Star className={`w-3.5 h-3.5 ${curatedOnlyFilter ? 'fill-white' : 'fill-amber-500'}`} />
              <span>Top Picks</span>
            </button>

            {/* Reset Filters */}
            <button
              onClick={() => {
                handleResetFilters();
                setCuratedOnlyFilter(false);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-muted text-muted-foreground hover:text-foreground border border-border flex items-center gap-1 cursor-pointer font-medium transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Classification Odds Filter Tabs */}
          <div className="flex items-center gap-1 ml-auto flex-wrap">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'all' ? 'bg-primary text-white shadow-xs' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All ({filteredResults.length})
            </button>
            <button
              onClick={() => setActiveTab('safe')}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'safe' ? 'bg-success text-white shadow-xs' : 'bg-success/10 text-success hover:bg-success/20 border border-success/20'
              }`}
            >
              🟢 Safe
            </button>
            <button
              onClick={() => setActiveTab('moderate')}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'moderate' ? 'bg-warning text-warning-foreground shadow-xs' : 'bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20'
              }`}
            >
              🟡 Moderate
            </button>
            <button
              onClick={() => setActiveTab('ambitious')}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                activeTab === 'ambitious' ? 'bg-accent text-white shadow-xs' : 'bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20'
              }`}
            >
              🔴 Ambitious
            </button>
          </div>

        </div>

      </div>

      {/* Regional Top Picks Highlight Banner */}
      {universityFilter !== 'ALL' && universityFilter !== 'all' && (
        <div className="bg-linear-to-r from-amber-500/10 via-primary/5 to-transparent border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black shrink-0">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-foreground text-sm">
                  Praveshak Verified University Picks: {currentUniObj.name}
                </p>
                <span className="px-2 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-black border border-amber-500/30">
                  Counselor Approved
                </span>
              </div>
              <p className="text-muted-foreground text-[11px] mt-0.5">
                Curated by verified DTE counselors based on NIRF rank, faculty excellence, coding culture, and 5-year median placement CTC.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCuratedOnlyFilter(prev => !prev)}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all text-xs shrink-0 cursor-pointer ${
              curatedOnlyFilter 
                ? 'bg-amber-500 text-white shadow-xs' 
                : 'bg-card border border-border text-foreground hover:bg-muted'
            }`}
          >
            {curatedOnlyFilter ? '✓ Showing Top Picks' : 'Filter Top Picks Only'}
          </button>
        </div>
      )}

      {/* VIEW 1: DATASET TABLE VIEW (DEFAULT - HIGH DENSITY) */}
      {viewMode === 'table' ? (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden animate-fade-in">
          <div className="overflow-x-auto max-h-[72vh] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              
              {/* Sticky Table Header */}
              <thead className="sticky top-0 z-20 bg-muted/95 backdrop-blur-sm border-b border-border font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                <tr>
                  <th className="py-3 px-2 text-center whitespace-nowrap" title="Compare side-by-side">
                    <Scale className="w-3.5 h-3.5 mx-auto text-primary" />
                  </th>
                  <th className="py-3 px-3.5 whitespace-nowrap">CODE</th>
                  <th className="py-3 px-3.5 min-w-60">INSTITUTE NAME</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">CITY / REGION</th>
                  <th className="py-3 px-3.5 min-w-45">BRANCH</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">DTE CHOICE CODE</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">INTAKE</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap text-foreground font-extrabold">R1 CUTOFF</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap text-muted-foreground">R2 CUTOFF</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap text-muted-foreground">R3 CUTOFF</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap text-primary font-bold">R4 CUTOFF</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap text-emerald-600 dark:text-emerald-400 font-extrabold">SHIFT DELTA</th>
                  <th className="py-3 px-3.5 text-center whitespace-nowrap sticky right-0 z-30 bg-muted border-l border-border shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)]">ACTION</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-border/80">
                {isLoadingColleges || (!collegesData || collegesData.length === 0) ? (
                  Array.from({ length: 7 }).map((_, i) => (
                    <tr key={`skeleton-${i}`} className="animate-pulse">
                      <td className="py-3 px-2 text-center"><div className="w-4 h-4 bg-muted rounded mx-auto" /></td>
                      <td className="py-3 px-3.5"><div className="w-10 h-4 bg-muted rounded font-mono" /></td>
                      <td className="py-3 px-3.5">
                        <div className="space-y-1.5">
                          <div className="w-48 sm:w-64 h-4 bg-muted rounded" />
                          <div className="w-32 h-3 bg-muted/60 rounded" />
                        </div>
                      </td>
                      <td className="py-3 px-3.5"><div className="w-20 h-4 bg-muted rounded" /></td>
                      <td className="py-3 px-3.5"><div className="w-36 h-4 bg-muted rounded" /></td>
                      <td className="py-3 px-3.5"><div className="w-24 h-4 bg-muted rounded font-mono" /></td>
                      <td className="py-3 px-3 text-center"><div className="w-8 h-4 bg-muted rounded mx-auto" /></td>
                      <td className="py-3 px-3.5 text-right"><div className="w-14 h-6 bg-muted rounded ml-auto" /></td>
                      <td className="py-3 px-3.5 text-right"><div className="w-14 h-6 bg-muted rounded ml-auto" /></td>
                      <td className="py-3 px-3.5 text-right"><div className="w-14 h-6 bg-muted rounded ml-auto" /></td>
                      <td className="py-3 px-3.5 text-right"><div className="w-14 h-6 bg-muted rounded ml-auto" /></td>
                      <td className="py-3 px-3 text-center"><div className="w-10 h-4 bg-muted rounded mx-auto" /></td>
                      <td className="py-3 px-3.5 text-center sticky right-0 bg-card"><div className="w-16 h-7 bg-muted rounded-lg mx-auto" /></td>
                    </tr>
                  ))
                ) : filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan="13" className="py-12 text-center text-muted-foreground">
                      No colleges match the selected criteria for {currentRegionName}. Click &quot;Show All Maharashtra&quot; or broaden filters.
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((item, idx) => {
                    const isAdded = choiceList.some(c => c.choiceCode === item.choiceCode);
                    const curation = isCollegeTopPick(item.collegeCode, item.collegeName, item);
                    
                    return (
                      <tr 
                        key={`${item.collegeCode}-${item.choiceCode}-${idx}`}
                        className={`hover:bg-muted/40 transition-colors group ${
                          curation?.isTopPick ? 'bg-amber-500/3' : ''
                        }`}
                      >
                        {/* 0. Compare Checkbox */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="checkbox"
                            checked={selectedForComparison.includes(item.collegeCode)}
                            onChange={() => handleToggleCompare(item.collegeCode)}
                            className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                            title="Select to compare side-by-side (Max 3)"
                          />
                        </td>

                        {/* 1. College Code */}
                        <td className="py-3 px-3.5 font-mono font-bold text-primary">
                          {item.collegeCode}
                        </td>

                        {/* 2. Institute Name */}
                        <td className="py-3 px-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-bold text-foreground leading-tight">
                              {item.collegeName}
                            </p>
                            {curation?.isTopPick && (
                              <span 
                                className="shrink-0 text-[9px] font-black px-2 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1" 
                                title={curation.counselorNote || "Praveshak Verified Top Pick"}
                              >
                                <Star className="w-2.5 h-2.5 fill-amber-500" />
                                <span>{curation.tier || 'Top Pick'}</span>
                              </span>
                            )}
                          </div>

                          {curation?.counselorNote && (
                            <p className="text-[10px] text-muted-foreground italic mt-0.5 line-clamp-1">
                              &quot;{curation.counselorNote}&quot;
                            </p>
                          )}

                          <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground flex-wrap">
                            {(curation?.stars || item.stars) && (Number(curation?.stars || item.stars) > 0) && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-0.5 border border-amber-500/25">
                                <Star className="w-2.5 h-2.5 fill-amber-500" />
                                <span>{Number(curation?.stars || item.stars).toFixed(1)}</span>
                              </span>
                            )}
                            {(curation?.avgPackage || (item.avgPackage && item.avgPackage !== '-')) && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
                                Avg {curation?.avgPackage || item.avgPackage}
                              </span>
                            )}
                            <span className="px-1.5 py-0.2 rounded bg-muted font-medium">{item.type}</span>
                            <span>•</span>
                            <span className={item.classification === 'safe' ? 'text-success font-semibold' : item.classification === 'moderate' ? 'text-warning font-semibold' : 'text-accent font-semibold'}>
                              {item.classification.toUpperCase()}
                            </span>
                          </div>
                        </td>

                        {/* 3. City / Region */}
                        <td className="py-3 px-3.5 text-muted-foreground">
                          <p className="font-semibold text-foreground">{item.city}</p>
                          <span className="text-[10px] text-muted-foreground">({item.homeUniversity})</span>
                        </td>

                        {/* 4. Branch Name */}
                        <td className="py-3 px-3.5 font-bold text-primary">
                          {item.branchName}
                        </td>

                        {/* 5. DTE Choice Code */}
                        <td className="py-3 px-3.5 font-mono text-foreground font-bold whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span>{item.choiceCode}</span>
                            <button
                              onClick={() => handleCopyCode(item.choiceCode)}
                              className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Copy DTE Choice Code"
                            >
                              {copiedCode === item.choiceCode ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>

                        {/* 6. Intake */}
                        <td className="py-3 px-3 text-center text-muted-foreground font-medium">
                          {item.intake || '-'}
                        </td>

                        {/* 7. R1 Cutoff */}
                        <td className="py-2.5 px-3.5 text-right font-mono">
                          <div className="flex flex-col gap-1.5">
                            {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                              item.yearlyHistory.map((yh) => (
                                <div key={yh.year} className={`h-[36px] flex flex-col justify-center items-end ${yh.isCurrent ? 'font-extrabold text-foreground' : 'text-muted-foreground'}`}>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold whitespace-nowrap ${
                                      yh.isCurrent 
                                        ? 'bg-primary/15 text-primary border border-primary/25 shadow-2xs' 
                                        : 'bg-muted text-muted-foreground border border-border/70'
                                    }`}>
                                      {yh.year}
                                    </span>
                                    <span className={yh.isCurrent ? 'text-foreground font-black' : 'text-muted-foreground'}>{typeof yh.r1 === 'number' ? `${yh.r1}%` : yh.r1}</span>
                                  </div>
                                  {yh.r1_rank ? (
                                    <div className="text-[9px] text-muted-foreground font-normal">#{yh.r1_rank.toLocaleString('en-IN')}</div>
                                  ) : (
                                    <div className="text-[9px] text-transparent select-none">-</div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div>
                                <div className="font-extrabold text-foreground">{item.r1Cutoff !== '-' ? `${item.r1Cutoff}%` : '-'}</div>
                                {item.r1Rank && <div className="text-[10px] text-muted-foreground font-normal">#{item.r1Rank.toLocaleString('en-IN')}</div>}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* 8. R2 Cutoff */}
                        <td className="py-2.5 px-3.5 text-right font-mono">
                          <div className="flex flex-col gap-1.5">
                            {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                              item.yearlyHistory.map((yh) => (
                                <div key={yh.year} className={`h-[36px] flex flex-col justify-center items-end ${yh.isCurrent ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                                  <div>{typeof yh.r2 === 'number' ? `${yh.r2}%` : yh.r2}</div>
                                  {yh.r2_rank ? (
                                    <div className="text-[9px] text-muted-foreground font-normal">#{yh.r2_rank.toLocaleString('en-IN')}</div>
                                  ) : (
                                    <div className="text-[9px] text-transparent select-none">-</div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div>
                                <div className="text-muted-foreground">{item.r2Cutoff !== '-' ? `${item.r2Cutoff}%` : '-'}</div>
                                {item.r2Rank && <div className="text-[10px] text-muted-foreground font-normal">#{item.r2Rank.toLocaleString('en-IN')}</div>}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* 9. R3 Cutoff */}
                        <td className="py-2.5 px-3.5 text-right font-mono">
                          <div className="flex flex-col gap-1.5">
                            {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                              item.yearlyHistory.map((yh) => (
                                <div key={yh.year} className={`h-[36px] flex flex-col justify-center items-end ${yh.isCurrent ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                                  <div>{typeof yh.r3 === 'number' ? `${yh.r3}%` : yh.r3}</div>
                                  {yh.r3_rank ? (
                                    <div className="text-[9px] text-muted-foreground font-normal">#{yh.r3_rank.toLocaleString('en-IN')}</div>
                                  ) : (
                                    <div className="text-[9px] text-transparent select-none">-</div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div>
                                <div className="text-muted-foreground">{item.r3Cutoff !== '-' ? `${item.r3Cutoff}%` : '-'}</div>
                                {item.r3Rank && <div className="text-[10px] text-muted-foreground font-normal">#{item.r3Rank.toLocaleString('en-IN')}</div>}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* 10. R4 Cutoff */}
                        <td className="py-2.5 px-3.5 text-right font-mono">
                          <div className="flex flex-col gap-1.5">
                            {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                              item.yearlyHistory.map((yh) => (
                                <div key={yh.year} className={`h-[36px] flex flex-col justify-center items-end ${yh.isCurrent ? 'font-bold text-primary' : 'text-muted-foreground'}`}>
                                  <div>{typeof yh.r4 === 'number' ? `${yh.r4}%` : yh.r4}</div>
                                  {yh.r4_rank ? (
                                    <div className="text-[9px] text-primary/70 font-normal">#{yh.r4_rank.toLocaleString('en-IN')}</div>
                                  ) : (
                                    <div className="text-[9px] text-transparent select-none">-</div>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div>
                                <div className="text-primary font-bold">{item.r4Cutoff !== '-' ? `${item.r4Cutoff}%` : '-'}</div>
                                {item.r4Rank && <div className="text-[10px] text-primary/70 font-normal">#{item.r4Rank.toLocaleString('en-IN')}</div>}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* 11. Shift Delta */}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap font-mono">
                          <div className="flex flex-col gap-1.5 items-center">
                            {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                              item.yearlyHistory.map((yh) => (
                                <div key={yh.year} className="h-[36px] flex items-center justify-center">
                                  {yh.drop ? (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-extrabold text-[9px] shadow-2xs" title={`AY ${yh.year} Cutoff Drop across CAP rounds`}>
                                      <TrendingDown className="w-2.5 h-2.5" />
                                      <span>▼ {yh.drop}%</span>
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground text-[10px]">-</span>
                                  )}
                                </div>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-[10px]">-</span>
                            )}
                          </div>
                        </td>

                        {/* 12. Actions: Fixed/Sticky on right */}
                        <td className="py-3 px-3.5 text-center whitespace-nowrap sticky right-0 z-10 bg-card group-hover:bg-muted transition-colors border-l border-border shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)]">
                          <div className="flex items-center justify-center gap-1.5">
                            
                            {/* Seat Matrix Button */}
                            <button
                              onClick={() => setSelectedSeatMatrix({
                                college: { name: item.collegeName, code: item.collegeCode },
                                branch: { name: item.branchName, choiceCode: item.choiceCode, tfwsChoiceCode: item.tfwsChoiceCode, intake: item.intake, tfwsSeats: item.tfwsSeats }
                              })}
                              className="p-1.5 rounded-lg bg-muted text-muted-foreground hover:text-primary hover:bg-muted/80 border border-border cursor-pointer transition-all"
                              title="Inspect Seat Matrix"
                            >
                              <Layers className="w-3.5 h-3.5" />
                            </button>

                            {/* Add / Remove from Form Button */}
                            <button
                              onClick={() => isAdded ? onRemoveFromChoiceList(item.choiceCode) : onAddToChoiceList(item)}
                              className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer ${
                                isAdded
                                  ? 'bg-success/15 text-success border border-success/30 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30'
                                  : 'bg-primary text-white hover:bg-primary/90 shadow-xs'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" />
                                  <span>Add</span>
                                </>
                              )}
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

          {/* Table Footer Summary */}
          <div className="p-4 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
            <div>
              Showing <strong className="text-foreground">{filteredResults.length}</strong> official choices in <strong className="text-foreground">{currentRegionName}</strong> matching your score.
            </div>
            <button
              onClick={handleExportTableCSV}
              className="text-primary hover:underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV File</span>
            </button>
          </div>
        </div>
      ) : (
        /* VIEW 2: CARDS GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          {isLoadingColleges || (!collegesData || collegesData.length === 0) ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={`card-skeleton-${i}`} className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4 animate-pulse">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className="flex gap-2">
                      <div className="w-16 h-4 bg-muted rounded font-mono" />
                      <div className="w-20 h-4 bg-muted rounded" />
                    </div>
                    <div className="w-3/4 h-5 bg-muted rounded" />
                    <div className="w-1/2 h-4 bg-muted/70 rounded" />
                  </div>
                  <div className="w-24 h-6 bg-muted rounded-xl" />
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/40 space-y-2">
                  <div className="w-32 h-4 bg-muted rounded" />
                  <div className="w-full h-8 bg-muted/60 rounded" />
                </div>
                <div className="w-full h-9 bg-muted rounded-xl" />
              </div>
            ))
          ) : filteredResults.length === 0 ? (
            <div className="col-span-full py-16 text-center text-muted-foreground bg-card rounded-2xl border border-border p-8">
              No colleges match the selected criteria for {currentRegionName}. Click &quot;Show All Maharashtra&quot; or broaden filters.
            </div>
          ) : (
            filteredResults.map((item, idx) => {
            const isAdded = choiceList.some(c => c.choiceCode === item.choiceCode);
            const curation = isCollegeTopPick(item.collegeCode, item.collegeName, item);

            return (
              <div
                key={`${item.collegeCode}-${item.choiceCode}-${idx}`}
                className={`bg-card rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden ${
                  curation?.isTopPick 
                    ? 'border-amber-500/40 ring-1 ring-amber-500/20' 
                    : 'border-border'
                }`}
              >
                {/* Left Stripe */}
                <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                  item.classification === 'safe' ? 'bg-success' : item.classification === 'moderate' ? 'bg-warning' : 'bg-accent'
                }`} />

                <div className="pl-2 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-primary font-mono">
                          Code: {item.collegeCode}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                          {item.type}
                        </span>
                        {(curation?.stars || item.stars) && (Number(curation?.stars || item.stars) > 0) && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-amber-500" />
                            <span>{Number(curation?.stars || item.stars).toFixed(1)}</span>
                          </span>
                        )}
                        {(curation?.avgPackage || (item.avgPackage && item.avgPackage !== '-')) && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            Avg {curation?.avgPackage || item.avgPackage}
                          </span>
                        )}
                        {curation?.isTopPick && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-500" />
                            <span>{curation.tier || 'Top Pick'}</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-foreground leading-snug">
                        {item.collegeName}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-0.5">
                        {item.branchName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.city} ({item.homeUniversity} Region)
                      </p>
                    </div>

                    <div className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 text-center ${item.badgeColor}`}>
                      {item.statusText}
                    </div>
                  </div>

                  {/* Counselor Endorsement in Card */}
                  {curation?.counselorNote && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400 text-[11px]">
                        <Sparkles className="w-3 h-3" />
                        <span>Counselor Insight:</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground italic">
                        &quot;{curation.counselorNote}&quot;
                      </p>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">Choice Code:</span>
                        <span className="font-mono font-bold text-foreground bg-background px-1.5 py-0.5 rounded border border-border">
                          {item.choiceCode}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedSeatMatrix({
                            college: { name: item.collegeName, code: item.collegeCode },
                            branch: { name: item.branchName, choiceCode: item.choiceCode, tfwsChoiceCode: item.tfwsChoiceCode, intake: item.intake, tfwsSeats: item.tfwsSeats }
                          })}
                          className="px-2.5 py-1 rounded bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Layers className="w-3 h-3 text-primary" />
                          <span>Seat Matrix</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-border/40 font-mono text-xs">
                      {item.yearlyHistory && item.yearlyHistory.length > 0 ? (
                        item.yearlyHistory.map((yh) => (
                          <div key={yh.year} className="flex items-center justify-between text-[11px]">
                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                              yh.isCurrent 
                                ? 'bg-primary/15 text-primary border border-primary/25 shadow-2xs' 
                                : 'bg-muted text-muted-foreground border border-border/70'
                            }`}>
                              AY {yh.year}
                            </span>
                            <span>R1: <strong className={yh.isCurrent ? "text-foreground font-black" : "text-muted-foreground"}>{typeof yh.r1 === 'number' ? `${yh.r1}%` : yh.r1}</strong>{yh.r1_rank && <span className="text-[9px] text-muted-foreground ml-0.5">(#{yh.r1_rank.toLocaleString('en-IN')})</span>}</span>
                            <span>R2: <strong className={yh.isCurrent ? "text-foreground font-bold" : "text-muted-foreground"}>{typeof yh.r2 === 'number' ? `${yh.r2}%` : yh.r2}</strong>{yh.r2_rank && <span className="text-[9px] text-muted-foreground ml-0.5">(#{yh.r2_rank.toLocaleString('en-IN')})</span>}</span>
                            <span>R3: <strong className={yh.isCurrent ? "text-foreground font-bold" : "text-muted-foreground"}>{typeof yh.r3 === 'number' ? `${yh.r3}%` : yh.r3}</strong>{yh.r3_rank && <span className="text-[9px] text-muted-foreground ml-0.5">(#{yh.r3_rank.toLocaleString('en-IN')})</span>}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center justify-between text-xs">
                          <span>R1: <strong className="text-foreground">{item.r1Cutoff}%</strong>{item.r1Rank && <span className="text-[10px] text-muted-foreground font-normal ml-0.5">(#{item.r1Rank.toLocaleString('en-IN')})</span>}</span>
                          <span>R2: <strong className="text-foreground">{item.r2Cutoff}%</strong>{item.r2Rank && <span className="text-[10px] text-muted-foreground font-normal ml-0.5">(#{item.r2Rank.toLocaleString('en-IN')})</span>}</span>
                          <span>R3: <strong className="text-foreground">{item.r3Cutoff}%</strong>{item.r3Rank && <span className="text-[10px] text-muted-foreground font-normal ml-0.5">(#{item.r3Rank.toLocaleString('en-IN')})</span>}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border pl-2">
                  <button
                    onClick={() => isAdded ? onRemoveFromChoiceList(item.choiceCode) : onAddToChoiceList(item)}
                    className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isAdded
                        ? 'bg-success/15 text-success border border-success/30 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30'
                        : 'bg-primary text-white hover:bg-primary/90 shadow-sm'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to Option Form</span>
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
          }))}
        </div>
      )}

      {/* Seat Matrix Modal */}
      <SeatMatrixModal
        isOpen={!!selectedSeatMatrix}
        onClose={() => setSelectedSeatMatrix(null)}
        college={selectedSeatMatrix?.college}
        branch={selectedSeatMatrix?.branch}
      />

      {/* Floating Bottom Comparison Drawer */}
      {selectedForComparison.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-card border-2 border-primary/40 shadow-2xl rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-scale-in text-xs max-w-2xl w-[92%] backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-foreground text-sm">
                {selectedForComparison.length} {selectedForComparison.length === 1 ? 'College' : 'Colleges'} Selected for Comparison
              </p>
              <p className="text-[11px] text-muted-foreground">
                Compare multi-round cutoffs, departments, and seat matrices side-by-side
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setSelectedForComparison([])}
              className="px-3 py-2 rounded-xl text-muted-foreground hover:text-foreground font-bold text-xs cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setIsComparatorOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md hover:bg-primary/90 flex items-center gap-2 cursor-pointer transition-all"
            >
              <Scale className="w-4 h-4" />
              <span>Compare Side-by-Side</span>
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side College Comparator Modal */}
      <CollegeComparatorModal
        isOpen={isComparatorOpen}
        onClose={() => setIsComparatorOpen(false)}
        colleges={comparedCollegesData}
        studentProfile={studentProfile}
        choiceList={choiceList}
        onAddToChoiceList={onAddToChoiceList}
        onRemoveFromChoiceList={onRemoveFromChoiceList}
      />

    </div>
  );
}
