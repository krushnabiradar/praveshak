import { UNIVERSITY_DISTRICTS, UNIVERSITIES, BRANCHES } from '../data/constants.js';

/**
 * Normalizes branch name & choice code to exact canonical branch key
 * Strictly separates Computer Engineering ('computer_engg' - 245) from Computer Science & Engineering ('cse' - 242)
 */
export function getCanonicalBranchKey(branchName = '', choiceCode = '') {
  const lower = String(branchName || '').toLowerCase().trim();
  const cCode = String(choiceCode || '').trim();
  const normCode = cCode.replace(/^0+/, '');
  const courseCode = normCode.length >= 7 ? normCode.slice(4, 7) : (cCode.length >= 7 ? cCode.slice(4, 7) : '');

  // 1. Exact 3-digit DTE Course Code (100% Deterministic)
  if (courseCode === '245' || courseCode === '271') return 'computer_engg';
  if (courseCode === '242' || courseCode === '905' || courseCode === '254' || courseCode === '566') return 'cse';
  if (courseCode === '246' || courseCode === '568') return 'it';
  if (courseCode === '263' || courseCode === '995' || courseCode === '925') return 'aids';
  if (courseCode === '911' || courseCode === '921' || courseCode === '997' || courseCode === '913') return 'aiml';
  if (courseCode === '912' || courseCode === '917') return 'data_science';
  if (courseCode === '252' || courseCode === '260' || courseCode === '910' || courseCode === '920' || courseCode === '253' || courseCode === '265' || courseCode === '267') return 'cyber_iot';
  if (courseCode === '844' || courseCode === '900' || courseCode === '926') return 'electronics_cs';
  if (courseCode === '372' || courseCode === '370' || courseCode === '909' || courseCode === '376' || courseCode === '928' || courseCode === '933') return 'entc';
  if (courseCode === '293' || courseCode === '297' || courseCode === '356' || courseCode === '573' || courseCode === '937') return 'electrical';
  if (courseCode === '612' || courseCode === '602' || courseCode === '606' || courseCode === '624' || courseCode === '625' || courseCode === '626' || courseCode === '585') return 'mech';
  if (courseCode === '219' || courseCode === '266' || courseCode === '916' || courseCode === '615' || courseCode === '908') return 'robotics';
  if (courseCode === '191' || courseCode === '906' || courseCode === '915' || courseCode === '918' || courseCode === '922' || courseCode === '934' || courseCode === '258') return 'civil';
  if (courseCode === '507' || courseCode === '904' || courseCode === '511' || courseCode === '512' || courseCode === '513' || courseCode === '514' || courseCode === '517' || courseCode === '518' || courseCode === '519' || courseCode === '523' || courseCode === '527' || courseCode === '534' || courseCode === '729' || courseCode === '816') return 'chemical';
  if (courseCode === '082' || courseCode === '461' || courseCode === '935' || courseCode === '379') return 'biotech';

  // 2. Exact Title Matching Fallback
  if (lower.includes('data science')) return 'data_science';
  if (lower.includes('machine learning') || lower.includes('aiml') || lower.includes('ai and ml') || (lower.includes('artificial intelligence') && !lower.includes('data science'))) return 'aiml';
  if (lower.includes('artificial intelligence') && lower.includes('data science')) return 'aids';
  if (lower.includes('cyber') || lower.includes('iot') || lower.includes('internet of things')) return 'cyber_iot';
  if (lower.includes('information tech') || lower.includes('infotech')) return 'it';
  if (lower.includes('electronics and computer') || lower.includes('electronics & computer') || lower.includes('electrical and computer')) return 'electronics_cs';
  if (lower.includes('computer science and engineering') || lower.includes('computer science & engineering') || lower.includes('cse')) return 'cse';
  if (lower.includes('computer engineering') || lower.includes('computer technology')) return 'computer_engg';
  if (lower.includes('telecommunication') || lower.includes('e&tc') || lower.includes('electronics & tele') || lower.includes('electronics and tele') || lower.includes('vlsi') || lower.includes('5g')) return 'entc';
  if (lower.includes('robotics') || lower.includes('mechatronics') || lower.includes('automation')) return 'robotics';
  if (lower.includes('mechanical') || lower.includes('automobile') || lower.includes('production')) return 'mech';
  if (lower.includes('electrical') || lower.includes('instrumentation')) return 'electrical';
  if (lower.includes('civil') || lower.includes('structural') || lower.includes('construction')) return 'civil';
  if (lower.includes('chemical') || lower.includes('petro') || lower.includes('polymer') || lower.includes('plastic') || lower.includes('food') || lower.includes('textile') || lower.includes('oil') || lower.includes('paint')) return 'chemical';
  if (lower.includes('biotech') || lower.includes('bio medical') || lower.includes('biomedical')) return 'biotech';

  return 'other';
}

