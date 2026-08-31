// Official Maharashtra MHT-CET Filter Enums & Document Rules (AY 2026-2027)

export const UNIVERSITIES = [
  { id: 'all', code: 'ALL', name: 'All Maharashtra Universities', districts: 'All 36 Districts' },
  { id: 'sppu', code: 'SPPU', name: 'Savitribai Phule Pune University (SPPU)', districts: 'Pune, Ahmednagar, Nashik' },
  { id: 'mu', code: 'MU', name: 'University of Mumbai (MU)', districts: 'Mumbai, Thane, Navi Mumbai, Palghar, Raigad, Ratnagiri, Sindhudurg' },
  { id: 'rtmnu', code: 'RTMNU', name: 'RTM Nagpur University (RTMNU)', districts: 'Nagpur, Wardha, Bhandara, Gondia' },
  { id: 'dbamu', code: 'DBAMU', name: 'Dr. BAMU (Chh. Sambhajinagar)', districts: 'Chh. Sambhajinagar, Jalna, Beed, Dharashiv' },
  { id: 'suk', code: 'SUK', name: 'Shivaji University, Kolhapur (SUK)', districts: 'Kolhapur, Sangli, Satara' },
  { id: 'sgbau', code: 'SGBAU', name: 'Sant Gadge Baba Amravati University (SGBAU)', districts: 'Amravati, Akola, Buldhana, Yavatmal, Washim' },
  { id: 'kbcnmu', code: 'KBCNMU', name: 'KBC North Maharashtra University (KBCNMU)', districts: 'Jalgaon, Dhule, Nandurbar' },
  { id: 'srtmun', code: 'SRTMUN', name: 'SRTM University, Nanded (SRTMUN)', districts: 'Nanded, Latur, Parbhani, Hingoli' },
  { id: 'pahsu', code: 'PAHSU', name: 'P.A.H. Solapur University (PAHSU)', districts: 'Solapur' },
  { id: 'gug', code: 'GUG', name: 'Gondwana University (GUG)', districts: 'Chandrapur, Gadchiroli' },
  { id: 'batu', code: 'BATU', name: 'Dr. BATU Lonere (Unitary Technological)', districts: 'Statewide Technological University' }
];

