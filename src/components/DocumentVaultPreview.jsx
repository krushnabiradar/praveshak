import { useState } from 'react';
import {
  FolderLock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  UploadCloud
} from 'lucide-react';
import { REQUIRED_DOCUMENTS } from '../data/constants';

export default function DocumentVaultPreview({ onOpenCounselorModal }) {
  const [checkedDocs, setCheckedDocs] = useState({
    mht_cet_scorecard: true,
    domicile_cert: true
  });

  const toggleDoc = (id) => {
    setCheckedDocs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const totalDocs = REQUIRED_DOCUMENTS.length;
  const readyDocs = Object.values(checkedDocs).filter(Boolean).length;
  const readinessPct = Math.round((readyDocs / totalDocs) * 100);

  return (
    <section id="documents" className="py-16 md:py-24 bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold mb-3">
            <FolderLock className="w-3.5 h-3.5" />
            <span>Official ARC Verification Checklist & Vault</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
            Avoid ARC Document Rejection on Day 1
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            More than 18% of category admissions get cancelled at the Scrutiny Center (ARC) 
            due to expired Non-Creamy Layer (NCL) or pending Caste Validity certificates.
          </p>
        </div>

        {/* 2 Column Layout: Interactive Checklist (Left) & Document Vault Feature Overview (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Interactive ARC Readiness Assessment Tool */}
          <div className="lg:col-span-7 bg-card rounded-2xl border border-border p-6 sm:p-7 shadow-lg space-y-6">
            
            {/* Readiness Score Progress Bar */}
            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Your CAP Verification Readiness Score
                </span>
                <span className="font-extrabold text-primary text-sm tabular-nums">
                  {readinessPct}% Ready ({readyDocs}/{totalDocs})
                </span>
              </div>
              <div className="w-full bg-border h-2.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    readinessPct > 70 ? 'bg-success' : readinessPct > 40 ? 'bg-warning' : 'bg-destructive'
                  }`}
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                {readinessPct === 100 
                  ? '🎉 All critical documents ready for ARC physical/e-Scrutiny!' 
                  : '⚠️ Mark the documents you currently hold in hand with valid stamps.'}
              </p>
            </div>

            {/* Checklist items */}
            <div className="space-y-3">
              {REQUIRED_DOCUMENTS.map((doc) => {
                const isChecked = !!checkedDocs[doc.id];
                const applicableText = Array.isArray(doc.applicableFor) ? doc.applicableFor.join(', ') : (doc.requiredFor || 'All Candidates');
                const isCritical = doc.riskLevel === 'critical' || (doc.urgency && doc.urgency.includes('Critical'));

                return (
                  <div
                    key={doc.id}
                    onClick={() => toggleDoc(doc.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                      isChecked 
                        ? 'bg-success/5 border-success/30' 
                        : 'bg-background border-border hover:border-muted-foreground/30'
                    }`}
                  >
                    <div className="pt-0.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by parent onClick
                        className="w-4 h-4 accent-primary rounded cursor-pointer"
                      />
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-foreground">
                          {doc.name}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                          {doc.authority || 'State Authority'}
                        </span>
                      </div>

                      {doc.validityNote && (
                        <p className="text-[11px] text-primary/90 font-medium">
                          {doc.validityNote}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground pt-1">
                        <span>Required for: <strong className="text-foreground">{applicableText}</strong></span>
                        <span>•</span>
                        <span className={`font-semibold ${isCritical ? 'text-destructive' : 'text-warning'}`}>
                          {isCritical ? 'Critical (Mandatory)' : 'Standard Requirement'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Right: Praveshak Document Vault Value Prop */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-card rounded-2xl border border-border p-6 shadow-md space-y-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                <UploadCloud className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-foreground">
                Digital Document Vault with ARC Pre-Scrutiny
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Upload your certificate scans into your encrypted private vault. Our certified counselors 
                audit issuing dates, Tahasildar seals, and Non-Creamy Layer validity before you submit on the DTE portal.
              </p>

              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-xl bg-secondary/50 border border-secondary text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-secondary-foreground">CVC Receipt Grace Window:</strong>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Verify your Caste Scrutiny Committee acknowledgment slip is formatted for conditional CAP Round 1 seat acceptance.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-secondary/50 border border-secondary text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-secondary-foreground">NCL 31st March 2027 Validation:</strong>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Automatic timestamp check ensures your OBC/SEBC/NT Non-Creamy Layer certificate is valid for the current admission financial year.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={onOpenCounselorModal}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Request Human Document Audit</span>
                </button>
              </div>
            </div>

            {/* Quick Warning Box */}
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Fatal DTE Rejection Rule</span>
              </p>
              <p className="text-[11px] text-destructive/90 leading-normal">
                If your category certificate is rejected at the ARC, DTE automatically converts your application 
                to <strong>OPEN General</strong>. If your score is below the OPEN cutoff, your allotted seat is cancelled immediately.
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
