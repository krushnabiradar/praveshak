import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Database,
  FolderSync,
  Search,
  Filter
} from 'lucide-react';
import { adminAPI } from '../../api/apiClient';

const ALL_CATEGORY_META = [
  // Primary General Quotas
  { key: 'OPEN', label: 'GOPEN (Open General)', group: 'general', color: 'text-primary border-primary/30 bg-primary/5' },
  { key: 'OBC', label: 'GOBC (OBC General)', group: 'general', color: 'text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/5' },
  { key: 'EWS', label: 'EWS (Economically Weaker)', group: 'general', color: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5' },
  { key: 'TFWS', label: 'TFWS (100% Tuition Waiver)', group: 'general', color: 'text-purple-600 dark:text-purple-400 border-purple-500/30 bg-purple-500/5' },
  { key: 'SEBC', label: 'GSEBC (Socially Back)', group: 'general', color: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5' },
  { key: 'VJ_DT', label: 'GVJ (VJ/DT General)', group: 'general', color: 'text-cyan-600 dark:text-cyan-400 border-cyan-500/30 bg-cyan-500/5' },
  { key: 'NT1', label: 'GNT1 (NT-B General)', group: 'general', color: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/30 bg-indigo-500/5' },
  { key: 'NT2', label: 'GNT2 (NT-C General)', group: 'general', color: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/30 bg-indigo-500/5' },
  { key: 'NT3', label: 'GNT3 (NT-D General)', group: 'general', color: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/30 bg-indigo-500/5' },
  { key: 'SC', label: 'GSC (SC General)', group: 'general', color: 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/5' },
  { key: 'ST', label: 'GST (ST General)', group: 'general', color: 'text-orange-600 dark:text-orange-400 border-orange-500/30 bg-orange-500/5' },
  { key: 'AI', label: 'AI (JEE Main Quota)', group: 'general', color: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5' },

  // Ladies Quotas (L)
  { key: 'OPEN_L', label: 'LOPEN (Ladies Open)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'OBC_L', label: 'LOBC (Ladies OBC)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'SEBC_L', label: 'LSEBC (Ladies SEBC)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'SC_L', label: 'LSC (Ladies SC)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'ST_L', label: 'LST (Ladies ST)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'VJ_DT_L', label: 'LVJ (Ladies VJ/DT)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'NT1_L', label: 'LNT1 (Ladies NT-B)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'NT2_L', label: 'LNT2 (Ladies NT-C)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },
  { key: 'NT3_L', label: 'LNT3 (Ladies NT-D)', group: 'ladies', color: 'text-pink-600 dark:text-pink-400 border-pink-500/30 bg-pink-500/5' },

  // Special Reservation Quotas
  { key: 'PWD', label: 'PWD (Divyangjan)', group: 'special', color: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5' },
  { key: 'DEF', label: 'DEF (Defence Quota)', group: 'special', color: 'text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/5' },
  { key: 'ORPHAN', label: 'ORPHAN (Anath 1%)', group: 'special', color: 'text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/5' },
  { key: 'MI', label: 'MI (Minority 51%)', group: 'special', color: 'text-teal-600 dark:text-teal-400 border-teal-500/30 bg-teal-500/5' }
];

export default function PdfParserPreviewModal({
  previewData,
  onClose,
  onCommitSuccess
}) {
  const [isCommitting, setIsCommitting] = useState(false);
  const [commitError, setCommitError] = useState('');
  const [selectedInstituteIndex, setSelectedInstituteIndex] = useState(0);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryGroupFilter, setCategoryGroupFilter] = useState('all'); // 'all' | 'general' | 'ladies' | 'special'

  if (!previewData) return null;

  const { file = {}, preview = {} } = previewData;
  const institutes = preview.institutes || [];
  const accuracyScore = preview.accuracyScore !== undefined ? preview.accuracyScore : 99;
  const totalPages = preview.totalPages || 1;
  const institutesCount = preview.institutesCount !== undefined ? preview.institutesCount : institutes.length;
  const totalBranchesCount = preview.totalBranchesCount || 0;
  const academicYear = file.academicYear || '2026-27';
  const pdfType = file.pdfType || 'CAP1';
  const examType = file.examType || 'mht_cet';

  const filteredInstitutes = institutes.filter(inst => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      inst.code?.toLowerCase().includes(q) ||
      inst.name?.toLowerCase().includes(q) ||
      inst.city?.toLowerCase().includes(q)
    );
  });

  const currentInstitute = filteredInstitutes[selectedInstituteIndex] || institutes[0] || null;

  // Filter categories to display based on active group tab
  const displayedCategories = ALL_CATEGORY_META.filter(cat => {
    if (categoryGroupFilter === 'all') return true;
    return cat.group === categoryGroupFilter;
  });

  const handleCommitToDatabase = async () => {
    setIsCommitting(true);
    setCommitError('');
    try {
      const payload = {
        filePath: file.filePath,
        filename: file.filename,
        originalName: file.originalName,
        academicYear: file.academicYear || '2025-26',
        pdfType: file.pdfType || 'CAP1',
        roundKey: file.roundKey || 'r1',
        examType: file.examType || 'mht_cet',
        title: file.title || `${file.pdfType} Official Cutoff PDF`
      };

      const res = await adminAPI.commitPdf(payload);
      if (res.success) {
        if (onCommitSuccess) {
          onCommitSuccess(res);
        }
        onClose();
      } else {
        setCommitError(res.message || 'Failed to commit PDF data to database.');
      }
    } catch (err) {
      console.error('Error committing PDF:', err);
      setCommitError(err.response?.data?.message || 'Error synchronizing PDF data to MongoDB.');
    } finally {
      setIsCommitting(false);
    }
  };

  const previewUrl = file?.fileUrl 
    ? (file.fileUrl.startsWith('http') ? file.fileUrl : `/uploads/${file.fileUrl.split(/[/\\]/).pop()}`)
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-card w-full max-w-7xl h-[92vh] rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3 bg-muted/40 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-foreground text-sm truncate">
                  OpenDataLoader PDF Parser & Multi-Category Extraction Inspector
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                  accuracyScore >= 80 
                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                    : accuracyScore >= 50 
                    ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' 
                    : 'bg-primary/10 text-primary border-primary/20'
                }`}>
                  {accuracyScore}% Geometry Matched
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                {file.originalName || file.filename} • AY {academicYear} • {pdfType} ({examType?.toUpperCase()})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-3 text-xs bg-card px-3 py-1.5 rounded-xl border border-border">
              <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                📄 <strong className="text-foreground">{totalPages}</strong> Total Pages
              </span>
              <span className="w-px h-3 bg-border" />
              <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                🏛️ <strong className="text-foreground">{institutesCount}</strong> Institutes Detected
              </span>
              <span className="w-px h-3 bg-border" />
              <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                📊 <strong className="text-foreground">{totalBranchesCount}</strong> Choice Codes
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {commitError && (
          <div className="p-3 bg-destructive/10 border-b border-destructive/20 text-destructive text-xs font-semibold flex items-center justify-between gap-2 px-5">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{commitError}</span>
            </div>
            <button onClick={() => setCommitError('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Split Screen Workspace */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 divide-y md:divide-y-0 md:divide-x divide-border">
          
          {/* LEFT PANE: PDF Document Viewer */}
          <div className="w-full md:w-1/2 flex flex-col bg-muted/20 min-h-0">
            <div className="p-3 border-b border-border bg-card/60 flex items-center justify-between text-xs font-bold text-muted-foreground shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-foreground">Official PDF Document Stream</span>
              </div>
              
              {previewUrl && (
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline text-[11px]"
                >
                  <span>Open Full PDF</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="flex-1 relative bg-slate-900/10 min-h-0">
              {previewUrl ? (
                <iframe
                  src={`${previewUrl}#toolbar=1`}
                  className="w-full h-full border-0"
                  title="PDF Stream Preview"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground text-xs">
                  <FileText className="w-12 h-12 text-muted-foreground/40 mb-2" />
                  <p>PDF Stream is ready for processing.</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANE: Structured Data Inspector */}
          <div className="w-full md:w-1/2 flex flex-col bg-card min-h-0">
            
            {/* Toolbar: Category Filter Tabs & Institute Search */}
            <div className="p-3 border-b border-border bg-card flex flex-col gap-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold">
                  <button
                    onClick={() => setCategoryGroupFilter('all')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      categoryGroupFilter === 'all'
                        ? 'bg-primary text-white shadow-2xs'
                        : 'bg-muted/70 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    All 24 Quotas
                  </button>
                  <button
                    onClick={() => setCategoryGroupFilter('general')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      categoryGroupFilter === 'general'
                        ? 'bg-primary text-white shadow-2xs'
                        : 'bg-muted/70 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    General Quotas
                  </button>
                  <button
                    onClick={() => setCategoryGroupFilter('ladies')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      categoryGroupFilter === 'ladies'
                        ? 'bg-pink-600 text-white shadow-2xs'
                        : 'bg-muted/70 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Ladies Quotas (L)
                  </button>
                  <button
                    onClick={() => setCategoryGroupFilter('special')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      categoryGroupFilter === 'special'
                        ? 'bg-amber-600 text-white shadow-2xs'
                        : 'bg-muted/70 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    PWD / DEF / Orphan
                  </button>
                </div>

                {/* Search within Extracted Institutes */}
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search institute..."
                    value={searchFilter}
                    onChange={(e) => {
                      setSearchFilter(e.target.value);
                      setSelectedInstituteIndex(0);
                    }}
                    className="pl-7 pr-2.5 py-1 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-primary w-36 sm:w-44"
                  />
                </div>
              </div>
            </div>

            {/* Extracted Institutes Selector & Detail Area */}
            <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-5 space-y-4">
              
              {/* Institutes Horizontal / Pill Selector */}
              <div className="space-y-1.5 shrink-0">
                <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                  <span className="uppercase tracking-wider">Detected Institutes ({filteredInstitutes.length})</span>
                  <span>Click to view branches & all cutoffs</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {filteredInstitutes.map((inst, idx) => {
                    const isSelected = (currentInstitute?.code === inst.code);
                    return (
                      <button
                        key={inst.code || idx}
                        onClick={() => setSelectedInstituteIndex(idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                          isSelected
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-muted/60 border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                      >
                        <span className="font-mono">{inst.code}</span>
                        <span className="truncate max-w-30">{inst.shortName || inst.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Current Selected Institute Details & Branches */}
              {currentInstitute ? (
                <div className="space-y-4 pt-2 border-t border-border">
                  
                  {/* Institute Header Card */}
                  <div className="p-4 rounded-2xl bg-muted/30 border border-border space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-primary text-white font-mono font-black text-xs">
                        {currentInstitute.code}
                      </span>
                      <h4 className="font-black text-foreground text-sm font-display truncate">
                        {currentInstitute.name}
                      </h4>
                    </div>
                    <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-3">
                      <span>🏛️ {currentInstitute.homeUniversity}</span>
                      <span>📍 {currentInstitute.city}</span>
                      <span className="font-semibold text-primary">📑 {(currentInstitute.branches || []).length} Disciplines Extracted</span>
                    </div>
                  </div>

                  {/* Branches & Extracted Cutoffs */}
                  <div className="space-y-3.5">
                    {(currentInstitute.branches || []).map((b, bIdx) => {
                      const cutoffs = b.cutoffs || {};

                      // Safe value extractor that supports base keys & H/S/O variants
                      const getCutoffVal = (catKey) => {
                        const raw = cutoffs[catKey] ?? cutoffs[`${catKey}_S`] ?? cutoffs[`${catKey}_H`] ?? cutoffs[`${catKey}_O`];
                        if (raw === undefined || raw === null) return null;
                        if (typeof raw === 'number') return raw;
                        if (typeof raw === 'string' && raw !== '-' && raw.trim() !== '') {
                          const n = parseFloat(raw);
                          return isNaN(n) ? raw : n;
                        }
                        if (typeof raw === 'object') {
                          const rVal = raw.r1 ?? raw.r2 ?? raw.r3 ?? raw.r4 ?? raw.spot;
                          if (typeof rVal === 'number') return rVal;
                          if (typeof rVal === 'string' && rVal !== '-') {
                            const n = parseFloat(rVal);
                            return isNaN(n) ? rVal : n;
                          }
                        }
                        return null;
                      };

                      // Find all categories that actually have values for this branch
                      const activeCategories = displayedCategories.filter(cat => {
                        return getCutoffVal(cat.key) !== null;
                      });

                      const listToRender = activeCategories.length > 0 ? activeCategories : displayedCategories.slice(0, 8);

                      return (
                        <div
                          key={b.choiceCode || bIdx}
                          className="p-4 rounded-2xl border border-border bg-card space-y-3 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                {b.choiceCode}
                              </span>
                              <span className="font-bold text-foreground text-xs">
                                {b.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-muted-foreground font-semibold">
                              {activeCategories.length} Cutoffs Found
                            </span>
                          </div>

                          {/* Complete Cutoff Badges Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
                            {listToRender.map(cat => {
                              const val = getCutoffVal(cat.key);
                              const hasValue = val !== null;

                              return (
                                <div
                                  key={cat.key}
                                  className={`p-2 rounded-xl border transition-all ${
                                    hasValue
                                      ? cat.color
                                      : 'border-border/40 bg-muted/20 opacity-40'
                                  }`}
                                >
                                  <div className="text-[10px] font-extrabold truncate">{cat.label}</div>
                                  <div className="font-mono font-black text-xs mt-0.5">
                                    {typeof val === 'number' ? `${val.toFixed(2)}%` : (val ? String(val) : '-')}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  No institute selected. Select an institute from above.
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Modal Footer / Commit Bar */}
        <div className="px-6 py-3.5 border-t border-border bg-muted/40 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Ready to apply {preview.institutesCount} institutes and all multi-category cutoff percentiles to live MongoDB.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isCommitting}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-border hover:bg-muted font-bold text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Discard & Close
            </button>

            <button
              type="button"
              onClick={handleCommitToDatabase}
              disabled={isCommitting}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-primary text-white font-black text-xs hover:bg-primary/90 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <FolderSync className={`w-4 h-4 ${isCommitting ? 'animate-spin' : ''}`} />
              <span>{isCommitting ? 'Writing to MongoDB...' : '⚡ Commit & Sync All to Database'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