export const UNIVERSITY_DISTRICTS = {
  SPPU: [
    { id: 'pune', name: 'Pune & PCMC', shortLabel: 'Pune / PCMC', cities: ['pune', 'pimpri-chinchwad', 'pcmc', 'haveli', 'baramati', 'lonavala', 'akurdi', 'wakad', 'tathawade', 'bhosari', 'wagholi', 'hadapsar', 'narhe', 'lavale', 'kothrud', 'karvenagar', 'shivajinagar', 'daund', 'bhor', 'shirur', 'someshwar'] },
    { id: 'nashik', name: 'Nashik District', shortLabel: 'Nashik', cities: ['nashik', 'sinnar', 'yeola', 'niphad', 'chandwad', 'malegaon'] },
    { id: 'ahmednagar', name: 'Ahmednagar (Ahilyanagar)', shortLabel: 'Ahmednagar', cities: ['ahmednagar', 'ahilyanagar', 'sangamner', 'kopargaon', 'loni', 'pravaranagar', 'shrirampur', 'shevgaon', 'nevasa', 'parner'] }
  ],
  MU: [
    { id: 'mumbai_urban', name: 'Mumbai City & Suburbs', shortLabel: 'Mumbai', cities: ['mumbai', 'mumbai suburban', 'matunga', 'andheri', 'bandra', 'chembur', 'sion', 'dadar', 'vidyavihar', 'kurla', 'borivali', 'kandivali', 'malad', 'goregaon', 'vile parle', 'mahim', 'wadala'] },
    { id: 'thane_navi_mumbai', name: 'Thane & Navi Mumbai', shortLabel: 'Thane / Navi Mumbai', cities: ['thane', 'navi mumbai', 'vashi', 'kalyan', 'dombivli', 'nerul', 'kharghar', 'panvel', 'belapur', 'airoli', 'ghansoli', 'ulhasnagar', 'bhiwandi', 'ambernath', 'badlapur'] },
    { id: 'palghar_raigad', name: 'Palghar & Raigad (Vasai/Karjat)', shortLabel: 'Palghar / Raigad', cities: ['palghar', 'vasai', 'virar', 'raigad', 'karjat', 'pen', 'alibag', 'roha', 'mahad', 'khopoli', 'rasayani'] },
    { id: 'konkan', name: 'Konkan (Ratnagiri & Sindhudurg)', shortLabel: 'Ratnagiri / Konkan', cities: ['ratnagiri', 'sindhudurg', 'kankavli', 'sawantwadi', 'chiplun'] }
  ],
  SUK: [
    { id: 'kolhapur', name: 'Kolhapur District', shortLabel: 'Kolhapur', cities: ['kolhapur', 'jaysingpur', 'ichalkaranji', 'gargoti', 'gadhinglaj'] },
    { id: 'sangli', name: 'Sangli District', shortLabel: 'Sangli', cities: ['sangli', 'miraj', 'islampur', 'vita', 'tasgaon', 'walchandnagar'] },
    { id: 'satara', name: 'Satara (Karad)', shortLabel: 'Satara / Karad', cities: ['satara', 'karad', 'wadhe', 'wai', 'phaltan'] }
  ],
  DBAMU: [
    { id: 'sambhajinagar', name: 'Chh. Sambhajinagar & Jalna', shortLabel: 'Sambhajinagar', cities: ['chh. sambhajinagar', 'aurangabad', 'jalna', 'paithan'] },
    { id: 'beed_dharashiv', name: 'Beed & Dharashiv', shortLabel: 'Beed / Dharashiv', cities: ['beed', 'dharashiv', 'osmanabad', 'ambajogai'] }
  ],
  SRTMUN: [
    { id: 'nanded_latur', name: 'Nanded & Latur', shortLabel: 'Nanded / Latur', cities: ['nanded', 'latur', 'udgir'] },
    { id: 'parbhani_hingoli', name: 'Parbhani & Hingoli', shortLabel: 'Parbhani / Hingoli', cities: ['parbhani', 'hingoli', 'gangakhed'] }
  ],
  KBCNMU: [
    { id: 'jalgaon', name: 'Jalgaon District', shortLabel: 'Jalgaon', cities: ['jalgaon', 'bhusawal', 'amalner', 'chalisgaon', 'faizpur'] },
    { id: 'dhule_nandurbar', name: 'Dhule & Nandurbar', shortLabel: 'Dhule / Nandurbar', cities: ['dhule', 'shirpur', 'nandurbar', 'navapur', 'shahada'] }
  ],
  RTMNU: [
    { id: 'nagpur', name: 'Nagpur & Wardha (Vidarbha)', shortLabel: 'Nagpur / Wardha', cities: ['nagpur', 'wardha', 'bhandara', 'gondia', 'umred', 'ramtek', 'sevagram'] }
  ],
  SGBAU: [
    { id: 'amravati', name: 'Amravati, Akola & Buldhana', shortLabel: 'Amravati / Akola', cities: ['amravati', 'akola', 'buldhana', 'shegaon', 'yavatmal', 'washim', 'khamgaon'] }
  ],
  PAHSU: [
    { id: 'solapur', name: 'Solapur District', shortLabel: 'Solapur', cities: ['solapur', 'pandharpur', 'barshi', 'akkalkot'] }
  ],
  GUG: [
    { id: 'chandrapur_gadchiroli', name: 'Chandrapur & Gadchiroli', shortLabel: 'Chandrapur', cities: ['chandrapur', 'gadchiroli', 'ballarpur', 'bhadravati'] }
  ],
  BATU: [
    { id: 'batu_statewide', name: 'Dr. BATU Lonere & Affiliated', shortLabel: 'BATU Lonere', cities: ['lonere', 'mangaon', 'raigad'] }
  ]
};

export const getDistrictsForUniversity = (uniCode = '') => {
  const code = (uniCode || '').toUpperCase().trim();
  return UNIVERSITY_DISTRICTS[code] || [];
};

export const getDistrictsForUniversities = (uniCodes = []) => {
  if (!Array.isArray(uniCodes) || uniCodes.length === 0 || uniCodes.includes('all') || uniCodes.includes('ALL')) {
    const all = [];
    Object.keys(UNIVERSITY_DISTRICTS).forEach(key => {
      UNIVERSITY_DISTRICTS[key].forEach(d => {
        if (!all.some(item => item.id === d.id)) all.push({ ...d, university: key });
      });
    });
    return all;
  }

  const result = [];
  uniCodes.forEach(u => {
    const code = String(u).toUpperCase().trim();
    const list = UNIVERSITY_DISTRICTS[code] || [];
    list.forEach(d => {
      if (!result.some(item => item.id === d.id)) result.push({ ...d, university: code });
    });
  });
  return result;
};

