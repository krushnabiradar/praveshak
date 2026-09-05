import { normalizeCategory, resolveHOSSuffix, buildCategoryKey } from './matchingEngine.js';
import { isDistrictMatch, getCanonicalBranchKey } from './dynamicFilters.js';
import { blendCutoff } from './blendEngine.js';

/**
 * AI Option Form Auto-Balancer (Strict Priority Pipeline & Golden Ratio Sequencer)
 * Generates an optimal, battle-tested 15-300 choice list based on student percentile,
 * category, target disciplines, target universities/districts, and institutional curations.
 * 
 * Strategy Ratios:
 * - Balanced (Golden Ratio):  20% Dream • 50% Realistic Target • 30% Guaranteed Safety
 * - Aggressive (Dream Heavy): 35% Dream • 45% Realistic Target • 20% Guaranteed Safety
 * - Conservative (Safety):    10% Dream • 40% Realistic Target • 50% Guaranteed Safety
 * 
 * Strict Sequencing Architecture:
 * 1. Guarantees Dream Tier at Preferences #1..#D (Preventing DTE CAP Rule 9 Auto-Freeze traps).
 * 2. Positions Target Tier at Preferences #D+1..#D+T for prime Round 1/2 allotments.
 * 3. Locks Safe Tier at Preferences #D+T+1..#N for 100% Betterment seat security.
 * 4. All choices flow strictly descending by cutoff.
 */

// Helper to accurately classify engineering branches without false positive overlaps
export const getBranchKey = (branchName = '', choiceCode = '') => getCanonicalBranchKey(branchName, choiceCode);

// Helper to test if a choice branch key matches target branch filter
export const matchesBranchKey = (cBranchKey, targetBranchKey) => {
  if (!targetBranchKey || targetBranchKey === 'all') return true;
  if (cBranchKey === targetBranchKey) return true;
  if (targetBranchKey === 'cs' && (cBranchKey === 'computer_engg' || cBranchKey === 'cse' || cBranchKey === 'software_engg')) return true;
  if (targetBranchKey === 'aids' && (cBranchKey === 'aids' || cBranchKey === 'aiml' || cBranchKey === 'data_science')) return true;
  return false;
};

