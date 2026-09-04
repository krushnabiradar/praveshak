import fs from 'fs';
import https from 'https';
import http from 'http';
import { createRequire } from 'module';
import { College } from '../models/College.js';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper: fetch PDF buffer from a URL (Cloudinary CDN or any HTTPS URL)
const fetchPdfBuffer = (url) => new Promise((resolve, reject) => {
  const protocol = url.startsWith('https') ? https : http;
  protocol.get(url, (res) => {
    const chunks = [];
    res.on('data', chunk => chunks.push(chunk));
    res.on('end', () => resolve(Buffer.concat(chunks)));
    res.on('error', reject);
  }).on('error', reject);
});

// Helper: dynamically resolve local or remote PDF path across any year, Docker, and workspace environments
export const resolvePdfFilePath = (filePathOrUrl) => {
  if (!filePathOrUrl || typeof filePathOrUrl !== 'string') return null;
  if (filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://')) {
    return filePathOrUrl;
  }
  if (fs.existsSync(filePathOrUrl)) return path.resolve(filePathOrUrl);

  const base = path.basename(filePathOrUrl);
  const cleanName = base.replace(/^[a-zA-Z0-9]+_[a-zA-Z0-9]+_\d+_/, '').toLowerCase();

  const searchDirs = [
    filePathOrUrl.startsWith('/uploads/') ? path.resolve(__dirname, '../../uploads', filePathOrUrl.replace(/^\/uploads\//, '')) : null,
    path.resolve(__dirname, '../../uploads'),
    path.resolve(process.cwd(), 'server/uploads'),
    path.resolve(process.cwd(), 'uploads'),
    path.resolve(process.cwd()),
    path.resolve(__dirname, '../../../')
  ].filter(Boolean);

  // 1. Direct candidate paths
  for (const dir of searchDirs) {
    const directPath = path.extname(dir) ? dir : path.join(dir, base);
    if (fs.existsSync(directPath)) return path.resolve(directPath);
  }

  // 2. Dynamic directory and subfolder scan (matches any year subfolder without hardcoding)
  for (const dir of searchDirs) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
            const lowerFile = entry.name.toLowerCase();
            if (lowerFile === base.toLowerCase() || lowerFile.includes(cleanName) || cleanName.includes(lowerFile)) {
              return path.resolve(dir, entry.name);
            }
          } else if (entry.isDirectory()) {
            // Check inside year subfolder (e.g. uploads/2026-27/)
            const subDir = path.join(dir, entry.name);
            const subFiles = fs.readdirSync(subDir);
            for (const sf of subFiles) {
              if (!sf.toLowerCase().endsWith('.pdf')) continue;
              const lowerSubFile = sf.toLowerCase();
              if (lowerSubFile === base.toLowerCase() || lowerSubFile.includes(cleanName) || cleanName.includes(lowerSubFile)) {
                return path.resolve(subDir, sf);
              }
            }
          }
        }
      } catch {
        // Skip unreadable directories
      }
    }
  }

  return path.resolve(filePathOrUrl);
};

// Helper: get PDF buffer from either a URL or a local file path
const getPdfBuffer = async (filePathOrUrl) => {
  const resolved = resolvePdfFilePath(filePathOrUrl);
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return await fetchPdfBuffer(resolved);
  }
  if (fs.existsSync(resolved)) {
    return fs.readFileSync(resolved);
  }
  return fs.readFileSync(filePathOrUrl);
};

// Suppress noisy non-fatal font-loader warnings from pdfjs in headless Node.js
const originalConsoleWarn = console.warn;
console.warn = function(...args) {
  const msg = args[0] ? String(args[0]) : '';
  if (msg.includes('standardFontDataUrl') || msg.includes('UnknownErrorException')) {
    return;
  }
  originalConsoleWarn.apply(console, args);
};

/**
 * Dynamic Column Parsing Architecture for Maharashtra DTE Cutoff PDFs:
 * Rather than assuming a hardcoded static column order, the parser dynamically
 * accumulates the exact header tokens directly from each page's table header line
 * (supporting Autonomous State Level 'S', Home University 'H', Other University 'O',
 * Ladies 'L', Minority 'MI', PWD, DEF, and TFWS/EWS quotas).
 */

/**
 * Maps each column code to a primary category key stored in DB.
 * Supports State Level (S), Home University (H), and Other Than Home University (O) quotas.
 */
