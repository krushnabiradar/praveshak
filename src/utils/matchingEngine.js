import { isDistrictMatch } from './dynamicFilters.js';
import { blendCutoff, blendRank } from './blendEngine.js';

export function normalizeCategory(cat) {
  if (!cat) return 'OPEN';
  const c = String(cat).trim().toUpperCase();
  if (c.startsWith('OBC')) return 'OBC';
  if (c.startsWith('SC')) return 'SC';
  if (c.startsWith('ST')) return 'ST';
  if (c.startsWith('SEBC')) return 'SEBC';
  if (c.startsWith('SBC') || c.includes('SPECIAL BC') || c.includes('SPECIALBC')) return 'SBC';
  if (c.startsWith('EWS')) return 'EWS';
  if (c.startsWith('TFWS')) return 'TFWS';
  if (c.includes('VJ') || c.includes('DT')) return 'VJ_DT';
  if (c.startsWith('NT1') || c.includes('NT-1') || c.includes('NTB')) return 'NT1';
  if (c.startsWith('NT2') || c.includes('NT-2') || c.includes('NTC')) return 'NT2';
  if (c.startsWith('NT3') || c.includes('NT-3') || c.includes('NTD')) return 'NT3';
  if (c.startsWith('PWD')) return 'PWD';
  if (c.startsWith('DEF')) return 'DEF';
  if (c.startsWith('ORPHAN')) return 'ORPHAN';
  return 'OPEN';
}

export function resolveHOSSuffix(studentHU, collegeHU, isAutonomous) {
  if (isAutonomous) return 'S';
  if (!studentHU || String(studentHU).toLowerCase() === 'all') return 'S';
  const s = String(studentHU).toUpperCase().trim();
  const c = String(collegeHU || '').toUpperCase().trim();
  if (s === c) return 'H';
  if (s === 'SPPU' && (c === 'SPPU' || c === 'KBCNMU')) return 'H';
  return 'O';
}

export function buildCategoryKey(normCat, isLadies, isTFWS, suffix) {
  if (isTFWS) return 'TFWS';
  if (['PWD', 'DEF', 'EWS', 'ORPHAN', 'MI'].includes(normCat)) return normCat;
  const base = isLadies ? `${normCat}_L` : normCat;
  return suffix ? `${base}_${suffix}` : base;
}

/**
 * Matching engine for Maharashtra MHT-CET DTE CAP Engineering Admissions.
 * Evaluates a student's percentile against official cutoff matrices.
 * Supports multi-year cutoff blending, H/O/S seat-type dimension separation,
 * TFWS dual-eligibility, and PWD/DEF horizontal quotas.
 */