export const REGIONS = [
  { id: 'all', name: 'All Maharashtra (All Universities)', uni: 'ALL' },
  { id: 'pune', name: 'Pune / SPPU (Pune, Nashik, Ahmednagar)', uni: 'SPPU' },
  { id: 'mumbai', name: 'Mumbai / MU (Mumbai, Thane, Navi Mumbai, Raigad)', uni: 'MU' },
  { id: 'nagpur', name: 'Nagpur / RTMNU & GUG (Vidarbha)', uni: 'RTMNU' },
  { id: 'kolhapur', name: 'Kolhapur / Sangli / Satara (SUK)', uni: 'SUK' },
  { id: 'aurangabad', name: 'Chh. Sambhajinagar / Nanded (DBAMU & SRTMUN)', uni: 'DBAMU' },
  { id: 'nashik', name: 'Nashik / Jalgaon / Dhule (SPPU & KBCNMU)', uni: 'KBCNMU' },
  { id: 'amravati', name: 'Amravati / Akola / Buldhana (SGBAU)', uni: 'SGBAU' },
  { id: 'solapur', name: 'Solapur (PAHSU Region)', uni: 'PAHSU' }
];

export const CATEGORIES = [
  { id: 'OPEN', name: 'OPEN / General (GOPEN/LOPEN)' },
  { id: 'OBC', name: 'OBC (Non-Creamy Layer required)' },
  { id: 'EWS', name: 'EWS (Economically Weaker Section - 10% Quota)' },
  { id: 'TFWS', name: 'TFWS (100% Tuition Fee Waiver - 5% Quota)' },
  { id: 'SC', name: 'SC (Scheduled Caste - Caste Validity required)' },
  { id: 'ST', name: 'ST (Scheduled Tribe - Tribe Validity required)' },
  { id: 'SEBC', name: 'SEBC (Socially & Educationally Backward Class)' },
  { id: 'VJ/DT', name: 'VJ / DT (Vimukta Jati / De-Notified Tribes)' },
  { id: 'NT1', name: 'NT-1 / NT-B' },
  { id: 'NT2', name: 'NT-2 / NT-C (Dhangar)' },
  { id: 'NT3', name: 'NT-3 / NT-D (Vanjari)' }
];

export const CANONICAL_BRANCH_STREAMS = [
  { id: 'all', name: 'All Disciplines' },
  { id: 'computer_all', name: '💻 Computer & IT' },
  { id: 'aids_all', name: '🤖 AI, ML & Data Science' },
  { id: 'entc_all', name: '⚡ Electronics & Telecom (E&TC)' },
  { id: 'electrical_all', name: '🔌 Electrical Engineering' },
  { id: 'mech_all', name: '⚙️ Mechanical & Robotics' },
  { id: 'civil_all', name: '🏗️ Civil Engineering' },
  { id: 'chemical_all', name: '🧪 Chemical & Petro' },
  { id: 'biotech_all', name: '🧬 Biotech & Biomedical' }
];

export const BRANCHES = [
  { id: 'all', name: 'All Branches' },
  { id: 'computer_engg', name: 'Computer Engineering (CE)', code: '245', group: 'Computer' },
  { id: 'cse', name: 'Computer Science & Engineering (CSE)', code: '242', group: 'Computer' },
  { id: 'it', name: 'Information Technology (IT)', code: '246', group: 'Computer' },
  { id: 'aids', name: 'AI & Data Science (AI&DS)', code: '263', group: 'AI & Data' },
  { id: 'aiml', name: 'AI & Machine Learning / CSE (AIML)', code: '911', group: 'AI & Data' },
  { id: 'data_science', name: 'CSE (Data Science)', code: '912', group: 'AI & Data' },
  { id: 'cyber_iot', name: 'Cyber Security & IoT', code: '252', group: 'Computer' },
  { id: 'csbs', name: 'Computer Science & Business Systems (CSBS)', code: '262', group: 'Computer' },
  { id: 'electronics_cs', name: 'Electronics & Computer Engineering', code: '844', group: 'Electronics' },
  { id: 'entc', name: 'Electronics & Telecommunication (E&TC)', code: '372', group: 'Electronics' },
  { id: 'electrical', name: 'Electrical Engineering', code: '293', group: 'Core' },
  { id: 'mech', name: 'Mechanical Engineering', code: '612', group: 'Core' },
  { id: 'robotics', name: 'Robotics & Automation', code: '219', group: 'Core' },
  { id: 'civil', name: 'Civil Engineering', code: '191', group: 'Core' },
  { id: 'chemical', name: 'Chemical Engineering & Tech', code: '507', group: 'Specialized' },
  { id: 'biotech', name: 'Biotechnology & Biomedical', code: '082', group: 'Specialized' }
];

