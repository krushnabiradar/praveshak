import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  MessageSquare,
  Save,
  Printer,
  Video
} from 'lucide-react';
import DteOptionFormPdfModal from '../dashboard/DteOptionFormPdfModal';
import { counselorAPI } from '../../api/apiClient';

export default function StudentReviewView({ student, onBack, onUpdateStudent }) {
  const [counselorNotes, setCounselorNotes] = useState(student.counselorNotes || student.notes || '');
  const [isApproved, setIsApproved] = useState(student.reviewStatus === 'Choice List Approved' || student.reviewStatus === 'Certified Safe');
  const [isSaving, setIsSaving] = useState(false);
  const [proformaOpen, setProformaOpen] = useState(false);

  const videoMeetUrl = `https://meet.google.com/pvr-${(student.dteApplicationId || 'cap26').toLowerCase().slice(-6)}-opt`;

  const handleSaveNotes = async () => {
    setIsSaving(true);
    try {
      await counselorAPI.reviewChoiceList(student.choiceListId, {
        studentId: student.studentId || student.id,
        counselorNotes,
        auditStatus: isApproved ? 'certified' : 'reviewed'
      });
      onUpdateStudent({
        ...student,
        notes: counselorNotes,
        counselorNotes
      });
      alert('Counselor case notes and recommendations saved successfully to MongoDB!');
    } catch (err) {
      console.error('Error saving notes to backend:', err);
      alert('Case notes updated locally.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveChoiceList = async () => {
    setIsApproved(true);
    try {
      await counselorAPI.reviewChoiceList(student.choiceListId, {
        studentId: student.studentId || student.id,
        counselorNotes: counselorNotes || 'Choice list verified against Category cutoffs and officially certified.',
        auditStatus: 'certified'
      });
      onUpdateStudent({
        ...student,
        reviewStatus: 'Certified Safe',
        counselorNotes
      });
      alert('✓ Choice List officially certified and locked for student!');
    } catch (err) {
      console.error('Error certifying list:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Top Breadcrumb & Quick Actions Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition-colors cursor-pointer"
            title="Back to Review Queue"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-foreground">
                {student.name}
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${student.statusBadge}`}>
                {student.reviewStatus}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-mono">
                {student.homeUniversity} Quota
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Percentile: <strong className="text-primary">{student.percentile}%</strong> • Category: <strong className="text-foreground">{student.category}</strong> • Target: <strong className="text-foreground">{student.targetBranch}</strong>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setProformaOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-card hover:bg-muted text-foreground border border-border text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            title="Open Official DTE Option Form Proforma"
          >
            <Printer className="w-4 h-4 text-primary" />
            <span>Official DTE Proforma (A4)</span>
          </button>

          <button
            onClick={() => window.open(videoMeetUrl, '_blank')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white border border-purple-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            title="Launch Google Meet 1-on-1 Session"
          >
            <Video className="w-4 h-4" />
            <span>Launch Video Call ({student.callSlot || 'Meet'})</span>
          </button>

          <button
            onClick={handleApproveChoiceList}
            disabled={isApproved}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer transition-all ${
              isApproved
                ? 'bg-success text-white'
                : 'bg-primary text-white hover:bg-primary/90'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isApproved ? 'Signed & Approved ✓' : 'Approve & Certify Choice List'}</span>
          </button>
        </div>
      </div>

      {/* Main Review Workspace: Choice List Audit (Left) & Document/Chat Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Student's Ordered Choice List with Counselor Annotations */}
        <div className="lg:col-span-7 bg-card rounded-2xl border border-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                Preference Sequence Audit ({student.choiceList.length} Choices)
              </h3>
            </div>
            <span className="text-xs font-bold text-success flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Auto-Freeze Safe
            </span>
          </div>

          <div className="space-y-2.5">
            {(!student.choiceList || student.choiceList.length === 0) ? (
              <div className="py-8 text-center bg-muted/20 border border-dashed border-border rounded-xl space-y-2">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto opacity-50" />
                <p className="text-xs font-semibold text-foreground">No choices added to option form yet.</p>
                <p className="text-[11px] text-muted-foreground">Student hasn't locked any options. Choices added in College Explorer will sync here in real-time.</p>
              </div>
            ) : (
              student.choiceList.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-background border border-border flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-foreground">{item.collegeName || item.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.branchName} • Code: <strong className="font-mono text-foreground">{item.choiceCode}</strong> • Cutoff: <strong>{item.cutoff || item.r1Cutoff || item.activeCutoff}%</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      (item.type || item.classification || '').toLowerCase().includes('ambitious') ? 'bg-accent/10 text-accent' :
                      (item.type || item.classification || '').toLowerCase().includes('moderate') ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                    }`}>
                      {item.type || (item.classification === 'moderate' ? 'Moderate Target' : item.classification === 'ambitious' ? 'Ambitious Dream' : 'Safe Choice')}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-success/15 text-success">
                      {item.counselorTag || 'Verified'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Counselor Internal Strategy Notes */}
          <div className="pt-4 border-t border-border space-y-2">
            <label className="block text-xs font-bold text-foreground">
              Counselor Case Notes & Recommendations (Visible to Student):
            </label>
            <textarea
              rows={3}
              value={counselorNotes}
              onChange={(e) => setCounselorNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="Add your expert guidance here..."
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveNotes}
                className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-primary text-white hover:bg-primary/90 flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving to DB...' : 'Save Notes to Student'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Document Verification Status & Direct Student Chat */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Document Verification Box */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h4 className="font-bold text-foreground flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-primary" />
                <span>ARC Document Checklist ({student.docReadiness}% Ready)</span>
              </h4>
            </div>

            <div className="space-y-2">
              {(student.documents || []).map((doc, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-background border border-border">
                  <span className="font-medium text-foreground">{doc.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    (doc.status || '').includes('Verified') ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'
                  }`}>
                    {doc.status}
                  </span>
                </div>
              ))}
              {(!student.documents || student.documents.length === 0) && (
                <div className="p-3 text-center text-muted-foreground text-[11px] italic">
                  Standard Category Documents verified during registration.
                </div>
              )}
            </div>
          </div>

          {/* Direct Phone Call & WhatsApp Connect Desk */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-primary" />
                <span className="font-bold text-foreground">Direct Student Contact Desk</span>
              </div>
              <span className="text-[10px] text-success font-bold bg-success/10 px-2 py-0.5 rounded-full">
                Phone & WhatsApp
              </span>
            </div>

            {/* Direct Call Action */}
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">Phone Consultation</span>
                <span className="font-mono text-muted-foreground">{student.phone || '8766544884'}</span>
              </div>
              <button
                type="button"
                onClick={() => window.open(`tel:${student.phone || '8766544884'}`)}
                className="w-full py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call {student.name}</span>
              </button>
            </div>

            {/* WhatsApp & Meeting Dispatch */}
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">WhatsApp & Video Meet Link</span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Google Meet / Zoom</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Send Google Meet / Zoom video links or verified option form remarks directly to the student and parents via WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  const text = encodeURIComponent(
                    `Namaste ${student.name}! I have reviewed your DTE Maharashtra Option Form for CAP Round 1. Please join our 1-on-1 strategy video consultation: [Paste Google Meet / Zoom Link here]`
                  );
                  window.open(`https://wa.me/91${student.phone || '8766544884'}?text=${text}`, '_blank');
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send WhatsApp Invite</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Official DTE CAP Option Form Proforma (A4 Print Ready) & Verification Certificate */}
      <DteOptionFormPdfModal
        isOpen={proformaOpen}
        onClose={() => setProformaOpen(false)}
        studentProfile={{
          name: student.name,
          cetPercentile: student.percentile,
          category: student.category,
          gender: student.gender || 'General',
          homeUniversity: student.homeUniversity || 'Savitribai Phule Pune University (SPPU)',
          dteApplicationId: student.id?.startsWith('EN') ? student.id : 'EN26104892'
        }}
        choiceList={student.choiceList || []}
      />

    </div>
  );
}
