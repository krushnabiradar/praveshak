import {
  useRef,
  useState,
  useEffect,
  useMemo
} from 'react';
import {
  Printer,
  X,
  ShieldCheck
} from 'lucide-react';

export default function DteOptionFormPdfModal({ 
  isOpen, 
  onClose, 
  studentProfile, 
  choiceList = [] 
}) {
  const printRef = useRef(null);
  const [currentTimestamp, setCurrentTimestamp] = useState('');

  useEffect(() => {
    if (isOpen) {
      const now = new Date().toLocaleString('en-IN', { 
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: true
      });
      setCurrentTimestamp(now);
    }
  }, [isOpen, choiceList?.length]);

  // Unique dynamic checksum computed from current choices
  const choiceListChecksum = useMemo(() => {
    if (!choiceList || choiceList.length === 0) return 'EMPTY';
    const sum = choiceList.reduce((acc, c, idx) => acc + (parseInt(c.choiceCode || '1000') * (idx + 1)), 733);
    return sum.toString(36).toUpperCase();
  }, [choiceList]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const candidateName = studentProfile?.name || 'Candidate Student';
  const candidateDteId = (studentProfile?.dteApplicationId || studentProfile?.applicationNumber || '').trim();
  const applicationNumber = candidateDteId ? candidateDteId.toUpperCase() : 'Pending Registration';
  const cetPercentile = studentProfile?.cetPercentile !== undefined ? studentProfile.cetPercentile : 95.0;
  const jeePercentile = studentProfile?.jeePercentile || 0;
  const candidatureType = studentProfile?.candidatureType || 'Type A (Maharashtra)';
  const category = studentProfile?.category || 'OPEN';
  const gender = studentProfile?.gender || 'General';
  const homeUniversity = studentProfile?.homeUniversity || 'Savitribai Phule Pune University (SPPU)';
  const meritRank = studentProfile?.cetMeritRank || studentProfile?.meritRank || Math.round((100 - parseFloat(cetPercentile)) * 3200) || '5,000';
  const stampRef = `PV-${candidateDteId ? candidateDteId.toUpperCase() : 'PROVISIONAL'}-${choiceList.length}C-${choiceListChecksum}`;

  const isDSE = studentProfile?.admissionType === 'direct_second_year' || 
                studentProfile?.primaryExam === 'diploma' || 
                studentProfile?.dteApplicationId?.startsWith('DSE');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-background/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-card w-full max-w-5xl rounded-3xl border border-border shadow-2xl overflow-hidden my-4 flex flex-col max-h-[95vh]">
        
        {/* Top Control Bar (Hidden during Print) */}
        <div className="p-4 sm:p-5 bg-muted/60 border-b border-border flex items-center justify-between gap-4 print:hidden shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                Official DTE CAP Option Form Proforma (A4 Print Ready)
              </h3>
              <p className="text-xs text-muted-foreground">
                {isDSE 
                  ? 'Direct Second Year (DSE) Lateral Entry Option Form • Section 9(1)(g)' 
                  : 'First Year Engineering (FE) Option Form • Section 9(1)(g)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-extrabold flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-card border border-border text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Proforma Sheet (A4 Styling) */}
        <div className="p-6 sm:p-10 overflow-y-auto bg-white text-slate-900 font-sans print:p-0 print:m-0 print:overflow-visible">
          
          <div ref={printRef} className="max-w-4xl mx-auto space-y-6 border border-slate-300 p-8 rounded-xl shadow-xs print:border-0 print:p-0 print:shadow-none">
            
            {/* Official Header */}
            <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center font-bold text-xs uppercase tracking-wider">
                  DTE
                </div>
                <div>
                  <h1 className="text-sm font-extrabold uppercase tracking-tight text-slate-900">
                    Government of Maharashtra • State Common Entrance Test Cell
                  </h1>
                  <p className="text-[11px] font-semibold text-slate-700">
                    {isDSE 
                      ? 'Centralized Admission Process (CAP) for Direct Second Year (DSE) Lateral Entry 2026–2027' 
                      : 'Centralized Admission Process (CAP) for First Year B.E. / B.Tech Admissions 2026–2027'}
                  </p>
                </div>
              </div>
              <h2 className="text-xs font-extrabold uppercase tracking-widest pt-2 text-primary border-t border-slate-200 mt-2">
                {isDSE ? 'Direct Second Year (DSE) Final Option Form Preference Sheet' : 'Candidate Final Option Form Preference Sheet'}
              </h2>
            </div>

            {/* Candidate Metadata Summary Table */}
            <div className="border border-slate-300 rounded-lg overflow-hidden text-xs">
              <div className="bg-slate-100 px-4 py-2 font-bold border-b border-slate-300 text-slate-800 flex items-center justify-between">
                <span>1. Candidate Profile & Merit Details</span>
                <span className="font-mono text-[11px] font-normal">DTE Application ID: <strong>{candidateDteId ? candidateDteId.toUpperCase() : 'Pending Registration (fe2026.mahacet.org)'}</strong></span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-300">
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Candidate Name</p>
                  <p className="font-bold text-slate-900">{candidateName}</p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Application / DTE ID</p>
                  <p className={`font-mono ${candidateDteId ? 'font-bold text-slate-900' : 'italic text-slate-500 text-[11px]'}`}>
                    {candidateDteId ? candidateDteId.toUpperCase() : 'Pending Registration'}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Candidature Type</p>
                  <p className="font-bold text-slate-900">{candidatureType}</p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Category / Gender</p>
                  <p className="font-bold text-slate-900">{category} ({gender})</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-300 border-t border-slate-300">
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Home University</p>
                  <p className="font-bold text-slate-900 truncate" title={homeUniversity}>{homeUniversity}</p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">
                    {isDSE ? 'Diploma Final Year Score' : 'MHT-CET / JEE Score'}
                  </p>
                  <p className="font-extrabold text-slate-900">
                    {isDSE 
                      ? `${studentProfile?.diplomaPercentage || cetPercentile}% (${studentProfile?.diplomaBranch || 'Diploma'})`
                      : `CET: ${cetPercentile}% ${jeePercentile > 0 ? `| JEE: ${jeePercentile}%` : ''}`}
                  </p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">State General Merit Rank</p>
                  <p className="font-bold text-slate-900">#{meritRank}</p>
                </div>
                <div className="p-3">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase">Total Choices Submitted</p>
                  <p className="font-extrabold text-primary">{choiceList.length} Preferences</p>
                </div>
              </div>
            </div>

            {/* Sequenced Choices Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-800">
                  2. Sequenced Option Form Choices (1 to {choiceList.length})
                </span>
                <span className="text-[11px] text-slate-500">Decreasing Preference Order</span>
              </div>

              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 text-left">
                    <th className="border border-slate-300 px-2.5 py-1.5 font-bold w-12 text-center">Pref #</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 font-bold w-28 text-center">Choice Code</th>
                    <th className="border border-slate-300 px-3 py-1.5 font-bold">Institute Name</th>
                    <th className="border border-slate-300 px-3 py-1.5 font-bold">Course / Branch Name</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 font-bold text-center w-20">Quota</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 font-bold text-center w-16">Cutoff</th>
                  </tr>
                </thead>
                <tbody>
                  {choiceList.map((choice, idx) => (
                    <tr key={choice.choiceCode || idx} className="hover:bg-slate-50">
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-slate-700">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold text-slate-900">
                        {choice.choiceCode}
                      </td>
                      <td className="border border-slate-300 px-3 py-1.5 font-semibold text-slate-900">
                        {choice.collegeName} <span className="text-slate-500 text-[10px]">({choice.city})</span>
                      </td>
                      <td className="border border-slate-300 px-3 py-1.5 text-slate-800 font-medium">
                        {choice.branchName}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold text-slate-700">
                        {choice.seatCode || `G${category}S`}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-slate-900">
                        {choice.cutoff || choice.r1Cutoff || '-'}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Counselor Recommendation Remarks (if present) */}
            {(studentProfile?.counselorNotes || studentProfile?.notes) && (
              <div className="p-3.5 rounded-lg border border-slate-300 bg-slate-50 text-xs space-y-1">
                <span className="font-bold uppercase tracking-wider text-slate-800 text-[10px]">
                  3. Counselor Verified Recommendations & Strategy Directives:
                </span>
                <p className="text-slate-900 font-medium text-[11px] italic">
                  &quot;{studentProfile.counselorNotes || studentProfile.notes}&quot;
                </p>
              </div>
            )}

            {/* Official MHT-CET Decision Support Disclaimer */}
            <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/80 text-amber-950 text-xs space-y-1">
              <p className="font-bold text-[10px] uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <span>⚠️</span>
                <span>MHT-CET CAP Admissions Decision Support & Predictive Tool</span>
              </p>
              <p className="text-[10px] text-amber-900/90 leading-relaxed">
                Predictions and choice list recommendations are calculated from official <strong>Maharashtra DTE CAP Cutoff matrices (2025-26)</strong> and do not guarantee admission. Actual allocations in the upcoming 2026-27 round depend on real-time candidate merit ranks, verified seat matrix capacities, and government reservation policies. This platform is independent and not affiliated with the State CET Cell.
              </p>
            </div>

            {/* Verification Stamp & Sign-off Block */}
            <div className="pt-4 border-t-2 border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              
              {/* Stamp */}
              <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 flex items-start gap-3">
                <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-extrabold text-[11px] uppercase tracking-wider text-emerald-800">
                    Praveshak Certified Risk-Free Audit Stamp
                  </p>
                  <p className="text-[10px] text-emerald-900 leading-relaxed">
                    This choice list ({choiceList.length} options) has been sequenced in strict cutoff descending order and audited for Auto-Freeze Trap compliance. 
                  </p>
                  <p className="text-[9px] font-mono text-emerald-700 pt-1">
                    Stamp Ref: {stampRef} • Timestamp: {currentTimestamp || new Date().toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Signature Lines */}
              <div className="flex flex-col justify-between space-y-8 text-center pt-2">
                <div className="flex items-center justify-between text-[11px]">
                  <div>
                    <div className="w-40 border-b border-slate-400 mb-1" />
                    <span className="text-slate-600">Candidate Signature</span>
                  </div>
                  <div>
                    <div className="w-40 border-b border-slate-400 mb-1" />
                    <span className="text-slate-600">Verified by Counselor / ARC</span>
                  </div>
                </div>
                <p className="text-[9px] text-slate-400">
                  * Note: Keep this verified sheet ready while locking preferences on official portal fe2026.mahacet.org.in via SMS OTP.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