export const TARGET_BRANCH_OPTIONS = [
  { key: 'computer_engg', label: 'Computer Engineering (CE)', code: '245' },
  { key: 'cse', label: 'Computer Science & Engineering (CSE)', code: '242' },
  { key: 'it', label: 'Information Technology (IT)', code: '246' },
  { key: 'aids', label: 'AI & Data Science (AI&DS)', code: '263' },
  { key: 'aiml', label: 'AI & Machine Learning (AIML)', code: '911' },
  { key: 'data_science', label: 'CSE (Data Science)', code: '912' },
  { key: 'cyber_iot', label: 'Cyber Security & IoT', code: '252' },
  { key: 'csbs', label: 'CS & Business Systems (CSBS)', code: '262' },
  { key: 'electronics_cs', label: 'Electronics & Computer Engg', code: '844' },
  { key: 'entc', label: 'E&TC / Electronics', code: '372' },
  { key: 'electrical', label: 'Electrical Engineering', code: '293' },
  { key: 'mech', label: 'Mechanical Engineering', code: '612' },
  { key: 'robotics', label: 'Robotics & Automation', code: '219' },
  { key: 'civil', label: 'Civil Engineering', code: '191' },
  { key: 'chemical', label: 'Chemical Engineering & Tech', code: '507' },
  { key: 'biotech', label: 'Biotech & Biomedical', code: '082' }
];

export const REQUIRED_DOCUMENTS = [
  {
    id: 'mht_cet_scorecard',
    name: 'MHT-CET 2026 Scorecard',
    authority: 'State Common Entrance Test Cell, Maharashtra',
    validityNote: 'Official PDF with QR Code from cetcell.mahacet.org',
    applicableFor: ['ALL'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'Mandatory eligibility document. Must show composite percentile.'
  },
  {
    id: 'domicile_cert',
    name: 'Domicile / Birth Certificate of Maharashtra',
    authority: 'Tahasildar / Sub-Divisional Officer (SDO)',
    validityNote: 'Must prove Maharashtra Type-A Candidature',
    applicableFor: ['ALL'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'Required for 85% Maharashtra State Quota seats.'
  },
  {
    id: 'caste_cert',
    name: 'Caste Certificate',
    authority: 'Competent Authority, Govt. of Maharashtra',
    validityNote: 'Must clearly state exact Caste and Category Sub-tribe',
    applicableFor: ['OBC', 'SC', 'ST', 'VJ/DT', 'NT1', 'NT2', 'NT3', 'SEBC'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'Rejection immediately converts candidate to OPEN category.'
  },
  {
    id: 'caste_validity',
    name: 'Caste / Tribe Validity Certificate (CVC / TVC)',
    authority: 'Divisional Caste Scrutiny Committee',
    validityNote: 'Original certificate OR Scrutiny Receipt accepted during CAP (must produce original before final round)',
    applicableFor: ['OBC', 'SC', 'ST', 'VJ/DT', 'NT1', 'NT2', 'NT3', 'SEBC'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'Fatal rejection cause. Without validity or receipt, candidate forfeits quota.'
  },
  {
    id: 'ncl_cert',
    name: 'Non-Creamy Layer Certificate (NCL)',
    authority: 'Sub-Divisional Officer (Revenue)',
    validityNote: 'Must be valid up to March 31, 2027 (Financial Year 2026-27)',
    applicableFor: ['OBC', 'VJ/DT', 'NT1', 'NT2', 'NT3', 'SEBC'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'If validity expired on March 31, 2026, admission is cancelled.'
  },
  {
    id: 'ews_cert',
    name: 'EWS Eligibility Certificate (Proforma-V)',
    authority: 'Tahasildar / Executive Magistrate',
    validityNote: 'Valid for Financial Year 2025-2026 (Family Income < ₹8 Lakhs)',
    applicableFor: ['EWS'],
    isMandatory: true,
    riskLevel: 'critical',
    rejectionReason: 'Must strictly follow Maharashtra State Government Proforma-V.'
  },
  {
    id: 'income_cert',
    name: 'Annual Family Income Certificate (Tahasildar)',
    authority: 'Tahasildar / Competent Revenue Authority',
    validityNote: 'Required for TFWS & Government Fee Concessions (< ₹8.00 Lakhs)',
    applicableFor: ['TFWS', 'EWS', 'OBC', 'SEBC'],
    isMandatory: true,
    riskLevel: 'medium',
    rejectionReason: 'Needed for 100% Tuition Fee Waiver Scheme eligibility.'
  }
];