/**
 * Checks if a branch matches the candidate's target branch filters
 */
export function isBranchMatch(branch = {}, targetBranches = ['all']) {
  if (!Array.isArray(targetBranches) || targetBranches.length === 0 || targetBranches.includes('all') || targetBranches.includes('ALL')) {
    return true;
  }
  const branchKey = getCanonicalBranchKey(branch.name || branch.branchName, branch.choiceCode);

  return targetBranches.some(tb => {
    const t = String(tb).toLowerCase().trim();
    if (t === 'all') return true;
    if (t === branchKey) return true;
    if (t === 'cs' && (branchKey === 'computer_engg' || branchKey === 'cse' || branchKey === 'software_engg')) return true;
    if (t === 'aids' && (branchKey === 'aids' || branchKey === 'aiml' || branchKey === 'data_science')) return true;
    return false;
  });
}

/**
 * Resolves the exact district for any college based on its home university,
 * city, institution name, and DTE code.
 */
export function getCollegeDistrict(college = {}) {
  const uni = String(college.homeUniversity || college.university || college.uni || 'OTHER').toUpperCase().trim();
  const city = String(college.city || '').toLowerCase();
  const name = String(college.name || college.collegeName || '').toLowerCase();
  const code = String(college.code || college.collegeCode || '').trim();

  // Explicit Geographical Overrides for Other Universities
  if (/gadhinglaj|kolhapur|ichalkaranji|jaysingpur|panhala/i.test(name + ' ' + city) || code === '6803' || code === '6222' || code === '6277' || code === '6317') return 'kolhapur';
  if (/sangli|miraj|islampur|walchand college of engineering/i.test(name + ' ' + city) || code === '6007') return 'sangli';
  if (/satara|karad|wadhe/i.test(name + ' ' + city) || code === '6005' || code === '6008') return 'satara';
  if (/akluj|shankarrao mohite|solapur|pandharpur|barshi|kegaon|sangola|malshiras/i.test(name + ' ' + city) || code === '6782' || code === '6265') return 'solapur';
  if (/jalgaon|dhule|nandurbar|bhusawal/i.test(name + ' ' + city)) return 'jalgaon_dhule';

  if (uni === 'SPPU') {
    if (/ahmednagar|ahilyanagar|sangamner|kopargaon|loni|pravara|shrirampur|shevgaon|nevasa|parner|amrutvahini|karjule|bota|chas dist/i.test(name + ' ' + city)) {
      return 'ahmednagar';
    }
    if (/nashik|sinnar|yeola|malegaon|niphad|chandwad|trimbak|adgaon|babulgaon|chincholi|eklahare|sapat|sapkal|agaskhind|bhujbal|matoshri|sandip|dhakane|varvandi/i.test(name + ' ' + city) || (code.startsWith('5') && !/jalgaon|dhule|nandurbar|bhusawal/i.test(name + ' ' + city))) {
      return 'nashik';
    }
    return 'pune';
  }

  if (uni === 'MU') {
    if (/ratnagiri|sindhudurg|kankavli|sawantwadi|chiplun/i.test(name + ' ' + city)) return 'konkan';
    if (/palghar|vasai|virar|raigad|karjat|pen|alibag|roha|khopoli|tasgaonkar/i.test(name + ' ' + city)) return 'palghar_raigad';
    if (/thane|navi mumbai|vashi|kalyan|dombivli|nerul|kharghar|panvel|belapur|airoli|ulhasnagar|ambarnath/i.test(name + ' ' + city)) return 'thane_navi_mumbai';
    return 'mumbai_urban';
  }

  if (uni === 'SUK') {
    if (/sangli|miraj|islampur|walchand/i.test(name + ' ' + city) || code === '6007') return 'sangli';
    if (/satara|karad|wadhe/i.test(name + ' ' + city) || code === '6005' || code === '6008') return 'satara';
    return 'kolhapur';
  }

  if (uni === 'KBCNMU') return 'jalgaon_dhule';
  if (uni === 'BATU') return 'palghar_raigad';
  if (uni === 'DBAMU') return 'sambhajinagar_jalna';
  if (uni === 'SRTMUN') return 'nanded_latur';
  if (uni === 'RTMNU') return 'nagpur_wardha';
  if (uni === 'GUG') return 'chandrapur_gadchiroli';
  if (uni === 'SGBAU') return 'amravati_akola';
  if (uni === 'PAHSU' || uni === 'PAHSUS' || uni === 'SOLAPUR') return 'solapur';

  return 'other';
}