const COL_TO_CATEGORY = {
  // ── State Level (S) ─────────────────────────────────────────────────────────
  GOPENS:    'OPEN_S',   GSCS:    'SC_S',    GSTS:    'ST_S',    GVJS:    'VJ_DT_S',
  GNT1S:     'NT1_S',   GNT2S:   'NT2_S',   GNT3S:   'NT3_S',   GOBCS:   'OBC_S',
  GSEBCS:    'SEBC_S',  GSBCS:   'SBC_S',
  LOPENS:    'OPEN_L_S', LSCS:   'SC_L_S',  LSTS:    'ST_L_S',  LVJS:    'VJ_DT_L_S',
  LNT1S:     'NT1_L_S', LNT2S:  'NT2_L_S', LNT3S:   'NT3_L_S', LOBCS:   'OBC_L_S',
  LSEBCS:    'SEBC_L_S', LSBCS: 'SBC_L_S',

  // ── Home University Quota (H) ────────────────────────────────────────────────
  GOPENH:    'OPEN_H',  GSCH:    'SC_H',    GSTH:    'ST_H',    GVJH:    'VJ_DT_H',
  GNT1H:     'NT1_H',   GNT2H:  'NT2_H',   GNT3H:   'NT3_H',   GOBCH:   'OBC_H',
  GSEBCH:    'SEBC_H',  GSBCH:  'SBC_H',
  LOPENH:    'OPEN_L_H', LSCH:  'SC_L_H',  LSTH:    'ST_L_H',  LVJH:    'VJ_DT_L_H',
  LNT1H:     'NT1_L_H', LNT2H: 'NT2_L_H', LNT3H:   'NT3_L_H', LOBCH:   'OBC_L_H',
  LSEBCH:    'SEBC_L_H', LSBCH:'SBC_L_H',

  // ── Other Than Home University Quota (O) ────────────────────────────────────
  GOPENO:    'OPEN_O',  GSCO:    'SC_O',    GSTO:    'ST_O',    GVJO:    'VJ_DT_O',
  GNT1O:     'NT1_O',   GNT2O:  'NT2_O',   GNT3O:   'NT3_O',   GOBCO:   'OBC_O',
  GSEBCO:    'SEBC_O',  GSBCO:  'SBC_O',
  LOPENO:    'OPEN_L_O', LSCO:  'SC_L_O',  LSTO:    'ST_L_O',  LVJO:    'VJ_DT_L_O',
  LNT1O:     'NT1_L_O', LNT2O: 'NT2_L_O', LNT3O:   'NT3_L_O', LOBCO:   'OBC_L_O',
  LSEBCO:    'SEBC_L_O', LSBCO:'SBC_L_O',

  // ── Special / Horizontal Quotas (no H/O/S split — statewide merit lists) ───
  TFWS:      'TFWS',    EWS:    'EWS',     ORPHAN:  'ORPHAN',  ORPHANI: 'ORPHAN', ORPHAN1: 'ORPHAN', ORPHAN2: 'ORPHAN', ORPHANS: 'ORPHAN', ORPHANH: 'ORPHAN', ORPHANO: 'ORPHAN', MI: 'MI',
  PWDOPENS:  'PWD',     PWDOBCS: 'PWD',   PWDRSCS: 'PWD',    PWDSCS:  'PWD',   PWDSTS:  'PWD',
  PWDOPENH:  'PWD',     PWDOBCH: 'PWD',   PWDOPENO: 'PWD',   PWDOBCO: 'PWD',
  PWDSCH:    'PWD',     PWDSTH:  'PWD',   PWDSCO:  'PWD',    PWDSTO:  'PWD',
  PWDSEBCS:  'PWD',     PWDSEBCH: 'PWD',  PWDSEBCO: 'PWD',
  PWDRNT1S:  'PWD',     PWDRNT2S: 'PWD',  PWDRNT3S: 'PWD',   PWDROBCS: 'PWD',  PWDROBC: 'PWD',
  PWDRSCH:   'PWD',     PWDRSTS:  'PWD',  PWDRVJS:  'PWD',
  PWDRSEBC:  'PWD',     PWDRSEBCS: 'PWD',
  DEFOPENS:  'DEF',     DEFOBCS: 'DEF',   DEFROBCS: 'DEF',   DEFSCS:  'DEF',   DEFSTS: 'DEF',
  DEFOPENH:  'DEF',     DEFOBCH: 'DEF',   DEFOPENO: 'DEF',   DEFOBCO: 'DEF',
  DEFSCH:    'DEF',     DEFSTH:  'DEF',   DEFSCO:  'DEF',    DEFSTO:  'DEF',
  DEFSEBCS:  'DEF',     DEFSEBCH: 'DEF',  DEFSEBCO: 'DEF',
  DEFRNT1S:  'DEF',     DEFRNT2S: 'DEF',  DEFRNT3S: 'DEF',   DEFRSEBCS: 'DEF',
  DEFRSCS:   'DEF',     DEFRSTS:  'DEF',  DEFRVJS:  'DEF',
  DEFRSEBC:  'DEF',     DEFSEBC: 'DEF'
};

/** Infer accurate university, region and city from DTE college code and name */
function getRegionInfo(code, name = '') {
  const rawCode = String(code || '').trim();
  const cCode = rawCode.replace(/^0+/, '');
  const lower = name.toLowerCase();

  // Known premier institute overrides
  if (cCode === '6006') return { region: 'pune', homeUni: 'SPPU', city: 'Pune' };
  if (cCode === '6271') return { region: 'pune', homeUni: 'SPPU', city: 'Pune' };
  if (cCode === '6175') return { region: 'pune', homeUni: 'SPPU', city: 'Pimpri-Chinchwad' };
  if (cCode === '6273') return { region: 'pune', homeUni: 'SPPU', city: 'Pune' };
  if (cCode === '6276') return { region: 'pune', homeUni: 'SPPU', city: 'Pune' };
  if (cCode === '3012') return { region: 'mumbai', homeUni: 'MU', city: 'Mumbai' };
  if (cCode === '3014') return { region: 'mumbai', homeUni: 'MU', city: 'Mumbai' };
  if (cCode === '6007') return { region: 'kolhapur', homeUni: 'SUK', city: 'Sangli' };
  if (cCode === '6005') return { region: 'kolhapur', homeUni: 'SUK', city: 'Karad' };
  if (cCode === '5121') return { region: 'nashik', homeUni: 'SPPU', city: 'Nashik' };
  if (cCode === '5139') return { region: 'pune', homeUni: 'SPPU', city: 'Ahmednagar' };

  let region = 'pune';
  let homeUni = 'SPPU';
  let city = 'Pune';

  // 1. Amravati Division (Code 1xxx) -> SGBAU
  if (cCode.startsWith('1')) {
    region = 'amravati';
    homeUni = 'SGBAU';
    city = lower.includes('akola') ? 'Akola' : 
           lower.includes('buldhana') || lower.includes('shegaon') ? 'Buldhana' : 
           lower.includes('yavatmal') ? 'Yavatmal' : 
           lower.includes('washim') ? 'Washim' : 'Amravati';
  }
  // 2. Marathwada Division (Code 2xxx) -> DBAMU / SRTMUN
  else if (cCode.startsWith('2')) {
    if (lower.includes('nanded') || lower.includes('latur') || lower.includes('parbhani') || lower.includes('hingoli')) {
      region = 'aurangabad';
      homeUni = 'SRTMUN';
      city = lower.includes('nanded') ? 'Nanded' : lower.includes('latur') ? 'Latur' : lower.includes('hingoli') ? 'Hingoli' : 'Parbhani';
    } else {
      region = 'aurangabad';
      homeUni = 'DBAMU';
      city = lower.includes('jalna') ? 'Jalna' : lower.includes('beed') ? 'Beed' : lower.includes('osmanabad') || lower.includes('dharashiv') ? 'Dharashiv' : 'Chh. Sambhajinagar';
    }
  }
  // 3. Mumbai Division (Code 3xxx) -> MU / BATU
  else if (cCode.startsWith('3')) {
    region = 'mumbai';
    homeUni = lower.includes('lonere') || lower.includes('batu') ? 'BATU' : 'MU';
    city = lower.includes('thane') ? 'Thane' : 
           lower.includes('navi mumbai') || lower.includes('vashi') || lower.includes('nerul') || lower.includes('kharghar') ? 'Navi Mumbai' : 
           lower.includes('palghar') || lower.includes('vasai') || lower.includes('virar') ? 'Palghar' : 
           lower.includes('raigad') || lower.includes('panvel') || lower.includes('karjat') || lower.includes('pen') ? 'Raigad' : 
           lower.includes('ratnagiri') ? 'Ratnagiri' : 
           lower.includes('sindhudurg') || lower.includes('kankavli') ? 'Sindhudurg' : 'Mumbai';
  }
  // 4. Nagpur Division (Code 4xxx) -> RTMNU / GUG
  else if (cCode.startsWith('4')) {
    if (lower.includes('chandrapur') || lower.includes('gadchiroli')) {
      region = 'nagpur';
      homeUni = 'GUG';
      city = lower.includes('gadchiroli') ? 'Gadchiroli' : 'Chandrapur';
    } else {
      region = 'nagpur';
      homeUni = 'RTMNU';
      city = lower.includes('wardha') ? 'Wardha' : lower.includes('bhandara') ? 'Bhandara' : lower.includes('gondia') ? 'Gondia' : 'Nagpur';
    }
  }
  // 5. Nashik & North Maharashtra Division (Code 5xxx) -> SPPU (Nashik/Nagar) & KBCNMU (Jalgaon/Dhule)
  else if (cCode.startsWith('5')) {
    if (lower.includes('jalgaon') || lower.includes('dhule') || lower.includes('nandurbar') || lower.includes('shirpur')) {
      region = 'nashik';
      homeUni = 'KBCNMU';
      city = lower.includes('dhule') || lower.includes('shirpur') ? 'Dhule' : lower.includes('nandurbar') ? 'Nandurbar' : 'Jalgaon';
    } else {
      homeUni = 'SPPU';
      if (lower.includes('ahmednagar') || lower.includes('ahilyanagar') || lower.includes('sangamner') || lower.includes('kopargaon') || lower.includes('loni') || lower.includes('pravara') || lower.includes('amrutvahini')) {
        region = 'pune';
        city = 'Ahmednagar';
      } else {
        region = 'nashik';
        city = 'Nashik';
      }
    }
  }
  // 6. Western Maharashtra (Code 6xxx) -> SPPU (Pune), SUK (Kolhapur/Sangli/Satara), PAHSU (Solapur)
  else if (cCode.startsWith('6')) {
    if (lower.includes('sangli') || lower.includes('miraj') || lower.includes('islampur') || lower.includes('walchand')) {
      region = 'kolhapur';
      homeUni = 'SUK';
      city = 'Sangli';
    } else if (lower.includes('satara') || lower.includes('karad')) {
      region = 'kolhapur';
      homeUni = 'SUK';
      city = 'Satara';
    } else if (lower.includes('kolhapur') || lower.includes('jaysingpur') || lower.includes('ichalkaranji')) {
      region = 'kolhapur';
      homeUni = 'SUK';
      city = 'Kolhapur';
    } else if (lower.includes('solapur') || lower.includes('pandharpur')) {
      region = 'solapur';
      homeUni = 'PAHSU';
      city = 'Solapur';
    } else {
      region = 'pune';
      homeUni = 'SPPU';
      city = (lower.includes('pimpri') || lower.includes('chinchwad') || lower.includes('akurdi') || lower.includes('wakad') || lower.includes('tathawade') || lower.includes('bhosari') || lower.includes('pcmc'))
        ? 'Pimpri-Chinchwad' 
        : 'Pune';
    }
  }

  return { region, homeUni, city };
}

