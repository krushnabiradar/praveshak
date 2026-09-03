/**
 * Academic Year Utility for Maharashtra DTE Engineering Admissions
 * 
 * Rules:
 * - DTE Admission / Registration Cycle rolls over every year starting APRIL 1 (after March 31).
 * - If current month is April or later (month index >= 3: Apr=3, May=4, ... Dec=11):
 *     Start Year = Current Year (e.g. 2026 -> "2026-27")
 * - If current month is Jan–March (month index 0, 1, 2):
 *     Start Year = Current Year - 1 (e.g. Jan 2026 -> "2025-26")
 */

export function getCurrentAcademicYear() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 1 = Feb, 2 = Mar, 3 = Apr ... 11 = Dec

  // After March (April 1 onwards -> month >= 3)
  const startYear = month >= 3 ? year : year - 1;
  const endYearShort = String(startYear + 1).slice(-2);

  return `${startYear}-${endYearShort}`;
}

export function getAvailableAcademicYears(discoveredYears = []) {
  const current = getCurrentAcademicYear();
  const startYearNum = parseInt(current.split('-')[0], 10);

  const dynamicYears = [
    `${startYearNum + 1}-${String(startYearNum + 2).slice(-2)}`, // Upcoming year e.g. 2027-28
    current,                                                     // Current active year e.g. 2026-27
    `${startYearNum - 1}-${String(startYearNum).slice(-2)}`,     // Previous year e.g. 2025-26
    `${startYearNum - 2}-${String(startYearNum - 1).slice(-2)}`, // 2 years back e.g. 2024-25
    `${startYearNum - 3}-${String(startYearNum - 2).slice(-2)}`  // 3 years back e.g. 2023-24
  ];

  const combined = Array.from(new Set([...dynamicYears, ...(discoveredYears || [])])).filter(Boolean);
  
  // Sort descending so newest years appear first
  return combined.sort().reverse();
}

export function getFullPdfUrl(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  const cleanFile = rawUrl.split(/[/\\]/).pop();

  // 1. If explicit backend API URL is configured (e.g. Vercel frontend + Render backend)
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    const base = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
    return `${base}/uploads/${cleanFile}`;
  }

  // 2. Localhost development fallback
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return `http://localhost:5000/uploads/${cleanFile}`;
  }

  // 3. Unified domain production (Single Docker / Easypanel / Monorepo where Express serves both)
  return `/uploads/${cleanFile}`;
}
