import { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronRight,
  Star,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  Filter,
  Layers,
  X,
  MapPin,
  ArrowLeft,
  Save
} from 'lucide-react';
import { adminAPI } from '../../api/apiClient';
import { UNIVERSITIES, UNIVERSITY_DISTRICTS } from '../../data/constants';

export default function CollegeDirectoryTab() {
  // Master Colleges List State
  const [colleges, setColleges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUniversity, setSelectedUniversity] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [filterAutonomous, setFilterAutonomous] = useState('all'); // 'all' | 'true' | 'false'
  const [filterTopPick, setFilterTopPick] = useState('all'); // 'all' | 'true' | 'false'
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0, totalPages: 1 });

  // Dedicated Page State: null = List View, object = Dedicated Detail & Cutoffs Edit Page
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Add College Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollegeData, setNewCollegeData] = useState({
    code: '',
    name: '',
    shortName: '',
    type: 'Government / Autonomous / Private',
    city: '',
    district: '',
    region: 'SPPU',
    homeUniversity: 'SPPU',
    annualFee: '₹1,45,000',
    avgPackage: '₹8.5 LPA',
    highestPackage: '₹42 LPA',
    isTopPick: false,
    isAutonomous: false,
    tier: 'Tier-2',
    stars: 4,
    counselorNote: ''
  });

  // Delete Confirmations
  const [deleteCollegeTarget, setDeleteCollegeTarget] = useState(null);
  const [deleteBranchIndex, setDeleteBranchIndex] = useState(null);

  // Available Districts derived from Selected University
  const availableDistricts = useMemo(() => {
    if (!selectedUniversity || selectedUniversity === 'all') {
      const all = [];
      Object.keys(UNIVERSITY_DISTRICTS).forEach(k => {
        UNIVERSITY_DISTRICTS[k].forEach(d => {
          if (!all.some(x => x.id === d.id)) all.push(d);
        });
      });
      return all;
    }
    return UNIVERSITY_DISTRICTS[selectedUniversity] || [];
  }, [selectedUniversity]);

  // Fetch Colleges on Filter or Page Change
  const fetchCollegesList = async (page = pagination.page) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const params = {
        page,
        limit: pagination.limit,
        search: searchQuery,
        university: selectedUniversity,
        district: selectedDistrict,
        ...(filterAutonomous !== 'all' ? { isAutonomous: filterAutonomous === 'true' } : {}),
        ...(filterTopPick !== 'all' ? { isTopPick: filterTopPick === 'true' } : {})
      };

      const res = await adminAPI.getColleges(params);
      if (res.success) {
        setColleges(res.data || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      } else {
        setErrorMsg(res.message || 'Failed to load colleges.');
      }
    } catch (err) {
      console.error('Error fetching colleges:', err);
      setErrorMsg('Failed to connect to college directory server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedCollege) {
      fetchCollegesList(1);
    }
  }, [selectedUniversity, selectedDistrict, filterAutonomous, filterTopPick]);

  // Handle Search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCollegesList(1);
  };

  // Open Dedicated Details & Cutoffs Page
  const handleNavigateToCollegeDetails = async (college) => {
    setIsLoadingDetails(true);
    setErrorMsg('');
    try {
      const res = await adminAPI.getCollegeById(college._id || college.code);
      if (res.success && res.data) {
        setSelectedCollege(res.data);
      } else {
        setSelectedCollege(college);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to load full college details:', err);
      setSelectedCollege(college);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Quick Toggle Top Pick from Table
  const handleToggleTopPick = async (college, e) => {
    e.stopPropagation();
    try {
      const newStatus = !college.isTopPick;
      const res = await adminAPI.updateCollege(college._id || college.code, { isTopPick: newStatus });
      if (res.success) {
        setColleges(prev => prev.map(c => c.code === college.code ? { ...c, isTopPick: newStatus } : c));
        setSuccessMsg(`Updated ${college.shortName || college.name} top-pick status.`);
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Error toggling top pick:', err);
    }
  };

  // ==========================================
  // UNIFIED COLLEGE + CUTOFFS SAVING
  // ==========================================
  const handleSaveAllCollegeChanges = async () => {
    if (!selectedCollege) return;
    setIsSaving(true);
    setErrorMsg('');
    try {
      const res = await adminAPI.updateCollege(selectedCollege._id || selectedCollege.code, selectedCollege);
      if (res.success) {
        setSelectedCollege(res.data);
        setSuccessMsg(`✅ Saved all details & cutoffs for ${res.data.code} - ${res.data.shortName || res.data.name}!`);
        // Sync back into colleges table state
        setColleges(prev => prev.map(c => c.code === res.data.code ? { ...c, ...res.data } : c));
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setErrorMsg(res.message || 'Failed to save changes.');
      }
    } catch (err) {
      console.error('Error saving all college changes:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to save college details and cutoffs.');
    } finally {
      setIsSaving(false);
    }
  };

  // Inline Branch Field Updates
  const handleUpdateBranchField = (index, field, value) => {
    if (!selectedCollege) return;
    const updatedBranches = [...(selectedCollege.branches || [])];
    updatedBranches[index] = {
      ...updatedBranches[index],
      [field]: value
    };
    setSelectedCollege({
      ...selectedCollege,
      branches: updatedBranches
    });
  };

  // Inline Cutoff Updates
  const handleUpdateCutoffValue = (branchIndex, category, roundKey, value) => {
    if (!selectedCollege) return;
    const updatedBranches = [...(selectedCollege.branches || [])];
    const currentBranch = updatedBranches[branchIndex] || {};
    const currentCutoffs = currentBranch.cutoffs || {};
    const currentCat = currentCutoffs[category] || {};

    const numericVal = value === '' ? '-' : (isNaN(parseFloat(value)) ? value : parseFloat(value));

    updatedBranches[branchIndex] = {
      ...currentBranch,
      cutoffs: {
        ...currentCutoffs,
        [category]: {
          ...currentCat,
          [roundKey]: numericVal
        }
      }
    };

    setSelectedCollege({
      ...selectedCollege,
      branches: updatedBranches
    });
  };

  // Add New Branch to Selected College
  const handleAddNewBranchInline = () => {
    if (!selectedCollege) return;
    const newBranch = {
      name: 'Computer Engineering',
      choiceCode: `${selectedCollege.code}${Math.floor(10000 + Math.random() * 90000)}`,
      tfwsChoiceCode: `${selectedCollege.code}24511T`,
      canonicalBranch: 'computer_engg',
      intake: 60,
      tfwsSeats: 3,
      cutoffs: {
        OPEN: { r1: 95.0, r2: 94.0, r3: 93.5 },
        OBC: { r1: 93.0, r2: 92.0, r3: 91.5 },
        SC: { r1: 85.0, r2: 83.0, r3: 82.0 },
        ST: { r1: 72.0, r2: 70.0, r3: 68.0 },
        EWS: { r1: 94.0, r2: 93.0, r3: 92.0 },
        TFWS: { r1: 97.0, r2: 96.0, r3: 95.5 },
        AI: { r1: 96.0, r2: 95.0, r3: 94.0 }
      }
    };

    setSelectedCollege({
      ...selectedCollege,
      branches: [...(selectedCollege.branches || []), newBranch]
    });
    setSuccessMsg('Added new branch draft. Click "Save All Changes" to persist.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Remove Branch from Selected College
  const handleRemoveBranchInline = (index) => {
    if (!selectedCollege) return;
    const updated = [...(selectedCollege.branches || [])];
    updated.splice(index, 1);
    setSelectedCollege({
      ...selectedCollege,
      branches: updated
    });
    setDeleteBranchIndex(null);
    setSuccessMsg('Branch removed. Click "Save All Changes" to persist.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Create New College Execution
  const handleCreateNewCollege = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await adminAPI.createCollege(newCollegeData);
      if (res.success) {
        setSuccessMsg(`College ${res.data?.code} created successfully!`);
        setShowCreateModal(false);
        fetchCollegesList(1);
      } else {
        setErrorMsg(res.message || 'Failed to create college.');
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Error creating college:', err);
      setErrorMsg(err.response?.data?.message || 'Error creating new college.');
    }
  };

  // Delete College Execution
  const handleConfirmDeleteCollege = async () => {
    if (!deleteCollegeTarget) return;
    try {
      const res = await adminAPI.deleteCollege(deleteCollegeTarget._id || deleteCollegeTarget.code);
      if (res.success) {
        setSuccessMsg(`College ${deleteCollegeTarget.code} deleted successfully.`);
        setColleges(prev => prev.filter(c => c.code !== deleteCollegeTarget.code));
        if (selectedCollege && selectedCollege.code === deleteCollegeTarget.code) {
          setSelectedCollege(null);
        }
        setDeleteCollegeTarget(null);
      } else {
        setErrorMsg(res.message || 'Failed to delete college.');
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Error deleting college:', err);
      setErrorMsg('Failed to delete college.');
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (colleges.length === 0) return;
    const headers = ['DTE Code', 'College Name', 'University', 'District', 'City', 'Autonomous', 'Top Pick', 'Branches Count', 'Annual Fee', 'Avg Package'];
    const rows = colleges.map(c => [
      `"${c.code || ''}"`,
      `"${c.name || ''}"`,
      `"${c.homeUniversity || ''}"`,
      `"${c.district || ''}"`,
      `"${c.city || ''}"`,
      c.isAutonomous ? 'Yes' : 'No',
      c.isTopPick ? 'Yes' : 'No',
      (c.branches || []).length,
      `"${c.annualFee || '-'}"`,
      `"${c.avgPackage || '-'}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Maharashtra_Colleges_Directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // =========================================================================
  // VIEW 1: DEDICATED FULL-PAGE VIEW FOR COLLEGE DETAILS & LIVE CUTOFF MATRIX
  // =========================================================================
  if (selectedCollege) {
    const branches = selectedCollege.branches || [];

    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        
        {/* Sticky Header / Action Bar */}
        <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 shadow-sm sticky top-16 z-10 backdrop-blur-md bg-card/95 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedCollege(null)}
              className="p-2 rounded-xl border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Directory</span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-primary text-white font-mono font-black text-xs">
                  {selectedCollege.code}
                </span>
                <h2 className="text-base sm:text-lg font-black text-foreground font-display truncate max-w-xl">
                  {selectedCollege.name}
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Editing Master Metadata & {branches.length} Engineering Disciplines Cutoffs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setDeleteCollegeTarget(selectedCollege)}
              className="px-3.5 py-2 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 text-xs font-bold cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4 inline mr-1" />
              <span>Delete College</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAllCollegeChanges}
              disabled={isSaving}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-black hover:bg-primary/90 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
              <span>{isSaving ? 'Saving Changes...' : 'Save All Changes'}</span>
            </button>
          </div>
        </div>

        {/* Success / Error Alerts */}
        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span className="font-semibold text-xs">{successMsg}</span>
            </div>
            <button onClick={() => setSuccessMsg('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
              <span className="font-semibold text-xs">{errorMsg}</span>
            </div>
            <button onClick={() => setErrorMsg('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* SECTION 1: MASTER COLLEGE DETAILS & PLACEMENT DATA */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              <span>Section 1: Institute Information & Placement Profile</span>
            </h3>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">DTE Institute Master Record</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            
            {/* DTE Code */}
            <div>
              <label className="block font-bold text-foreground mb-1">DTE College Code</label>
              <input
                type="text"
                value={selectedCollege.code || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, code: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background font-mono font-bold text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            {/* Short Name */}
            <div>
              <label className="block font-bold text-foreground mb-1">Short Name / Acronym</label>
              <input
                type="text"
                value={selectedCollege.shortName || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, shortName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground font-bold focus:outline-none focus:border-primary"
              />
            </div>

            {/* Home University */}
            <div>
              <label className="block font-bold text-foreground mb-1">Home University</label>
              <select
                value={selectedCollege.homeUniversity || 'SPPU'}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, homeUniversity: e.target.value, region: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground font-semibold focus:outline-none focus:border-primary"
              >
                {UNIVERSITIES.filter(u => u.code !== 'ALL').map(u => (
                  <option key={u.code} value={u.code}>{u.name}</option>
                ))}
              </select>
            </div>

            {/* City / District */}
            <div>
              <label className="block font-bold text-foreground mb-1">City / District</label>
              <input
                type="text"
                value={selectedCollege.district || selectedCollege.city || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, district: e.target.value, city: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-medium"
              />
            </div>

            {/* Full College Name (2 cols) */}
            <div className="sm:col-span-2">
              <label className="block font-bold text-foreground mb-1">Full Official College Name</label>
              <input
                type="text"
                value={selectedCollege.name || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-medium"
              />
            </div>

            {/* Annual Tuition Fee */}
            <div>
              <label className="block font-bold text-foreground mb-1">Annual Tuition Fee</label>
              <input
                type="text"
                value={selectedCollege.annualFee || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, annualFee: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            {/* Average Package */}
            <div>
              <label className="block font-bold text-foreground mb-1">Average Package</label>
              <input
                type="text"
                value={selectedCollege.avgPackage || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, avgPackage: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-emerald-600 dark:text-emerald-400 font-bold focus:outline-none focus:border-primary"
              />
            </div>

            {/* Highest Package */}
            <div>
              <label className="block font-bold text-foreground mb-1">Highest Package</label>
              <input
                type="text"
                value={selectedCollege.highestPackage || ''}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, highestPackage: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            {/* Institutional Tier */}
            <div>
              <label className="block font-bold text-foreground mb-1">Institutional Tier</label>
              <select
                value={selectedCollege.tier || 'Tier-2'}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, tier: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
              >
                <option value="Tier-1 Premier">Tier-1 Premier (VJTI, COEP, PICT, SPIT)</option>
                <option value="Tier-2 Autonomous">Tier-2 Autonomous (VIT, PCCOE, Walchand, DJ Sanghvi)</option>
                <option value="Tier-2">Tier-2 Standard</option>
                <option value="Tier-3">Tier-3 Emerging</option>
              </select>
            </div>

            {/* Star Rating */}
            <div>
              <label className="block font-bold text-foreground mb-1">Star Rating (1-5)</label>
              <input
                type="number"
                min="1"
                max="5"
                value={selectedCollege.stars || 4}
                onChange={(e) => setSelectedCollege({ ...selectedCollege, stars: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            {/* Status Toggles */}
            <div className="flex items-center gap-6 pt-5">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-foreground">
                <input
                  type="checkbox"
                  checked={Boolean(selectedCollege.isAutonomous)}
                  onChange={(e) => setSelectedCollege({ ...selectedCollege, isAutonomous: e.target.checked })}
                  className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
                />
                <span>Autonomous</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-500">
                <input
                  type="checkbox"
                  checked={Boolean(selectedCollege.isTopPick)}
                  onChange={(e) => setSelectedCollege({ ...selectedCollege, isTopPick: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500 border-border focus:ring-amber-500"
                />
                <span>Top Pick ⭐</span>
              </label>
            </div>
          </div>
        </div>

        {/* SECTION 2: ENGINEERING DISCIPLINES & LIVE CUTOFFS MATRIX */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
            <div>
              <h3 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <span>Section 2: Engineering Branches & Category Cutoff Percentiles ({branches.length} Disciplines)</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Directly edit any cutoff cell below. Changes will be saved simultaneously when you click "Save All Changes".
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddNewBranchInline}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Branch Choice</span>
            </button>
          </div>

          {branches.length === 0 ? (
            <div className="p-12 rounded-2xl border-2 border-dashed border-border bg-muted/20 text-center space-y-3">
              <Layers className="w-10 h-10 text-muted-foreground/40 mx-auto" />
              <h4 className="font-bold text-foreground text-sm">No engineering branches configured</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">Click "Add New Branch Choice" above to create the first discipline with choice code and round cutoffs.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {branches.map((b, bIdx) => {
                const cutoffs = b.cutoffs || {};

                return (
                  <div
                    key={b.choiceCode || bIdx}
                    className="p-5 rounded-2xl border border-border bg-background/80 hover:border-primary/50 transition-all space-y-4 shadow-sm"
                  >
                    {/* Branch Master Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-end">
                      
                      {/* Branch Name (4 cols) */}
                      <div className="md:col-span-4">
                        <label className="block font-bold text-foreground text-[11px] mb-1">
                          Branch #{bIdx + 1} Name *
                        </label>
                        <input
                          type="text"
                          value={b.name || ''}
                          onChange={(e) => handleUpdateBranchField(bIdx, 'name', e.target.value)}
                          className="w-full p-2 rounded-xl border border-border bg-card font-bold text-foreground text-xs focus:outline-none focus:border-primary"
                        />
                      </div>

                      {/* 9-Digit Choice Code (3 cols) */}
                      <div className="md:col-span-3">
                        <label className="block font-bold text-foreground text-[11px] mb-1">
                          9-Digit DTE Choice Code *
                        </label>
                        <input
                          type="text"
                          value={b.choiceCode || ''}
                          onChange={(e) => handleUpdateBranchField(bIdx, 'choiceCode', e.target.value)}
                          className="w-full p-2 rounded-xl border border-border bg-card font-mono font-bold text-primary text-xs focus:outline-none focus:border-primary"
                        />
                      </div>

                      {/* TFWS Choice Code (2 cols) */}
                      <div className="md:col-span-2">
                        <label className="block font-bold text-foreground text-[11px] mb-1">
                          TFWS Code
                        </label>
                        <input
                          type="text"
                          value={b.tfwsChoiceCode || ''}
                          onChange={(e) => handleUpdateBranchField(bIdx, 'tfwsChoiceCode', e.target.value)}
                          className="w-full p-2 rounded-xl border border-border bg-card font-mono text-muted-foreground text-xs focus:outline-none focus:border-primary"
                        />
                      </div>

                      {/* Intake (1.5 cols) */}
                      <div className="md:col-span-1.5">
                        <label className="block font-bold text-foreground text-[11px] mb-1">
                          Intake
                        </label>
                        <input
                          type="number"
                          value={b.intake || 60}
                          onChange={(e) => handleUpdateBranchField(bIdx, 'intake', Number(e.target.value))}
                          className="w-full p-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs focus:outline-none focus:border-primary"
                        />
                      </div>

                      {/* Delete Branch Action (1.5 cols) */}
                      <div className="md:col-span-1.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setDeleteBranchIndex(bIdx)}
                          className="px-3 py-2 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 text-xs font-bold cursor-pointer transition-colors w-full flex items-center justify-center gap-1"
                          title="Delete this branch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Interactive Live Cutoff Table */}
                    <div className="overflow-x-auto rounded-xl border border-border/80 bg-card">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/70 text-muted-foreground font-extrabold uppercase tracking-wider text-[10px] border-b border-border">
                          <tr>
                            <th className="py-2.5 px-3 w-28">Category</th>
                            <th className="py-2.5 px-3 text-center">Round 1 (R1 %)</th>
                            <th className="py-2.5 px-3 text-center">Round 2 (R2 %)</th>
                            <th className="py-2.5 px-3 text-center">Round 3 (R3 %)</th>
                            <th className="py-2.5 px-3 text-center">Spot / Institutional (%)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                          {[
                            // General Quotas
                            { key: 'OPEN', label: 'GOPEN (Open General)', color: 'text-primary font-black' },
                            { key: 'OBC', label: 'GOBC (OBC General)', color: 'text-foreground font-bold' },
                            { key: 'EWS', label: 'EWS (Economically Weaker)', color: 'text-foreground font-bold' },
                            { key: 'TFWS', label: 'TFWS (100% Fee Waiver)', color: 'text-accent font-black' },
                            { key: 'SEBC', label: 'GSEBC (Socially Back)', color: 'text-foreground font-bold' },
                            { key: 'VJ_DT', label: 'GVJ (VJ/DT General)', color: 'text-foreground font-bold' },
                            { key: 'NT1', label: 'GNT1 (NT-B General)', color: 'text-foreground font-bold' },
                            { key: 'NT2', label: 'GNT2 (NT-C General)', color: 'text-foreground font-bold' },
                            { key: 'NT3', label: 'GNT3 (NT-D General)', color: 'text-foreground font-bold' },
                            { key: 'SC', label: 'GSC (SC General)', color: 'text-foreground font-bold' },
                            { key: 'ST', label: 'GST (ST General)', color: 'text-foreground font-bold' },
                            { key: 'AI', label: 'AI Quota (JEE Main)', color: 'text-emerald-600 dark:text-emerald-400 font-bold' },

                            // Ladies Quotas
                            { key: 'OPEN_L', label: 'LOPEN (Ladies Open)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'OBC_L', label: 'LOBC (Ladies OBC)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'SEBC_L', label: 'LSEBC (Ladies SEBC)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'SC_L', label: 'LSC (Ladies SC)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'ST_L', label: 'LST (Ladies ST)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'VJ_DT_L', label: 'LVJ (Ladies VJ/DT)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'NT1_L', label: 'LNT1 (Ladies NT-B)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'NT2_L', label: 'LNT2 (Ladies NT-C)', color: 'text-pink-600 dark:text-pink-400 font-bold' },
                            { key: 'NT3_L', label: 'LNT3 (Ladies NT-D)', color: 'text-pink-600 dark:text-pink-400 font-bold' },

                            // Special Quotas
                            { key: 'PWD', label: 'PWD (Divyangjan)', color: 'text-amber-600 dark:text-amber-400 font-bold' },
                            { key: 'DEF', label: 'DEF (Defence Quota)', color: 'text-sky-600 dark:text-sky-400 font-bold' },
                            { key: 'ORPHAN', label: 'ORPHAN (Anath 1%)', color: 'text-violet-600 dark:text-violet-400 font-bold' }
                          ].map(cat => {
                            const catData = cutoffs[cat.key];
                            const getRound = (rKey) => {
                              if (catData === undefined || catData === null) return '';
                              if (typeof catData === 'number') return rKey === 'r1' ? catData : '';
                              if (typeof catData === 'object') {
                                const v = catData[rKey];
                                return (v !== undefined && v !== '-' && typeof v !== 'object') ? v : '';
                              }
                              return '';
                            };
                            const r1Val = getRound('r1');
                            const r2Val = getRound('r2');
                            const r3Val = getRound('r3');
                            const spotVal = getRound('spot') || getRound('r4');

                            return (
                              <tr key={cat.key} className="hover:bg-muted/20 transition-colors">
                                <td className={`py-2 px-3 font-bold ${cat.color}`}>
                                  {cat.label}
                                </td>

                                {/* R1 Input */}
                                <td className="py-1.5 px-2.5 text-center">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={r1Val}
                                    onChange={(e) => handleUpdateCutoffValue(bIdx, cat.key, 'r1', e.target.value)}
                                    className="w-24 px-2 py-1 rounded-lg border border-border bg-background text-center font-mono font-bold text-xs text-primary focus:outline-none focus:border-primary"
                                  />
                                </td>

                                {/* R2 Input */}
                                <td className="py-1.5 px-2.5 text-center">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={r2Val}
                                    onChange={(e) => handleUpdateCutoffValue(bIdx, cat.key, 'r2', e.target.value)}
                                    className="w-24 px-2 py-1 rounded-lg border border-border bg-background text-center font-mono text-xs text-foreground focus:outline-none focus:border-primary"
                                  />
                                </td>

                                {/* R3 Input */}
                                <td className="py-1.5 px-2.5 text-center">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={r3Val}
                                    onChange={(e) => handleUpdateCutoffValue(bIdx, cat.key, 'r3', e.target.value)}
                                    className="w-24 px-2 py-1 rounded-lg border border-border bg-background text-center font-mono text-xs text-foreground focus:outline-none focus:border-primary"
                                  />
                                </td>

                                {/* Spot Input */}
                                <td className="py-1.5 px-2.5 text-center">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={spotVal}
                                    onChange={(e) => handleUpdateCutoffValue(bIdx, cat.key, 'spot', e.target.value)}
                                    className="w-24 px-2 py-1 rounded-lg border border-border bg-background text-center font-mono text-xs text-muted-foreground focus:outline-none focus:border-primary"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delete Branch Confirmation Modal */}
        {deleteBranchIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="bg-card rounded-2xl border border-destructive/40 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="w-6 h-6 shrink-0" />
                <h3 className="text-base font-black font-display">Delete Engineering Branch</h3>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Are you sure you want to remove{' '}
                <strong className="text-foreground">{branches[deleteBranchIndex]?.name} ({branches[deleteBranchIndex]?.choiceCode})</strong>?
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteBranchIndex(null)}
                  className="px-4 py-2 rounded-xl border border-border hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveBranchInline(deleteBranchIndex)}
                  className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-black hover:bg-destructive/90 cursor-pointer shadow-xs"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // =========================================================================
  // VIEW 2: MASTER COLLEGES DIRECTORY TABLE & FILTER VIEW
  // =========================================================================
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast Notifications */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span className="font-semibold text-xs">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
            <span className="font-semibold text-xs">{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner & Quick Metrics */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black font-display tracking-tight text-foreground">
                Maharashtra Colleges Directory & Cutoff Hub
              </h2>
              <p className="text-xs text-muted-foreground">
                Select any college to view and edit its metadata, branch disciplines, and live round cutoffs on a dedicated page.
              </p>
            </div>
          </div>
        </div>

        {/* Global Directory Actions */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-card text-xs font-bold hover:bg-muted hover:text-foreground transition-all cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-muted-foreground" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-black hover:bg-primary/90 transition-all cursor-pointer shadow-sm hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add New College</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          {/* Search Bar (4 cols) */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by Code (e.g. 6271), College Name, City..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2 rounded-xl border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-2xs"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white text-[11px] font-bold transition-all cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* University Dropdown (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={selectedUniversity}
              onChange={(e) => {
                setSelectedUniversity(e.target.value);
                setSelectedDistrict('all');
              }}
              className="w-full py-2 px-3 rounded-xl border border-border bg-background text-xs font-semibold text-foreground focus:outline-none focus:border-primary shadow-2xs cursor-pointer"
            >
              <option value="all">🏛️ All Universities (Statewide)</option>
              {UNIVERSITIES.filter(u => u.code !== 'ALL').map(u => (
                <option key={u.code} value={u.code}>
                  {u.code} - {u.name.split('(')[0]}
                </option>
              ))}
            </select>
          </div>

          {/* District Dropdown (2 cols) */}
          <div className="md:col-span-2">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-border bg-background text-xs font-semibold text-foreground focus:outline-none focus:border-primary shadow-2xs cursor-pointer"
            >
              <option value="all">📍 All Districts</option>
              {availableDistricts.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Autonomous Filter (1.5 cols) */}
          <div className="md:col-span-1.5">
            <select
              value={filterAutonomous}
              onChange={(e) => setFilterAutonomous(e.target.value)}
              className="w-full py-2 px-2.5 rounded-xl border border-border bg-background text-xs font-semibold text-foreground focus:outline-none focus:border-primary shadow-2xs cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="true">Autonomous</option>
              <option value="false">Affiliated</option>
            </select>
          </div>

          {/* Top Pick Filter (1.5 cols) */}
          <div className="md:col-span-1.5">
            <select
              value={filterTopPick}
              onChange={(e) => setFilterTopPick(e.target.value)}
              className="w-full py-2 px-2.5 rounded-xl border border-border bg-background text-xs font-semibold text-foreground focus:outline-none focus:border-primary shadow-2xs cursor-pointer"
            >
              <option value="all">Picks: All</option>
              <option value="true">⭐ Top Picks</option>
              <option value="false">Standard</option>
            </select>
          </div>
        </div>

        {/* Quick Active Filter Pills & Results Count */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">{pagination.total} colleges found</span>
            {selectedUniversity !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                Uni: {selectedUniversity}
              </span>
            )}
            {selectedDistrict !== 'all' && (
              <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-bold">
                District: {selectedDistrict}
              </span>
            )}
          </div>

          <button
            onClick={() => fetchCollegesList(pagination.page)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-semibold cursor-pointer text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Colleges Grid / Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm font-semibold">Loading Maharashtra Colleges Database...</p>
          </div>
        ) : colleges.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-muted-foreground text-center">
            <Building2 className="w-12 h-12 text-muted-foreground/40 stroke-1" />
            <h3 className="font-bold text-base text-foreground">No colleges match your filter</h3>
            <p className="text-xs max-w-md">Try clearing some filters or searching with a different college code or name.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/60 text-muted-foreground font-extrabold uppercase tracking-wider text-[10px] border-b border-border">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">Top Pick</th>
                  <th className="py-3 px-4 w-24">DTE Code</th>
                  <th className="py-3 px-4 min-w-[280px]">College Name & Status</th>
                  <th className="py-3 px-4">University & District</th>
                  <th className="py-3 px-4 text-center">Branches</th>
                  <th className="py-3 px-4">Fees & Package</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {colleges.map((c) => {
                  const branchCount = (c.branches || []).length;

                  return (
                    <tr
                      key={c.code}
                      onClick={() => handleNavigateToCollegeDetails(c)}
                      className="hover:bg-muted/40 transition-colors cursor-pointer group"
                    >
                      {/* Top Pick Star */}
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => handleToggleTopPick(c, e)}
                          title={c.isTopPick ? 'Featured Top Pick (Click to toggle)' : 'Mark as Top Pick'}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            c.isTopPick
                              ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20'
                              : 'text-muted-foreground/40 hover:text-amber-500 hover:bg-muted'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${c.isTopPick ? 'fill-amber-500' : ''}`} />
                        </button>
                      </td>

                      {/* DTE Code */}
                      <td className="py-3 px-4 font-mono font-bold text-foreground">
                        <span className="px-2 py-1 rounded-lg bg-muted border border-border text-[11px]">
                          {c.code}
                        </span>
                      </td>

                      {/* College Name & Badges */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-foreground text-xs group-hover:text-primary transition-colors flex items-center gap-1.5">
                          <span>{c.name}</span>
                          {c.isAutonomous && (
                            <span className="px-1.5 py-0.2 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[9px] font-black shrink-0">
                              Autonomous
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                          <span>{c.shortName || c.name}</span>
                          {c.tier && <span className="font-semibold text-accent">• {c.tier}</span>}
                        </div>
                      </td>

                      {/* University & District */}
                      <td className="py-3 px-4 text-muted-foreground">
                        <div className="font-semibold text-foreground">{c.homeUniversity || 'SPPU'}</div>
                        <div className="text-[11px] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted-foreground" />
                          <span>{c.district || c.city || 'Maharashtra'}</span>
                        </div>
                      </td>

                      {/* Branches Count */}
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-black text-xs">
                          {branchCount} Branches
                        </span>
                      </td>

                      {/* Fees & Package */}
                      <td className="py-3 px-4 text-muted-foreground text-[11px]">
                        <div>Fee: <span className="font-semibold text-foreground">{c.annualFee || '-'}</span></div>
                        <div>Avg: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{c.avgPackage || '-'}</span></div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right space-x-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleNavigateToCollegeDetails(c)}
                          className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>Manage Details & Cutoffs</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteCollegeTarget(c);
                          }}
                          title="Delete College"
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer inline-flex"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <div>
            Showing Page <span className="font-bold text-foreground">{pagination.page}</span> of{' '}
            <span className="font-bold text-foreground">{pagination.totalPages || 1}</span> ({pagination.total} Colleges)
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1 || isLoading}
              onClick={() => fetchCollegesList(pagination.page - 1)}
              className="px-3 py-1.5 rounded-lg border border-border bg-card font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages || isLoading}
              onClick={() => fetchCollegesList(pagination.page + 1)}
              className="px-3 py-1.5 rounded-lg border border-border bg-card font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================== */}
      {/* ADD NEW COLLEGE MODAL */}
      {/* ==================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card rounded-2xl border border-border shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-black text-foreground font-display">
                Add New Maharashtra Engineering College
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewCollege} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* DTE Code */}
                <div>
                  <label className="block font-bold text-foreground mb-1">DTE College Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 6271"
                    value={newCollegeData.code}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, code: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background font-mono font-bold text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Short Name */}
                <div>
                  <label className="block font-bold text-foreground mb-1">Short Name / Acronym</label>
                  <input
                    type="text"
                    placeholder="e.g. PICT Pune"
                    value={newCollegeData.shortName}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, shortName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-bold"
                  />
                </div>

                {/* Full College Name */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-foreground mb-1">Full Official College Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune Institute of Computer Technology, Dhankawadi, Pune"
                    value={newCollegeData.name}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-medium"
                  />
                </div>

                {/* Home University */}
                <div>
                  <label className="block font-bold text-foreground mb-1">Home University *</label>
                  <select
                    value={newCollegeData.homeUniversity}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, homeUniversity: e.target.value, region: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-semibold"
                  >
                    {UNIVERSITIES.filter(u => u.code !== 'ALL').map(u => (
                      <option key={u.code} value={u.code}>{u.name}</option>
                    ))}
                  </select>
                </div>

                {/* City & District */}
                <div>
                  <label className="block font-bold text-foreground mb-1">City / District *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune"
                    value={newCollegeData.city}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, city: e.target.value, district: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary font-medium"
                  />
                </div>

                {/* Fees */}
                <div>
                  <label className="block font-bold text-foreground mb-1">Annual Tuition Fee</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹1,45,000"
                    value={newCollegeData.annualFee}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, annualFee: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Average Package */}
                <div>
                  <label className="block font-bold text-foreground mb-1">Average Placement Package</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹8.5 LPA"
                    value={newCollegeData.avgPackage}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, avgPackage: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-4 pt-2 border-t border-border">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={newCollegeData.isAutonomous}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, isAutonomous: e.target.checked })}
                    className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Autonomous Status</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-500">
                  <input
                    type="checkbox"
                    checked={newCollegeData.isTopPick}
                    onChange={(e) => setNewCollegeData({ ...newCollegeData, isTopPick: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 border-border focus:ring-amber-500"
                  />
                  <span>Featured Regional Top Pick ⭐</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-border hover:bg-muted font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-white font-black hover:bg-primary/90 cursor-pointer shadow-sm"
                >
                  Create College
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* DELETE COLLEGE CONFIRMATION MODAL */}
      {/* ==================================================== */}
      {deleteCollegeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card rounded-2xl border border-destructive/40 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-destructive">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-black font-display">Delete College Record</h3>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-foreground">{deleteCollegeTarget.code} - {deleteCollegeTarget.name}</strong>? All associated engineering branch choice codes and cutoffs will be permanently erased.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCollegeTarget(null)}
                className="px-4 py-2 rounded-xl border border-border hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCollege}
                className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-black hover:bg-destructive/90 cursor-pointer shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