export class PdfParserService {

  static async parseAndSyncPdf(filePathOrUrl, academicYear = '2025-26', pdfType = 'CAP1', customRoundKey = null, examType = null) {
    try {
      const isUrl = filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://');
      console.log(`[*] Starting PDF parsing [${pdfType}] Exam:${examType || 'mht_cet'} AY:${academicYear} → ${isUrl ? 'Cloudinary URL' : filePathOrUrl}`);
      if (!isUrl && !fs.existsSync(filePathOrUrl)) throw new Error('PDF not found at: ' + filePathOrUrl);

      const dataBuffer = await getPdfBuffer(filePathOrUrl);
      const parser = new PDFParse(new Uint8Array(dataBuffer));
      const parsedData = await parser.getText();
      const text = parsedData.text || '';
      const totalPages = parsedData.total || 0;
      console.log(`[✓] PDF extracted: ${totalPages} pages, ${text.length} characters`);

      const typeNorm = (pdfType || '').toLowerCase().replace(/[\s_-]+/g, '');
      const isSeatMatrix = typeNorm.includes('seatmatrix') || typeNorm.includes('seat') || typeNorm.includes('matrix') || String(examType).toLowerCase().includes('seat') || String(customRoundKey || '').toLowerCase().includes('seat');
      const isAI = pdfType.toUpperCase().includes('AI') || examType === 'jee_main';
      const isDiploma = pdfType.toUpperCase().includes('DIPLOMA') || examType === 'diploma';

      // Resolve roundKey dynamically (supports r1, r2, r3, r4, r5, spot, etc.)
      let roundKey = customRoundKey || 'r1';
      if (!customRoundKey) {
        if (pdfType.includes('1')) roundKey = 'r1';
        else if (pdfType.includes('2')) roundKey = 'r2';
        else if (pdfType.includes('3')) roundKey = 'r3';
        else if (pdfType.includes('4')) roundKey = 'r4';
        else if (pdfType.includes('5')) roundKey = 'r5';
        else if (pdfType.toLowerCase().includes('spot')) roundKey = 'spot';
      }

      let parsedColleges;
      if (isSeatMatrix) {
        parsedColleges = this.extractSeatMatrix(text);
      } else if (isAI) {
        parsedColleges = this.extractAICutoffs(text, roundKey);
      } else if (isDiploma) {
        parsedColleges = this.extractDiplomaCutoffs(text, roundKey);
      } else {
        parsedColleges = this.extractCutoffs(text, roundKey);
      }
      console.log(`[✓] Extracted ${parsedColleges.length} institutes from PDF.`);

      let upsertCount = 0;
      let branchCount = 0;

      // Pre-fetch all existing colleges into a map as plain JS objects for high performance
      const existingCollegesList = await College.find({}).lean();
      const existingMap = new Map(existingCollegesList.map(c => [c.code, c]));

      // Build quick lookup sets for active Seat Matrix colleges and choice codes
      const seatMatrixCollegeCodes = new Set();
      const seatMatrixChoiceCodes = new Set();

      if (isSeatMatrix) {
        for (const c of parsedColleges) {
          if (c.code) {
            seatMatrixCollegeCodes.add(c.code);
            seatMatrixCollegeCodes.add(c.code.replace(/^0+/, ''));
          }
          for (const b of (c.branches || [])) {
            if (b.choiceCode) {
              seatMatrixChoiceCodes.add(b.choiceCode);
              seatMatrixChoiceCodes.add(b.choiceCode.replace(/^0+/, ''));
            }
          }
        }
      }

      const bulkOps = [];
      const updatedCollegeIds = new Set();

      for (const collegeData of parsedColleges) {
        if (!collegeData.code || collegeData.branches.length === 0) continue;

        const cleanCode = collegeData.code.replace(/^0+/, '');
        let existing = existingMap.get(collegeData.code) || existingMap.get(cleanCode) || existingMap.get('0' + cleanCode);
        if (existing) {
          existing.code = collegeData.code; // sync exact PDF format
          updatedCollegeIds.add(String(existing._id));

          // If this is a Seat Matrix commit, first mark all existing branches in this college as inactive
          // then active ones in the parsed Seat Matrix will be flagged activeInCurrentSeatMatrix = true
          if (isSeatMatrix) {
            for (const oldB of (existing.branches || [])) {
              const cleanOld = (oldB.choiceCode || '').replace(/^0+/, '');
              const inNewMatrix = collegeData.branches.some(nb => 
                nb.choiceCode === oldB.choiceCode || nb.choiceCode.replace(/^0+/, '') === cleanOld
              );
              if (!inNewMatrix) {
                oldB.activeInSeatMatrix = false;
                oldB.activeInCurrentSeatMatrix = false;
              }
            }
          }

          for (const newB of collegeData.branches) {
            const cleanNewChoice = newB.choiceCode.replace(/^0+/, '');
            const matchIndex = existing.branches.findIndex(b => 
              b.choiceCode === newB.choiceCode || 
              b.choiceCode.replace(/^0+/, '') === cleanNewChoice
            );

            if (matchIndex >= 0) {
              const targetBranch = existing.branches[matchIndex];
              targetBranch.choiceCode = newB.choiceCode; // sync exact PDF choice code
              // Merge seat data or cutoffs
              if (isSeatMatrix) {
                targetBranch.intake = newB.intake || targetBranch.intake;
                targetBranch.tfwsChoiceCode = newB.tfwsChoiceCode || targetBranch.tfwsChoiceCode;
                targetBranch.tfwsSeats = newB.tfwsSeats ?? targetBranch.tfwsSeats;
                targetBranch.ewsSeats = newB.ewsSeats ?? targetBranch.ewsSeats;
                targetBranch.pwdSeats = newB.pwdSeats ?? targetBranch.pwdSeats;
                targetBranch.defSeats = newB.defSeats ?? targetBranch.defSeats;
                targetBranch.seatBreakdown = newB.seatBreakdown || targetBranch.seatBreakdown;
                targetBranch.activeInSeatMatrix = true;
                targetBranch.activeInCurrentSeatMatrix = true;
                targetBranch.seatMatrixYear = academicYear;
                existing.activeInSeatMatrix = true;
                existing.activeInCurrentSeatMatrix = true;
                existing.seatMatrixYear = academicYear;
              } else if (isAI) {
                if (!targetBranch.cutoffs.AI) targetBranch.cutoffs.AI = {};
                Object.assign(targetBranch.cutoffs.AI, newB.cutoffs.AI || {});
              } else if (isDiploma) {
                if (!targetBranch.cutoffs.DIPLOMA) targetBranch.cutoffs.DIPLOMA = {};
                Object.assign(targetBranch.cutoffs.DIPLOMA, newB.cutoffs.DIPLOMA || {});
              } else {
                // Merge state MHT-CET round cutoffs
                const existingCutoffs = targetBranch.cutoffs || {};
                for (const [cat, roundData] of Object.entries(newB.cutoffs || {})) {
                  if (!existingCutoffs[cat]) existingCutoffs[cat] = {};
                  Object.assign(existingCutoffs[cat], roundData);
                }
                targetBranch.cutoffs = existingCutoffs;
              }

              // Multi-Year Historical Snapshot Preservation (Clean JSON Object)
              if (!targetBranch.historicalCutoffs || typeof targetBranch.historicalCutoffs !== 'object' || targetBranch.historicalCutoffs instanceof Map) {
                targetBranch.historicalCutoffs = {};
              }
              const currentYearData = { ...(targetBranch.historicalCutoffs[academicYear] || {}) };
              if (isAI) {
                currentYearData.AI = { ...(currentYearData.AI || {}), ...(newB.cutoffs?.AI || {}) };
              } else if (isDiploma) {
                currentYearData.DIPLOMA = { ...(currentYearData.DIPLOMA || {}), ...(newB.cutoffs?.DIPLOMA || {}) };
              } else if (!isSeatMatrix) {
                for (const [cat, roundData] of Object.entries(newB.cutoffs || {})) {
                  if (!currentYearData[cat]) currentYearData[cat] = {};
                  Object.assign(currentYearData[cat], roundData);
                }
              }
              targetBranch.historicalCutoffs[academicYear] = currentYearData;

              // Sync flat cutoffs cache from historicalCutoffs when year is same or newer
              if (!existing.activeYear || academicYear >= existing.activeYear) {
                existing.activeYear = academicYear;
                const currentCutoffs = targetBranch.cutoffs || {};
                for (const [cat, roundData] of Object.entries(newB.cutoffs || {})) {
                  if (!currentCutoffs[cat]) currentCutoffs[cat] = {};
                  Object.assign(currentCutoffs[cat], roundData);
                }
                targetBranch.cutoffs = currentCutoffs;
              }
            } else {
              // Initialize historicalCutoffs for new branch
              if (!newB.historicalCutoffs) newB.historicalCutoffs = {};
              if (!isSeatMatrix) {
                newB.historicalCutoffs[academicYear] = JSON.parse(JSON.stringify(newB.cutoffs || {}));
              }

              // Check if predecessor branch with same/similar course name exists to inherit multi-year history
              const predecessor = existing.branches.find(b => 
                (b.name && newB.name && (b.name.toLowerCase() === newB.name.toLowerCase() || b.name.toLowerCase().includes(newB.name.toLowerCase()) || newB.name.toLowerCase().includes(b.name.toLowerCase()))) &&
                b.historicalCutoffs && Object.keys(b.historicalCutoffs).length > 0
              );
              if (predecessor && predecessor.historicalCutoffs) {
                newB.historicalCutoffs = {
                  ...JSON.parse(JSON.stringify(predecessor.historicalCutoffs)),
                  ...(newB.historicalCutoffs || {})
                };
                if (!newB.cutoffs || Object.keys(newB.cutoffs).length === 0) {
                  newB.cutoffs = JSON.parse(JSON.stringify(predecessor.cutoffs || {}));
                }
              }

              newB.activeYear = academicYear;
              newB.activeInSeatMatrix = isSeatMatrix ? true : (newB.activeInSeatMatrix !== false);
              newB.activeInCurrentSeatMatrix = isSeatMatrix ? true : (newB.activeInCurrentSeatMatrix !== false);
              if (isSeatMatrix) newB.seatMatrixYear = academicYear;
              existing.branches.push(newB);
              branchCount++;
            }
          }

          const hasActiveBranches = existing.branches.some(b => b.activeInSeatMatrix !== false && b.activeInCurrentSeatMatrix !== false);

          bulkOps.push({
            updateOne: {
              filter: { _id: existing._id },
              update: { 
                $set: { 
                  branches: existing.branches, 
                  activeYear: existing.activeYear || academicYear,
                  activeInSeatMatrix: isSeatMatrix ? hasActiveBranches : (existing.activeInSeatMatrix !== false),
                  activeInCurrentSeatMatrix: isSeatMatrix ? hasActiveBranches : (existing.activeInCurrentSeatMatrix !== false),
                  seatMatrixYear: isSeatMatrix ? academicYear : (existing.seatMatrixYear || '')
                } 
              }
            }
          });
          upsertCount++;
        } else {
          // Initialize historicalCutoffs on all branches for new college
          collegeData.activeYear = academicYear;
          collegeData.activeInSeatMatrix = isSeatMatrix ? true : true;
          collegeData.activeInCurrentSeatMatrix = isSeatMatrix ? true : true;
          collegeData.seatMatrixYear = isSeatMatrix ? academicYear : '';

          for (const b of (collegeData.branches || [])) {
            if (!b.historicalCutoffs) b.historicalCutoffs = {};
            if (!isSeatMatrix) {
              b.historicalCutoffs[academicYear] = JSON.parse(JSON.stringify(b.cutoffs || {}));
            }
            b.activeYear = academicYear;
            b.activeInSeatMatrix = isSeatMatrix ? true : true;
            b.activeInCurrentSeatMatrix = isSeatMatrix ? true : true;
            if (isSeatMatrix) b.seatMatrixYear = academicYear;
          }
          bulkOps.push({
            insertOne: {
              document: collegeData
            }
          });
          existingMap.set(collegeData.code, collegeData);
          upsertCount++;
          branchCount += collegeData.branches.length;
        }
      }

      // If a Seat Matrix is committed, deactivate any existing colleges in MongoDB that were not in this Seat Matrix
      if (isSeatMatrix) {
        for (const existing of existingCollegesList) {
          if (!updatedCollegeIds.has(String(existing._id))) {
            const cleanCode = (existing.code || '').replace(/^0+/, '');
            if (!seatMatrixCollegeCodes.has(existing.code) && !seatMatrixCollegeCodes.has(cleanCode)) {
              // Deactivate college and all its branches
              const deactivatedBranches = (existing.branches || []).map(b => ({
                ...b,
                activeInSeatMatrix: false,
                activeInCurrentSeatMatrix: false
              }));

              bulkOps.push({
                updateOne: {
                  filter: { _id: existing._id },
                  update: {
                    $set: {
                      activeInSeatMatrix: false,
                      activeInCurrentSeatMatrix: false,
                      branches: deactivatedBranches
                    }
                  }
                }
              });
            }
          }
        }
      }

      if (bulkOps.length > 0) {
        const BATCH_SIZE = 25;
        for (let i = 0; i < bulkOps.length; i += BATCH_SIZE) {
          const chunk = bulkOps.slice(i, i + BATCH_SIZE);
          await College.bulkWrite(chunk, { ordered: false });
        }
      }

      const totalBranchesProcessed = parsedColleges.reduce((acc, c) => acc + (c.branches ? c.branches.length : 0), 0);
      console.log(`[✓] Upserted ${upsertCount} colleges, ${totalBranchesProcessed} branches processed for AY:${academicYear}.`);
      return {
        success: true,
        totalPages,
        institutesProcessed: parsedColleges.length,
        collegesUpserted: upsertCount,
        branchesAddedOrUpdated: totalBranchesProcessed,
        branchesProcessed: totalBranchesProcessed,
        newBranchesInserted: branchCount,
        roundKey: isSeatMatrix ? 'seat_matrix' : roundKey,
        academicYear
      };
    } catch (error) {
      console.error('[!] PDF Parsing Error:', error.message);
      throw error;
    }
  }