/**
 * Checks whether a given college belongs to any of the specified targetDistricts.
 * If targetDistricts is empty, null, or includes 'all', returns true.
 */
export function isDistrictMatch(college = {}, targetDistricts = ['all']) {
  if (!targetDistricts || targetDistricts.length === 0) return true;
  const list = Array.isArray(targetDistricts) ? targetDistricts : [targetDistricts];
  if (list.includes('all') || list.includes('ALL')) return true;

  const district = getCollegeDistrict(college);
  return list.some(target => {
    const t = String(target).toLowerCase().trim();
    if (t === 'all') return true;
    if (t === district) return true;
    if (t === 'pune' && district === 'pune') return true;
    if ((t === 'ahmednagar' || t === 'ahilyanagar') && district === 'ahmednagar') return true;
    if (t === 'nashik' && district === 'nashik') return true;
    if ((t === 'mumbai_urban' || t === 'mumbai') && district === 'mumbai_urban') return true;
    if ((t === 'thane_navi_mumbai' || t === 'thane') && district === 'thane_navi_mumbai') return true;
    if (t === 'palghar_raigad' && district === 'palghar_raigad') return true;
    if (t === 'konkan' && district === 'konkan') return true;
    if (t === 'kolhapur' && district === 'kolhapur') return true;
    if (t === 'sangli' && district === 'sangli') return true;
    if (t === 'satara' && district === 'satara') return true;
    if (t === 'jalgaon_dhule' && district === 'jalgaon_dhule') return true;
    if (t === 'sambhajinagar_jalna' && district === 'sambhajinagar_jalna') return true;
    if (t === 'nanded_latur' && district === 'nanded_latur') return true;
    if (t === 'nagpur_wardha' && district === 'nagpur_wardha') return true;
    if (t === 'chandrapur_gadchiroli' && district === 'chandrapur_gadchiroli') return true;
    if (t === 'amravati_akola' && district === 'amravati_akola') return true;
    if (t === 'solapur' && district === 'solapur') return true;
    return false;
  });
}

/**
 * Dynamically extract universities with live college counts
 */
export function extractDynamicUniversities(colleges = []) {
  const map = new Map();
  const list = Array.isArray(colleges) ? colleges : [];

  list.forEach(c => {
    const rawUni = (c.homeUniversity || c.university || 'SPPU').toUpperCase().trim();
    if (!map.has(rawUni)) {
      map.set(rawUni, { count: 0, cities: new Set(), regions: new Set() });
    }
    const item = map.get(rawUni);
    item.count++;
    if (c.city) item.cities.add(c.city);
    if (c.region) item.regions.add(c.region);
  });

  // Merge with standard definitions
  const result = UNIVERSITIES.map(u => {
    const found = map.get(u.code);
    return {
      ...u,
      count: found ? found.count : 0,
      collegeCount: found ? found.count : 0,
      activeCities: found ? Array.from(found.cities) : []
    };
  });

  return result;
}

/**
 * Dynamically extract districts and sub-regions with live counts for selected university
 */
export function extractDynamicDistricts(colleges = [], selectedUni = 'all') {
  const uni = String(selectedUni || 'all').toUpperCase().trim();
  const list = Array.isArray(colleges) ? colleges : [];

  let candidateDistricts = [];
  if (uni === 'ALL' || uni === 'all') {
    Object.keys(UNIVERSITY_DISTRICTS).forEach(k => {
      candidateDistricts.push(...UNIVERSITY_DISTRICTS[k].map(d => ({ ...d, university: k })));
    });
  } else {
    candidateDistricts = (UNIVERSITY_DISTRICTS[uni] || []).map(d => ({ ...d, university: uni }));
  }

  // Count live colleges per district strictly within the relevant university
  return candidateDistricts.map(dist => {
    const matchCount = list.filter(c => {
      const cUni = String(c.homeUniversity || c.university || '').toUpperCase().trim();
      const targetUni = dist.university ? dist.university.toUpperCase() : uni;
      const uniOk = (uni === 'ALL' || uni === 'all') 
        ? (cUni === targetUni) 
        : (cUni === uni);
      return uniOk && isDistrictMatch(c, [dist.id]);
    }).length;

    return {
      ...dist,
      count: matchCount,
      collegeCount: matchCount
    };
  });
}