export function calculateEligibility({
  percentile = 90.0,
  category = 'OPEN',
  gender = 'General',
  university = 'all',
  region = 'all',
  districtFilter = 'all',
  homeUniversity = 'all',
  isTFWS = false,
  isDEF = false,
  isPWD = false,
  branchFilter = 'all',
  targetRound = 'r1',
  examType = 'mht_cet', // 'mht_cet' | 'jee_main' | 'diploma'
  collegesSource = []
}) {
  const numPercentile = parseFloat(percentile) || 0;
  const normCat = normalizeCategory(category);
  const isLadies = String(gender).toLowerCase() === 'ladies' || String(gender).toLowerCase() === 'female';
  const results = [];
  const list = Array.isArray(collegesSource) ? collegesSource : [];

  const targetUni = (university && String(university).toLowerCase() !== 'all') ? university : region;

  const isUniversityMatch = (cHomeUni = '', cRegion = '', cCity = '') => {
    if (!targetUni || String(targetUni).toLowerCase() === 'all') return true;
    const target = targetUni.toUpperCase().trim();
    if (target === 'ALL') return true;
    const uniUpper = (cHomeUni || '').toUpperCase().trim();
    const regUpper = (cRegion || '').toUpperCase().trim();
    const cityUpper = (cCity || '').toUpperCase().trim();

    if (target === 'SPPU' || target === 'PUNE') return uniUpper === 'SPPU' || cityUpper.includes('PUNE') || cityUpper.includes('NASHIK') || cityUpper.includes('AHMEDNAGAR') || regUpper.includes('PUNE');
    if (target === 'MU' || target === 'MUMBAI') return uniUpper === 'MU' || uniUpper === 'BATU' || cityUpper.includes('MUMBAI') || cityUpper.includes('THANE') || cityUpper.includes('NAVI MUMBAI') || cityUpper.includes('RAIGAD') || cityUpper.includes('PALGHAR') || regUpper.includes('MUMBAI');
    if (target === 'BATU') return uniUpper === 'BATU' || regUpper.includes('BATU');
    if (target === 'DBAMU' || target === 'AURANGABAD') return uniUpper === 'DBAMU' || uniUpper.includes('BAMU') || cityUpper.includes('SAMBHAJINAGAR') || cityUpper.includes('JALNA') || cityUpper.includes('BEED') || cityUpper.includes('DHARASHIV') || regUpper.includes('AURANGABAD');
    if (target === 'RTMNU' || target === 'NAGPUR') return uniUpper === 'RTMNU' || uniUpper === 'GUG' || cityUpper.includes('NAGPUR') || cityUpper.includes('WARDHA') || cityUpper.includes('BHANDARA') || cityUpper.includes('GONDIA') || regUpper.includes('NAGPUR');
    if (target === 'SUK' || target === 'KOLHAPUR') return uniUpper === 'SUK' || cityUpper.includes('KOLHAPUR') || cityUpper.includes('SANGLI') || cityUpper.includes('SATARA') || regUpper.includes('KOLHAPUR');
    if (target === 'SGBAU' || target === 'AMRAVATI') return uniUpper === 'SGBAU' || cityUpper.includes('AMRAVATI') || cityUpper.includes('AKOLA') || cityUpper.includes('BULDHANA') || cityUpper.includes('YAVATMAL') || cityUpper.includes('WASHIM') || regUpper.includes('AMRAVATI');
    if (target === 'KBCNMU' || target === 'NASHIK') return uniUpper === 'KBCNMU' || uniUpper.includes('NMU') || cityUpper.includes('JALGAON') || cityUpper.includes('DHULE') || cityUpper.includes('NANDURBAR') || regUpper.includes('NASHIK');
    if (target === 'SRTMUN') return uniUpper === 'SRTMUN' || cityUpper.includes('NANDED') || cityUpper.includes('LATUR') || cityUpper.includes('PARBHANI') || cityUpper.includes('HINGOLI');
    if (target === 'PAHSU' || target === 'SOLAPUR') return uniUpper === 'PAHSU' || cityUpper.includes('SOLAPUR') || regUpper.includes('SOLAPUR');
    if (target === 'GUG') return uniUpper === 'GUG' || cityUpper.includes('CHANDRAPUR') || cityUpper.includes('GADCHIROLI');

    return uniUpper.includes(target) || regUpper.includes(target) || cityUpper.includes(target);
  };

  list.forEach(college => {
    if (college.activeInSeatMatrix === false || college.activeInCurrentSeatMatrix === false) {
      return;
    }

    if (!isUniversityMatch(college.homeUniversity, college.region, college.city)) {
      return;
    }

    if (districtFilter && districtFilter !== 'all' && districtFilter !== 'ALL') {
      if (!isDistrictMatch(college, [districtFilter])) {
        return;
      }
    }

    const isAutonomous = (college.type || '').toLowerCase().includes('autonomous') || 
                           (college.name || '').toLowerCase().includes('autonomous') ||
                           (college.name || '').toLowerCase().includes('coep') ||
                           (college.name || '').toLowerCase().includes('vjti') ||
                           (college.name || '').toLowerCase().includes('pict');

    (college.branches || []).forEach(branch => {
      // Exclude branches that do not participate in the active Seat Matrix
      if (branch.activeInSeatMatrix === false || branch.activeInCurrentSeatMatrix === false) return;

      if (branchFilter && branchFilter !== 'all' && branchFilter !== 'ALL') {
        const bName = (branch.name || '').toLowerCase();
        const f = String(branchFilter).toLowerCase();

        if (f === 'computer_all' || f === 'cs' || f === 'computer_engg' || f === 'cse') {
          if (!bName.includes('computer') && !bName.includes('cse') && !bName.includes('software') && !bName.includes('it') && !bName.includes('information tech') && !bName.includes('cyber') && !bName.includes('csbs')) return;
        } else if (f === 'aids_all' || f === 'aids' || f === 'aiml' || f === 'data_science') {
          if (!bName.includes('data science') && !bName.includes('machine learning') && !bName.includes('artificial intelligence') && !bName.includes('ai &') && !bName.includes('ai and') && !bName.includes('ai-') && !bName.includes('aiml') && !bName.includes('aids') && !bName.includes('iot')) return;
        } else if (f === 'entc_all' || f === 'entc' || f === 'electronics_cs') {
          if (!bName.includes('telecommunication') && !bName.includes('entc') && !bName.includes('e&tc') && !bName.includes('electronics') && !bName.includes('vlsi') && !bName.includes('communication')) return;
        } else if (f === 'electrical_all' || f === 'electrical') {
          if (!bName.includes('electrical') && !bName.includes('power')) return;
        } else if (f === 'mech_all' || f === 'mech' || f === 'robotics') {
          if (!bName.includes('mechanical') && !bName.includes('robotics') && !bName.includes('automobile') && !bName.includes('automation') && !bName.includes('production') && !bName.includes('mechatronics')) return;
        } else if (f === 'civil_all' || f === 'civil') {
          if (!bName.includes('civil') && !bName.includes('structural') && !bName.includes('construction') && !bName.includes('environmental')) return;
        } else if (f === 'chemical_all' || f === 'chemical') {
          if (!bName.includes('chemical') && !bName.includes('petro') && !bName.includes('polymer') && !bName.includes('oil') && !bName.includes('plastic') && !bName.includes('food')) return;
        } else if (f === 'biotech_all' || f === 'biotech') {
          if (!bName.includes('biotech') && !bName.includes('biomedical') && !bName.includes('pharmaceutical')) return;
        } else if (f === 'it') {
          if (!bName.includes('information technology') && !bName.includes(' info tech') && !bName.includes(' it')) return;
        } else {
          if (!bName.includes(f)) return;
        }
      }

      const suffix = resolveHOSSuffix(homeUniversity, college.homeUniversity, isAutonomous);

      // Determine evaluation passes (supports Dual-Eligibility for TFWS, PWD, DEF)
      const passes = [];

      if (examType === 'jee_main') {
        passes.push({ testedKey: 'AI', isTFWSMode: false, seatType: 'AI', quotaLabel: 'All India (AI 15% JEE Quota)' });
      } else if (examType === 'diploma') {
        passes.push({ testedKey: 'DIPLOMA', isTFWSMode: false, seatType: 'DIP', quotaLabel: 'Diploma Vacancy Quota' });
      } else {
        // Standard category pass
        let quotaLabel = 'State Level (SL)';
        if (normCat === 'EWS') {
          quotaLabel = 'EWS 10% Quota';
        } else if (!isAutonomous && homeUniversity !== 'all' && college.homeUniversity) {
          quotaLabel = suffix === 'H' ? 'Home University (HU 70% Quota)' : 'Other than Home University (OHU 30% Quota)';
        }
        const standardKey = buildCategoryKey(normCat, isLadies, false, suffix);
        passes.push({ testedKey: standardKey, isTFWSMode: false, seatType: suffix, quotaLabel });

        // TFWS pass (if eligible and branch has TFWS seats)
        if (isTFWS) {
          passes.push({ testedKey: 'TFWS', isTFWSMode: true, seatType: 'TFWS', quotaLabel: 'TFWS 5% Supernumerary Quota' });
        }

        // PWD pass (if student has PWD quota)
        if (isPWD) {
          passes.push({ testedKey: 'PWD', isTFWSMode: false, seatType: 'PWD', quotaLabel: 'PWD (5% Horizontal Quota)' });
        }

        // DEF pass (if student has DEF quota)
        if (isDEF) {
          passes.push({ testedKey: 'DEF', isTFWSMode: false, seatType: 'DEF', quotaLabel: 'Defence Horizontal Quota' });
        }
      }

      passes.forEach(({ testedKey, isTFWSMode, seatType, quotaLabel }) => {
        // Multi-year blend lookup with fallback to flat cutoffs
        const blended = blendCutoff(branch.historicalCutoffs, testedKey, targetRound)
                     || blendCutoff(branch.historicalCutoffs, normCat, targetRound)
                     || (normCat !== 'OPEN' ? blendCutoff(branch.historicalCutoffs, 'OPEN', targetRound) : null);

        // Flat fallback if historicalCutoffs empty
        const fallbackObj = branch.cutoffs?.[testedKey] || branch.cutoffs?.[normCat] || branch.cutoffs?.['OPEN'] || {};

        const getRoundCutoff = (rnd) => {
          if (blended?.yearlyBreakdown) {
            const rBlend = blendCutoff(branch.historicalCutoffs, testedKey, rnd);
            if (rBlend?.blendedCutoff !== undefined) return rBlend.blendedCutoff;
          }
          return typeof fallbackObj[rnd] === 'number' ? fallbackObj[rnd] : '-';
        };

        const r1Cutoff = getRoundCutoff('r1');
        const r2Cutoff = getRoundCutoff('r2');
        const r3Cutoff = getRoundCutoff('r3');
        // Fix B3: No synthetic subtraction for r4
        const r4Cutoff = getRoundCutoff('r4');

        const r1Rank = fallbackObj.r1_rank ?? blendRank(branch.historicalCutoffs, testedKey, 'r1_rank');
        const r2Rank = fallbackObj.r2_rank ?? blendRank(branch.historicalCutoffs, testedKey, 'r2_rank');
        const r3Rank = fallbackObj.r3_rank ?? blendRank(branch.historicalCutoffs, testedKey, 'r3_rank');
        const r4Rank = fallbackObj.r4_rank ?? blendRank(branch.historicalCutoffs, testedKey, 'r4_rank');

        const rawActiveCutoff = blended?.blendedCutoff 
          ?? (typeof fallbackObj[targetRound] === 'number' ? fallbackObj[targetRound] : (typeof fallbackObj.r1 === 'number' ? fallbackObj.r1 : '-'));

        const cutoffVal = typeof rawActiveCutoff === 'number' ? rawActiveCutoff : parseFloat(rawActiveCutoff);
        const isNumeric = !isNaN(cutoffVal);
        const activeCutoff = isNumeric ? cutoffVal : '-';
        
        const rawActiveRank = fallbackObj[`${targetRound}_rank`] ?? r1Rank;
        const closingRank = typeof rawActiveRank === 'number' ? rawActiveRank : null;

        // Cutoff diff: positive means cutoff is higher than candidate (Dream/Ambitious or Target)
        const diff = isNumeric ? (cutoffVal - numPercentile) : 0;

        let classification = 'ambitious';
        let probability = 35;
        let badgeColor = 'bg-accent/10 text-accent border-accent/30';
        let statusText = isNumeric ? 'Ambitious Dream' : 'No Allotment in PDF (-)';

        // Option Form Builder (autoBalancer.js) Mathematical Classification Formulas
        if (isNumeric) {
          if (diff >= 3.0) {
            // Cutoff is >= Candidate + 3.0% (e.g. >= 98.0% for a 95.0% candidate - Dream Stretch)
            classification = 'ambitious';
            statusText = 'Ambitious Dream';
            badgeColor = 'bg-accent/10 text-accent border-accent/30';
            probability = Math.max(10, Math.min(45, Math.round(35 - ((diff - 3.0) * 2.0))));
          } else if (diff >= -3.0) {
            // Cutoff is within ±3.0% of Candidate (e.g. 92.0% to 98.0% for a 95.0% candidate - Target Match)
            classification = 'moderate';
            statusText = 'Moderate Target';
            badgeColor = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
            probability = Math.min(85, Math.max(55, Math.round(70 - (diff * 5.0))));
          } else {
            // Cutoff is > 3.0% below Candidate (e.g. < 92.0% for a 95.0% candidate - Guaranteed Safe)
            classification = 'safe';
            statusText = 'Safe Choice';
            badgeColor = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
            probability = Math.min(99, Math.max(88, Math.round(90 + (Math.abs(diff) * 1.0))));
          }
        }

        // Institutional Quality Scoring (from Option Form Builder)
        let qualityScore = 0;
        if (college.isTopPick) qualityScore += 30;
        const tierLower = (college.tier || '').toLowerCase();
        if (tierLower.includes('tier 1') || tierLower.includes('premier') || tierLower.includes('prime')) qualityScore += 25;
        else if (tierLower.includes('tier 2') || tierLower.includes('established')) qualityScore += 15;
        else if (tierLower.includes('tier 3')) qualityScore += 8;
        const starRating = Number(college.stars) || (college.isTopPick ? 5 : 4);
        qualityScore += starRating * 4;
        if (college.counselorNote) qualityScore += 10;
        if (isAutonomous) qualityScore += 10;
        const withinBucketPriority = isNumeric ? ((cutoffVal * 1.0) + (college.isTopPick ? 2.5 : 0) + (qualityScore * 0.05)) : 0;

        let seatCode = isTFWSMode ? 'TFWS' : (['PWD','DEF','AI','DIPLOMA','EWS'].includes(testedKey) ? testedKey : `${isLadies ? 'L' : 'G'}${normCat}${seatType}`);

        // Extract multi-year exact cutoffs and ranks dynamically from actual stored data
        const existingYears = new Set();
        if (branch.historicalCutoffs) {
          if (typeof branch.historicalCutoffs.keys === 'function') {
            for (const k of branch.historicalCutoffs.keys()) if (k) existingYears.add(k);
          } else if (typeof branch.historicalCutoffs === 'object') {
            for (const k of Object.keys(branch.historicalCutoffs)) if (k) existingYears.add(k);
          }
        }
        if (branch.activeYear) existingYears.add(branch.activeYear);
        if (college.activeYear) existingYears.add(college.activeYear);

        // Sort descending so most recent stored years appear first (e.g. 2025-26, 2024-25, 2023-24)
        const sortedYears = Array.from(existingYears).sort().reverse();
        const effectiveLatestYear = sortedYears[0] || college.activeYear || '2025-26';
        const yearlyHistory = [];

        sortedYears.forEach(yr => {
          const yrData = (typeof branch.historicalCutoffs?.get === 'function')
            ? branch.historicalCutoffs.get(yr)
            : branch.historicalCutoffs?.[yr];

          const catData = yrData?.[testedKey] || yrData?.[normCat] || yrData?.['OPEN'] || null;
          const sourceData = catData || (yr === effectiveLatestYear ? fallbackObj : null);

          const r1 = sourceData?.r1 !== undefined && sourceData.r1 !== null ? sourceData.r1 : '-';
          const r2 = sourceData?.r2 !== undefined && sourceData.r2 !== null ? sourceData.r2 : '-';
          const r3 = sourceData?.r3 !== undefined && sourceData.r3 !== null ? sourceData.r3 : '-';
          const r4 = sourceData?.r4 !== undefined && sourceData.r4 !== null ? sourceData.r4 : '-';

          const r1_rank = sourceData?.r1_rank ?? null;
          const r2_rank = sourceData?.r2_rank ?? null;
          const r3_rank = sourceData?.r3_rank ?? null;
          const r4_rank = sourceData?.r4_rank ?? null;

          const r1Num = typeof r1 === 'number' ? r1 : parseFloat(r1);
          const r4Num = typeof r4 === 'number' ? r4 : parseFloat(r4);
          const r3Num = typeof r3 === 'number' ? r3 : parseFloat(r3);
          const r2Num = typeof r2 === 'number' ? r2 : parseFloat(r2);
          const drop = !isNaN(r1Num) && !isNaN(r4Num) ? (r1Num - r4Num).toFixed(2) : !isNaN(r1Num) && !isNaN(r3Num) ? (r1Num - r3Num).toFixed(2) : !isNaN(r1Num) && !isNaN(r2Num) ? (r1Num - r2Num).toFixed(2) : null;

          const hasData = (r1 !== '-' && r1 !== undefined) || (r2 !== '-' && r2 !== undefined) || (r3 !== '-' && r3 !== undefined) || (r4 !== '-' && r4 !== undefined);
          const isCurrentYear = yr === effectiveLatestYear;

          if (hasData) {
            yearlyHistory.push({
              year: yr,
              isCurrent: isCurrentYear,
              r1,
              r2,
              r3,
              r4,
              r1_rank,
              r2_rank,
              r3_rank,
              r4_rank,
              drop: drop && parseFloat(drop) > 0 ? drop : null
            });
          }
        });

        results.push({
          collegeId: college.id || college._id,
          collegeCode: college.code,
          collegeName: college.name,
          shortName: college.shortName || college.name,
          type: college.type || 'Autonomous / Private',
          city: college.city,
          region: college.region,
          homeUniversity: college.homeUniversity,
          avgPackage: college.avgPackage || '-',
          highestPackage: college.highestPackage || '-',
          topRecruiters: college.topRecruiters || [],
          branchId: branch.id,
          branchName: branch.name,
          choiceCode: isTFWSMode ? (branch.tfwsChoiceCode || branch.choiceCode + 'T') : branch.choiceCode,
          isTFWSRow: isTFWSMode,
          intake: branch.intake || '-',
          tfwsSeats: branch.tfwsSeats || '-',
          categoryTested: testedKey,
          seatCode,
          quotaLabel,
          isAutonomous,
          isTopPick: !!college.isTopPick,
          tier: college.tier || '',
          stars: college.stars || 0,
          counselorNote: college.counselorNote || '',
          tags: college.tags || [],
          qualityScore,
          withinBucketPriority,
          activeInSeatMatrix: branch.activeInSeatMatrix !== false && branch.activeInCurrentSeatMatrix !== false,
          activeInCurrentSeatMatrix: branch.activeInCurrentSeatMatrix !== false && branch.activeInSeatMatrix !== false,
          seatMatrixYear: branch.seatMatrixYear || college.seatMatrixYear || college.activeYear || '2025-26',
          r1Cutoff,
          r2Cutoff,
          r3Cutoff,
          r4Cutoff,
          activeCutoff,
          blendedCutoff: blended?.blendedCutoff ?? activeCutoff,
          minCutoff: blended?.minCutoff ?? activeCutoff,
          maxCutoff: blended?.maxCutoff ?? activeCutoff,
          cutoffTrend: blended?.trend ?? 'stable',
          yearsOfData: blended?.yearsAvailable ?? (isNumeric ? 1 : 0),
          yearlyBreakdown: blended?.yearlyBreakdown ?? {},
          yearlyHistory,
          r1Rank,
          r2Rank,
          r3Rank,
          r4Rank,
          closingRank,
          diff: parseFloat(diff.toFixed(2)),
          percentileDiff: parseFloat(diff.toFixed(2)),
          classification,
          probability,
          badgeColor,
          statusText
        });
      });
    });
  });

  // Strict Option Form Sequencing (Ambitious Dream -> Moderate Target -> Safe Backup, descending by cutoff within bucket)
  results.sort((a, b) => {
    const tierOrder = { ambitious: 3, moderate: 2, safe: 1, low_chance: 0 };
    const orderA = tierOrder[a.classification] ?? 0;
    const orderB = tierOrder[b.classification] ?? 0;
    if (orderA !== orderB) return orderB - orderA;

    // Within same bucket, sort by withinBucketPriority or cutoff descending
    const pA = typeof a.withinBucketPriority === 'number' ? a.withinBucketPriority : 0;
    const pB = typeof b.withinBucketPriority === 'number' ? b.withinBucketPriority : 0;
    if (pA !== pB) return pB - pA;

    const cA = typeof a.activeCutoff === 'number' ? a.activeCutoff : -1;
    const cB = typeof b.activeCutoff === 'number' ? b.activeCutoff : -1;
    return cB - cA;
  });

  return results;
}
