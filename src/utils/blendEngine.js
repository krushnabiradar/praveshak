/**
 * blendEngine.js — Multi-Year Weighted Cutoff Blender for MH CAP Predictions
 *
 * Scope: MH State Quota (85%), 12th pass students only.
 *
 * Year weights (newest = most confidence):
 *   2026-27: 50%  — current cycle data (added round-by-round as DTE publishes)
 *   2025-26: 30%  — last year's data (currently the only year ingested)
 *   2024-25: 20%  — two years ago (to be added next cycle)
 *
 * In 1-year mode (only 2025-26 exists): re-weights to 100% for that year.
 * No fabrication — returns null if no data found for the requested key.
 */

// Ordered newest-first. Default fallback weights.
const DEFAULT_YEAR_CONFIG = [
  { year: '2026-27', weight: 0.50 },
  { year: '2025-26', weight: 0.30 },
  { year: '2024-25', weight: 0.20 },
];

function getYearConfig(historicalCutoffs) {
  if (!historicalCutoffs) return DEFAULT_YEAR_CONFIG;
  const discovered = [];
  if (typeof historicalCutoffs.keys === 'function') {
    for (const k of historicalCutoffs.keys()) if (k) discovered.push(k);
  } else if (typeof historicalCutoffs === 'object') {
    for (const k of Object.keys(historicalCutoffs)) if (k) discovered.push(k);
  }
  
  // If all discovered are in DEFAULT_YEAR_CONFIG, use standard order and weights
  const defaultYears = DEFAULT_YEAR_CONFIG.map(d => d.year);
  const hasExtra = discovered.some(y => !defaultYears.includes(y));
  if (!hasExtra && discovered.length > 0) {
    return DEFAULT_YEAR_CONFIG;
  }

  // Build sorted descending year list
  const allYears = Array.from(new Set([...discovered, ...defaultYears])).sort().reverse();
  const baseWeights = [0.50, 0.30, 0.20, 0.10, 0.05];
  return allYears.map((year, idx) => ({
    year,
    weight: baseWeights[idx] !== undefined ? baseWeights[idx] : 0.05
  }));
}

/**
 * Computes a weighted blended cutoff from available historical data.
 *
 * @param {Map|Object|null} historicalCutoffs  - branch.historicalCutoffs (Map or plain object)
 * @param {string}          categoryKey        - e.g. 'OPEN_H', 'OBC_S', 'SC_L_O', 'TFWS', 'PWD'
 * @param {string}          [roundKey='r1']    - 'r1' | 'r2' | 'r3' | 'r4'
 * @returns {{
 *   blendedCutoff:   number,   — weighted average of closing percentiles
 *   minCutoff:       number,   — lowest closing percentile across years (best-case)
 *   maxCutoff:       number,   — highest closing percentile across years (worst-case)
 *   trend:           'rising'|'falling'|'stable',
 *   yearsAvailable:  number,   — how many years contributed to the blend
 *   yearlyBreakdown: Object    — { '2025-26': 97.2, '2024-25': 95.0, ... }
 * } | null}  — null if no data found for this key in any configured year
 */
export function blendCutoff(historicalCutoffs, categoryKey, roundKey = 'r1') {
  if (!historicalCutoffs || !categoryKey) return null;

  const yearConfig = getYearConfig(historicalCutoffs);
  const dataPoints = [];

  for (const { year, weight } of yearConfig) {
    // Support both Mongoose Map (.get()) and plain JS object ([year])
    const yearData = (typeof historicalCutoffs.get === 'function')
      ? historicalCutoffs.get(year)
      : historicalCutoffs[year];

    if (!yearData) continue;

    const val = yearData[categoryKey]?.[roundKey];
    if (typeof val === 'number' && val > 0 && val <= 100) {
      dataPoints.push({ year, val, weight });
    }
  }

  if (dataPoints.length === 0) return null;

  // Re-normalise weights among only the years that have data
  const totalWeight = dataPoints.reduce((s, d) => s + d.weight, 0);
  const blended = dataPoints.reduce((s, d) => s + (d.val * d.weight), 0) / totalWeight;
  const vals = dataPoints.map(d => d.val);

  // Trend: compare newest vs oldest available year (YEAR_CONFIG is newest-first)
  let trend = 'stable';
  if (dataPoints.length >= 2) {
    const newest = dataPoints[0].val;
    const oldest = dataPoints[dataPoints.length - 1].val;
    if (newest - oldest > 0.5) trend = 'rising';      // cutoffs going up → harder to get in
    else if (oldest - newest > 0.5) trend = 'falling'; // cutoffs going down → easier
  }

  return {
    blendedCutoff:   parseFloat(blended.toFixed(4)),
    minCutoff:       parseFloat(Math.min(...vals).toFixed(4)),
    maxCutoff:       parseFloat(Math.max(...vals).toFixed(4)),
    trend,
    yearsAvailable:  dataPoints.length,
    yearlyBreakdown: Object.fromEntries(dataPoints.map(d => [d.year, d.val]))
  };
}

/**
 * Helper: blends a rank (r1_rank, r2_rank, etc.) across years.
 * Lower rank = better. Returns the weighted average rank (rounded to integer).
 */
export function blendRank(historicalCutoffs, categoryKey, roundKey = 'r1_rank') {
  if (!historicalCutoffs || !categoryKey) return null;

  const yearConfig = getYearConfig(historicalCutoffs);
  const dataPoints = [];
  for (const { year, weight } of yearConfig) {
    const yearData = (typeof historicalCutoffs.get === 'function')
      ? historicalCutoffs.get(year)
      : historicalCutoffs[year];
    if (!yearData) continue;
    const val = yearData[categoryKey]?.[roundKey];
    if (typeof val === 'number' && val > 0) {
      dataPoints.push({ year, val, weight });
    }
  }

  if (dataPoints.length === 0) return null;
  const totalWeight = dataPoints.reduce((s, d) => s + d.weight, 0);
  const blended = dataPoints.reduce((s, d) => s + (d.val * d.weight), 0) / totalWeight;
  return Math.round(blended);
}
