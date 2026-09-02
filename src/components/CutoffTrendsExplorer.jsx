import { useState } from 'react';
import {
  TrendingDown,
  ArrowRight,
  Building2
} from 'lucide-react';

const TOP_COLLEGES = [
  {
    id: 'coep',
    code: '6006',
    name: 'COEP Tech University, Pune',
    shortName: 'COEP Pune',
    city: 'Pune',
    type: 'Autonomous / Govt-Aided',
    branches: [
      { name: 'Computer Engineering', choiceCode: '600624510', intake: 120, cutoffs: { OPEN: { r1: 99.65, r2: 99.40, r3: 99.15 }, OBC: { r1: 99.30, r2: 99.05, r3: 98.75 }, EWS: { r1: 99.45, r2: 99.20, r3: 98.90 }, TFWS: { r1: 99.85, r2: 99.65, r3: 99.45 } } },
      { name: 'Information Technology', choiceCode: '600624610', intake: 60, cutoffs: { OPEN: { r1: 99.40, r2: 99.10, r3: 98.85 }, OBC: { r1: 99.00, r2: 98.65, r3: 98.35 }, EWS: { r1: 99.15, r2: 98.85, r3: 98.50 }, TFWS: { r1: 99.70, r2: 99.45, r3: 99.25 } } },
      { name: 'Electronics & Telecomm (ENTC)', choiceCode: '600637210', intake: 120, cutoffs: { OPEN: { r1: 98.90, r2: 98.45, r3: 98.10 }, OBC: { r1: 98.30, r2: 97.80, r3: 97.40 }, EWS: { r1: 98.60, r2: 98.15, r3: 97.75 }, TFWS: { r1: 99.30, r2: 99.00, r3: 98.70 } } },
      { name: 'Mechanical Engineering', choiceCode: '600661210', intake: 120, cutoffs: { OPEN: { r1: 96.50, r2: 95.20, r3: 94.40 }, OBC: { r1: 95.40, r2: 94.10, r3: 93.20 }, EWS: { r1: 95.80, r2: 94.60, r3: 93.80 }, TFWS: { r1: 97.90, r2: 97.10, r3: 96.50 } } },
      { name: 'Civil Engineering', choiceCode: '600619110', intake: 60, cutoffs: { OPEN: { r1: 94.20, r2: 92.80, r3: 91.50 }, OBC: { r1: 92.90, r2: 91.40, r3: 90.10 }, EWS: { r1: 93.40, r2: 92.10, r3: 90.90 }, TFWS: { r1: 96.20, r2: 95.10, r3: 94.30 } } }
    ]
  },
  {
    id: 'vjti',
    code: '3012',
    name: 'VJTI Mumbai (Veermata Jijabai)',
    shortName: 'VJTI Mumbai',
    city: 'Mumbai',
    type: 'Autonomous / Govt-Aided',
    branches: [
      { name: 'Computer Engineering', choiceCode: '301224510', intake: 120, cutoffs: { OPEN: { r1: 99.70, r2: 99.50, r3: 99.25 }, OBC: { r1: 99.35, r2: 99.10, r3: 98.80 }, EWS: { r1: 99.50, r2: 99.30, r3: 99.00 }, TFWS: { r1: 99.88, r2: 99.70, r3: 99.50 } } },
      { name: 'Information Technology', choiceCode: '301224610', intake: 60, cutoffs: { OPEN: { r1: 99.50, r2: 99.25, r3: 99.00 }, OBC: { r1: 99.10, r2: 98.80, r3: 98.50 }, EWS: { r1: 99.25, r2: 99.00, r3: 98.70 }, TFWS: { r1: 99.75, r2: 99.50, r3: 99.30 } } },
      { name: 'Electronics Engineering', choiceCode: '301237610', intake: 60, cutoffs: { OPEN: { r1: 98.60, r2: 98.10, r3: 97.75 }, OBC: { r1: 97.90, r2: 97.40, r3: 97.00 }, EWS: { r1: 98.20, r2: 97.75, r3: 97.35 }, TFWS: { r1: 99.10, r2: 98.80, r3: 98.45 } } },
      { name: 'Electrical Engineering', choiceCode: '301229310', intake: 60, cutoffs: { OPEN: { r1: 97.40, r2: 96.50, r3: 95.80 }, OBC: { r1: 96.30, r2: 95.20, r3: 94.40 }, EWS: { r1: 96.80, r2: 95.90, r3: 95.10 }, TFWS: { r1: 98.30, r2: 97.60, r3: 97.00 } } }
    ]
  },
  {
    id: 'pict',
    code: '6271',
    name: 'PICT Pune (SCTR Pune Inst of Computer Tech)',
    shortName: 'PICT Pune',
    city: 'Pune',
    type: 'SPPU Affiliated / Private Unaided',
    branches: [
      { name: 'Computer Engineering', choiceCode: '627124510', intake: 240, cutoffs: { OPEN: { r1: 99.45, r2: 99.15, r3: 98.85 }, OBC: { r1: 99.05, r2: 98.70, r3: 98.35 }, EWS: { r1: 99.20, r2: 98.90, r3: 98.55 }, TFWS: { r1: 99.75, r2: 99.50, r3: 99.30 } } },
      { name: 'Information Technology (IT)', choiceCode: '627124610', intake: 180, cutoffs: { OPEN: { r1: 99.10, r2: 98.75, r3: 98.40 }, OBC: { r1: 98.60, r2: 98.20, r3: 97.80 }, EWS: { r1: 98.85, r2: 98.45, r3: 98.10 }, TFWS: { r1: 99.55, r2: 99.30, r3: 99.05 } } },
      { name: 'Artificial Intelligence & Data Science', choiceCode: '627199510', intake: 60, cutoffs: { OPEN: { r1: 98.85, r2: 98.40, r3: 98.05 }, OBC: { r1: 98.30, r2: 97.85, r3: 97.45 }, EWS: { r1: 98.55, r2: 98.10, r3: 97.75 }, TFWS: { r1: 99.35, r2: 99.05, r3: 98.80 } } },
      { name: 'Electronics & Telecomm (ENTC)', choiceCode: '627137210', intake: 240, cutoffs: { OPEN: { r1: 97.90, r2: 97.20, r3: 96.65 }, OBC: { r1: 97.00, r2: 96.30, r3: 95.70 }, EWS: { r1: 97.45, r2: 96.80, r3: 96.20 }, TFWS: { r1: 98.80, r2: 98.35, r3: 97.95 } } }
    ]
  },
  {
    id: 'spit',
    code: '3215',
    name: 'SPIT Mumbai (Sardar Patel Inst of Tech)',
    shortName: 'SPIT Mumbai',
    city: 'Mumbai',
    type: 'Autonomous / Private Unaided',
    branches: [
      { name: 'Computer Engineering', choiceCode: '321524510', intake: 120, cutoffs: { OPEN: { r1: 99.40, r2: 99.10, r3: 98.80 }, OBC: { r1: 98.95, r2: 98.60, r3: 98.25 }, EWS: { r1: 99.15, r2: 98.80, r3: 98.50 }, TFWS: { r1: 99.70, r2: 99.45, r3: 99.20 } } },
      { name: 'Computer Science & Data Science', choiceCode: '321599510', intake: 60, cutoffs: { OPEN: { r1: 99.05, r2: 98.65, r3: 98.30 }, OBC: { r1: 98.50, r2: 98.10, r3: 97.70 }, EWS: { r1: 98.75, r2: 98.35, r3: 98.00 }, TFWS: { r1: 99.50, r2: 99.20, r3: 98.90 } } },
      { name: 'Electronics & Telecomm (ENTC)', choiceCode: '321537210', intake: 60, cutoffs: { OPEN: { r1: 97.80, r2: 97.10, r3: 96.50 }, OBC: { r1: 96.90, r2: 96.15, r3: 95.50 }, EWS: { r1: 97.30, r2: 96.60, r3: 96.00 }, TFWS: { r1: 98.70, r2: 98.20, r3: 97.75 } } }
    ]
  },
  {
    id: 'pccoe',
    code: '6175',
    name: 'PCCOE Pune (Pimpri Chinchwad College)',
    shortName: 'PCCOE Pune',
    city: 'Pune',
    type: 'Autonomous / Private Unaided',
    branches: [
      { name: 'Computer Engineering', choiceCode: '617524510', intake: 240, cutoffs: { OPEN: { r1: 97.60, r2: 96.80, r3: 96.10 }, OBC: { r1: 96.70, r2: 95.80, r3: 95.05 }, EWS: { r1: 97.10, r2: 96.25, r3: 95.50 }, TFWS: { r1: 98.65, r2: 98.10, r3: 97.60 } } },
      { name: 'Information Technology', choiceCode: '617524610', intake: 120, cutoffs: { OPEN: { r1: 96.85, r2: 95.90, r3: 95.20 }, OBC: { r1: 95.80, r2: 94.85, r3: 94.10 }, EWS: { r1: 96.30, r2: 95.35, r3: 94.60 }, TFWS: { r1: 98.20, r2: 97.55, r3: 97.00 } } },
      { name: 'AI & Machine Learning (AIML)', choiceCode: '617599710', intake: 60, cutoffs: { OPEN: { r1: 96.20, r2: 95.30, r3: 94.60 }, OBC: { r1: 95.10, r2: 94.15, r3: 93.40 }, EWS: { r1: 95.65, r2: 94.70, r3: 93.95 }, TFWS: { r1: 97.80, r2: 97.15, r3: 96.55 } } },
      { name: 'Electronics & Telecomm (ENTC)', choiceCode: '617537210', intake: 180, cutoffs: { OPEN: { r1: 94.50, r2: 93.20, r3: 92.40 }, OBC: { r1: 93.10, r2: 91.80, r3: 90.90 }, EWS: { r1: 93.80, r2: 92.50, r3: 91.60 }, TFWS: { r1: 96.80, r2: 95.90, r3: 95.15 } } },
      { name: 'Mechanical Engineering', choiceCode: '617561210', intake: 120, cutoffs: { OPEN: { r1: 89.20, r2: 87.50, r3: 85.80 }, OBC: { r1: 87.10, r2: 85.30, r3: 83.60 }, EWS: { r1: 88.00, r2: 86.20, r3: 84.50 }, TFWS: { r1: 93.40, r2: 92.00, r3: 90.80 } } }
    ]
  }
];

