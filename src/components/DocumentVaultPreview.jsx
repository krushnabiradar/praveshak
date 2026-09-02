import { useState } from 'react';
import {
  FolderLock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  UploadCloud
} from 'lucide-react';

export default function DocumentVaultPreview({ onOpenCounselorModal }) {
  const [selectedCategory, setSelectedCategory] = useState('OBC');
  const [checkedDocs, setCheckedDocs] = useState({
    cet_score: true,
    domicile: true,
    caste: true,
    ncl: false
  });

  const categoryDocs = {
    OPEN: [
      { id: 'cet_score', name: 'MHT-CET 2026 Scorecard', authority: 'State CET Cell', mandatory: true },
      { id: 'domicile', name: 'Maharashtra Domicile / Birth Certificate', authority: 'Competent Authority', mandatory: true },
      { id: 'hsc_marksheet', name: 'HSC (Class 12) & SSC Marksheets', authority: 'State Board / CBSE', mandatory: true }
    ],
    OBC: [
      { id: 'cet_score', name: 'MHT-CET 2026 Scorecard', authority: 'State CET Cell', mandatory: true },
      { id: 'domicile', name: 'Maharashtra Domicile Certificate', authority: 'Competent Authority', mandatory: true },
      { id: 'caste', name: 'Caste Certificate & Caste Validity (CVC)', authority: 'Scrutiny Committee', mandatory: true },
      { id: 'ncl', name: 'Non-Creamy Layer (Valid up to 31/03/2027)', authority: 'Sub-Divisional Officer', mandatory: true }
    ],
    EWS: [
      { id: 'cet_score', name: 'MHT-CET 2026 Scorecard', authority: 'State CET Cell', mandatory: true },
      { id: 'domicile', name: 'Maharashtra Domicile Certificate', authority: 'Competent Authority', mandatory: true },
      { id: 'ews_cert', name: 'EWS Eligibility Certificate (10% Quota)', authority: 'Tahasildar / SDO', mandatory: true }
    ],
    SC_ST: [
      { id: 'cet_score', name: 'MHT-CET 2026 Scorecard', authority: 'State CET Cell', mandatory: true },
      { id: 'domicile', name: 'Maharashtra Domicile Certificate', authority: 'Competent Authority', mandatory: true },
      { id: 'caste_validity', name: 'Caste Validity Certificate (Mandatory for ARC)', authority: 'Scrutiny Committee', mandatory: true }
    ],
    TFWS: [
      { id: 'cet_score', name: 'MHT-CET 2026 Scorecard', authority: 'State CET Cell', mandatory: true },
      { id: 'domicile', name: 'Maharashtra Domicile Certificate', authority: 'Competent Authority', mandatory: true },
      { id: 'income_cert', name: 'Income Certificate (Family Income < ₹8.00L)', authority: 'Tahasildar', mandatory: true }
    ]
  };

  const activeList = categoryDocs[selectedCategory] || categoryDocs.OBC;
  const readyCount = activeList.filter(d => checkedDocs[d.id]).length;
  const readinessPct = Math.round((readyCount / activeList.length) * 100);

  const toggleDoc = (id) => {
    setCheckedDocs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section id="documents" className="py-16 md:py-20 bg-background relative border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <FolderLock className="w-3.5 h-3.5" />
            <span>Official ARC Scrutiny Vault</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Avoid ARC Document Rejection on Day 1
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
            18% of category seats get converted to OPEN due to invalid Non-Creamy Layer or missing Caste Validity.
          </p>
        </div>

        {/* 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Category Checklist */}
          <div className="lg:col-span-7 bg-card rounded-2xl sm:rounded-3xl border border-border p-5 sm:p-6 shadow-sm space-y-4">
            
            {/* Category Filter Pills */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Select Your Category:</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'OPEN', label: 'OPEN / General' },
                  { id: 'OBC', label: 'OBC / VJ / NT' },
                  { id: 'EWS', label: 'EWS' },
                  { id: 'SC_ST', label: 'SC / ST' },
                  { id: 'TFWS', label: 'TFWS (Fee Waiver)' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-primary text-white shadow-xs'
                        : 'bg-muted/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Readiness Bar */}
            <div className="p-3.5 rounded-xl bg-muted/30 border border-border/80 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Readiness Score
                </span>
                <span className="font-bold text-primary tabular-nums">
                  {readinessPct}% Ready ({readyCount}/{activeList.length})
                </span>
              </div>
              <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 rounded-full ${
                    readinessPct === 100 ? 'bg-emerald-500' : readinessPct >= 50 ? 'bg-amber-500' : 'bg-destructive'
                  }`}
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
            </div>

            {/* Document Checklist */}
            <div className="space-y-2">
              {activeList.map((doc) => {
                const isChecked = !!checkedDocs[doc.id];
                return (
                  <div
                    key={doc.id}
                    onClick={() => toggleDoc(doc.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isChecked 
                        ? 'bg-emerald-500/5 border-emerald-500/30' 
                        : 'bg-background border-border hover:border-muted-foreground/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4 accent-primary rounded cursor-pointer"
                      />
                      <div>
                        <p className="text-xs font-bold text-foreground">{doc.name}</p>
                        <p className="text-[10px] text-muted-foreground">Issuing Authority: {doc.authority}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      Mandatory
                    </span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Right: Pre-Scrutiny Assistance */}
          <div className="lg:col-span-5 bg-card rounded-2xl sm:rounded-3xl border border-border p-5 sm:p-6 shadow-sm space-y-4">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <UploadCloud className="w-5 h-5" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">
                Human Pre-Scrutiny Verification
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Before uploading to the official DTE portal, get your NCL validity dates and Caste Validity receipts reviewed by a certified counselor.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs space-y-1">
              <p className="font-bold text-destructive flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>ARC Rejection Consequence</span>
              </p>
              <p className="text-[11px] text-destructive/90 leading-snug">
                Missing certificates cause automatic demotion to OPEN category, which cancels your quota seat immediately.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenCounselorModal}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Book Expert Document Audit</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}

