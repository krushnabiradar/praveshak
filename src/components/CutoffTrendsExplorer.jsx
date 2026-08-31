import React, { useState } from 'react';
import {
  TrendingDown,
  BarChart3,
  ArrowRight
} from 'lucide-react';
import { collegeAPI } from '../api/apiClient';

export default function CutoffTrendsExplorer({ onSelectCollege }) {
  const [colleges, setColleges] = useState([]);
  const [selectedCollegeId, setSelectedCollegeId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('OPEN');

  // Fetch live colleges from MongoDB API via axios
  React.useEffect(() => {
    collegeAPI.getAll(50)
      .then(data => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setColleges(data.data);
          setSelectedCollegeId(data.data[0].id || data.data[0].code);
        }
      })
      .catch(err => console.error('Error loading colleges for trends via axios:', err));
  }, []);

  const selectedCollege = colleges.find(c => (c.id === selectedCollegeId || c.code === selectedCollegeId)) || colleges[0] || {
    name: 'COEP Technological University, Pune',
    branches: [
      { name: 'Computer Engineering', cutoffs: { OPEN: { r1: 99.65, r2: 99.40, r3: 99.15 } } }
    ]
  };

  return (
    <section id="trends" className="py-16 md:py-24 bg-muted/30 relative border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <TrendingDown className="w-3.5 h-3.5 text-primary" />
            <span>Multi-Round Cutoff Shift & Seat Matrix Analytics</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            How Much Do Cutoffs Drop from Round 1 to Round 3?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Never reject a college based on Round 1 cutoffs alone. As top scorers shift to IITs/NITs, 
            seats in top Maharashtra colleges open up significantly in Round 2 and Round 3.
          </p>
        </div>

        {/* Interactive Explorer Container */}
        <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-xl space-y-6">
          
          {/* Controls Bar: Select College & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-border">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Select Institute
              </label>
              <select
                value={selectedCollegeId}
                onChange={(e) => setSelectedCollegeId(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                {colleges.map(c => (
                  <option key={c.code || c.id} value={c.code || c.id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Category Lens
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="OPEN">OPEN / General (GOPENS)</option>
                <option value="OBC">OBC (GOBCS / LOBCH)</option>
                <option value="EWS">EWS (10% Quota)</option>
                <option value="SC">SC (GSCS)</option>
                <option value="ST">ST (GSTS)</option>
                <option value="NT2">NT-2 (GNT2S)</option>
                <option value="TFWS">TFWS (Tuition Waiver)</option>
              </select>
            </div>
          </div>

          {/* College Quick Overview Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-muted/40 border border-border text-xs">
            <div>
              <p className="text-muted-foreground text-[11px]">Institute Type</p>
              <p className="font-bold text-foreground">{selectedCollege?.type || 'Government-Aided / Autonomous'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">University / Region</p>
              <p className="font-bold text-foreground">{selectedCollege?.homeUniversity || selectedCollege?.region || 'SPPU'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Average CTC</p>
              <p className="font-bold text-success">{selectedCollege?.avgPackage || '-'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[11px]">Highest CTC</p>
              <p className="font-bold text-primary">{selectedCollege?.highestPackage || '₹44.0 LPA'}</p>
            </div>
          </div>

          {/* Cutoff Progression Table / Visual Bars */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span>Branch Cutoff Trend Progression ({selectedCategory} Category)</span>
            </h3>

            <div className="space-y-3">
              {(selectedCollege?.branches || []).map((branch) => {
                const branchCutoffs = branch.cutoffs?.[selectedCategory] || branch.cutoffs?.['OPEN'] || { r1: 95.0, r2: 93.0, r3: 91.0 };
                const r1Val = typeof branchCutoffs.r1 === 'number' ? branchCutoffs.r1 : 95.0;
                const r2Val = typeof branchCutoffs.r2 === 'number' ? branchCutoffs.r2 : (r1Val - 1.2);
                const r3Val = typeof branchCutoffs.r3 === 'number' ? branchCutoffs.r3 : (r2Val - 1.5);
                const drop = (r1Val - r3Val).toFixed(2);

                return (
                  <div 
                    key={branch._id || branch.choiceCode || branch.name} 
                    className="p-4 rounded-xl bg-background border border-border hover:border-primary/40 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-foreground text-sm">{branch.name}</span>
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono mt-0.5">
                          <span>Choice Code: <strong>{branch.choiceCode || 'N/A'}</strong></span>
                          <span>•</span>
                          <span>Intake: {branch.intake || 60} Seats</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-success/10 text-success border border-success/20">
                          📉 Total R1→R3 Drop: -{Math.max(0, parseFloat(drop))}%
                        </span>
                      </div>
                    </div>

                    {/* Visual Round Bars */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      
                      {/* Round 1 */}
                      <div className="p-2.5 rounded-lg bg-muted/60 border border-border">
                        <div className="flex justify-between items-center text-[11px] mb-1">
                          <span className="font-semibold text-muted-foreground">Round 1 Cutoff</span>
                          <span className="font-mono font-bold text-foreground">{r1Val}%</span>
                        </div>
                        <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-primary h-full rounded-full" 
                            style={{ width: `${Math.max(10, (r1Val - 70) * 3.3)}%` }} 
                          />
                        </div>
                      </div>

                      {/* Round 2 */}
                      <div className="p-2.5 rounded-lg bg-muted/60 border border-border">
                        <div className="flex justify-between items-center text-[11px] mb-1">
                          <span className="font-semibold text-muted-foreground">Round 2 Cutoff</span>
                          <span className="font-mono font-bold text-foreground">{r2Val}%</span>
                        </div>
                        <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-warning h-full rounded-full" 
                            style={{ width: `${Math.max(10, (r2Val - 70) * 3.3)}%` }} 
                          />
                        </div>
                      </div>

                      {/* Round 3 */}
                      <div className="p-2.5 rounded-lg bg-muted/60 border border-border">
                        <div className="flex justify-between items-center text-[11px] mb-1">
                          <span className="font-semibold text-muted-foreground">Round 3 Cutoff</span>
                          <span className="font-mono font-bold text-success">{r3Val}%</span>
                        </div>
                        <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-success h-full rounded-full" 
                            style={{ width: `${Math.max(10, (r3Val - 70) * 3.3)}%` }} 
                          />
                        </div>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* Recruiters Strip */}
          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-semibold">Top Campus Recruiters:</span>
              <div className="flex flex-wrap gap-1.5">
                {(selectedCollege?.topRecruiters || ['TCS Digital', 'Infosys', 'L&T Infotech', 'Capgemini', 'Persistent Systems', 'Accenture']).map((r, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-muted text-foreground font-medium text-[11px]">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <a
              href="#predictor"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              <span>Simulate this college with my score</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
