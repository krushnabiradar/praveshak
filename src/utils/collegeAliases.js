/**
 * Maharashtra Engineering Colleges Acronyms & Nickname Directory
 * Enables students to search with popular college abbreviations (e.g., COEP, PICT, VJTI, PCCOE, VIT, SPIT, Walchand)
 */
export const COLLEGE_ALIASES = {
  '6006': ['coep', 'coep tech', 'govt pune', 'gcoep', 'shivajinagar', 'college of engineering pune'],
  '6271': ['pict', 'pict pune', 'society pune', 'dhankawadi'],
  '3012': ['vjti', 'vjti mumbai', 'veermata jijabai', 'matunga'],
  '6175': ['pccoe', 'pimpri chinchwad', 'akurdi', 'pradhikaran'],
  '6146': ['vit', 'vit pune', 'vishwakarma institute of technology', 'bibwewadi'],
  '6156': ['viit', 'viit pune', 'kondhwa', 'vishwakarma information'],
  '6273': ['pccoer', 'pccoe ravet', 'ravet'],
  '6274': ['pvg', 'pvg coet', 'vidyarthi griha', 'parvati'],
  '6284': ['aissms', 'aissms coe', 'all india shri shivaji', 'ktd'],
  '6278': ['aissms ioit', 'ioit', 'kennedy road'],
  '6272': ['cummins', 'mksss', 'cummins women', 'ccew', 'karvenagar'],
  '3199': ['spit', 'sardar patel institute', 'andheri', 'munshi nagar'],
  '3014': ['spce', 'sardar patel college of engg'],
  '3182': ['thadomal', 'tsec', 'bandra', 'shahani'],
  '3184': ['fr agnel', 'crce', 'bandra agnel', 'father agnel'],
  '3197': ['agnel vashi', 'fcrce', 'vashi agnel'],
  '3181': ['kjsieit', 'somaiya sion', 'somaiya ayurvihar', 'kj somaiya'],
  '3207': ['shah and anchor', 'sakec', 'chembur'],
  '3190': ['vesit', 'vivekanand', 'chembur vesit'],
  '3188': ['djsce', 'dj sanghvi', 'dwarkadas', 'vile parle'],
  '3198': ['tict', 'thakur', 'kandivali', 'tcet'],
  '3215': ['atharva', 'malad'],
  '3211': ['saraswati', 'scoe', 'kharghar'],
  '6289': ['bvp', 'bharati vidyapeeth', 'katraj', 'bvu'],
  '6275': ['sinhgad', 'singhad', 'scoe', 'vadgaon sinhgad'],
  '6281': ['sinhgad skn', 'skncoe', 'vadgaon skn', 'kashibai'],
  '6298': ['sinhgad narhe', 'nscoe'],
  '6276': ['sinhgad lonavala', 'sit lonavala'],
  '6282': ['dypiet', 'dyp akurdi', 'patil akurdi', 'dr d y patil akurdi'],
  '6277': ['dyp pimpri', 'dypiemr', 'patil pimpri', 'dr d y patil pimpri'],
  '6144': ['mit', 'mit wpu', 'mit alandi', 'mitao', 'kothrud'],
  '6139': ['wce', 'walchand', 'walchand sangli', 'gcoe sangli', 'vishrambag'],
  '1002': ['gcoea', 'govt amravati', 'amravati govt', 'gcoea amravati'],
  '2008': ['geca', 'govt aurangabad', 'govt sambhajinagar', 'chhatrapati sambhajinagar'],
  '2020': ['sggs', 'sggs nanded', 'shri guru gobind singh', 'vishnupuri'],
  '4003': ['gcoen', 'govt nagpur', 'gcoen nagpur'],
  '4115': ['ycce', 'ycce nagpur', 'yeshwantrao chavan', 'wanadongri'],
  '4123': ['rcoem', 'ramdeobaba', 'rbun', 'gittikhadan'],
  '5004': ['gcoek', 'govt karad', 'karad govt', 'vidyanagar'],
  '5121': ['kbp', 'kbp satara', 'karmaveer bhaurao patil'],
  '5124': ['rit', 'rit islampur', 'rajarambapu', 'sakharale'],
  '6145': ['jspm', 'tathawade', 'rajarshi shahu', 'rscoe'],
  '6155': ['ghrce', 'raisoni', 'wagholi', 'g h raisoni'],
  '6203': ['modern', 'pes modern', 'shivajinagar modern', 'progressive'],
  '6206': ['modern nigdi', 'pes nigdi']
};

/**
 * Checks if a search query matches a college by name, code, city, or known aliases
 */
export function matchesCollegeAlias(collegeCode, collegeName, query) {
  if (!query || !query.trim()) return false;
  const q = query.toLowerCase().trim();
  const cCode = String(collegeCode || '').trim();
  const normCode = cCode.replace(/^0+/, '');
  const cName = String(collegeName || '').toLowerCase();

  // Direct match in code or name
  if (cCode.includes(q) || normCode.includes(q) || cName.includes(q)) return true;

  // Alias lookup (supports '6006' and '06006')
  const aliases = COLLEGE_ALIASES[cCode] || COLLEGE_ALIASES[normCode];
  if (aliases && Array.isArray(aliases)) {
    return aliases.some(alias => alias.includes(q) || q.includes(alias));
  }

  return false;
}