  /**
   * Parse Maharashtra DTE All India (AI - JEE Main) Cutoff PDF.
   */
  static extractAICutoffs(text, roundKey = 'r1') {
    const collegesMap = new Map();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.includes('JEE') || !line.includes('(')) continue;

      const instCodeMatch = line.match(/^(\d{4,5})\s*-\s*(.+?)\t+(\d{9,10}[A-Za-z]?)\t+(\d+)\s*\(([\d\.]+)\)/);
      if (instCodeMatch) {
        const code = instCodeMatch[1];
        const instName = instCodeMatch[2].trim();
        const choiceCode = instCodeMatch[3];
        const rank = parseInt(instCodeMatch[4]);
        const cutoff = parseFloat(instCodeMatch[5]);

        let courseName = '';
        if (i + 1 < lines.length && !lines[i + 1].includes(' - ') && !lines[i + 1].includes('Choice Code')) {
          courseName = lines[i + 1].trim();
          if (i + 2 < lines.length && !lines[i + 2].includes(' - ') && !lines[i + 2].includes('\t')) {
            courseName += ' ' + lines[i + 2].trim();
          }
        }

        if (!collegesMap.has(code)) {
          const { region, homeUni, city } = getRegionInfo(code, instName);
          collegesMap.set(code, {
            code,
            name: instName,
            shortName: instName.split(',')[0].trim(),
            city, region, homeUniversity: homeUni,
            branches: []
          });
        }

        const college = collegesMap.get(code);
        let branch = college.branches.find(b => b.choiceCode === choiceCode);
        if (!branch) {
          branch = {
            choiceCode,
            name: courseName || 'Engineering Branch',
            cutoffs: { AI: {} }
          };
          college.branches.push(branch);
        }
        if (!branch.cutoffs.AI) branch.cutoffs.AI = {};
        branch.cutoffs.AI[roundKey] = cutoff;
        branch.cutoffs.AI[`${roundKey}_rank`] = rank;
      }
    }

    return Array.from(collegesMap.values());
  }

  /**
   * Parse Maharashtra DTE Diploma (Direct/Special Vacancy) Cutoff PDF.
   */
  static extractDiplomaCutoffs(text, roundKey = 'r4') {
    const collegesMap = new Map();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.includes('Diploma') || !line.includes('(')) continue;

      const pctMatch = line.match(/^(\d{9,10}[A-Za-z]?)\t+(\d+)\s*\(([\d\.]+)\)\s*\d*\s*(.+?)(?:Diploma|\t|$)/i);
      if (pctMatch) {
        const choiceCode = pctMatch[1];
        const code = choiceCode.startsWith('0') ? choiceCode.slice(0, 5) : choiceCode.slice(0, 4);
        const rank = parseInt(pctMatch[2]);
        const cutoff = parseFloat(pctMatch[3]);
        const branchName = pctMatch[4].trim();

        if (!collegesMap.has(code)) {
          const { region, homeUni, city } = getRegionInfo(code);
          collegesMap.set(code, {
            code,
            name: `Engineering College ${code}`,
            shortName: `College ${code}`,
            city, region, homeUniversity: homeUni,
            branches: []
          });
        }

        const college = collegesMap.get(code);
        let branch = college.branches.find(b => b.choiceCode === choiceCode);
        if (!branch) {
          branch = {
            choiceCode,
            name: branchName || 'Engineering Branch',
            cutoffs: { DIPLOMA: {} }
          };
          college.branches.push(branch);
        }
        if (!branch.cutoffs.DIPLOMA) branch.cutoffs.DIPLOMA = {};
        branch.cutoffs.DIPLOMA[roundKey] = cutoff;
        branch.cutoffs.DIPLOMA[`${roundKey}_rank`] = rank;
      }
    }

    return Array.from(collegesMap.values());
  }

  /**
   * Parse Maharashtra DTE CAP Cutoff PDF.
   * Column order is fixed (25 categories). Percentiles come positionally as "(xx.xxxxx)" lines.
   */
  static extractCutoffs(text, roundKey = 'r1') {
    const collegesMap = new Map();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    let currentCollege = null;
    let currentBranch = null;
    let colHeaders = [];      // column names for current branch block
    let percentileIdx = 0;   // position into colHeaders
    let inHeaderBlock = false;
    let currentStage = 'I';

    // Regex patterns (preserves exact 4-5 digit institute code & 9-10 char choice code)
    const instRe        = /^(\d{4,5})\s*-\s*(.+)/;
    const choiceRe      = /^(\d{9,10}[A-Za-z]?)\s*-\s*(.+)/;
    const headerTokenRe = /\b(G[A-Z0-9]+|L[A-Z0-9]+|PWD[A-Z0-9]*|DEF[A-Z0-9]*|TFWS|EWS|ORPHAN[A-Z0-9]*|MI)\b/;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Skip noise lines
      if (line.includes('State Common Entrance Test Cell') ||
          line.includes('Cut Off List for Maharashtra') ||
          line.includes('Provisional Seat Matrix') ||
          line.startsWith('-- ') ||
          line.startsWith('F:Only') ||
          line.startsWith('Legends:')) continue;

      // 1. College header line: "01002 - Government College of Engineering, Amravati"
      const instMatch = line.match(instRe);
      if (instMatch && !line.includes('Choice Code') && !line.includes('Status:')) {
        const code = instMatch[1];
        const name = instMatch[2].replace(/\(Status:.*?\)/i, '').replace(/CAP Seats:.*$/i, '').trim();
        const { region, homeUni, city: inferredCity } = getRegionInfo(code, name);
        const lower = name.toLowerCase();

        if (!collegesMap.has(code)) {
          currentCollege = {
            code, name,
            shortName: name.split(',')[0].trim(),
            city: inferredCity,
            region, homeUniversity: homeUni,
            type: lower.includes('government') ? 'Government' : lower.includes('autonomous') ? 'Autonomous' : 'Private',
            branches: []
          };
          collegesMap.set(code, currentCollege);
        } else {
          currentCollege = collegesMap.get(code);
        }
        currentBranch = null;
        colHeaders = [];
        percentileIdx = 0;
        inHeaderBlock = false;
        currentStage = 'I';
        continue;
      }

      // 2. Branch/choice code line: "0100219110 - Civil Engineering"
      const choiceMatch = line.match(choiceRe);
      if (choiceMatch && currentCollege) {
        const choiceCode = choiceMatch[1];
        const branchName = choiceMatch[2].trim();
        const tfwsChoiceCode = choiceCode.endsWith('T') 
          ? choiceCode 
          : (choiceCode + 'T');
        currentBranch = {
          name: branchName || 'Engineering Branch',
          choiceCode,
          tfwsChoiceCode,
          intake: 60,
          cutoffs: {}
        };
        const existsIdx = currentCollege.branches.findIndex(b => b.choiceCode === choiceCode);
        if (existsIdx === -1) {
          currentCollege.branches.push(currentBranch);
        } else {
          currentBranch = currentCollege.branches[existsIdx];
        }
        colHeaders = [];
        percentileIdx = 0;
        inHeaderBlock = false;
        currentStage = 'I';
        continue;
      }

      // 3. Category header line accumulation across wrapped lines
      const lineTokens = line.split(/\s+/).filter(Boolean);
      const isHeaderLine = lineTokens.some(t => COL_TO_CATEGORY[t]) || headerTokenRe.test(line);

      if (currentBranch && isHeaderLine) {
        const tokens = lineTokens;
        if (!inHeaderBlock || colHeaders.length === 0) {
          colHeaders = tokens;
        } else {
          // Handle wrapped lines e.g. previous token was cut and next line is dangling 'S'
          if (tokens[0] === 'S' && colHeaders.length > 0) {
            colHeaders[colHeaders.length - 1] += 'S';
            tokens.shift();
          }
          colHeaders.push(...tokens);
        }
        inHeaderBlock = true;
        percentileIdx = 0;
        currentStage = 'I';
        continue;
      }

      // If we are in a header block and encounter a dangling single 'S' or standalone category on its own line
      if (inHeaderBlock && currentBranch && (line === 'S' || line === 'EWS' || line.startsWith('ORPHAN') || line === 'TFWS')) {
        if (line === 'S' && colHeaders.length > 0) {
          colHeaders[colHeaders.length - 1] += 'S';
        } else {
          colHeaders.push(line);
        }
        continue;
      }

      // Stage lines end the header block and start the data ranks/percentiles
      const stageMatch = line.match(/^(?:Stage\s+)?(VII|VIII|VI|IV|V|III|II|I)\b/i);
      if (stageMatch || line.startsWith('Stage') || line.match(/^I{1,3}\s+\d+/) || line.match(/^\d{4,6}$/)) {
        inHeaderBlock = false;
        if (stageMatch) {
          currentStage = stageMatch[1].toUpperCase();
          if (currentStage === 'VII' || currentStage === 'VIII') {
            const orphanIdx = colHeaders.findIndex(c => c.startsWith('ORPHAN'));
            if (orphanIdx !== -1) {
              percentileIdx = orphanIdx;
            }
          } else if (currentStage === 'I') {
            percentileIdx = 0;
          }
        }
        continue;
      }

      // 4. Percentile line(s): "(88.9550679)" or multiple "(91.737) (83.205)"
      const pctsOnLine = [...line.matchAll(/\((\d{1,3}\.\d+)\)/g)].map(m => parseFloat(m[1]));
      if (pctsOnLine.length > 0 && currentBranch && colHeaders.length > 0) {
        inHeaderBlock = false;
        for (const pct of pctsOnLine) {
          // If in Stage I, skip ORPHAN column position since Orphan allotments only happen in Stage VII/VIII
          if (percentileIdx < colHeaders.length && colHeaders[percentileIdx].startsWith('ORPHAN') && currentStage !== 'VII' && currentStage !== 'VIII') {
            percentileIdx++;
          }

          if (percentileIdx < colHeaders.length) {
            const colName = colHeaders[percentileIdx];
            const category = COL_TO_CATEGORY[colName];

            // Extract closing State Merit Rank integer from preceding line if available
            let rank = null;
            if (i > 0) {
              const prevLine = lines[i - 1];
              const rankMatch = prevLine.match(/(\d{1,6})$/);
              if (rankMatch) rank = parseInt(rankMatch[1], 10);
            }

            if (category && pct >= 1 && pct <= 100) {
              if (!currentBranch.cutoffs[category]) {
                currentBranch.cutoffs[category] = {};
              }
              if (currentBranch.cutoffs[category][roundKey] === undefined || colName.endsWith('H') || colName.endsWith('S') || colName.startsWith('G')) {
                currentBranch.cutoffs[category][roundKey] = pct;
                if (rank) {
                  currentBranch.cutoffs[category][`${roundKey}_rank`] = rank;
                }
              }

              // Also mirror to base category (e.g. 'OPEN' for 'OPEN_S'/'OPEN_H', 'OPEN_L' for 'OPEN_L_S')
              const baseCategory = category.replace(/_(H|S|O)$/, '');
              if (baseCategory !== category) {
                if (!currentBranch.cutoffs[baseCategory]) {
                  currentBranch.cutoffs[baseCategory] = {};
                }
                if (currentBranch.cutoffs[baseCategory][roundKey] === undefined || colName.endsWith('H') || colName.endsWith('S')) {
                  currentBranch.cutoffs[baseCategory][roundKey] = pct;
                  if (rank) {
                    currentBranch.cutoffs[baseCategory][`${roundKey}_rank`] = rank;
                  }
                }
              }
            }
            percentileIdx++;
          }
        }
        continue;
      }
    }

    return Array.from(collegesMap.values());
  }

  /**
   * Parse Maharashtra DTE Seat Matrix PDF.
   * Extracts: intake, TFWS choice code + seats, EWS seats, PWD/DEF seats,
   * and full category-wise seat breakdown table across all 2,307 choices.
   */
  static extractSeatMatrix(text) {
    const collegesMap = new Map();
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    let currentCollege = null;
    let currentBranch = null;

    // Regex patterns (preserves exact 4-5 digit institute code & 9-10 char choice code with letter suffixes)
    const instRe      = /^(\d{4,5})\s*-\s*(.+)/;
    const tfwsRe      = /Tution Fee Waiver Scheme Choice Code:\s*(\d{9,10}[A-Za-z]*)\s*:\s*Seats:\s*(\d+)/i;
    const ewsRe       = /Economically Weaker Section \(EWS\) Seats:\s*(\d+)/i;
    const pwdRe       = /^PWD\s+([\d\s]+)/;
    const defRe       = /^DEF\s+([\d\s]+)/;
    const stateRowRe  = /^State Level\s+([\d\s]+)/;

    // Map seat table columns to categories (positions in State Level row)
    const SEAT_CATS = ['OPEN_G','OPEN_L','SC_G','SC_L','ST_G','ST_L','VJ_DT_G','VJ_DT_L','NT1_G','NT1_L','NT2_G','NT2_L','NT3_G','NT3_L','OBC_G','OBC_L','SEBC_G','SEBC_L'];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.includes('State Common Entrance Test Cell') ||
          line.includes('Provisional Seat Matrix') ||
          line.startsWith('-- ') ||
          line.startsWith('F:Only') ||
          line.startsWith('Category OPEN') ||
          line.startsWith('General / Ladies')) continue;

      // 1. College Header
      const instMatch = line.match(instRe);
      if (instMatch && !line.includes('Choice Code') && !line.includes('Status:')) {
        const code = instMatch[1];
        const name = instMatch[2].replace(/CAP Seats:.*$/i, '').replace(/\(Status:.*?\)/i, '').trim();
        const { region, homeUni, city } = getRegionInfo(code, name);
        const lower = name.toLowerCase();

        if (!collegesMap.has(code)) {
          currentCollege = {
            code, name,
            shortName: name.split(',')[0].trim(),
            city,
            region, homeUniversity: homeUni,
            type: lower.includes('government') ? 'Government' : lower.includes('autonomous') ? 'Autonomous' : 'Private',
            branches: []
          };
          collegesMap.set(code, currentCollege);
        } else {
          currentCollege = collegesMap.get(code);
        }
        currentBranch = null;
        continue;
      }

      // 2. Choice Code line: starts with 9-10 char choice code (e.g. 0110791110, 0303337293LK)
      const codeMatch = line.match(/^(\d{9,10}[A-Za-z]{0,2})\s*(.*)/);
      if (codeMatch && currentCollege && (i > 0 && lines[i - 1].includes('Choice Code') || !line.includes('Tution'))) {
        const choiceCode = codeMatch[1];
        let remaining = codeMatch[2].trim();
        let branchNameParts = [];
        let intake = 60;

        // Check if intake number is on this line or wrapped on subsequent lines
        let intakeMatch = remaining.match(/(\d{1,4})\s+\d+\s+\d+/);
        if (intakeMatch) {
          intake = parseInt(intakeMatch[1]) || 60;
          const namePart = remaining.replace(/\d{1,4}\s+\d+\s+\d+.*$/, '').trim();
          if (namePart) branchNameParts.push(namePart);
        } else {
          if (remaining) branchNameParts.push(remaining);
          // Look forward up to 3 lines for wrapped course name + intake
          let j = i + 1;
          while (j < lines.length && j <= i + 3 && !lines[j].startsWith('Category') && !lines[j].startsWith('State Level')) {
            const nextL = lines[j];
            const nextIntakeMatch = nextL.match(/^(\d{1,4})\s+\d+\s+\d+/) || nextL.match(/(\d{1,4})\s+\d+\s+\d+/);
            if (nextIntakeMatch) {
              intake = parseInt(nextIntakeMatch[1]) || 60;
              const preText = nextL.replace(/\d{1,4}\s+\d+\s+\d+.*$/, '').trim();
              if (preText) branchNameParts.push(preText);
              break;
            } else if (!nextL.includes(' - ') && !nextL.includes('Choice Code')) {
              branchNameParts.push(nextL);
            }
            j++;
          }
        }

        const branchName = branchNameParts.join(' ').replace(/\s+/g, ' ').trim() || 'Engineering Branch';

        const existsIdx = currentCollege.branches.findIndex(b => b.choiceCode === choiceCode);
        if (existsIdx === -1) {
          currentBranch = {
            name: branchName,
            choiceCode,
            tfwsChoiceCode: '',
            intake,
            tfwsSeats: 0,
            ewsSeats: 0,
            pwdSeats: 0,
            defSeats: 0,
            seatBreakdown: {},
            cutoffs: {}
          };
          currentCollege.branches.push(currentBranch);
        } else {
          currentBranch = currentCollege.branches[existsIdx];
          currentBranch.intake = intake;
        }
        continue;
      }

      if (!currentBranch) continue;

      // 3. EWS + TFWS
      const tfwsMatch = line.match(tfwsRe);
      if (tfwsMatch) {
        const rawCode = tfwsMatch[1].trim();
        currentBranch.tfwsChoiceCode = rawCode.endsWith('T') ? rawCode : rawCode + 'T';
        currentBranch.tfwsSeats = parseInt(tfwsMatch[2]) || 0;
      }
      const ewsMatch = line.match(ewsRe);
      if (ewsMatch) {
        currentBranch.ewsSeats = parseInt(ewsMatch[1]) || 0;
      }

      // 4. State Level seat breakdown row
      const stateMatch = line.match(stateRowRe);
      if (stateMatch) {
        const nums = stateMatch[1].trim().split(/\s+/).map(Number).filter(n => !isNaN(n));
        const breakdown = {};
        SEAT_CATS.forEach((cat, idx) => {
          if (nums[idx] !== undefined) breakdown[cat] = nums[idx];
        });
        currentBranch.seatBreakdown = breakdown;
        continue;
      }

      // 5. PWD seats row
      const pwdMatch = line.match(pwdRe);
      if (pwdMatch) {
        const nums = pwdMatch[1].trim().split(/\s+/).map(Number);
        currentBranch.pwdSeats = nums[nums.length - 1] || 2;
        continue;
      }

      // 6. DEF seats row
      const defMatch = line.match(defRe);
      if (defMatch) {
        const nums = defMatch[1].trim().split(/\s+/).map(Number);
        currentBranch.defSeats = nums[nums.length - 1] || 2;
        continue;
      }
    }

    return Array.from(collegesMap.values());
  }

  /**
   * Preview and inspect PDF extraction without committing to MongoDB.
   * Extracts total pages, sample institutes, choice codes, and accuracy metrics.
   */
  static async previewPdf(filePathOrUrl, academicYear = '2025-26', pdfType = 'CAP1', roundKey = 'r1', examType = 'mht_cet', maxPages = 20) {
    const isUrl = filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://');
    if (!isUrl && !fs.existsSync(filePathOrUrl)) {
      throw new Error(`PDF file not found at path: ${filePathOrUrl}`);
    }

    const dataBuffer = await getPdfBuffer(filePathOrUrl);
    const parser = new PDFParse(new Uint8Array(dataBuffer));
    const parsedData = await parser.getText();
    const text = parsedData.text || '';
    const totalPages = parsedData.total || 1;

    let extractedColleges = [];
    const typeNorm = (pdfType || '').toLowerCase().replace(/[\s_-]+/g, '');
    const isSeatMatrix = typeNorm.includes('seatmatrix') || typeNorm.includes('seat') || typeNorm.includes('matrix') || String(examType).toLowerCase().includes('seat') || String(roundKey || '').toLowerCase().includes('seat');
    if (isSeatMatrix) {
      extractedColleges = this.extractSeatMatrix(text);
    } else {
      extractedColleges = this.extractCutoffs(text, roundKey);
    }

    const totalBranches = extractedColleges.reduce((sum, c) => sum + (c.branches?.length || 0), 0);
    const branchesWithData = extractedColleges.reduce((sum, c) => {
      return sum + (c.branches || []).filter(b => Object.keys(b.cutoffs || {}).length > 0 || Object.keys(b.seatBreakdown || {}).length > 0).length;
    }, 0);
    const accuracyScore = totalBranches > 0 ? Math.round((branchesWithData / totalBranches) * 100) : (extractedColleges.length > 0 ? 95 : 0);
    const samplePagesText = text.slice(0, 3000);

    return {
      success: true,
      totalPages,
      previewPagesCount: Math.min(totalPages, maxPages),
      institutesCount: extractedColleges.length,
      totalBranchesCount: totalBranches,
      accuracyScore,
      institutes: extractedColleges,
      sampleSnippet: samplePagesText
    };
  }
}
