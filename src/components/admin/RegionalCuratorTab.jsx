import { useState, useEffect, useMemo } from 'react';
import {
  Star,
  Sparkles,
  CheckCircle2,
  Search,
  Building2,
  Award,
  Edit3,
  RotateCcw,
  Filter,
  Check,
  MapPin,
  Crown,
  X,
  Tag,
  Zap
} from 'lucide-react';
import { UNIVERSITIES } from '../../data/constants';
import { collegeAPI } from '../../api/apiClient';

const STORAGE_KEY = 'praveshak_curated_colleges_v1';

function loadCuratedList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistCuratedList(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('praveshak_curations_updated', { detail: list }));
  } catch (e) {
    console.error('Failed to save curated colleges:', e);
  }
}

const PRESET_TAGS = [
  'Autonomous',
  'NAAC A++',
  'Top Placements',
  'Govt Aided',
  'NBA Accredited',
  'Research Focused',
  'Counselor Recommended'
];

export default function RegionalCuratorTab() {
  const [curatedList, setCuratedList] = useState(loadCuratedList);
  const [allColleges, setAllColleges] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState('SPPU');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState('all'); // 'all' | 'top_picks_only'
  const [sortOrder, setSortOrder] = useState('alphabetical'); // 'alphabetical' | 'code' | 'top_first'
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [editingCode, setEditingCode] = useState(null);
  const [editForm, setEditForm] = useState({
    tier: 'Tier 1 Premier',
    stars: 5,
    counselorNote: '',
    tags: []
  });

  // Fetch live colleges from MongoDB API and merge MongoDB curations
  useEffect(() => {
    collegeAPI.getAll(500)
      .then(data => {
        if (data.success && Array.isArray(data.data)) {
          setAllColleges(data.data);
          
          // Hydrate curated list from MongoDB
          const dbCurated = data.data.filter(c => c.isTopPick).map(c => ({
            collegeCode: c.code,
            collegeName: c.name,
            region: c.region,
            homeUniversity: c.homeUniversity,
            isTopPick: true,
            tier: c.tier || 'Tier 2 Established',
            stars: c.stars || 4,
            counselorNote: c.counselorNote || 'Verified regional institution with strong academic accreditation and placement record.',
            tags: Array.isArray(c.tags) && c.tags.length > 0 ? c.tags : ['Autonomous', 'Counselor Recommended']
          }));

          if (dbCurated.length > 0) {
            setCuratedList(prev => {
              const map = new Map(prev.map(item => [item.collegeCode, item]));
              dbCurated.forEach(item => {
                if (!map.has(item.collegeCode)) map.set(item.collegeCode, item);
              });
              return Array.from(map.values());
            });
          }
        }
      })
      .catch(err => console.error('Error fetching colleges for curator via axios:', err));
  }, []);

  // Filter colleges for currently active university
  const regionalColleges = useMemo(() => {
    const map = new Map();
    allColleges.forEach(c => {
      const code = String(c.code || c.collegeCode || '').trim();
      const name = c.name || c.collegeName || 'Unknown College';
      if (!code) return;

      let matchUni = false;
      if (selectedUniversity === 'ALL' || selectedUniversity === 'all') {
        matchUni = true;
      } else {
        const cUni = (c.homeUniversity || '').toUpperCase();
        const target = selectedUniversity.toUpperCase();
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
      }

      if (matchUni && !map.has(code)) {
        map.set(code, {
          collegeCode: code,
          collegeName: name,
          region: c.region,
          homeUniversity: c.homeUniversity,
          city: c.city,
          type: c.type || 'Engineering College'
        });
      }
    });
    return Array.from(map.values());
  }, [allColleges, selectedUniversity]);

  const filteredColleges = useMemo(() => {
    let list = regionalColleges.filter(c => {
      const isTop = curatedList.some(item => item.collegeCode === c.collegeCode && item.isTopPick);
      if (activeFilterTab === 'top_picks_only' && !isTop) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (c.collegeName || '').toLowerCase().includes(q) || (c.collegeCode || '').includes(q);
    });

    // Stable Sorting
    list.sort((a, b) => {
      if (sortOrder === 'top_first') {
        const isTopA = curatedList.some(c => c.collegeCode === a.collegeCode && c.isTopPick) ? 1 : 0;
        const isTopB = curatedList.some(c => c.collegeCode === b.collegeCode && c.isTopPick) ? 1 : 0;
        if (isTopA !== isTopB) return isTopB - isTopA;
      } else if (sortOrder === 'code') {
        return (a.collegeCode || '').localeCompare(b.collegeCode || '');
      }
      return (a.collegeName || '').localeCompare(b.collegeName || '');
    });

    return list;
  }, [regionalColleges, searchQuery, activeFilterTab, sortOrder, curatedList]);

  const totalCuratedCount = curatedList.filter(c => c.isTopPick).length;
  const regionCuratedCount = curatedList.filter(c => 
    (selectedUniversity === 'ALL' || c.homeUniversity === selectedUniversity || c.region === selectedUniversity.toLowerCase()) && c.isTopPick
  ).length;
  const tier1Count = curatedList.filter(c => c.isTopPick && c.tier === 'Tier 1 Premier').length;

  const triggerSaveAlert = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleToggleTopPick = async (college) => {
    const existing = curatedList.find(c => c.collegeCode === college.collegeCode);
    const newStatus = existing ? !existing.isTopPick : true;
    
    let updated;
    if (existing) {
      updated = curatedList.map(c => 
        c.collegeCode === college.collegeCode ? { ...c, isTopPick: newStatus } : c
      );
    } else {
      updated = [
        ...curatedList,
        {
          collegeCode: college.collegeCode,
          collegeName: college.collegeName,
          region: college.region || selectedUniversity.toLowerCase(),
          homeUniversity: college.homeUniversity || selectedUniversity,
          isTopPick: true,
          tier: 'Tier 2 Established',
          stars: 4,
          topRankInRegion: regionCuratedCount + 1,
          counselorNote: 'Verified regional institution with strong academic accreditation and placement record.',
          tags: ['Autonomous', 'Counselor Recommended']
        }
      ];
    }
    setCuratedList(updated);
    persistCuratedList(updated);
    triggerSaveAlert();

    // Persist to MongoDB permanently
    try {
      await collegeAPI.updateCuration(college.collegeCode, {
        isTopPick: newStatus,
        tier: existing?.tier || 'Tier 2 Established',
        stars: existing?.stars || 4,
        counselorNote: existing?.counselorNote || 'Verified regional institution with strong academic accreditation and placement record.',
        tags: existing?.tags || ['Autonomous', 'Counselor Recommended']
      });
    } catch (err) {
      console.warn('Could not sync curation to MongoDB:', err.message);
    }
  };

  const handleStartEdit = (college, curation) => {
    setEditingCode(college.collegeCode);
    setEditForm({
      tier: curation?.tier || 'Tier 1 Premier',
      stars: curation?.stars || 5,
      counselorNote: curation?.counselorNote || '',
      tags: curation?.tags || ['Autonomous', 'Counselor Recommended']
    });
  };

  const handleToggleTag = (tag) => {
    setEditForm(prev => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag]
      };
    });
  };

  const handleSaveEdit = async (collegeCode) => {
    const updated = curatedList.map(c => {
      if (c.collegeCode === collegeCode) {
        return {
          ...c,
          tier: editForm.tier,
          stars: editForm.stars,
          counselorNote: editForm.counselorNote,
          tags: editForm.tags,
          isTopPick: true
        };
      }
      return c;
    });

    setCuratedList(updated);
    persistCuratedList(updated);
    setEditingCode(null);
    triggerSaveAlert();

    try {
      await collegeAPI.updateCuration(collegeCode, {
        isTopPick: true,
        tier: editForm.tier,
        stars: editForm.stars,
        counselorNote: editForm.counselorNote,
        tags: editForm.tags
      });
    } catch (err) {
      console.warn('Could not sync curation to MongoDB:', err.message);
    }
  };

  const handleResetToDefaults = () => {
    if (window.confirm("Reset all regional curations?")) {
      setCuratedList([]);
      persistCuratedList([]);
      triggerSaveAlert();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. Header Hero Card */}
      <div className="bg-card rounded-3xl border border-border p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shadow-xs">
                <Star className="w-5 h-5 fill-amber-500" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight font-display">
                Regional Top Picks Curator Desk
              </h2>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Sync with Student Engine</span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pl-0.5">
              Curate top engineering institutes per university region with official Tier rankings, star ratings, and counselor notes. Starred picks automatically receive higher weighting in the AI Auto-Balancer and appear at the top of the Student Explorer.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
            <button
              onClick={handleResetToDefaults}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground border border-border flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Picks</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Success Alert Notification */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2.5 animate-slide-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Curations saved successfully & synchronized across all candidate recommendation engines!</span>
        </div>
      )}

      {/* 3. Executive KPI Dashboard Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs hover:border-primary/30 transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Total Top Picks</span>
            <p className="text-2xl font-extrabold text-foreground">{totalCuratedCount}</p>
            <p className="text-[10px] text-muted-foreground font-medium">Across all universities</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs hover:border-amber-500/30 transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{selectedUniversity} Picks</span>
            <p className="text-2xl font-extrabold text-amber-500">{regionCuratedCount}</p>
            <p className="text-[10px] text-muted-foreground font-medium">Active in selected region</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-amber-500" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs hover:border-purple-500/30 transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Tier 1 Premier</span>
            <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">{tier1Count}</p>
            <p className="text-[10px] text-muted-foreground font-medium">Top 5% institutes</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-xs hover:border-emerald-500/30 transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">AI Priority Boost</span>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">+40 Pts</p>
            <p className="text-[10px] text-muted-foreground font-medium">Weighted auto-balancer</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* 4. University Filter Navigation Strip */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span>Select University Region:</span>
          </span>
          <span className="text-[11px] text-muted-foreground font-medium">
            Showing <strong className="text-foreground">{regionalColleges.length}</strong> institutions in {selectedUniversity}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
          {UNIVERSITIES.map(u => {
            const isSelected = selectedUniversity === u.code;
            const count = curatedList.filter(c => 
              (u.code === 'ALL' || c.homeUniversity === u.code || c.region === u.id) && c.isTopPick
            ).length;

            return (
              <button
                key={u.id}
                onClick={() => {
                  setSelectedUniversity(u.code);
                  setEditingCode(null);
                }}
                className={`px-3.5 py-2 rounded-xl font-extrabold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 text-xs border ${
                  isSelected 
                    ? 'bg-primary text-white border-primary shadow-sm' 
                    : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                title={`${u.name} • (${u.districts})`}
              >
                <span>{u.code}</span>
                {count > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    isSelected ? 'bg-white text-primary' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Toolbar: Search & Tab Filter & Sorting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card rounded-2xl border border-border p-3.5 shadow-sm text-xs">
        
        {/* Left: View Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveFilterTab('all')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeFilterTab === 'all' 
                ? 'bg-card text-foreground shadow-xs' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All Region Colleges ({regionalColleges.length})
          </button>
          
          <button
            type="button"
            onClick={() => setActiveFilterTab('top_picks_only')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilterTab === 'top_picks_only' 
                ? 'bg-amber-500 text-white shadow-xs' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${activeFilterTab === 'top_picks_only' ? 'fill-white' : ''}`} />
            <span>⭐ Starred Top Picks ({regionCuratedCount})</span>
          </button>
        </div>

        {/* Right: Search & Order */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by college name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-border bg-background text-foreground text-xs placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-background text-foreground font-bold text-xs cursor-pointer focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="alphabetical">🔤 Alphabetical (A-Z) - Stable (No Jump)</option>
              <option value="code">🔢 By DTE Code - Stable</option>
              <option value="top_first">⭐ Starred Picks on Top</option>
            </select>
          </div>
        </div>

      </div>

      {/* 6. Colleges List Grid */}
      <div className="space-y-3.5">
        {filteredColleges.length === 0 ? (
          <div className="p-16 text-center bg-card rounded-3xl border border-border space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-muted text-muted-foreground flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-foreground text-base">No Colleges Found</h4>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              No institutions matched &quot;{searchQuery}&quot; under {selectedUniversity}. Try changing the university filter or clearing search keywords.
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                Clear Search Filter
              </button>
            )}
          </div>
        ) : (
          filteredColleges.map((college) => {
            const curation = curatedList.find(c => c.collegeCode === college.collegeCode);
            const isTop = Boolean(curation?.isTopPick);
            const isEditing = editingCode === college.collegeCode;

            return (
              <div
                key={college.collegeCode}
                className={`rounded-2xl border transition-all ${
                  isTop 
                    ? 'bg-card border-amber-500/40 shadow-sm ring-1 ring-amber-500/20' 
                    : 'bg-card border-border/80 hover:border-border hover:shadow-xs'
                }`}
              >
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    
                    {/* College Identity & Metadata */}
                    <div className="space-y-2 flex-1 min-w-0">
                      
                      {/* Top Badges Strip */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-muted text-foreground border border-border">
                          DTE: {college.collegeCode}
                        </span>

                        {isTop ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold text-[11px] border border-amber-500/30 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-500" />
                            <span>Curated Top Pick</span>
                          </span>
                        ) : null}

                        {isTop && curation?.tier && (
                          <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                            curation.tier === 'Tier 1 Premier' 
                              ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30' 
                              : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
                          }`}>
                            <Crown className="w-3 h-3" />
                            <span>{curation.tier}</span>
                          </span>
                        )}

                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-muted/60 text-muted-foreground">
                          {college.city || college.region || 'Maharashtra'} • {college.homeUniversity || selectedUniversity}
                        </span>

                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                          {college.type}
                        </span>
                      </div>

                      {/* College Name */}
                      <h3 className="font-extrabold text-base text-foreground leading-snug">
                        {college.collegeName}
                      </h3>

                      {/* Counselor Endorsement Note Box (When Top Pick) */}
                      {isTop && curation?.counselorNote && !isEditing && (
                        <div className="p-3.5 rounded-xl bg-muted/30 border border-border/80 text-xs space-y-1.5 mt-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-primary">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Counselor Recommendation Note:</span>
                            </div>
                            <div className="flex items-center gap-0.5 text-warning text-xs">
                              {Array.from({ length: curation.stars || 4 }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-warning" />
                              ))}
                            </div>
                          </div>
                          <p className="text-muted-foreground text-xs italic leading-relaxed">
                            &quot;{curation.counselorNote}&quot;
                          </p>
                          {curation.tags && curation.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {curation.tags.map((t, idx) => (
                                <span key={idx} className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                    </div>

                    {/* Right: Toggle & Edit Action Controls */}
                    <div className="flex items-center gap-2 self-start md:self-center shrink-0 pt-2 md:pt-0">
                      
                      {/* Top Pick Quick Toggle Button */}
                      <button
                        onClick={() => handleToggleTopPick(college)}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs cursor-pointer flex items-center gap-2 transition-all border ${
                          isTop 
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm hover:bg-amber-600' 
                            : 'bg-muted/70 hover:bg-muted text-foreground border-border'
                        }`}
                        title={isTop ? "Click to remove from Top Picks" : "Click to mark as Top Pick"}
                      >
                        <Star className={`w-4 h-4 ${isTop ? 'fill-white' : 'text-amber-500'}`} />
                        <span>{isTop ? '★ Top Pick' : 'Mark Top Pick'}</span>
                      </button>

                      {/* Edit Note Button (When Top Pick) */}
                      {isTop && !isEditing && (
                        <button
                          onClick={() => handleStartEdit(college, curation)}
                          className="px-3.5 py-2.5 rounded-xl border border-border bg-muted/50 hover:bg-muted text-foreground text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-primary" />
                          <span>Edit Note</span>
                        </button>
                      )}

                    </div>

                  </div>

                  {/* 7. Inline Endorsement Editor Drawer */}
                  {isEditing && (
                    <div className="mt-4 pt-4 border-t border-primary/20 bg-background/60 p-4 rounded-xl space-y-4 animate-scale-in text-xs">
                      <div className="flex items-center justify-between border-b border-border pb-2">
                        <div className="flex items-center gap-2">
                          <Edit3 className="w-4 h-4 text-primary" />
                          <h4 className="font-extrabold text-foreground">Edit Counselor Endorsement & Classification</h4>
                        </div>
                        <span className="text-[10px] text-muted-foreground">Code: {college.collegeCode}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-extrabold text-foreground mb-1.5">Tier Classification</label>
                          <select
                            value={editForm.tier}
                            onChange={(e) => setEditForm({ ...editForm, tier: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-border bg-card font-bold text-foreground text-xs focus:ring-2 focus:ring-primary focus:outline-none"
                          >
                            <option value="Tier 1 Premier">🏆 Tier 1 Premier (Top 5% in Region)</option>
                            <option value="Tier 2 Established">⭐ Tier 2 Established (Reputed & Strong)</option>
                            <option value="Tier 3 Emerging">🎯 Tier 3 Emerging / Specialized</option>
                          </select>
                        </div>

                        <div>
                          <label className="block font-extrabold text-foreground mb-1.5">Rating Stars</label>
                          <select
                            value={editForm.stars}
                            onChange={(e) => setEditForm({ ...editForm, stars: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-border bg-card font-bold text-foreground text-xs focus:ring-2 focus:ring-primary focus:outline-none"
                          >
                            <option value="5">★★★★★ (5 Stars - Premier Top Choice)</option>
                            <option value="4">★★★★☆ (4 Stars - Highly Recommended)</option>
                            <option value="3">★★★☆☆ (3 Stars - Recommended)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block font-extrabold text-foreground mb-1.5">Counselor Endorsement Note (Visible to Students)</label>
                        <textarea
                          rows={2}
                          value={editForm.counselorNote}
                          onChange={(e) => setEditForm({ ...editForm, counselorNote: e.target.value })}
                          placeholder="e.g. Premier autonomous choice with 90%+ CS/IT placement record, excellent coding culture and top betterment retention."
                          className="w-full p-3 rounded-xl border border-border bg-card text-foreground text-xs leading-relaxed focus:ring-2 focus:ring-primary focus:outline-none"
                        />
                      </div>

                      {/* Tag Presets Selector */}
                      <div>
                        <label className="block font-extrabold text-foreground mb-1.5">Feature Badges & Highlights</label>
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_TAGS.map((tag) => {
                            const isSelected = editForm.tags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => handleToggleTag(tag)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer border ${
                                  isSelected 
                                    ? 'bg-primary text-white border-primary shadow-xs' 
                                    : 'bg-muted/60 border-border text-muted-foreground hover:text-foreground'
                                }`}
                              >
                                {isSelected ? '✓ ' : '+ '}{tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button
                          type="button"
                          onClick={() => setEditingCode(null)}
                          className="px-4 py-2 rounded-xl border border-border bg-muted/60 text-muted-foreground hover:text-foreground font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(college.collegeCode)}
                          className="px-5 py-2 rounded-xl bg-primary text-white font-extrabold hover:bg-primary/90 shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Save Endorsement</span>
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
