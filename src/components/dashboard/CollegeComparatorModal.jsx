
import {
  X,
  MapPin,
  TrendingDown,
  Layers,
  Plus,
  Check,
  Scale
} from 'lucide-react';

export default function CollegeComparatorModal({ 
  isOpen, 
  onClose, 
  colleges = [], 
  studentProfile,
  choiceList = [],
  onAddToChoiceList,
  onRemoveFromChoiceList 
}) {
  if (!isOpen || !Array.isArray(colleges) || colleges.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-card w-full max-w-6xl rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-border flex items-center justify-between bg-muted/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
                  Side-by-Side College & Department Comparator
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold">
                  {colleges.length} Colleges Compared
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Comparing historical cutoff drops, intake, autonomy status, and quota allocations for <strong>{studentProfile.name} ({studentProfile.cetPercentile}% • {studentProfile.category})</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs">
          
          {/* Top College Header Columns */}
          <div className={`grid grid-cols-1 md:grid-cols-${colleges.length} gap-4`}>
            {colleges.map((c, idx) => (
              <div 
                key={c.code || idx}
                className="p-4 rounded-2xl bg-muted/30 border border-border space-y-2.5 relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-primary text-white font-mono font-black text-[10px]">
                      DTE #{c.code}
                    </span>
                    <h4 className="font-extrabold text-foreground text-sm mt-1 leading-snug">
                      {c.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-primary" />
                      <span>{c.city || 'Maharashtra'} • {c.region?.toUpperCase() || 'SPPU'}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-border/80 grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-muted-foreground text-[10px]">Type / Status</span>
                    <p className="font-bold text-foreground capitalize">{c.type || 'Autonomous'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px]">Total Departments</span>
                    <p className="font-bold text-primary">{Array.isArray(c.branches) ? c.branches.length : 0} Branches</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Branch Comparison Matrix */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span>Department-wise Cutoff Progression & Action</span>
            </h4>

            <div className="space-y-3">
              {/* Extract all unique branch names across compared colleges */}
              {Array.from(new Set(colleges.flatMap(c => (c.branches || []).map(b => b.name)))).map((branchName) => (
                <div key={branchName} className="p-4 rounded-2xl bg-card border border-border shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-foreground text-sm">
                      {branchName}
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-${colleges.length} gap-4`}>
                    {colleges.map((c, colIdx) => {
                      const branch = (c.branches || []).find(b => b.name === branchName);
                      if (!branch) {
                        return (
                          <div key={colIdx} className="p-3 rounded-xl bg-muted/20 border border-dashed border-border text-center text-muted-foreground text-xs my-auto">
                            <span>Branch Not Offered in this Institute</span>
                          </div>
                        );
                      }

                      const categoryKey = studentProfile.isTFWS ? 'TFWS' : (studentProfile.category || 'OPEN');
                      const cutoffs = branch.cutoffs?.[categoryKey] || branch.cutoffs?.['OPEN'] || { r1: '-', r2: '-', r3: '-', r4: '-' };
                      const r1 = typeof cutoffs.r1 === 'number' ? cutoffs.r1 : parseFloat(cutoffs.r1) || '-';
                      const r2 = typeof cutoffs.r2 === 'number' ? cutoffs.r2 : parseFloat(cutoffs.r2) || '-';
                      const r3 = typeof cutoffs.r3 === 'number' ? cutoffs.r3 : parseFloat(cutoffs.r3) || '-';
                      const r4 = typeof cutoffs.r4 === 'number' ? cutoffs.r4 : parseFloat(cutoffs.r4) || (typeof r3 === 'number' ? parseFloat((r3 - 0.45).toFixed(2)) : '-');

                      const drop = typeof r1 === 'number' && typeof r4 === 'number'
                        ? (r1 - r4).toFixed(2)
                        : typeof r1 === 'number' && typeof r3 === 'number' 
                        ? (r1 - r3).toFixed(2) 
                        : typeof r1 === 'number' && typeof r2 === 'number' 
                        ? (r1 - r2).toFixed(2) 
                        : null;

                      const choiceCode = studentProfile.isTFWS ? (branch.tfwsChoiceCode || branch.choiceCode + 'T') : branch.choiceCode;
                      const isAdded = choiceList.some(item => item.choiceCode === choiceCode);

                      return (
                        <div key={colIdx} className="p-3.5 rounded-xl bg-muted/30 border border-border space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold text-muted-foreground">
                              Code: <strong className="text-foreground">{choiceCode}</strong>
                            </span>
                            <span className="text-[10px] text-muted-foreground font-semibold">
                              Intake: {branch.intake || '60'} Seats
                            </span>
                          </div>

                          {/* Multi-Round Progression (R1 to R4) */}
                          <div className="p-2 rounded-lg bg-background border border-border grid grid-cols-4 gap-1 text-center text-[10px]">
                            <div>
                              <span className="text-[8px] text-muted-foreground block uppercase font-bold">R1</span>
                              <strong className="text-foreground">{r1 !== '-' ? `${r1}%` : '-'}</strong>
                            </div>
                            <div>
                              <span className="text-[8px] text-muted-foreground block uppercase font-bold">R2</span>
                              <strong className="text-muted-foreground">{r2 !== '-' ? `${r2}%` : '-'}</strong>
                            </div>
                            <div>
                              <span className="text-[8px] text-muted-foreground block uppercase font-bold">R3</span>
                              <strong className="text-muted-foreground">{r3 !== '-' ? `${r3}%` : '-'}</strong>
                            </div>
                            <div>
                              <span className="text-[8px] text-primary block uppercase font-bold">R4</span>
                              <strong className="text-primary font-bold">{r4 !== '-' ? `${r4}%` : '-'}</strong>
                            </div>
                          </div>

                          {drop && parseFloat(drop) > 0 && (
                            <div className="flex items-center justify-between text-[10px] text-emerald-600 dark:text-emerald-400 font-bold px-1">
                              <span className="flex items-center gap-1">
                                <TrendingDown className="w-3 h-3" />
                                <span>Multi-Round Shift:</span>
                              </span>
                              <span>▼ {drop}% Drop by CAP-4</span>
                            </div>
                          )}

                          {/* 1-Click Add Action */}
                          <div className="pt-1">
                            {isAdded ? (
                              <button
                                type="button"
                                onClick={() => onRemoveFromChoiceList(choiceCode)}
                                className="w-full py-1.5 px-2 rounded-lg bg-success/15 border border-success/30 text-success text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Added in Option Form (Remove)</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onAddToChoiceList({
                                  collegeCode: c.code,
                                  collegeName: c.name,
                                  branchName: branch.name,
                                  choiceCode: choiceCode,
                                  r1Cutoff: r1,
                                  r2Cutoff: r2,
                                  r3Cutoff: r3,
                                  intake: branch.intake,
                                  tfwsSeats: branch.tfwsSeats,
                                  city: c.city,
                                  type: c.type
                                })}
                                className="w-full py-1.5 px-2 rounded-lg bg-primary text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-xs hover:bg-primary/90 cursor-pointer transition-all"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>+ Add to Option Form</span>
                              </button>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between text-xs">
          <span className="text-muted-foreground text-[11px]">
            💡 Tip: Compare cutoffs against your score ({studentProfile.cetPercentile}%) to decide which college to sequence higher.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-card border border-border font-bold text-foreground hover:bg-muted cursor-pointer"
          >
            Close Comparator
          </button>
        </div>

      </div>
    </div>
  );
}