export default function CutoffTrendsExplorer() {
  const [selectedCollegeId, setSelectedCollegeId] = useState('coep');
  const [selectedCategory, setSelectedCategory] = useState('OPEN');

  const selectedCollege = TOP_COLLEGES.find(c => c.id === selectedCollegeId) || TOP_COLLEGES[0];
  const branches = selectedCollege?.branches || [];

  return (
    <section id="trends" className="py-14 sm:py-18 bg-muted/20 relative border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold shadow-xs">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Multi-Round Shift Intelligence</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Cutoff Drop Trends (Round 1 → Round 3)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
            Top college cutoffs consistently drop by 0.5%–3.5% across rounds as toppers migrate to IITs & NITs.
          </p>
        </div>

        {/* 5 Curated College Tabs + Category Filter Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          
          {/* 5 Marquee College Pill Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-card border border-border shadow-xs w-full sm:w-auto justify-center sm:justify-start">
            {TOP_COLLEGES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCollegeId(c.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCollegeId === c.id
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                {c.shortName}
              </button>
            ))}
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl border border-border bg-card text-foreground focus:ring-2 focus:ring-primary shadow-xs cursor-pointer"
            >
              <option value="OPEN">OPEN (GOPENS)</option>
              <option value="OBC">OBC (GOBCS)</option>
              <option value="EWS">EWS (10% Quota)</option>
              <option value="TFWS">TFWS (Fee Waiver)</option>
            </select>
          </div>

        </div>

        {/* Compact Table Card */}
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border shadow-md overflow-hidden">
          
          {/* Table Sub-header */}
          <div className="px-5 py-3 bg-muted/40 border-b border-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-foreground truncate">
              <Building2 className="w-4 h-4 text-primary shrink-0" />
              <span className="truncate">{selectedCollege?.name}</span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground hidden sm:inline">
                {selectedCollege?.type}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground shrink-0">
              Lens: <strong className="text-primary font-bold">{selectedCategory}</strong>
            </span>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[560px]">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="py-3 px-5">Branch / Discipline</th>
                  <th className="py-3 px-3 text-center">Choice Code</th>
                  <th className="py-3 px-3 text-center">Intake</th>
                  <th className="py-3 px-3 text-center">CAP R1</th>
                  <th className="py-3 px-3 text-center">CAP R2</th>
                  <th className="py-3 px-3 text-center">CAP R3</th>
                  <th className="py-3 px-4 text-right">R1→R3 Net Drop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {branches.map((branch, idx) => {
                  const branchCutoffs = branch.cutoffs?.[selectedCategory] || branch.cutoffs?.['OPEN'] || { r1: 95.0, r2: 93.8, r3: 92.5 };
                  const r1Val = typeof branchCutoffs.r1 === 'number' ? branchCutoffs.r1 : 95.0;
                  const r2Val = typeof branchCutoffs.r2 === 'number' ? branchCutoffs.r2 : (r1Val - 1.1);
                  const r3Val = typeof branchCutoffs.r3 === 'number' ? branchCutoffs.r3 : (r2Val - 1.3);
                  const drop = Math.max(0, parseFloat((r1Val - r3Val).toFixed(2)));

                  return (
                    <tr key={idx} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-5 font-bold text-foreground">
                        {branch.name}
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[11px] text-muted-foreground">
                        {branch.choiceCode}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-medium text-foreground">
                        {branch.intake}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-semibold text-foreground">
                        {r1Val.toFixed(2)}%
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-semibold text-muted-foreground">
                        {r2Val.toFixed(2)}%
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {r3Val.toFixed(2)}%
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          📉 -{drop.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer Action */}
          <div className="p-3.5 bg-muted/20 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground text-[11px]">
              💡 <strong>Strategy Tip:</strong> Branches with &gt;1.0% drop in Round 2/3 are prime <em>Target</em> opportunities for your top preferences.
            </span>
            <a
              href="#predictor"
              className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline shrink-0"
            >
              <span>Explore All 350+ Colleges</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}


