import { useState, useMemo, useRef } from 'react';
import {
  FolderLock,
  UploadCloud,
  CheckCircle2,
  FileText,
  Eye,
  ShieldCheck,
  Download,
  Crown,
  Info
} from 'lucide-react';

export default function DocumentVaultTab({ studentProfile, onOpenUpgradeModal }) {
  const studentNameFormatted = (studentProfile?.name || 'Student').replace(/\s+/g, '_');
  const cat = studentProfile?.category || 'OPEN';
  const fileInputRef = useRef(null);

  // Business logic:
  // ₹1,499 (counselor_assisted) & Free -> Self-filing on DTE portal. Uploading disabled in Praveshak.
  // ₹4,499 (mentorship) -> Counselors file on behalf of student. Uploading enabled!
  const isMentorship = studentProfile?.planTier === 'mentorship';
  const isCounselorAssisted = studentProfile?.planTier === 'counselor_assisted' || (Boolean(studentProfile?.isPremium) && !isMentorship);

  // Compute required documents dynamically based on student category
  const initialDocuments = useMemo(() => {
    const docs = [
      {
        id: 'mhtcet_scorecard',
        name: 'MHT-CET Score Card 2026',
        fileName: isMentorship ? `MHTCET_Scorecard_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
        fileSize: isMentorship ? '412 KB' : 'PDF / JPEG',
        uploadedAt: isMentorship ? '12 Aug 2026' : 'Self-Submission',
        status: isMentorship ? 'Verified by Counselor' : 'Mandatory for All',
        statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-primary/10 text-primary border-primary/20'
      },
      {
        id: 'domicile_certificate',
        name: 'Maharashtra Domicile / Birth Certificate',
        fileName: isMentorship ? `Domicile_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
        fileSize: isMentorship ? '890 KB' : 'PDF / JPEG',
        uploadedAt: isMentorship ? '10 Aug 2026' : 'Self-Submission',
        status: isMentorship ? 'Verified (Type A)' : 'Type A Candidature Proof',
        statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-primary/10 text-primary border-primary/20'
      },
      {
        id: 'hsc_marksheet',
        name: 'HSC / Class 12 Marks Statement',
        fileName: isMentorship ? `HSC_Marksheet_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
        fileSize: isMentorship ? '620 KB' : 'PDF / JPEG',
        uploadedAt: isMentorship ? '09 Aug 2026' : 'Self-Submission',
        status: isMentorship ? 'PCM 45%+ Verified' : 'Group Criteria (PCM/PMB)',
        statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-primary/10 text-primary border-primary/20'
      }
    ];

    if (cat.includes('OBC') || cat.includes('VJ') || cat.includes('NT') || cat.includes('SBC')) {
      docs.push(
        {
          id: 'caste_certificate',
          name: `Caste Certificate (${cat})`,
          fileName: isMentorship ? `Caste_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
          fileSize: isMentorship ? '1.2 MB' : 'PDF / JPEG',
          uploadedAt: isMentorship ? '08 Aug 2026' : 'Self-Submission',
          status: isMentorship ? 'Verified (SDO Stamped)' : 'Competent Authority Stamp',
          statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
        },
        {
          id: 'caste_validity',
          name: 'Caste Validity Certificate (CVC)',
          fileName: isMentorship ? `CVC_Scrutiny_Receipt_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
          fileSize: isMentorship ? '650 KB' : 'PDF / JPEG',
          uploadedAt: isMentorship ? '14 Aug 2026' : 'Self-Submission',
          status: isMentorship ? 'Token Receipt Verified' : 'CVC or Scrutiny Receipt',
          statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
        },
        {
          id: 'non_creamy_layer',
          name: 'Non-Creamy Layer Certificate (NCL)',
          fileName: isMentorship ? `NCL_Valid_2027_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
          fileSize: isMentorship ? '720 KB' : 'PDF / JPEG',
          uploadedAt: isMentorship ? '11 Aug 2026' : 'Self-Submission',
          status: isMentorship ? 'Valid up to 31/03/2027' : 'Must be valid till 31/03/2027',
          statusColor: isMentorship ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-destructive/15 text-destructive border-destructive/30'
        }
      );
    } else if (cat.includes('SC') || cat.includes('ST')) {
      docs.push(
        {
          id: 'caste_certificate',
          name: `Caste / Tribe Certificate (${cat})`,
          fileName: isMentorship ? `Caste_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
          fileSize: isMentorship ? '1.1 MB' : 'PDF / JPEG',
          uploadedAt: isMentorship ? '08 Aug 2026' : 'Self-Submission',
          status: isMentorship ? 'Verified' : 'Competent Authority Stamp',
          statusColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
        },
        {
          id: 'caste_validity',
          name: 'Caste / Tribe Validity Certificate',
          fileName: isMentorship ? `Validity_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
          fileSize: isMentorship ? '650 KB' : 'PDF / JPEG',
          uploadedAt: isMentorship ? '14 Aug 2026' : 'Self-Submission',
          status: isMentorship ? 'Verified' : 'Mandatory for Reserved Seat',
          statusColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
        }
      );
    } else if (cat.includes('EWS')) {
      docs.push({
        id: 'ews_certificate',
        name: 'EWS Eligibility Certificate (Proforma V)',
        fileName: isMentorship ? `EWS_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
        fileSize: isMentorship ? '580 KB' : 'PDF / JPEG',
        uploadedAt: isMentorship ? '10 Aug 2026' : 'Self-Submission',
        status: isMentorship ? 'Verified (FY 2025-26)' : 'Income < ₹8 Lakh Format',
        statusColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      });
    }

    if (studentProfile?.isTFWS || studentProfile?.incomeBracket?.includes('Below')) {
      docs.push({
        id: 'income_certificate',
        name: 'Tahsildar Income Certificate (FY 2025-26)',
        fileName: isMentorship ? `Income_Certificate_${studentNameFormatted}.pdf` : 'Required on DTE Portal',
        fileSize: isMentorship ? '540 KB' : 'PDF / JPEG',
        uploadedAt: isMentorship ? '12 Aug 2026' : 'Self-Submission',
        status: isMentorship ? 'Verified (< ₹8.0 Lakh)' : 'Required for TFWS & EBC',
        statusColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      });
    }

    return docs;
  }, [studentNameFormatted, cat, studentProfile?.isTFWS, studentProfile?.incomeBracket, isMentorship]);

  const [documentsState, setDocumentsState] = useState(initialDocuments);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newDoc = {
      id: `uploaded_${Date.now()}`,
      name: file.name.replace(/\.[^/.]+$/, ''),
      fileName: file.name,
      fileSize: `${(file.size / 1024).toFixed(1)} KB`,
      uploadedAt: 'Just now',
      status: 'Sent to Counselor Desk (e-Scrutiny)',
      statusColor: 'bg-primary/15 text-primary border-primary/30'
    };

    setDocumentsState(prev => [newDoc, ...prev]);
    setUploadSuccessMsg(`✓ "${file.name}" uploaded successfully! Your assigned counselor has received the document for DTE ARC filing.`);
    setTimeout(() => setUploadSuccessMsg(''), 6000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Header Card */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <FolderLock className="w-5 h-5 text-primary" />
              <span>ARC Document Scrutiny Vault</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
              {studentProfile?.category || 'OPEN'} Candidature
            </span>
            {isMentorship ? (
              <span className="px-2.5 py-0.5 rounded-full bg-linear-to-r from-amber-500/20 to-primary/20 text-foreground text-[11px] font-extrabold border border-amber-500/30 flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-500" />
                <span>Counselor Form-Filing Enabled</span>
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-bold">
                Self-Filing Plan
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isMentorship 
              ? 'Upload your documents below. Your assigned counselor will inspect certificate validity and sit with you live via screen-share while you fill the official CAP option form.'
              : 'Official Maharashtra DTE scrutiny checklist. Since you are filing the form on your own, upload these certificates directly to fe2026.mahacet.org.in.'}
          </p>
        </div>

        {/* Upload Button: Enabled only for ₹4,499 Mentorship */}
        {isMentorship && (
          <div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs shadow-md hover:bg-primary/90 flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document for Counselor</span>
            </button>
          </div>
        )}
      </div>

      {/* Upload Success Alert */}
      {uploadSuccessMsg && (
        <div className="p-4 rounded-xl bg-success/15 border border-success/30 text-success text-xs font-bold flex items-center gap-2 animate-slide-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{uploadSuccessMsg}</span>
        </div>
      )}

      {/* Tier Explanation Banner for Free vs ₹1,499 vs ₹4,499 */}
      {!isMentorship && (
        <div className="p-5 rounded-2xl bg-linear-to-r from-primary/10 via-background to-secondary/30 border border-primary/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-foreground text-sm">
                {isCounselorAssisted 
                  ? 'Counselor-Assisted Plan (Self-Filing)' 
                  : 'Free Tier • Mandatory ARC Scrutiny Guidelines'}
              </p>
              <p className="text-muted-foreground mt-1 leading-relaxed">
                {isCounselorAssisted ? (
                  <>
                    As a Counselor-Assisted student, <strong>you will submit your verified option form on your own</strong> directly on the official DTE portal (<a href="https://fe2026.mahacet.org.in" target="_blank" rel="noopener noreferrer" className="text-primary underline font-bold">fe2026.mahacet.org.in</a>).
                  </>
                ) : (
                  <>
                    Use this official DTE Maharashtra checklist to prepare your original certificates for physical/e-Scrutiny verification on <a href="https://fe2026.mahacet.org.in" target="_blank" rel="noopener noreferrer" className="text-primary underline font-bold">fe2026.mahacet.org.in</a>.
                  </>
                )}
              </p>
              <p className="text-[11px] text-primary font-semibold mt-1">
                ⭐ Want our senior counselors to handle complete document scrutiny and sit with you live while you fill the official DTE form?
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenUpgradeModal(isCounselorAssisted ? 'mentorship' : 'mentorship')}
            className="px-4 py-2.5 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md hover:bg-primary/90 shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Crown className="w-4 h-4 text-yellow-300" />
            <span>
              {isCounselorAssisted ? 'Upgrade to Full Mentorship (Pay Diff ₹2,500)' : 'Upgrade to VIP Mentorship (₹4,999)'}
            </span>
          </button>
        </div>
      )}

      {/* Dynamic Required Documents Checklist */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-foreground">
              {isMentorship ? 'Counselor Scrutiny Workspace' : 'Mandatory ARC Scrutiny Checklist'} ({documentsState.length} Documents for {studentProfile?.category})
            </h3>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isMentorship ? 'Counselor Verification Active' : 'Self-Filing Guidelines Ready'}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentsState.map((doc) => (
            <div 
              key={doc.id}
              className="p-4 rounded-xl bg-background border border-border hover:border-primary/40 transition-all flex flex-col justify-between gap-3 text-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{doc.name}</h4>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{doc.fileName}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Format: {doc.fileSize} • Mode: {doc.uploadedAt}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/60">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${doc.statusColor}`}>
                  {doc.status}
                </span>

                {isMentorship ? (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => alert(`Viewing ${doc.fileName}...`)}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                      title="View Document"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => alert(`Downloading ${doc.fileName}...`)}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] text-muted-foreground font-medium">
                    Upload on DTE Portal
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
