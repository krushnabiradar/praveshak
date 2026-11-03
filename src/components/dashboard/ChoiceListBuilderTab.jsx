import React, { useState, useEffect } from 'react';
import {
  Trash2,
  AlertTriangle,
  Printer,
  CheckCircle2,
  Sparkles,
  Layers,
  Wand2,
  GripVertical,
  Lock
} from 'lucide-react';
import { choiceAPI, collegeAPI } from '../../api/apiClient';
import { useOptionFormStore } from '../../store/useOptionFormStore';
import { generateAutoBalancedChoiceList, COUNSELOR_STRATEGIES, normalizeCounselorStrategy } from '../../utils/autoBalancer';
import DteOptionFormPdfModal from './DteOptionFormPdfModal';

export default function ChoiceListBuilderTab({ 
  studentProfile, 
  choiceList, 
  isPremium: isPremiumProp,
  onReorderChoiceList, 
  onRemoveFromChoiceList,
  onOpenAuditModal,
  onOpenUpgradeModal,
  setActiveTab
}) {
  const isPremium = typeof isPremiumProp === 'boolean' ? isPremiumProp : Boolean(studentProfile?.isPremium);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeSimRound, setActiveSimRound] = useState('R1'); // 'R1' (Pref #1 auto-freeze), 'R2' (Pref #1-3 auto-freeze), 'R3' (Pref #1-6 auto-freeze)
  const [isDtePdfModalOpen, setIsDtePdfModalOpen] = useState(false);
  const [collegesData, setCollegesData] = useState([]);
  const [syncStatus, setSyncStatus] = useState('saved'); // 'saved' | 'syncing'
  const [justGeneratedMsg, setJustGeneratedMsg] = useState('');
  const [strategyMode, setStrategyMode] = useState(normalizeCounselorStrategy(studentProfile?.strategyMode) || 'round1_anchor');
  const [sequencingStrategy, setSequencingStrategy] = useState(studentProfile?.sequencingStrategy || 'branch_first');

  // Fetch full colleges dataset for auto-balancer
  useEffect(() => {
    collegeAPI.getAll(1000)
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setCollegesData(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // Instant generation directly from Student Profile & Admission DNA
  const handleAutoGenerateFromProfileDNA = (countToGenerate = 50, modeOverride = null, seqOverride = null) => {
    const activeMode = modeOverride || strategyMode;
    const activeSeq = seqOverride || sequencingStrategy;
    const listSource = Array.isArray(collegesData) && collegesData.length > 0 ? collegesData : [];
    if (listSource.length === 0) {
      collegeAPI.getAll(1000).then(res => {
        if (res.success && Array.isArray(res.data)) {
          setCollegesData(res.data);
          runDirectGeneration(res.data, countToGenerate, activeMode, activeSeq);
        }
      });
    } else {
      runDirectGeneration(listSource, countToGenerate, activeMode, activeSeq);
    }
  };

  const runDirectGeneration = (sourceData, countToGenerate, activeMode = strategyMode, activeSeq = sequencingStrategy) => {
    const isDiploma = studentProfile?.isDiploma || studentProfile?.stream === 'dse';
    const isJee = studentProfile?.primaryExam === 'jee_main';
    const activeExam = isJee ? 'jee_main' : isDiploma ? 'diploma' : 'mht_cet';
    const currentPercentile = isJee 
      ? (studentProfile?.jeePercentile || 92.5)
      : isDiploma
      ? (studentProfile?.diplomaPercentage || 75.0)
      : (studentProfile?.cetPercentile || 95.0);

    const hasSpecificUnis = Array.isArray(studentProfile?.targetUniversities) && studentProfile.targetUniversities.length > 0 && !studentProfile.targetUniversities.includes('all');
    const hasSpecificDistricts = Array.isArray(studentProfile?.targetDistricts) && studentProfile.targetDistricts.length > 0 && !studentProfile.targetDistricts.includes('all');
    const hasSpecificBranches = Array.isArray(studentProfile?.targetBranches) && studentProfile.targetBranches.length > 0 && !studentProfile.targetBranches.includes('all');

    const result = generateAutoBalancedChoiceList({
      percentile: currentPercentile,
      meritRank: isJee ? (studentProfile?.jeeMeritRank || null) : (studentProfile?.cetMeritRank || null),
      category: studentProfile?.category || 'OPEN',
      gender: studentProfile?.gender || 'General',
      targetBranches: hasSpecificBranches ? studentProfile.targetBranches : ['all'],
      targetUniversities: hasSpecificUnis ? studentProfile.targetUniversities : ['all'],
      targetDistricts: hasSpecificDistricts ? studentProfile.targetDistricts : ['all'],
      strictLocation: hasSpecificUnis || hasSpecificDistricts,
      targetColleges: studentProfile?.targetColleges || [],
      strategyMode: activeMode,
      sequencingStrategy: activeSeq,
      enableTfwsPairing: true,
      targetChoiceCount: countToGenerate,
      isTFWS: Boolean(studentProfile?.isTFWS) && activeExam === 'mht_cet',
      examType: activeExam,
      collegesSource: sourceData
    });

    if (result && Array.isArray(result.choices)) {
      const maxAllowed = Math.min(300, Math.max(countToGenerate, 10));
      const choicesToApply = result.choices.slice(0, maxAllowed);
      useOptionFormStore.getState().setChoices(choicesToApply);
      setJustGeneratedMsg(`⚡ Generated ${choicesToApply.length} choices using ${activeMode.toUpperCase()} strategy (${activeSeq === 'branch_first' ? 'Branch-First' : 'College-First'})!`);
      setTimeout(() => setJustGeneratedMsg(''), 4500);
    }
  };

  // Debounced auto-sync choices to server
  useEffect(() => {
    if (Array.isArray(choiceList) && choiceList.length > 0) {
      setSyncStatus('syncing');
      const timer = setTimeout(() => {
        choiceAPI.save({
          choices: choiceList,
          strategyMode,
          sequencingStrategy,
          targetBranches: studentProfile?.targetBranches || ['cs'],
          targetUniversities: studentProfile?.targetUniversities || [],
          targetDistricts: studentProfile?.targetDistricts || [],
          strictLocation: Boolean(studentProfile?.strictLocation),
          dnaMetadata: {
            dteApplicationId: studentProfile?.dteApplicationId || 'EN26104892',
            cetPercentile: studentProfile?.cetPercentile,
            category: studentProfile?.category,
            homeUniversity: studentProfile?.homeUniversity,
            isTFWS: studentProfile?.isTFWS
          }
        })
          .then(() => setSyncStatus('saved'))
          .catch(() => setSyncStatus('saved'));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [choiceList, strategyMode, sequencingStrategy]);

  const MAX_CHOICES = 300;
  const filledCount = choiceList.length;
  const remainingCount = Math.max(0, MAX_CHOICES - filledCount);
  const capacityPercent = Math.min(100, Math.round((filledCount / MAX_CHOICES) * 100));

  const effectivePercentile = parseFloat(
    studentProfile?.admissionType === 'direct_second_year' 
      ? studentProfile?.diplomaPercentage 
      : studentProfile?.primaryExam === 'jee_main' 
      ? studentProfile?.jeePercentile 
      : studentProfile?.cetPercentile
  ) || 90.0;

  // Unified metadata and classification helper for any choice item
  const getChoiceMeta = (item) => {
    const rawCutoff = typeof item.cutoff === 'number' 
      ? item.cutoff 
      : parseFloat(String(item.cutoff || item.r1Cutoff || '').replace('%', ''));

    if (!isNaN(rawCutoff) && rawCutoff > 0) {
      const diff = rawCutoff - effectivePercentile;
      if (diff >= 5.0) {
        return { tag: 'Dream', cls: 'ambitious', badgeClass: 'bg-accent/10 text-accent border border-accent/20' };
      }
      if (diff >= 0.0) {
        return { tag: 'Target', cls: 'moderate', badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' };
      }
      return { tag: 'Safe', cls: 'safe', badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' };
    }

    if (item.classification === 'ambitious' || item.type?.includes('Dream') || item.typeLabel?.includes('Dream')) {
      return { tag: 'Dream', cls: 'ambitious', badgeClass: 'bg-accent/10 text-accent border border-accent/20' };
    }
    if (item.classification === 'moderate' || item.type?.includes('Target') || item.typeLabel?.includes('Target')) {
      return { tag: 'Target', cls: 'moderate', badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' };
    }
    return { tag: 'Safe', cls: 'safe', badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' };
  };

  // Multi-round auto-freeze detection based on 2026-27 Information Brochure:
  // Round 1: Choice #1
  // Round 2: Choices #1, #2, #3
  // Round 3: Choices #1, #2, #3, #4, #5, #6
  const freezeLimitIndex = activeSimRound === 'R1' ? 1 : activeSimRound === 'R2' ? 3 : 6;
  
  const flaggedAutoFreezeChoices = choiceList
    .slice(0, freezeLimitIndex)
    .map((item, idx) => ({ item, index: idx + 1, meta: getChoiceMeta(item) }))
    .filter(({ item, meta }) => meta.cls === 'safe' && (parseFloat(item.cutoff || 0) < effectivePercentile - 3.0));

  const hasAutoFreezeRisk = flaggedAutoFreezeChoices.length > 0;

  const dreamCount = choiceList.filter(c => getChoiceMeta(c).cls === 'ambitious').length;
  const targetCount = choiceList.filter(c => getChoiceMeta(c).cls === 'moderate').length;
  const safeCount = choiceList.filter(c => getChoiceMeta(c).cls === 'safe').length;

  // 100% Visible, Smooth Custom Pointer Drag-and-Drop System with 60fps Auto-Scrolling
  const [activeDrag, setActiveDrag] = useState(null); // { index, item, clientX, clientY, cardWidth, cardHeight, grabOffsetX, grabOffsetY, overIndex }
  const activeDragRef = React.useRef(null);
  const scrollAnimFrameRef = React.useRef(null);
  const latestPointerYRef = React.useRef(0);
  const itemRefs = React.useRef([]);

  const handlePointerDown = (e, index) => {
    if (!isPremium && index >= 10) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    
    // If the user clicked on an interactive button (move up/down, delete), don't start drag
    if (e.target.closest('button, a, input, select, textarea')) return;

    const item = choiceList[index];
    if (!item) return;

    // Prevent text selection during drag
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const cardWidth = rect.width;
    const cardHeight = rect.height;
    const grabOffsetX = startX - rect.left;
    const grabOffsetY = startY - rect.top;

    latestPointerYRef.current = startY;

    const initialDrag = {
      index,
      item,
      clientX: startX,
      clientY: startY,
      cardWidth,
      cardHeight,
      grabOffsetX,
      grabOffsetY,
      overIndex: index
    };

    activeDragRef.current = initialDrag;
    setActiveDrag(initialDrag);

    // Auto-scroll loop when dragging near viewport edges (supports large 300-choice lists)
    const scrollThreshold = 110; // px from viewport edge
    const maxScrollSpeed = 24;   // px per frame

    const autoScrollLoop = () => {
      if (!activeDragRef.current) return;

      const currentY = latestPointerYRef.current;
      const viewportHeight = window.innerHeight;
      let scrollDelta = 0;

      if (currentY < scrollThreshold) {
        const factor = (scrollThreshold - Math.max(0, currentY)) / scrollThreshold;
        scrollDelta = -Math.max(3, Math.round(factor * maxScrollSpeed));
      } else if (currentY > viewportHeight - scrollThreshold) {
        const factor = (currentY - (viewportHeight - scrollThreshold)) / scrollThreshold;
        scrollDelta = Math.max(3, Math.round(factor * maxScrollSpeed));
      }

      if (scrollDelta !== 0) {
        window.scrollBy({ top: scrollDelta, behavior: 'instant' });

        // Update target index continuously as page scrolls under cursor
        let bestIndex = activeDragRef.current.overIndex;
        let minDistance = Infinity;

        for (let i = 0; i < choiceList.length; i++) {
          const el = itemRefs.current[i];
          if (el) {
            const cardRect = el.getBoundingClientRect();
            const midY = cardRect.top + cardRect.height / 2;
            const dist = Math.abs(currentY - midY);
            if (dist < minDistance) {
              minDistance = dist;
              bestIndex = i;
            }
          }
        }

        if (bestIndex !== activeDragRef.current.overIndex) {
          const updated = {
            ...activeDragRef.current,
            overIndex: bestIndex
          };
          activeDragRef.current = updated;
          setActiveDrag(updated);
        }
      }

      scrollAnimFrameRef.current = requestAnimationFrame(autoScrollLoop);
    };

    scrollAnimFrameRef.current = requestAnimationFrame(autoScrollLoop);

    const handlePointerMove = (moveEvent) => {
      moveEvent.preventDefault();
      const currentX = moveEvent.clientX;
      const currentY = moveEvent.clientY;

      latestPointerYRef.current = currentY;

      // Find closest card by distance to its vertical midpoint
      let bestIndex = index;
      let minDistance = Infinity;

      for (let i = 0; i < choiceList.length; i++) {
        const el = itemRefs.current[i];
        if (el) {
          const cardRect = el.getBoundingClientRect();
          const midY = cardRect.top + cardRect.height / 2;
          const dist = Math.abs(currentY - midY);
          if (dist < minDistance) {
            minDistance = dist;
            bestIndex = i;
          }
        }
      }

      const updated = {
        ...activeDragRef.current,
        clientX: currentX,
        clientY: currentY,
        overIndex: bestIndex
      };

      activeDragRef.current = updated;
      setActiveDrag(updated);
    };

    const handlePointerUp = () => {
      if (scrollAnimFrameRef.current) {
        cancelAnimationFrame(scrollAnimFrameRef.current);
        scrollAnimFrameRef.current = null;
      }

      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);

      const dragInfo = activeDragRef.current;
      if (dragInfo && dragInfo.overIndex !== dragInfo.index) {
        onReorderChoiceList(dragInfo.index, dragInfo.overIndex);
      }

      activeDragRef.current = null;
      setActiveDrag(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handleSmartSort = () => {
    // Sort in strict descending order of cutoffs (Dream highest cutoffs first -> Target -> Safety lowest cutoffs)
    const sorted = [...choiceList].sort((a, b) => b.cutoff - a.cutoff);
    sorted.forEach((item, newIdx) => {
      const currentIdx = choiceList.findIndex(c => c.choiceCode === item.choiceCode);
      if (currentIdx !== -1 && currentIdx !== newIdx) {
        onReorderChoiceList(currentIdx, newIdx);
      }
    });
  };

  const handleCopyFormattedList = () => {
    const listToCopy = isPremium ? choiceList : choiceList.slice(0, 10);
    let text = listToCopy.map((c, i) => `${i + 1}. [${c.choiceCode}] ${c.collegeName} - ${c.branchName} (Cutoff: ${c.cutoff}%)`).join('\n');
    if (!isPremium && choiceList.length > 10) {
      text += `\n\n🔒 +${choiceList.length - 10} more preferences locked. Upgrade to Counselor-Assisted Package (₹2,499) at Praveshak to unlock all 300 choice codes.`;
    }
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Actions */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-foreground">
              Official CAP Option Form Sequencer
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold border border-primary/20">
              State CET Cell Max 300 Rule
            </span>
            {choiceList.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-500/20 animate-fade-in">
                <span className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'syncing' ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
                <span>{syncStatus === 'syncing' ? 'Syncing...' : 'Auto-saved to Cloud'}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            As per Section 9(1)(g) of the 2026–27 DTE brochure, candidates can submit between <strong>1 and 300 choices</strong> in decreasing preference order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Instant Auto-Generate from Profile DNA Button & Presets */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-linear-to-r from-primary/15 to-accent/15 border border-primary/30 shadow-xs">
            <button
              type="button"
              onClick={() => handleAutoGenerateFromProfileDNA(isPremium ? 50 : 10)}
              className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-linear-to-r from-primary to-accent text-white shadow-sm hover:shadow-md flex items-center gap-1.5 cursor-pointer transition-all hover:scale-[1.02]"
              title="Generate choices instantly using your saved Profile DNA"
            >
              <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" style={{ animationDuration: '4s' }} />
              <span>⚡ Generate from DNA</span>
            </button>

            {/* Quick Choice Count Presets */}
            <div className="hidden sm:flex items-center gap-1 pl-1 pr-0.5">
              {[
                { count: 30, label: '30' },
                { count: 50, label: '50' },
                { count: 100, label: '100' },
                { count: 300, label: '300' }
              ].map(preset => (
                <button
                  key={preset.count}
                  type="button"
                  onClick={() => handleAutoGenerateFromProfileDNA(preset.count)}
                  className="px-2 py-1 rounded-lg text-[10px] font-black bg-card/80 hover:bg-card text-foreground border border-border/60 hover:border-primary/40 cursor-pointer transition-all"
                  title={`Generate ${preset.count} choices`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shortcut to Edit DNA in Profile Tab */}
          {setActiveTab && (
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-card text-muted-foreground hover:text-foreground hover:bg-muted border border-border shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Configure Target Branches, Universities & Pinned Colleges in Candidate Profile"
            >
              <span>🎯 Edit DNA</span>
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-mono font-bold">
                {(!studentProfile?.targetBranches || studentProfile?.targetBranches.includes('all') || studentProfile?.targetBranches.length === 0 ? 'ALL' : studentProfile.targetBranches[0].toUpperCase())} • {(!studentProfile?.targetUniversities || studentProfile?.targetUniversities.includes('all') || studentProfile?.targetUniversities.length === 0 ? 'ALL MH' : studentProfile.targetUniversities[0].toUpperCase())}{studentProfile?.targetDistricts?.[0] && !studentProfile?.targetDistricts?.includes('all') ? ` (${studentProfile.targetDistricts[0].toUpperCase()})` : ''}
              </span>
            </button>
          )}

          {/* Smart Order by Cutoffs (Paid Only) */}
          {isPremium && choiceList.length > 1 && (
            <button
              onClick={handleSmartSort}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              title="Auto-arrange from highest cutoff dream choices down to safety choices"
            >
              <Wand2 className="w-3.5 h-3.5 text-primary" />
              <span>Smart Order</span>
            </button>
          )}

          {/* WhatsApp Share to Parents / Counselor (Paid Only) */}
          {isPremium && choiceList.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const top5 = choiceList.slice(0, 5).map((c, i) => `${i + 1}. [${c.collegeCode || c.code || ''}] ${c.shortName || c.collegeName || c.name} - ${c.branchName} (${c.cutoff || c.activeCutoff}%)`).join('\n');
                const last2 = choiceList.slice(-2).map((c, i) => `• Safe Backup: [${c.collegeCode || c.code || ''}] ${c.shortName || c.collegeName || c.name} - ${c.branchName}`).join('\n');
                const msg = encodeURIComponent(
                  `🎓 *MHT-CET 2026 CAP Option Form Summary*\n` +
                  `👤 *Candidate:* ${studentProfile?.fullName || 'Candidate'}\n` +
                  `📊 *Percentile:* ${studentProfile?.cetPercentile || 90.0}%\n` +
                  `🏷️ *Category:* ${studentProfile?.category || 'OPEN'} | *Quota:* ${studentProfile?.homeUniversity || 'SPPU'}\n` +
                  `📋 *Total Choices Filled:* ${choiceList.length} Preferences\n\n` +
                  `🌟 *Top Dream Preferences:*\n${top5}\n\n` +
                  `🛡️ *Safety Net:*\n${last2}\n\n` +
                  `⚡ Generated via Praveshak AI CAP Engine`
                );
                window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Share formatted option form with parents or counselor on WhatsApp"
            >
              <span>📲 Share on WhatsApp</span>
            </button>
          )}

          {/* Official DTE Proforma PDF Print Button (Paid Only) */}
          {isPremium && choiceList.length > 0 && (
            <button
              type="button"
              onClick={() => setIsDtePdfModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-card text-foreground hover:bg-muted border border-border shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Print official DTE submission format with candidate details"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              <span>Print DTE PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Option Form Real Counselor Strategy Control Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 font-bold text-foreground pr-2 border-r border-border">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Counselor Strategy:</span>
          </div>

          {/* Strategy Mode Buttons */}
          <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-muted/60 border border-border gap-1">
            {[
              { id: 'round1_anchor', label: '🎯 Round 1 Betterment Anchor', desc: 'Secure R1 Allotment + Float for R2 Upgrade (Dream Reach → High Target → Safety Anchor)' },
              { id: 'aggressive_upgrade', label: '🚀 Aggressive Betterment', desc: 'Round 2/3 Upward Climbing (Dream Reach & High Target Focus)' },
              { id: 'conservative_safety', label: '🛡️ Guaranteed Safety Net', desc: 'Maximum Allotment Assurance (Target Match + Deep Safety Backups)' }
            ].map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setStrategyMode(m.id);
                  const activeCount = choiceList.length > 0 ? choiceList.length : 30;
                  handleAutoGenerateFromProfileDNA(activeCount, m.id, sequencingStrategy);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  strategyMode === m.id
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                }`}
                title={m.desc}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sequencing Strategy Selection */}
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-semibold text-[11px]">Sequencing Rule:</span>
          <select
            value={sequencingStrategy}
            onChange={(e) => {
              const newSeq = e.target.value;
              setSequencingStrategy(newSeq);
              const activeCount = choiceList.length > 0 ? choiceList.length : 30;
              handleAutoGenerateFromProfileDNA(activeCount, strategyMode, newSeq);
            }}
            className="px-3 py-1.5 text-xs font-bold rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="branch_first">🏷️ Branch-First (All CS → IT → ENTC)</option>
            <option value="college_first">🏛️ College-First (Top College All Disciplines)</option>
          </select>
        </div>
      </div>

      {/* Live Strategy Breakdown Badges */}
      {choiceList.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-bold text-foreground">Dream Choices</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent font-mono font-extrabold text-xs">
              {choiceList.filter(c => c.classification === 'ambitious').length} ({Math.round((choiceList.filter(c => c.classification === 'ambitious').length / choiceList.length) * 100)}%)
            </span>
          </div>

          <div className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-xs font-bold text-foreground">Target Choices</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono font-extrabold text-xs">
              {choiceList.filter(c => c.classification === 'moderate').length} ({Math.round((choiceList.filter(c => c.classification === 'moderate').length / choiceList.length) * 100)}%)
            </span>
          </div>

          <div className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-foreground">Safe Backups</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-extrabold text-xs">
              {choiceList.filter(c => c.classification === 'safe').length} ({Math.round((choiceList.filter(c => c.classification === 'safe').length / choiceList.length) * 100)}%)
            </span>
          </div>

          <div className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="text-xs font-bold text-foreground">Rule 9 Auto-Freeze</span>
            </div>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              choiceList[0]?.classification === 'ambitious'
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
            }`}>
              {choiceList[0]?.classification === 'ambitious' ? '🛡️ Safe (#1 is Dream)' : '⚠️ Moderate at #1'}
            </span>
          </div>
        </div>
      )}

      {/* Instant Feedback Toast Banner */}
      {justGeneratedMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{justGeneratedMsg}</span>
        </div>
      )}

      {/* 300 Max Choice Capacity Progress Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-2 text-xs">
        <div className="flex items-center justify-between font-bold">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <span>Option Form Capacity Utilization</span>
          </div>
          <span className="text-muted-foreground">
            <strong className="text-foreground">{filledCount}</strong> / {MAX_CHOICES} Choices Filled ({remainingCount} Slots Available)
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              filledCount < 10 ? 'bg-amber-500' : filledCount <= 100 ? 'bg-primary' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(4, capacityPercent)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between text-[11px] text-muted-foreground pt-0.5">
          <span>💡 Recommended: Add 20–30 Dream choices, 30–50 Target choices, and 20+ Safety choices.</span>
          <span className="font-semibold text-primary">{capacityPercent}% Utilized</span>
        </div>
      </div>

      {/* Free Tier Upgrade Banner */}
      {!isPremium && (
        <div className="p-4 rounded-2xl bg-linear-to-r from-amber-500/10 via-primary/10 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-foreground">Free Account: 10 Choice Draft Limit</p>
              <p className="text-[11px] text-muted-foreground">
                Upgrade to the <strong>Counselor-Assisted Package (₹2,499)</strong> to unlock the full 300 DTE Option Form preferences (from all <strong>2,150+ choices</strong> in Maharashtra) and official counselor certification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenUpgradeModal}
            className="px-4 py-2 rounded-xl bg-primary text-white font-extrabold text-xs shadow-sm hover:bg-primary/90 shrink-0 cursor-pointer"
          >
            Unlock 300 Preferences (₹2,499)
          </button>
        </div>
      )}

      {/* Round-Specific Auto-Freeze Simulator Toggle */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-foreground">Multi-Round Auto-Freeze Vulnerability Check</span>
            <p className="text-[11px] text-muted-foreground">
              Select the CAP round to test against the 2026–27 brochure auto-freeze thresholds:
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-muted border border-border self-start sm:self-auto">
            <button
              onClick={() => setActiveSimRound('R1')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSimRound === 'R1' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Round 1 (Pref #1 Locks)
            </button>
            <button
              onClick={() => setActiveSimRound('R2')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSimRound === 'R2' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Round 2 (Pref #1-#3 Locks)
            </button>
            <button
              onClick={() => setActiveSimRound('R3')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSimRound === 'R3' ? 'bg-primary text-white shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Round 3 (Pref #1-#6 Locks)
            </button>
          </div>
        </div>

        {/* Warning or Success Display */}
        {hasAutoFreezeRisk ? (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs space-y-1.5 animate-pulse">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                CRITICAL WARNING: Auto-Freeze Risk in {activeSimRound === 'R1' ? 'Preference #1' : activeSimRound === 'R2' ? 'Preferences #1 to #3' : 'Preferences #1 to #6'}!
              </span>
            </div>
            <p className="text-foreground/90 text-[11px] leading-relaxed">
              In <strong>{activeSimRound === 'R1' ? 'Round 1' : activeSimRound === 'R2' ? 'Round 2' : 'Round 3'}</strong>, getting allotted in your top {freezeLimitIndex} choices triggers a <strong>MANDATORY AUTO-FREEZE</strong>. 
              You currently have safety college(s) ({flaggedAutoFreezeChoices.map(f => `#${f.index} ${f.item.collegeName}`).join(', ')}) placed in these auto-freeze slots with cutoffs comfortably below your {studentProfile?.cetPercentile || 0}%. 
              Click <strong>"Smart Order"</strong> above to move ambitious dream colleges to the top.
            </p>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <div>
                <span className="font-bold">Top {freezeLimitIndex} Choices are Auto-Freeze Safe!</span>
                <p className="text-[11px] text-muted-foreground">
                  Your top preferences are ambitious dream choices. If not allotted, you will safely roll over with Betterment rights into later rounds.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white shrink-0">
              SAFE SEQUENCE
            </span>
          </div>
        )}
      </div>

      {/* 3-Tier Pyramidal Balance Gauge */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-muted/40 border border-border text-center text-xs">
        <div className="p-2.5 rounded-xl bg-card border border-border space-y-0.5">
          <p className="text-[11px] text-accent font-bold">Dream Reach (Tier 1)</p>
          <p className="text-xl font-extrabold text-foreground">
            {dreamCount}
            {filledCount > 0 && <span className="text-xs font-normal text-muted-foreground ml-1.5">({Math.round((dreamCount / filledCount) * 100)}%)</span>}
          </p>
          <p className="text-[10px] text-muted-foreground">+1.5% to +4.5% Δ • Rule 9 Safe</p>
        </div>
        <div className="p-2.5 rounded-xl bg-card border border-border space-y-0.5">
          <p className="text-[11px] text-amber-500 font-bold">Target Match (Tier 2)</p>
          <p className="text-xl font-extrabold text-foreground">
            {targetCount}
            {filledCount > 0 && <span className="text-xs font-normal text-muted-foreground ml-1.5">({Math.round((targetCount / filledCount) * 100)}%)</span>}
          </p>
          <p className="text-[10px] text-muted-foreground">±1.5% Δ • High Probability</p>
        </div>
        <div className="p-2.5 rounded-xl bg-card border border-border space-y-0.5">
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">Safety Anchor (Tier 3)</p>
          <p className="text-xl font-extrabold text-foreground">
            {safeCount}
            {filledCount > 0 && <span className="text-xs font-normal text-muted-foreground ml-1.5">({Math.round((safeCount / filledCount) * 100)}%)</span>}
          </p>
          <p className="text-[10px] text-muted-foreground">-2.5% to -6.0% Δ • 100% Security</p>
        </div>
      </div>

      {/* Numbered Choices List with Drag & Drop Reordering */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border text-xs gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-foreground">
              Ordered Options Sequence (1 to {(choiceList || []).length})
            </span>
            <span className="inline-flex text-[11px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full items-center gap-1">
              <GripVertical className="w-3 h-3 text-primary shrink-0" /> Click & drag anywhere on a row to reorder
            </span>
          </div>
          <button
            onClick={handleCopyFormattedList}
            className="font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            {copiedAll ? '✓ Copied Choice Codes!' : '📋 Copy All Choice Codes'}
          </button>
        </div>

        {/* Table Column Headers & Rows Container with Smooth Horizontal Scroll */}
        <div className="overflow-x-auto -mx-2 sm:mx-0 px-2 sm:px-0">
          <div className="min-w-230 space-y-2">
            {/* Table Column Headers */}
            {choiceList.length > 0 && (
              <div className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-muted/70 border border-border text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider">
                <div className="w-16 shrink-0 flex items-center gap-1">Pref #</div>
                <div className="flex-1 min-w-50">Institute / College Name</div>
                <div className="w-44 shrink-0">Branch Discipline</div>
                <div className="w-28 shrink-0 text-center">Choice Code</div>
                <div className="w-20 shrink-0 text-right">Cutoff %</div>
                <div className="w-20 shrink-0 text-center">Region</div>
                <div className="w-16 shrink-0 text-right">Action</div>
              </div>
            )}

            {choiceList.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm font-bold text-foreground">No choices added yet</p>
                <p className="text-xs text-muted-foreground">
                  Go to the Candidate Profile tab to set your DNA, or click "⚡ Generate from DNA" above.
                </p>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white cursor-pointer"
                >
                  Set Profile DNA
                </button>
              </div>
            ) : (
              <div className="space-y-2 relative">
                {choiceList.map((item, idx) => {
                  const meta = getChoiceMeta(item);
                  const isAutoFreezeSlot = idx < freezeLimitIndex;
                  const isRisky = isAutoFreezeSlot && meta.cls === 'safe' && (parseFloat(item.cutoff || 0) < effectivePercentile - 1.5);
                  const isBeingDragged = activeDrag?.index === idx;
                  const isDropTarget = activeDrag?.overIndex === idx && activeDrag?.index !== idx;
                  const isLocked = !isPremium && idx >= 10;

                  return (
                    <React.Fragment key={item.choiceCode || idx}>
                      {/* Inline Paywall / Upgrade CTA displayed right before choice #11 */}
                      {idx === 10 && !isPremium && (
                        <div className="my-4 p-5 rounded-2xl bg-linear-to-r from-amber-500/10 via-primary/10 to-transparent border-2 border-dashed border-primary/40 shadow-lg text-center space-y-3">
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                            <Lock className="w-3.5 h-3.5" />
                            <span>{choiceList.length - 10} More Smart DNA Choices Locked</span>
                          </div>
                          <h4 className="text-base font-extrabold text-foreground">
                            Unlock, Reorder & Print Your Complete {choiceList.length} Preference List
                          </h4>
                          <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Upgrade to Counselor-Assisted Package to unlock all 300 preferences, 1-on-1 counselor review, DTE Rule 9 freeze protection, and official printable PDF.
                          </p>
                          <button
                            type="button"
                            onClick={onOpenUpgradeModal}
                            className="px-6 py-2.5 rounded-xl bg-linear-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-extrabold text-xs shadow-md hover:shadow-lg transition-all transform hover:scale-[1.02] cursor-pointer inline-flex items-center gap-2"
                          >
                            <Sparkles className="w-4 h-4 text-yellow-300" />
                            <span>Unlock All {choiceList.length} Preferences (₹2,499)</span>
                          </button>
                        </div>
                      )}

                      {/* Choice Row (Interactive for 1-10; Blurred Preview for 11+) */}
                      <div
                        ref={el => itemRefs.current[idx] = el}
                        onPointerDown={(e) => handlePointerDown(e, idx)}
                        className={`w-full p-3 rounded-2xl transition-all text-xs select-none box-border ${
                          isLocked
                            ? 'bg-muted/20 border border-dashed border-border/70 opacity-70 cursor-default'
                            : isBeingDragged 
                            ? 'border-2 border-dashed border-primary/70 bg-primary/10 shadow-inner ring-2 ring-primary/20 opacity-40 cursor-grabbing' 
                            : isDropTarget
                            ? 'border-2 border-primary ring-4 ring-primary/30 bg-primary/15 shadow-xl scale-[1.01]' 
                            : isRisky 
                            ? 'border border-destructive/60 bg-destructive/5 ring-1 ring-destructive/30 hover:border-destructive cursor-move touch-none' 
                            : 'bg-card border border-border hover:border-primary hover:shadow-md hover:bg-card/95 cursor-move touch-none'
                        }`}
                      >
                        {/* High-Precision Flexbox Layout */}
                        <div className="flex items-center gap-3 w-full">
                          
                          {/* Col 1: Reorder Grip & Pref Badge */}
                          <div className="w-16 shrink-0 flex items-center gap-1.5">
                            {isLocked ? (
                              <div className="p-1.5 rounded-lg text-muted-foreground/40 bg-muted/40 flex items-center justify-center shrink-0 border border-border/40">
                                <Lock className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div 
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-primary bg-muted/80 hover:bg-primary/10 flex items-center justify-center transition-all shrink-0 border border-border/60 cursor-move"
                                title="Click & Drag to reorder sequence"
                              >
                                <GripVertical className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <div className={`w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs ${
                              isLocked ? 'bg-muted text-muted-foreground border border-border' : isRisky ? 'bg-destructive text-white' : 'bg-primary/10 text-primary border border-primary/20'
                            }`}>
                              #{idx + 1}
                            </div>
                          </div>

                          {/* Col 2: Institute / College Name */}
                          <div className="flex-1 min-w-50">
                            {isLocked ? (
                              <div className="blur-xs select-none pointer-events-none opacity-60">
                                <p className="font-bold text-foreground text-xs leading-tight">
                                  {item.collegeName || 'Government / Autonomous Engineering College'}
                                </p>
                                <span className="text-[10px] text-muted-foreground">{item.city || 'Maharashtra'}</span>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className="font-bold text-foreground text-xs leading-tight" title={item.collegeName}>
                                    {item.collegeName}
                                  </p>
                                  {isRisky && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-destructive text-white uppercase animate-pulse shrink-0">
                                      Auto-Freeze Risk
                                    </span>
                                  )}
                                  {item.isTopPick && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                                      Top Pick
                                    </span>
                                  )}
                                  {(item.activeInCurrentSeatMatrix === false || item.activeInSeatMatrix === false) && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 shrink-0" title="This branch code is discontinued or closed in the active official Seat Matrix">
                                      ⚠️ Discontinued Choice
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-muted-foreground">{item.city || item.type || 'Private'}</span>
                              </>
                            )}
                          </div>

                          {/* Col 3: Branch Discipline */}
                          <div className="w-44 shrink-0 min-w-0">
                            {isLocked ? (
                              <p className="font-semibold text-primary/60 text-xs blur-xs select-none pointer-events-none opacity-60">
                                {item.branchName || 'Computer Engineering / AI & Data Science'}
                              </p>
                            ) : (
                              <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs truncate" title={item.branchName}>
                                {item.branchName}
                              </p>
                            )}
                          </div>

                          {/* Col 4: Choice Code */}
                          <div className="w-28 shrink-0 text-center">
                            {isLocked ? (
                              <code className="font-mono text-muted-foreground/60 font-bold text-xs bg-muted/60 px-2 py-0.5 rounded border border-border/40 inline-block blur-[3px] select-none">
                                ••••••••••
                              </code>
                            ) : (
                              <code className="font-mono text-foreground font-bold text-xs bg-muted/80 px-2 py-0.5 rounded border border-border/60 inline-block whitespace-nowrap">
                                {item.choiceCode}
                              </code>
                            )}
                          </div>

                          {/* Col 5: Cutoff % */}
                          <div className="w-20 shrink-0 text-right">
                            {isLocked ? (
                              <span className="font-bold text-muted-foreground/60 text-xs blur-[3px] select-none">
                                ••.•%
                              </span>
                            ) : (
                              <span className="font-black text-foreground text-xs whitespace-nowrap">
                                {typeof item.cutoff === 'number' ? `${item.cutoff}%` : item.cutoff ? `${item.cutoff}` : '-'}
                              </span>
                            )}
                          </div>

                          {/* Col 6: Region & Classification */}
                          <div className="w-20 shrink-0 text-center flex flex-col items-center justify-center gap-0.5">
                            {isLocked ? (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5" /> Locked
                              </span>
                            ) : (
                              <>
                                <span className="text-[10px] text-muted-foreground font-medium uppercase">
                                  {item.homeUniversity || item.region || 'SPPU'}
                                </span>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${meta.badgeClass}`}>
                                  {meta.tag}
                                </span>
                              </>
                            )}
                          </div>

                          {/* Col 7: Action (Delete or Upgrade Unlock) */}
                          <div className="w-16 shrink-0 flex justify-end">
                            {isLocked ? (
                              <button
                                type="button"
                                onClick={onOpenUpgradeModal}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-primary hover:bg-primary/10 border border-primary/30 cursor-pointer transition-colors"
                              >
                                Unlock
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onRemoveFromChoiceList(item.choiceCode)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                                title="Remove Option from Choice List"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>

            {/* Bottom Upgrade Bar for Free Users when list > 10 */}
            {!isPremium && choiceList.length > 10 && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={onOpenUpgradeModal}
                  className="px-6 py-2.5 rounded-xl bg-primary text-white font-extrabold text-xs shadow-sm hover:bg-primary/90 cursor-pointer inline-flex items-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Upgrade to Unlock All {choiceList.length} Preferences (₹2,499)</span>
                </button>
              </div>
            )}
          </div>

      {/* Floating 100% Visible Drag Preview Card matching exact source width and grab anchor */}
      {activeDrag && (
        <div
          className="fixed pointer-events-none z-999999 p-3 rounded-2xl bg-card border-2 border-primary shadow-2xl text-xs flex items-center justify-between gap-3 text-foreground ring-4 ring-primary/30 opacity-100 backdrop-blur-none"
          style={{
            width: `${activeDrag.cardWidth}px`,
            left: `${activeDrag.clientX - activeDrag.grabOffsetX}px`,
            top: `${activeDrag.clientY - activeDrag.grabOffsetY}px`,
            transform: 'translate3d(0, 0, 0)'
          }}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <div className="p-1.5 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
              <GripVertical className="w-3.5 h-3.5" />
            </div>
            <div className="w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 bg-primary text-white shadow-xs">
              #{activeDrag.overIndex + 1}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-foreground text-xs truncate">
                {activeDrag.item.collegeName}
              </p>
              <div className="flex items-center gap-2 text-muted-foreground text-[10px]">
                <span className="font-semibold text-primary">{activeDrag.item.branchName}</span>
                <span>•</span>
                <code>{activeDrag.item.choiceCode}</code>
                <span>•</span>
                <strong>{activeDrag.item.cutoff}%</strong>
              </div>
            </div>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-primary text-primary-foreground shrink-0 shadow-sm">
            Dropping at #{activeDrag.overIndex + 1}
          </span>
        </div>
      )}

      {/* 🖨️ Official DTE Option Form PDF Proforma Modal */}
      <DteOptionFormPdfModal
        isOpen={isDtePdfModalOpen}
        onClose={() => setIsDtePdfModalOpen(false)}
        studentProfile={studentProfile}
        choiceList={choiceList}
      />

    </div>
  );
}

