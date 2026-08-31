import { useState, useMemo, useEffect } from 'react';
import {
  X,
  User,
  Check,
  Sparkles,
  Search,
  Building2,
  MapPin
} from 'lucide-react';
import {
  CATEGORIES,
  UNIVERSITIES,
  getDistrictsForUniversities,
  TARGET_BRANCH_OPTIONS
} from '../../data/constants';
import { useCollegeExplorerStore } from '../../store/useCollegeExplorerStore';
import { isUniversityMatch } from '../../utils/autoBalancer';
import { isDistrictMatch, getDefaultTopColleges } from '../../utils/dynamicFilters';

export default function EditProfileModal({ isOpen, onClose, studentProfile, onSave }) {
  const { collegesData, fetchColleges } = useCollegeExplorerStore();
  const [collegeSearchQuery, setCollegeSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen && (!collegesData || collegesData.length === 0)) {
      fetchColleges();
    }
  }, [isOpen, collegesData, fetchColleges]);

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
    if (isOpen) {
      setFormData({
        ...studentProfile,
        targetUniversities: Array.isArray(studentProfile?.targetUniversities) ? studentProfile.targetUniversities : [],
        targetDistricts: Array.isArray(studentProfile?.targetDistricts) ? studentProfile.targetDistricts : [],
        strictLocation: typeof studentProfile?.strictLocation === 'boolean' ? studentProfile.strictLocation : true,
        targetBranches: Array.isArray(studentProfile?.targetBranches) ? studentProfile.targetBranches : [],
        targetColleges: Array.isArray(studentProfile?.targetColleges) ? studentProfile.targetColleges : []
      });
    }
  }, [isOpen, studentProfile]);

  const allMaharashtraColleges = useMemo(() => {
    if (Array.isArray(collegesData) && collegesData.length > 0) {
      return collegesData.map(c => ({
        code: String(c.code),
        name: c.name,
        shortName: c.shortName || c.name,
        homeUniversity: c.homeUniversity || c.university || 'SPPU',
        uni: c.homeUniversity || c.university || 'SPPU',
        city: c.city || '',
        region: c.region || '',
        isTopPick: Boolean(c.isTopPick),
        stars: c.stars || 4
      }));
    }
    return [];
  }, [collegesData]);

  const filteredColleges = useMemo(() => {
    const query = (collegeSearchQuery || '').toLowerCase().trim();
    const targetUnis = (formData.targetUniversities || []).map(u => u.toUpperCase());
    const isAllUnis = targetUnis.includes('ALL') || targetUnis.length === 0;

    return allMaharashtraColleges.filter(c => {
      if (query) {
        return (
          c.code.toLowerCase().includes(query) ||
          c.name.toLowerCase().includes(query) ||
          (c.shortName && c.shortName.toLowerCase().includes(query)) ||
          (c.city && c.city.toLowerCase().includes(query))
        );
      }

      const matchUni = isAllUnis || targetUnis.some(target => isUniversityMatch(c.uni, c.region, c.city, target));
      if (!matchUni) return false;

      if (Array.isArray(formData.targetDistricts) && formData.targetDistricts.length > 0 && !formData.targetDistricts.includes('all')) {
        return isDistrictMatch(c, formData.targetDistricts);
      }

      return true;
    });
  }, [allMaharashtraColleges, collegeSearchQuery, formData.targetUniversities, formData.targetDistricts]);

  if (!isOpen) return null;

  const handleToggleTargetUni = (uniCode) => {
    const current = (formData.targetUniversities || []).filter(u => u !== 'all');
    let updatedUnis = [];
    if (current.includes(uniCode)) {
      updatedUnis = current.filter(u => u !== uniCode);
    } else {
      updatedUnis = [...current, uniCode];
    }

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
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-lg rounded-2xl border border-border shadow-2xl overflow-hidden animate-scale-in">
        
        <div className="p-5 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-foreground">Update Candidature & CET Profile</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-foreground mb-1">Student Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
              />
            </div>
            <div>
              <label className="block font-bold text-foreground mb-1">Mobile / WhatsApp</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-foreground mb-1">MHT-CET Percentile</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                value={formData.cetPercentile}
                onChange={(e) => setFormData({ ...formData, cetPercentile: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-primary font-bold font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-foreground mb-1">DTE Application ID</label>
              <input
                type="text"
                value={formData.dteApplicationId || 'EN26104892'}
                onChange={(e) => setFormData({ ...formData, dteApplicationId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-foreground mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-foreground mb-1">Gender Quota</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
              >
                <option value="General">General / All</option>
                <option value="Ladies">Ladies (30% Reservation)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-foreground mb-1">Home University (HU 70% Quota)</label>
              <select
                value={formData.homeUniversity}
                onChange={(e) => setFormData({ ...formData, homeUniversity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
              >
                {UNIVERSITIES.filter(u => u.id !== 'all').map(u => (
                  <option key={u.id} value={u.code}>{u.name} ({u.districts})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-foreground mb-1">Annual Family Income</label>
              <input
                type="text"
                value={formData.annualFamilyIncome}
                onChange={(e) => setFormData({ ...formData, annualFamilyIncome: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground"
                placeholder="e.g. ₹5,50,000"
              />
            </div>
          </div>

          {/* TFWS Waiver */}
          <div className="p-3 rounded-xl bg-secondary/50 border border-secondary flex items-center justify-between">
            <div>
              <p className="font-bold text-secondary-foreground">TFWS (100% Tuition Fee Waiver)</p>
              <p className="text-[10px] text-muted-foreground">Income must be under ₹8.00 Lakh</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.isTFWS} 
                onChange={(e) => setFormData({ ...formData, isTFWS: e.target.checked })} 
                className="sr-only peer" 
              />
              <div className="w-9 h-5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          {/* 🎯 Target Admission DNA (Profile Priorities) */}
          <div className="p-4 rounded-2xl bg-linear-to-br from-primary/10 via-primary/5 to-background border border-primary/20 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="font-extrabold text-foreground text-xs">
                  Target Admission DNA (Auto-Feeds AI Option Form)
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary font-bold">
                1-Click Preset
              </span>
            </div>

            {/* Target Branches Priority */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <label className="font-bold text-foreground flex items-center gap-1">
                  <span>Preferred Engineering Branches:</span>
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
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {TARGET_BRANCH_OPTIONS.map(b => {
                  const rankIdx = (formData.targetBranches || []).indexOf(b.key);
                  const isSelected = rankIdx !== -1;
                  return (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => handleToggleTargetBranch(b.key)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected 
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs' 
                          : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40'
                      }`}
                    >
                      {isSelected && (
                        <span className="w-3.5 h-3.5 rounded-full bg-white text-primary text-[9px] font-black flex items-center justify-center shadow-xs">
                          {rankIdx + 1}
                        </span>
                      )}
                      <span>{b.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Universities Priority */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <label className="font-bold text-foreground flex items-center gap-1">
                  <span>Preferred Universities:</span>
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
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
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
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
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

              {/* District Sub-Region Chips - Only shown when universities are selected */}
              {Array.isArray(formData.targetUniversities) && formData.targetUniversities.length > 0 ? (
                <div className="p-2 rounded-xl bg-muted/40 border border-border/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-primary" />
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

                  <div className="flex flex-wrap gap-1">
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
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-card text-muted-foreground border-border hover:text-foreground'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5" />}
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

                  <label className="flex items-center gap-2 pt-1 cursor-pointer select-none border-t border-border/50">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.strictLocation)}
                      onChange={(e) => setFormData({ ...formData, strictLocation: e.target.checked })}
                      className="w-3.5 h-3.5 rounded text-primary focus:ring-primary border-border"
                    />
                    <span className="text-[10px] font-bold text-foreground">
                      🔒 Strict Location Lock (Exclude colleges from unselected districts)
                    </span>
                  </label>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-muted/20 border border-dashed border-border/70 text-center">
                  <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1.5">
                    <MapPin className="w-3 h-3 text-muted-foreground/60" />
                    <span>Select universities above to filter districts / sub-regions</span>
                  </p>
                </div>
              )}
            </div>

            {/* Target Colleges Priority per University */}
            <div className="space-y-2 pt-2 border-t border-primary/15">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="font-bold text-foreground text-[11px] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                  <span>Target Colleges Priority ({(formData.targetColleges || []).length}):</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const auto = getDefaultTopColleges(collegesData, formData.targetUniversities, formData.targetDistricts);
                      setFormData({ ...formData, targetColleges: auto });
                    }}
                    className="text-[10px] font-bold text-primary bg-primary/10 hover:bg-primary/20 px-2 py-0.5 rounded-lg border border-primary/20 cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Auto-Fill Top Picks</span>
                  </button>
                  {(formData.targetColleges || []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, targetColleges: [] })}
                      className="text-[10px] text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Instant Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search college by name or 4-digit code (e.g. 6006, PICT, VJTI)..."
                  value={collegeSearchQuery}
                  onChange={(e) => setCollegeSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border bg-card text-foreground text-xs placeholder:text-muted-foreground/60"
                />
              </div>

              {/* Selected Colleges in Exact Priority Order */}
              {(formData.targetColleges || []).length > 0 && (
                <div className="space-y-1 bg-card/70 p-2.5 rounded-xl border border-border max-h-28 overflow-y-auto">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                    Ranked Preferences ({formData.targetColleges.length}):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.targetColleges.map((c, idx) => (
                      <span
                        key={c.code || c.collegeCode || idx}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-[11px] font-bold"
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-primary text-white text-[9px] flex items-center justify-center font-black">
                          {idx + 1}
                        </span>
                        <span>{c.shortName || c.name || c.collegeName}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTargetCollege(c.code || c.collegeCode)}
                          className="hover:text-destructive cursor-pointer ml-0.5"
                          title="Remove from target list"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Pick Filtered Accredited Institutes */}
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {filteredColleges.map(c => {
                  const isSelected = (formData.targetColleges || []).some(tc => isSameCollegeCode(tc.code || tc.collegeCode, c.code));
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleToggleTargetCollege(c)}
                      className={`px-2 py-1 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                        isSelected 
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs' 
                          : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40'
                      }`}
                    >
                      <span className="font-mono font-bold">[{c.code}]</span>
                      <span>{c.shortName || c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl font-bold bg-muted text-muted-foreground hover:bg-muted/80"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-primary text-white hover:bg-primary/90 shadow-md flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save & Recalculate</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
