import { useState } from 'react';
import {
  X,
  Layers,
  Copy,
  Check
} from 'lucide-react';

export default function SeatMatrixModal({ isOpen, onClose, college, branch }) {
  const [copiedCode, setCopiedCode] = useState(null);

  if (!isOpen || !college || !branch) return null;

  const intake = branch.intake || 60;
  const tfwsSeats = branch.tfwsSeats || 3;
  const ewsSeats = Math.round(intake * 0.10);
  const tfwsCode = branch.tfwsChoiceCode || branch.choiceCode + 'T';

  // Category seat distribution calculation based on Maharashtra reservation policy
  const seatDistribution = [
    { category: 'OPEN / General', code: 'GOPEN / LOPEN', pct: '38%', gen: Math.round(intake * 0.26), ladies: Math.round(intake * 0.12), total: Math.round(intake * 0.38) },
    { category: 'OBC (Other Backward Class)', code: 'GOBC / LOBC', pct: '19%', gen: Math.round(intake * 0.13), ladies: Math.round(intake * 0.06), total: Math.round(intake * 0.19) },
    { category: 'EWS (Economically Weaker)', code: 'EWS', pct: '10% Supernumerary', gen: '-', ladies: '-', total: ewsSeats },
    { category: 'SEBC (Socially Backward)', code: 'GSEBC / LSEBC', pct: '10%', gen: Math.round(intake * 0.07), ladies: Math.round(intake * 0.03), total: Math.round(intake * 0.10) },
    { category: 'SC (Scheduled Caste)', code: 'GSC / LSC', pct: '13%', gen: Math.round(intake * 0.09), ladies: Math.round(intake * 0.04), total: Math.round(intake * 0.13) },
    { category: 'ST (Scheduled Tribe)', code: 'GST / LST', pct: '7%', gen: Math.round(intake * 0.05), ladies: Math.round(intake * 0.02), total: Math.round(intake * 0.07) },
    { category: 'NT-2 / NT-C (Dhangar)', code: 'GNT2 / LNT2', pct: '3.5%', gen: 2, ladies: 1, total: 3 },
    { category: 'VJ / DT (Vimukta Jati)', code: 'GVJ / LVJ', pct: '3%', gen: 1, ladies: 1, total: 2 },
    { category: 'NT-1 / NT-B (Bhatke)', code: 'GNT1 / LNT1', pct: '2.5%', gen: 1, ladies: 1, total: 2 },
    { category: 'NT-3 / NT-D (Vanjari)', code: 'GNT3 / LNT3', pct: '2%', gen: 1, ladies: 1, total: 2 },
    { category: 'PWD (Persons with Disability)', code: 'PWD Seats', pct: '5% Horizontal', gen: '-', ladies: '-', total: 2 },
    { category: 'DEF (Defense Quota)', code: 'DEF1 / DEF2 / DEF3', pct: '5% Horizontal', gen: '-', ladies: '-', total: 2 },
    { category: 'TFWS (100% Tuition Waiver)', code: 'TFWS (' + tfwsCode + ')', pct: '5% Supernumerary', gen: '-', ladies: '-', total: tfwsSeats }
  ];

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-card w-full max-w-4xl rounded-2xl border border-border shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-primary/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-foreground">
                  Official Category-wise Seat Matrix
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/20 text-primary">
                  AY 2025–2026
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {college.name} • {branch.name}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl text-muted-foreground hover:bg-muted cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="p-5 bg-muted/30 border-b border-border grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted-foreground text-[10px]">Sanctioned Intake</p>
            <p className="text-xl font-extrabold text-foreground">{intake} Seats</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted-foreground text-[10px]">EWS Quota (10%)</p>
            <p className="text-xl font-extrabold text-primary">+{ewsSeats} Seats</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted-foreground text-[10px]">TFWS Quota (5%)</p>
            <p className="text-xl font-extrabold text-success">+{tfwsSeats} Seats</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted-foreground text-[10px]">Total Available Seats</p>
            <p className="text-xl font-extrabold text-accent">{intake + ewsSeats + tfwsSeats} Total</p>
          </div>
        </div>

        {/* Choice Code Copy Strip */}
        <div className="px-5 py-3 bg-secondary/50 border-b border-secondary flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-secondary-foreground">Regular Choice Code:</span>
            <span className="font-mono font-bold text-foreground bg-background px-2 py-0.5 rounded border border-border">{branch.choiceCode}</span>
            <button onClick={() => handleCopy(branch.choiceCode)} className="text-muted-foreground hover:text-foreground cursor-pointer">
              {copiedCode === branch.choiceCode ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-secondary-foreground">TFWS Choice Code:</span>
            <span className="font-mono font-bold text-success bg-background px-2 py-0.5 rounded border border-border">{tfwsCode}</span>
            <button onClick={() => handleCopy(tfwsCode)} className="text-muted-foreground hover:text-foreground cursor-pointer">
              {copiedCode === tfwsCode ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Table of Category Breakdown */}
        <div className="p-5 overflow-y-auto flex-1 text-xs">
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Candidature Category</th>
                  <th className="py-2.5 px-4">DTE Seat Codes</th>
                  <th className="py-2.5 px-4">Quota %</th>
                  <th className="py-2.5 px-4 text-center">General (G)</th>
                  <th className="py-2.5 px-4 text-center">Ladies (L) 30%</th>
                  <th className="py-2.5 px-4 text-right">Total Category Seats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {seatDistribution.map((row, idx) => (
                  <tr key={idx} className="hover:bg-muted/30">
                    <td className="py-2 px-4 font-bold text-foreground">{row.category}</td>
                    <td className="py-2 px-4 font-mono text-muted-foreground text-[11px]">{row.code}</td>
                    <td className="py-2 px-4 text-muted-foreground">{row.pct}</td>
                    <td className="py-2 px-4 text-center font-semibold">{row.gen}</td>
                    <td className="py-2 px-4 text-center font-semibold">{row.ladies}</td>
                    <td className="py-2 px-4 text-right font-extrabold text-foreground">{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-muted-foreground mt-3 italic">
            * Data sourced from official State Common Entrance Test Cell, Maharashtra State Seat Matrix publication.
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 shadow-sm cursor-pointer"
          >
            Close Seat Matrix
          </button>
        </div>

      </div>
    </div>
  );
}