/**
 * Dynamically extract unique branch list and counts from loaded colleges
 */
export function extractDynamicBranches(colleges = []) {
  const branchMap = new Map();
  const list = Array.isArray(colleges) ? colleges : [];

  list.forEach(c => {
    (c.branches || []).forEach(b => {
      if (b.name) {
        const canonical = getCanonicalBranchKey(b.name);
        if (!branchMap.has(canonical)) {
          branchMap.set(canonical, { key: canonical, name: b.name, count: 0 });
        }
        branchMap.get(canonical).count++;
      }
    });
  });

  return BRANCHES.map(b => ({
    ...b,
    count: b.id === 'all' ? list.reduce((acc, c) => acc + (c.branches?.length || 0), 0) : (branchMap.get(b.id)?.count || 0)
  }));
}

/**
 * Automatically extracts the top-ranked premier colleges for a given university and district selection.
 * Priority order: Top Picks (5★ / Autonomous / Premier State institutes) -> Counselor Star ratings.
 */
export function getDefaultTopColleges(colleges = [], targetUniversities = ['SPPU'], targetDistricts = ['pune']) {
  if (!Array.isArray(colleges) || colleges.length === 0) return [];

  const unis = (targetUniversities || []).map(u => String(u).toUpperCase().trim());
  const isAllUnis = unis.includes('ALL') || unis.length === 0;

  const filtered = colleges.filter(c => {
    const cUni = String(c.homeUniversity || c.university || c.uni || 'OTHER').toUpperCase().trim();
    const uniMatch = isAllUnis || unis.includes(cUni);
    if (!uniMatch) return false;

    if (Array.isArray(targetDistricts) && targetDistricts.length > 0 && !targetDistricts.includes('all')) {
      return isDistrictMatch(c, targetDistricts);
    }
    return true;
  });

  // PRECISE FILTER: Strictly select only Counselor Endorsed Top Picks (isTopPick === true)
  const topColleges = filtered.filter(c => {
    return Boolean(c.isTopPick === true || c.isTopPick === 'true');
  });

  // Premier DTE Institute Code dictionary in priority order
  const PREMIER_PRIORITY_ORDER = [
    '6006', // COEP Technological University, Pune
    '3012', // VJTI, Matunga, Mumbai
    '6271', // PICT Pune
    '3014', // SPIT, Andheri, Mumbai
    '6005', // Walchand College of Engineering, Sangli
    '6175', // PCCOE Nigdi, Pune
    '6273', // VIT Pune
    '3199', // DJSCE Mumbai
    '6276', // Cummins College of Engg for Women, Pune
    '6272', // DY Patil Akurdi, Pune
    '6278', // AISSMS COE, Pune
    '6282', // AISSMS IOIT, Pune
    '2008', // Govt College of Engineering, Chh. Sambhajinagar
    '4025', // RCOEM, Nagpur
    '1002', // Govt College of Engineering, Amravati
    '6008', // Govt College of Engineering, Karad
    '6007', // Govt College of Engineering, Avasari Khurd
    '4115', // Govt College of Engineering, Nagpur
    '5121', // KK Wagh, Nashik
    '3185', // VESIT Chembur, Mumbai
    '3198', // TSEC Bandra, Mumbai
    '5139', // Pravara Rural, Ahmednagar
    '5162'  // Amrutvahini, Sangamner
  ];

  // Sort by premier priority order first, then stars
  topColleges.sort((a, b) => {
    const codeA = String(a.code || a.collegeCode || '');
    const codeB = String(b.code || b.collegeCode || '');
    
    const idxA = PREMIER_PRIORITY_ORDER.indexOf(codeA);
    const idxB = PREMIER_PRIORITY_ORDER.indexOf(codeB);

    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;

    if ((b.stars || 0) !== (a.stars || 0)) return (b.stars || 0) - (a.stars || 0);
    return 0;
  });

  return topColleges.map(c => ({
    collegeCode: String(c.code || c.collegeCode),
    code: String(c.code || c.collegeCode),
    name: c.name || c.collegeName,
    shortName: c.shortName || c.name || c.collegeName,
    homeUniversity: c.homeUniversity || c.university || c.uni || 'SPPU'
  }));
}