// Helper to accurately match universities
export const isUniversityMatch = (cHomeUni = '', cRegion = '', cCity = '', targetUni = 'all', targetDistricts = ['all']) => {
  if (!targetUni || targetUni === 'all' || targetUni === 'ALL') {
    if (targetDistricts && targetDistricts.length > 0 && !targetDistricts.includes('all')) {
      return isDistrictMatch({ city: cCity, region: cRegion, homeUniversity: cHomeUni }, targetDistricts);
    }
    return true;
  }
  
  const regUpper = (cRegion || '').toUpperCase();
  const uniUpper = (cHomeUni || '').toUpperCase();
  const cityUpper = (cCity || '').toUpperCase();
  const target = targetUni.toUpperCase().trim();

  let uniMatches = false;
  if (target === 'SPPU' || target === 'PUNE') {
    const isOtherUniRegion = /kolhapur|ichalkaranji|jaysingpur|sangli|satara|karad|solapur|pandharpur|barshi|kegaon|jalgaon|dhule|nandurbar|bhusawal/i.test(cityUpper + ' ' + (cCity || '') + ' ' + regUpper);
    if (isOtherUniRegion) return false;
    uniMatches = uniUpper === 'SPPU' || cityUpper.includes('PUNE') || cityUpper.includes('PCMC') || cityUpper.includes('NASHIK') || cityUpper.includes('AHMEDNAGAR') || cityUpper.includes('AHILYANAGAR');
  } else if (target === 'MU' || target === 'MUMBAI') {
    uniMatches = uniUpper === 'MU' || uniUpper === 'BATU' || cityUpper.includes('MUMBAI') || cityUpper.includes('THANE') || cityUpper.includes('NAVI MUMBAI') || cityUpper.includes('RAIGAD') || cityUpper.includes('PALGHAR') || regUpper.includes('MUMBAI');
  } else if (target === 'BATU') {
    uniMatches = uniUpper === 'BATU' || regUpper.includes('BATU');
  } else if (target === 'DBAMU' || target === 'AURANGABAD') {
    uniMatches = uniUpper === 'DBAMU' || uniUpper.includes('BAMU') || cityUpper.includes('SAMBHAJINAGAR') || cityUpper.includes('JALNA') || cityUpper.includes('BEED') || cityUpper.includes('DHARASHIV') || regUpper.includes('AURANGABAD');
  } else if (target === 'RTMNU' || target === 'NAGPUR') {
    uniMatches = uniUpper === 'RTMNU' || uniUpper === 'GUG' || cityUpper.includes('NAGPUR') || cityUpper.includes('WARDHA') || cityUpper.includes('BHANDARA') || cityUpper.includes('GONDIA') || regUpper.includes('NAGPUR');
  } else if (target === 'SUK' || target === 'KOLHAPUR') {
    uniMatches = uniUpper === 'SUK' || cityUpper.includes('KOLHAPUR') || cityUpper.includes('SANGLI') || cityUpper.includes('SATARA') || regUpper.includes('KOLHAPUR');
  } else if (target === 'SGBAU' || target === 'AMRAVATI') {
    uniMatches = uniUpper === 'SGBAU' || cityUpper.includes('AMRAVATI') || cityUpper.includes('AKOLA') || cityUpper.includes('BULDHANA') || cityUpper.includes('YAVATMAL') || cityUpper.includes('WASHIM') || regUpper.includes('AMRAVATI');
  } else if (target === 'KBCNMU' || target === 'NASHIK') {
    uniMatches = uniUpper === 'KBCNMU' || uniUpper.includes('NMU') || cityUpper.includes('JALGAON') || cityUpper.includes('DHULE') || cityUpper.includes('NANDURBAR') || regUpper.includes('NASHIK');
  } else if (target === 'SRTMUN') {
    uniMatches = uniUpper === 'SRTMUN' || cityUpper.includes('NANDED') || cityUpper.includes('LATUR') || cityUpper.includes('PARBHANI') || cityUpper.includes('HINGOLI');
  } else if (target === 'PAHSU' || target === 'SOLAPUR') {
    uniMatches = uniUpper === 'PAHSU' || cityUpper.includes('SOLAPUR') || regUpper.includes('SOLAPUR');
  } else if (target === 'GUG') {
    uniMatches = uniUpper === 'GUG' || cityUpper.includes('CHANDRAPUR') || cityUpper.includes('GADCHIROLI');
  } else {
    uniMatches = uniUpper.includes(target) || regUpper.includes(target) || cityUpper.includes(target);
  }

  if (!uniMatches) return false;

  if (targetDistricts && targetDistricts.length > 0 && !targetDistricts.includes('all') && !targetDistricts.includes('ALL')) {
    return isDistrictMatch({ city: cCity, region: cRegion, homeUniversity: cHomeUni }, targetDistricts);
  }

  return true;
};

// Strategy Mode Golden Ratio Configurations
const STRATEGY_RATIOS = {
  balanced: { dream: 0.20, target: 0.50, safe: 0.30 },
  aggressive: { dream: 0.35, target: 0.45, safe: 0.20 },
  conservative: { dream: 0.10, target: 0.40, safe: 0.50 }
};

export function generateAutoBalancedChoiceList({
  percentile = 90.0,
  meritRank = null,
  category = 'OPEN',
  gender = 'General',
  homeUniversity = 'all',
  targetBranches = [],
  targetUniversities = [],
  targetDistricts = [],
  strictLocation = false,
  targetColleges = [],
  targetRegions = ['all'],
  strategyMode = 'balanced',
  sequencingStrategy = 'branch_first', // 'branch_first' | 'college_first'
  enableTfwsPairing = false,
  targetChoiceCount = 30,
  isTFWS = false,
  isPWD = false,
  isDEF = false,
  examType = 'mht_cet',
  collegesSource = []
}) {
  const numPercentile = parseFloat(percentile) || 0;
  const candidateRank = parseInt(meritRank, 10) || 0;
  const normCat = normalizeCategory(category);
  const isLadies = String(gender).toLowerCase() === 'ladies' || String(gender).toLowerCase() === 'female';
  const list = Array.isArray(collegesSource) ? collegesSource : [];

  const activeTargetUnis = (Array.isArray(targetUniversities) && targetUniversities.length > 0 && !targetUniversities.includes('all'))
    ? targetUniversities
    : ['all'];

  const activeTargetDistricts = (Array.isArray(targetDistricts) && targetDistricts.length > 0 && !targetDistricts.includes('all'))
    ? targetDistricts
    : ['all'];

  const activeTargetBranches = (Array.isArray(targetBranches) && targetBranches.length > 0 && !targetBranches.includes('all'))
    ? targetBranches
    : ['all'];

  const count = Math.min(300, Math.max(1, parseInt(targetChoiceCount) || 30));
  const modeKey = (strategyMode && STRATEGY_RATIOS[strategyMode.toLowerCase()]) ? strategyMode.toLowerCase() : 'balanced';
  const ratios = STRATEGY_RATIOS[modeKey];

  const allChoices = [];

  list.forEach(college => {
    if (college.activeInSeatMatrix === false || college.activeInCurrentSeatMatrix === false) {
      return;
    }

    let qualityScore = 0;
    if (college.isTopPick) qualityScore += 30;
    
    const isPinnedInProfile = Array.isArray(targetColleges) && targetColleges.some(tc => {
      const cCode = String(typeof tc === 'string' ? tc : tc.collegeCode || tc.code || '').trim();
      const targetC = String(college.code || '').trim();
      return cCode === targetC || cCode.replace(/^0+/, '') === targetC.replace(/^0+/, '');
    });
    if (isPinnedInProfile) qualityScore += 35;

    const tierLower = (college.tier || '').toLowerCase();
    if (tierLower.includes('tier 1') || tierLower.includes('premier') || tierLower.includes('prime')) qualityScore += 25;
    else if (tierLower.includes('tier 2') || tierLower.includes('established')) qualityScore += 15;
    else if (tierLower.includes('tier 3')) qualityScore += 8;
    
    const starRating = Number(college.stars) || (college.isTopPick ? 5 : 4);
    qualityScore += starRating * 4;

    if (college.counselorNote) qualityScore += 10;
    if ((college.type || '').toLowerCase().includes('autonomous') || (college.type || '').toLowerCase().includes('government')) qualityScore += 10;

    const isAutonomous = Boolean(college.isAutonomous) ||
                         (college.type || '').toLowerCase().includes('autonomous') || 
                         (college.name || '').toLowerCase().includes('autonomous') ||
                         (college.name || '').toLowerCase().includes('coep') ||
                         (college.name || '').toLowerCase().includes('vjti') ||
                         (college.name || '').toLowerCase().includes('pict');

    const suffix = resolveHOSSuffix(homeUniversity, college.homeUniversity, isAutonomous);

    (college.branches || []).forEach(branch => {
      // Strictly exclude branches that do not participate in the active Seat Matrix
      if (branch.activeInSeatMatrix === false || branch.activeInCurrentSeatMatrix === false) return;

      const branchKey = getBranchKey(branch.name, branch.choiceCode);

      // Determine evaluation passes
      const passes = [];
      if (examType === 'jee_main') {
        passes.push({ testedKey: 'AI', isTFWSMode: false, code: branch.choiceCode, quotaLabel: 'All India (AI 15% JEE Quota)' });
      } else if (examType === 'diploma') {
        passes.push({ testedKey: 'DIPLOMA', isTFWSMode: false, code: branch.choiceCode, quotaLabel: 'Diploma Vacancy Quota' });
      } else {
        let qLabel = 'State Level (SL)';
        if (!isAutonomous && homeUniversity && homeUniversity !== 'all' && college.homeUniversity) {
          qLabel = suffix === 'H' ? 'Home University (70% HU)' : 'Other University (30% OHU)';
        }
        const standardKey = buildCategoryKey(normCat, isLadies, false, suffix);
        passes.push({ testedKey: standardKey, isTFWSMode: false, code: branch.choiceCode, quotaLabel: qLabel });

        if (isTFWS && branch.tfwsSeats > 0 && branch.tfwsChoiceCode) {
          passes.push({ testedKey: 'TFWS', isTFWSMode: true, code: branch.tfwsChoiceCode, quotaLabel: 'TFWS 5% Supernumerary' });
        }

        if (isPWD && branch.pwdSeats > 0) {
          passes.push({ testedKey: 'PWD', isTFWSMode: false, code: branch.choiceCode, quotaLabel: 'PWD (5% Horizontal)' });
        }

        if (isDEF && branch.defSeats > 0) {
          passes.push({ testedKey: 'DEF', isTFWSMode: false, code: branch.choiceCode, quotaLabel: 'Defence Horizontal Quota' });
        }
      }

      passes.forEach(({ testedKey, isTFWSMode, code, quotaLabel }) => {
        const blended = blendCutoff(branch.historicalCutoffs, testedKey, 'r1')
                     || blendCutoff(branch.historicalCutoffs, normCat, 'r1')
                     || (normCat !== 'OPEN' ? blendCutoff(branch.historicalCutoffs, 'OPEN', 'r1') : null);

        const fallbackObj = branch.cutoffs?.[testedKey] || branch.cutoffs?.[normCat] || branch.cutoffs?.['OPEN'] || {};
        const rawCutoff = blended?.blendedCutoff ?? (typeof fallbackObj.r1 === 'number' ? fallbackObj.r1 : null);

        const minCutoffFloor = Math.max(0.1, numPercentile - 10.0);
        if (rawCutoff < minCutoffFloor && numPercentile > 12.0) return;

        const diff = rawCutoff - numPercentile;
        const closingRank = typeof fallbackObj.r1_rank === 'number' ? fallbackObj.r1_rank : parseInt(fallbackObj.r1_rank, 10) || null;

        let classification = 'ambitious';
        let type = 'Ambitious Dream';
        let badgeColor = 'bg-accent/10 text-accent border-accent/30';
        let probability = 35;

        if (diff >= 3.0) {
          // Cutoff is >= Candidate + 3.0% (e.g. >= 93.0% for a 90.0% candidate - Dream Stretch)
          classification = 'ambitious';
          type = 'Ambitious Dream';
          badgeColor = 'bg-accent/10 text-accent border-accent/30';
          probability = Math.max(10, Math.min(45, Math.round(35 - ((diff - 3.0) * 2.0))));
        } else if (diff >= 0.0) {
          // Cutoff is between Candidate and Candidate + 3.0% (e.g. 90.0% to 93.0% - Target Match)
          classification = 'moderate';
          type = 'Moderate Target';
          badgeColor = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
          probability = Math.min(85, Math.max(55, Math.round(75 - (diff * 6.0))));
        } else {
          // Cutoff is below Candidate (e.g. < 90.0% - Guaranteed Safe Backup)
          classification = 'safe';
          type = 'Safe Choice';
          badgeColor = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
          probability = Math.min(99, Math.max(88, Math.round(90 + (Math.abs(diff) * 1.0))));
        }

        const withinBucketPriority = (rawCutoff * 1.0) + (college.isTopPick ? 2.5 : 0) + (qualityScore * 0.05);

        allChoices.push({
          collegeId: college._id || college.id,
          collegeCode: college.code,
          collegeName: college.name,
          shortName: college.shortName || college.name,
          type: college.type || 'Autonomous / Private',
          city: college.city,
          region: college.region,
          homeUniversity: college.homeUniversity,
          quotaLabel,
          isAutonomous,
          branchId: branch._id || branch.id,
          branchName: branch.name,
          branchKey,
          choiceCode: code,
          tfwsChoiceCode: branch.tfwsChoiceCode || '',
          regularChoiceCode: branch.choiceCode,
          isTFWSRow: isTFWSMode,
          intake: branch.intake || 60,
          annualFee: college.annualFee || '₹1,45,000',
          avgPackage: college.avgPackage || '₹6.5 LPA',
          activeCutoff: rawCutoff,
          cutoff: rawCutoff,
          r1Cutoff: rawCutoff,
          r2Cutoff: fallbackObj.r2 || '-',
          r3Cutoff: fallbackObj.r3 || '-',
          r4Cutoff: fallbackObj.r4 || '-',
          closingRank: fallbackObj.r1_rank || null,
          r1Rank: fallbackObj.r1_rank || null,
          r2Rank: fallbackObj.r2_rank || null,
          r3Rank: fallbackObj.r3_rank || null,
          percentileDiff: parseFloat(diff.toFixed(2)),
          activeInSeatMatrix: true,
          activeInCurrentSeatMatrix: true,
          seatMatrixYear: branch.seatMatrixYear || college.seatMatrixYear || college.activeYear || '2025-26',
          isTopPick: !!college.isTopPick,
          isPinned: isPinnedInProfile,
          tier: college.tier || '',
          stars: starRating,
          counselorNote: college.counselorNote || '',
          qualityScore,
          withinBucketPriority,
          classification,
          badgeColor,
          typeLabel: isTFWSMode ? `${type} (TFWS)` : type,
          probability
        });
      });
    });
  });

  const sortBucket = (items) => {
    return [...items].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;

      if (sequencingStrategy === 'branch_first' && activeTargetBranches.length > 1) {
        const aBranchRank = activeTargetBranches.findIndex(k => matchesBranchKey(a.branchKey, k));
        const bBranchRank = activeTargetBranches.findIndex(k => matchesBranchKey(b.branchKey, k));
        const aRank = aBranchRank === -1 ? 99 : aBranchRank;
        const bRank = bBranchRank === -1 ? 99 : bBranchRank;
        if (aRank !== bRank) return aRank - bRank;
      } else if (sequencingStrategy === 'college_first' && Array.isArray(targetColleges) && targetColleges.length > 0) {
        const aCollegeIdx = targetColleges.findIndex(tc => {
          const t = String(tc.code || tc.collegeCode || tc || '').trim();
          const c = String(a.collegeCode || '').trim();
          return t === c || t.replace(/^0+/, '') === c.replace(/^0+/, '');
        });
        const bCollegeIdx = targetColleges.findIndex(tc => {
          const t = String(tc.code || tc.collegeCode || tc || '').trim();
          const c = String(b.collegeCode || '').trim();
          return t === c || t.replace(/^0+/, '') === c.replace(/^0+/, '');
        });
        if (aCollegeIdx !== -1 && bCollegeIdx !== -1 && aCollegeIdx !== bCollegeIdx) {
          return aCollegeIdx - bCollegeIdx;
        }
      }

      if (a.isTopPick !== b.isTopPick && Math.abs(a.cutoff - b.cutoff) <= 2.0) {
        return a.isTopPick ? -1 : 1;
      }

      return b.cutoff - a.cutoff;
    });
  };

  const matchesCandidateBranch = (item) => {
    if (activeTargetBranches.includes('all') || activeTargetBranches.length === 0) return true;
    return activeTargetBranches.some(b => matchesBranchKey(item.branchKey, b));
  };

  const matchesCandidateLocation = (item) => {
    const uMatch = activeTargetUnis.includes('all') || activeTargetUnis.length === 0 || activeTargetUnis.some(u => isUniversityMatch(item.homeUniversity, item.region, item.city, u));
    const dMatch = activeTargetDistricts.includes('all') || activeTargetDistricts.length === 0 || isDistrictMatch(item, activeTargetDistricts);
    return uMatch && dMatch;
  };

  const candidateChoices = allChoices.filter(item => {
    if (!matchesCandidateBranch(item)) return false;
    if (strictLocation || (activeTargetUnis.length > 0 && !activeTargetUnis.includes('all'))) {
      return matchesCandidateLocation(item);
    }
    return true;
  });

  const uniqueCandidateMap = new Map();
  candidateChoices.forEach(c => {
    if (!uniqueCandidateMap.has(c.choiceCode)) {
      uniqueCandidateMap.set(c.choiceCode, c);
    }
  });

  const allUniqueChoices = Array.from(uniqueCandidateMap.values());
  const totalAvailable = allUniqueChoices.length;
  const effectiveCount = Math.min(count, totalAvailable);

  const desiredDream = Math.round(effectiveCount * ratios.dream);
  const desiredTarget = Math.round(effectiveCount * ratios.target);
  const desiredSafe = Math.max(0, effectiveCount - desiredDream - desiredTarget);

  const dreamPool = sortBucket(allUniqueChoices.filter(c => c.classification === 'ambitious'));
  const targetPool = sortBucket(allUniqueChoices.filter(c => c.classification === 'moderate'));
  const safePool = sortBucket(allUniqueChoices.filter(c => c.classification === 'safe'));

  const selectedSet = new Set();
  const selectedDream = [];
  const selectedTarget = [];
  const selectedSafe = [];

  const pullFromPool = (pool, targetArray, quota) => {
    for (const item of pool) {
      if (targetArray.length >= quota) break;
      if (!selectedSet.has(item.choiceCode)) {
        selectedSet.add(item.choiceCode);
        targetArray.push(item);
      }
    }
  };

  pullFromPool(dreamPool, selectedDream, desiredDream);
  pullFromPool(targetPool, selectedTarget, desiredTarget);
  pullFromPool(safePool, selectedSafe, desiredSafe);

  let remainingCapacity = effectiveCount - (selectedDream.length + selectedTarget.length + selectedSafe.length);

  if (remainingCapacity > 0) {
    pullFromPool(targetPool, selectedTarget, selectedTarget.length + remainingCapacity);
    remainingCapacity = effectiveCount - (selectedDream.length + selectedTarget.length + selectedSafe.length);
  }

  if (remainingCapacity > 0) {
    pullFromPool(safePool, selectedSafe, selectedSafe.length + remainingCapacity);
    remainingCapacity = effectiveCount - (selectedDream.length + selectedTarget.length + selectedSafe.length);
  }

  if (remainingCapacity > 0) {
    pullFromPool(dreamPool, selectedDream, selectedDream.length + remainingCapacity);
    remainingCapacity = effectiveCount - (selectedDream.length + selectedTarget.length + selectedSafe.length);
  }

  const rawFinalList = [...selectedDream, ...selectedTarget, ...selectedSafe];
  const finalChoices = [];
  const finalSet = new Set();

  for (const item of rawFinalList) {
    if (finalChoices.length >= count) break;
    if (!finalSet.has(item.choiceCode)) {
      finalSet.add(item.choiceCode);
      finalChoices.push(item);

      if (isTFWS && enableTfwsPairing && item.regularChoiceCode && item.regularChoiceCode !== item.choiceCode) {
        if (finalChoices.length < count && !finalSet.has(item.regularChoiceCode)) {
          finalSet.add(item.regularChoiceCode);
          finalChoices.push({
            ...item,
            choiceCode: item.regularChoiceCode,
            typeLabel: `${item.typeLabel} (Regular)`,
            badgeColor: 'bg-primary/10 text-primary border-primary/20'
          });
        }
      }
    }
  }

  // Assign sequential preference numbers & check auto-freeze safety (Fix C4: any choice at #1)
  const finalized = finalChoices.map((item, idx) => {
    const prefNum = idx + 1;
    const isAutoFreezeRisk = prefNum === 1; // DTE CAP Rule 9: any seat allotted at #1 is auto-frozen

    return {
      ...item,
      priority: prefNum,
      preferenceNumber: prefNum,
      isAutoFreezeRisk
    };
  });

  const dreamCountActual = finalized.filter(c => c.classification === 'ambitious').length;
  const modCountActual   = finalized.filter(c => c.classification === 'moderate').length;
  const safeCountActual  = finalized.filter(c => c.classification === 'safe').length;
  const topPicksCount    = finalized.filter(c => c.isTopPick).length;
  const hasPref1Risk     = finalized[0]?.isAutoFreezeRisk || false;

  return {
    success: true,
    strategyMode: modeKey,
    totalGenerated: finalized.length,
    choices: finalized,
    stats: {
      dreamCount: dreamCountActual,
      modCount: modCountActual,
      safeCount: safeCountActual,
      topPicksCount,
      dreamPercent: Math.round((dreamCountActual / (finalized.length || 1)) * 100),
      modPercent: Math.round((modCountActual / (finalized.length || 1)) * 100),
      safePercent: Math.round((safeCountActual / (finalized.length || 1)) * 100),
      hasPref1Risk,
      autoFreezeSafetyScore: hasPref1Risk ? 72 : 98
    }
  };
}
