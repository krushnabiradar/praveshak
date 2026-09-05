import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  Search,
  Check,
  Copy,
  SlidersHorizontal,
  RotateCcw,
  Lock,
  Building,
  GraduationCap,
  Lightbulb,
  ChevronDown,
  Layers,
  CheckCircle2,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { calculateEligibility } from '../utils/matchingEngine';
import { matchesCollegeAlias } from '../utils/collegeAliases';
import { CATEGORIES, BRANCHES } from '../data/constants';
import SeatMatrixModal from './SeatMatrixModal';
import { collegeAPI } from '../api/apiClient';

// Maharashtra 12th Exam Cities mapped to official Home Universities
const MAHARASHTRA_CITIES = [
  { city: 'Latur', universityCode: 'SRTMUN', universityName: 'Swami Ramanand Teerth Marathwada University, Nanded (SRTMUN)' },
  { city: 'Nanded', universityCode: 'SRTMUN', universityName: 'Swami Ramanand Teerth Marathwada University, Nanded (SRTMUN)' },
  { city: 'Parbhani', universityCode: 'SRTMUN', universityName: 'Swami Ramanand Teerth Marathwada University, Nanded (SRTMUN)' },
  { city: 'Hingoli', universityCode: 'SRTMUN', universityName: 'Swami Ramanand Teerth Marathwada University, Nanded (SRTMUN)' },
  { city: 'Pune', universityCode: 'SPPU', universityName: 'Savitribai Phule Pune University, Pune (SPPU)' },
  { city: 'Nashik', universityCode: 'SPPU', universityName: 'Savitribai Phule Pune University, Pune (SPPU)' },
  { city: 'Ahmednagar', universityCode: 'SPPU', universityName: 'Savitribai Phule Pune University, Pune (SPPU)' },
  { city: 'Mumbai', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Thane', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Navi Mumbai', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Palghar', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Raigad', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Ratnagiri', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Sindhudurg', universityCode: 'MU', universityName: 'University of Mumbai, Mumbai (MU)' },
  { city: 'Nagpur', universityCode: 'RTMNU', universityName: 'Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur (RTMNU)' },
  { city: 'Wardha', universityCode: 'RTMNU', universityName: 'Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur (RTMNU)' },
  { city: 'Bhandara', universityCode: 'RTMNU', universityName: 'Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur (RTMNU)' },
  { city: 'Gondia', universityCode: 'RTMNU', universityName: 'Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur (RTMNU)' },
  { city: 'Chh. Sambhajinagar', universityCode: 'DBAMU', universityName: 'Dr. Babasaheb Ambedkar Marathwada University, Chh. Sambhajinagar (DBAMU)' },
  { city: 'Jalna', universityCode: 'DBAMU', universityName: 'Dr. Babasaheb Ambedkar Marathwada University, Chh. Sambhajinagar (DBAMU)' },
  { city: 'Beed', universityCode: 'DBAMU', universityName: 'Dr. Babasaheb Ambedkar Marathwada University, Chh. Sambhajinagar (DBAMU)' },
  { city: 'Dharashiv', universityCode: 'DBAMU', universityName: 'Dr. Babasaheb Ambedkar Marathwada University, Chh. Sambhajinagar (DBAMU)' },
  { city: 'Kolhapur', universityCode: 'SUK', universityName: 'Shivaji University, Kolhapur (SUK)' },
  { city: 'Sangli', universityCode: 'SUK', universityName: 'Shivaji University, Kolhapur (SUK)' },
  { city: 'Satara', universityCode: 'SUK', universityName: 'Shivaji University, Kolhapur (SUK)' },
  { city: 'Amravati', universityCode: 'SGBAU', universityName: 'Sant Gadge Baba Amravati University, Amravati (SGBAU)' },
  { city: 'Akola', universityCode: 'SGBAU', universityName: 'Sant Gadge Baba Amravati University, Amravati (SGBAU)' },
  { city: 'Buldhana', universityCode: 'SGBAU', universityName: 'Sant Gadge Baba Amravati University, Amravati (SGBAU)' },
  { city: 'Yavatmal', universityCode: 'SGBAU', universityName: 'Sant Gadge Baba Amravati University, Amravati (SGBAU)' },
  { city: 'Washim', universityCode: 'SGBAU', universityName: 'Sant Gadge Baba Amravati University, Amravati (SGBAU)' },
  { city: 'Jalgaon', universityCode: 'KBCNMU', universityName: 'Kavayitri Bahinabai Chaudhari North Maharashtra University, Jalgaon (KBCNMU)' },
  { city: 'Dhule', universityCode: 'KBCNMU', universityName: 'Kavayitri Bahinabai Chaudhari North Maharashtra University, Jalgaon (KBCNMU)' },
  { city: 'Nandurbar', universityCode: 'KBCNMU', universityName: 'Kavayitri Bahinabai Chaudhari North Maharashtra University, Jalgaon (KBCNMU)' },
  { city: 'Solapur', universityCode: 'PAHSU', universityName: 'Punyashlok Ahilyadevi Holkar Solapur University, Solapur (PAHSU)' },
  { city: 'Chandrapur', universityCode: 'GUG', universityName: 'Gondwana University, Gadchiroli (GUG)' },
  { city: 'Gadchiroli', universityCode: 'GUG', universityName: 'Gondwana University, Gadchiroli (GUG)' }
];

const POPULAR_BRANCH_OPTIONS = [
  { id: 'computer_engg', name: 'Computer Engineering' },
  { id: 'it', name: 'Information Technology' },
  { id: 'aids', name: 'Artificial Intelligence and Data Science' },
  { id: 'aiml', name: 'AI & Machine Learning' },
  { id: 'cse', name: 'Computer Science & Engineering' },
  { id: 'data_science', name: 'CSE (Data Science)' },
  { id: 'entc', name: 'Electronics & Telecommunication' },
  { id: 'electrical', name: 'Electrical Engineering' },
  { id: 'mech', name: 'Mechanical Engineering' },
  { id: 'civil', name: 'Civil Engineering' },
  { id: 'robotics', name: 'Robotics & Automation' },
  { id: 'chemical', name: 'Chemical Engineering' }
];

const POPULAR_DISTRICTS = [
  'Pune', 'Mumbai', 'Thane', 'Navi Mumbai', 'Nagpur', 'Nashik',
  'Chh. Sambhajinagar', 'Kolhapur', 'Nanded', 'Latur', 'Solapur',
  'Sangli', 'Satara', 'Amravati', 'Jalgaon', 'Ahmednagar'
];

export default function InteractivePredictor({ 
  initialFilters, 
  onOpenCounselorModal,
  onUnlockInPortal 
}) {
  const [collegesData, setCollegesData] = useState([]);

  // Fetch live colleges from MongoDB API
  useEffect(() => {
    collegeAPI.getAll(500)
      .then(data => {
        if (data.success && Array.isArray(data.data)) {
          setCollegesData(data.data);
        }
      })
      .catch(err => console.error('Error fetching colleges for predictor via axios:', err));
  }, []);

  // Form inputs
  const [examType, setExamType] = useState('mht_cet'); // 'mht_cet' | 'jee'
  const [percentile, setPercentile] = useState(initialFilters?.percentile || '85.3');
  const [category, setCategory] = useState(initialFilters?.category || 'OPEN');
  const [targetRound, setTargetRound] = useState('r1'); // 'r1', 'r2', 'r3', 'r4'
  const [gender, setGender] = useState('General'); // 'General' (Male) | 'Ladies' (Female)
  const [selectedCity, setSelectedCity] = useState('Latur');
  const [selectedBranches, setSelectedBranches] = useState(['computer_engg', 'it']);
  const [selectedDistricts, setSelectedDistricts] = useState(['Pune', 'Mumbai']);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  // Dropdown open states
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState(false);
  const branchDropdownRef = useRef(null);
  const districtDropdownRef = useRef(null);

  // Results table view & modals
  const [selectedSeatMatrix, setSelectedSeatMatrix] = useState(null);
  const [shortlist, setShortlist] = useState([]);
  const [showShortlistDrawer, setShowShortlistDrawer] = useState(false);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (branchDropdownRef.current && !branchDropdownRef.current.contains(event.target)) {
        setIsBranchDropdownOpen(false);
      }
      if (districtDropdownRef.current && !districtDropdownRef.current.contains(event.target)) {
        setIsDistrictDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Active Home University based on 12th Exam City
  const currentCityInfo = useMemo(() => {
    const match = MAHARASHTRA_CITIES.find(c => c.city.toLowerCase() === selectedCity.toLowerCase());
    return match || {
      city: selectedCity,
      universityCode: 'SRTMUN',
      universityName: 'Swami Ramanand Teerth Marathwada University, Nanded (SRTMUN)'
    };
  }, [selectedCity]);

  // Branch multi-select toggle
  const toggleBranch = (branchId) => {
    setSelectedBranches(prev => {
      if (prev.includes(branchId)) {
        return prev.filter(b => b !== branchId);
      } else {
        return [...prev, branchId];
      }
    });
  };

  // District multi-select toggle
  const toggleDistrict = (districtName) => {
    setSelectedDistricts(prev => {
      if (prev.includes(districtName)) {
        return prev.filter(d => d !== districtName);
      } else {
        return [...prev, districtName];
      }
    });
  };

  const [filterScope, setFilterScope] = useState('realistic'); // 'realistic' (50-80 choices) | 'all' (All 300+ statewide)

  // Calculate matching colleges using engine
  const allCalculatedResults = useMemo(() => {
    const rawNum = parseFloat(percentile) || 0;
    
    // Evaluate for each selected branch or across all branches
    let branchFilterParam = 'all';
    if (selectedBranches.length === 1) {
      branchFilterParam = selectedBranches[0];
    }

    const calculated = calculateEligibility({
      percentile: rawNum,
      category,
      gender,
      university: 'all',
      districtFilter: 'all',
      branchFilter: branchFilterParam,
      homeUniversity: currentCityInfo.universityCode,
      isTFWS: category === 'TFWS',
      isPWD: category === 'PWD',
      isDEF: category === 'DEF',
      targetRound,
      examType: examType === 'jee' ? 'jee_main' : 'mht_cet',
      collegesSource: collegesData
    });

    // Apply multi-branch, multi-district, realistic window, and search filters
    return calculated.filter(item => {
      // 1. Realistic Window Check: Strict ±3.0% cutoff range window
      if (filterScope === 'realistic' && typeof item.activeCutoff === 'number') {
        const diff = Math.abs(item.activeCutoff - rawNum);
        if (diff > 3.0) {
          return false;
        }
      }

      // 2. Branch filter check
      if (selectedBranches.length > 0) {
        const bName = (item.branchName || '').toLowerCase();
        const matchesAnyBranch = selectedBranches.some(bId => {
          if (bId === 'computer_engg' && (bName.includes('computer') || bName.includes('cse') || bName.includes('ce'))) return true;
          if (bId === 'it' && (bName.includes('information technology') || bName.includes('it'))) return true;
          if (bId === 'aids' && (bName.includes('artificial intelligence') || bName.includes('ai') || bName.includes('data science') || bName.includes('aids'))) return true;
          if (bId === 'aiml' && (bName.includes('machine learning') || bName.includes('aiml'))) return true;
          if (bId === 'cse' && (bName.includes('computer science') || bName.includes('cse'))) return true;
          if (bId === 'data_science' && (bName.includes('data science') || bName.includes('ds'))) return true;
          if (bId === 'entc' && (bName.includes('telecommunication') || bName.includes('entc') || bName.includes('electronics'))) return true;
          if (bId === 'electrical' && bName.includes('electrical')) return true;
          if (bId === 'mech' && (bName.includes('mechanical') || bName.includes('mech'))) return true;
          if (bId === 'civil' && bName.includes('civil')) return true;
          if (bId === 'robotics' && (bName.includes('robotics') || bName.includes('automation'))) return true;
          if (bId === 'chemical' && bName.includes('chemical')) return true;
          return false;
        });
        if (!matchesAnyBranch) return false;
      }

      // District filter check
      if (selectedDistricts.length > 0) {
        const cCity = (item.city || '').toLowerCase();
        const cRegion = (item.region || '').toLowerCase();
        const matchesAnyDistrict = selectedDistricts.some(dist => {
          const dLower = dist.toLowerCase();
          return cCity.includes(dLower) || cRegion.includes(dLower);
        });
        if (!matchesAnyDistrict) return false;
      }

      // Search query check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (item.collegeName || '').toLowerCase().includes(q);
        const matchBranch = (item.branchName || '').toLowerCase().includes(q);
        const matchCity = (item.city || '').toLowerCase().includes(q);
        const matchCode = (item.choiceCode || '').toLowerCase().includes(q) || (item.collegeCode || '').includes(q);
        const matchAlias = matchesCollegeAlias(item.collegeCode, item.collegeName, q);
        if (!matchName && !matchBranch && !matchCity && !matchCode && !matchAlias) return false;
      }

      return true;
    });
  }, [
    percentile,
    category,
    gender,
    targetRound,
    examType,
    currentCityInfo,
    selectedBranches,
    selectedDistricts,
    searchQuery,
    collegesData,
    filterScope
  ]);

  // Teaser limit: Show 10 full rows, then blurred preview + paywall batch cards
  const TEASER_LIMIT = 10;
  const visibleResults = allCalculatedResults.slice(0, Math.min(allCalculatedResults.length, 12));
  const totalCount = allCalculatedResults.length > 0 ? allCalculatedResults.length : 65;
  const remainingCount = Math.max(0, totalCount - TEASER_LIMIT);

  // Computed range badge for display (±3.0%)
  const percentileNum = parseFloat(percentile) || 85.3;
  const rangeDisplay = `Range: ${(percentileNum - 3.0).toFixed(2)} - ${(percentileNum + 3.0).toFixed(2)} | MH ${targetRound.toUpperCase()}`;

  const handleCopyChoiceCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleResetFilters = () => {
    setExamType('mht_cet');
    setPercentile('85.3');
    setCategory('OPEN');
    setTargetRound('r1');
    setGender('General');
    setSelectedCity('Latur');
    setSelectedBranches(['computer_engg', 'it']);
    setSelectedDistricts(['Pune', 'Mumbai']);
    setSearchQuery('');
  };

  const scrollToResults = () => {
    const el = document.getElementById('results-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Helper to format merit rank
  const getDisplayRank = (item) => {
    if (item.closingRank && typeof item.closingRank === 'number') {
      return item.closingRank.toLocaleString();
    }
    const cutoff = typeof item.activeCutoff === 'number' ? item.activeCutoff : parseFloat(item.activeCutoff);
    if (!isNaN(cutoff)) {
      const estimated = Math.max(1, Math.round((100 - cutoff) * 1700));
      return estimated.toLocaleString();
    }
    return '8,799';
  };

  // Helper for Type tag
  const getTypeTag = (item) => {
    const isAutonomous = item.isAutonomous || (item.type || '').toLowerCase().includes('autonomous');
    const isHU = (item.homeUniversity || '').toUpperCase() === currentCityInfo.universityCode.toUpperCase();
    
    if (isAutonomous || item.quotaLabel?.includes('State') || item.quotaLabel?.includes('All India')) {
      return {
        label: 'S (State)',
        badgeClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/30'
      };
    }
    if (isHU) {
      return {
        label: 'H (Home)',
        badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
      };
    }
    return {
      label: 'O (Other)',
      badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30'
    };
  };

  return (
    <section id="predictor" className="relative pt-2 pb-8 space-y-8 font-sans">
      
      {/* 1. Header Section */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide">
          <GraduationCap className="w-4 h-4 text-primary" />
          <span>College Predictor</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
          Find Your Best College Match
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Enter your percentile and get matched colleges across Maharashtra
        </p>
      </div>

      {/* 2. Predictor Main Form Card */}
      <div className="max-w-4xl mx-auto bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-md space-y-6">
        
        {/* Row 1: Exam Appeared Toggle */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            EXAM YOU APPEARED
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setExamType('mht_cet')}
              className={`py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all cursor-pointer text-center ${
                examType === 'mht_cet'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-border bg-background hover:bg-muted text-foreground'
              }`}
            >
              MHT CET
            </button>
            <button
              type="button"
              onClick={() => setExamType('jee')}
              className={`py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all cursor-pointer text-center ${
                examType === 'jee'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-border bg-background hover:bg-muted text-foreground'
              }`}
            >
              JEE
            </button>
          </div>
        </div>

        {/* Row 2: Percentile & Category (2-Column Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Percentile Input */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              YOUR PERCENTILE
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={percentile}
                onChange={(e) => setPercentile(e.target.value)}
                placeholder="85.3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              CATEGORY
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none cursor-pointer transition-all pr-10"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.id}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 3: Round & Gender (2-Column Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Round Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              ROUND
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'r1', label: 'MH R1' },
                { id: 'r2', label: 'MH R2' },
                { id: 'r3', label: 'MH R3' },
                { id: 'r4', label: 'MH R4' }
              ].map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setTargetRound(r.id)}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    targetRound === r.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'border border-border bg-background hover:bg-muted text-foreground'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gender Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              GENDER
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender('General')}
                className={`py-2 px-3 text-center rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  gender === 'General'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'border border-border bg-background hover:bg-muted text-foreground'
                }`}
              >
                <span>👨 Male</span>
              </button>
              <button
                type="button"
                onClick={() => setGender('Ladies')}
                className={`py-2 px-3 text-center rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  gender === 'Ladies'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'border border-border bg-background hover:bg-muted text-foreground'
                }`}
              >
                <span>👩 Female</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 4: 12th Exam City & Preferred Branch (2-Column Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* 12th Exam City (for Home University) */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              12TH EXAM CITY <span className="text-[10px] text-muted-foreground font-normal">(for Home University)</span>
            </label>
            <div className="relative">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none cursor-pointer transition-all pr-10"
              >
                {MAHARASHTRA_CITIES.map(c => (
                  <option key={c.city} value={c.city}>
                    {c.city}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {/* Dynamic University Note */}
            <p className="text-[11px] font-medium text-primary flex items-center gap-1 mt-1">
              <GraduationCap className="w-3.5 h-3.5 shrink-0 text-primary" />
              <span>Your Home University: {currentCityInfo.universityName}</span>
            </p>
          </div>

          {/* Preferred Branch Dropdown (Multi-select) */}
          <div className="space-y-1.5 relative" ref={branchDropdownRef}>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
              PREFERRED BRANCH <span className="text-[10px] text-muted-foreground font-normal">(optional)</span>
            </label>
            <button
              type="button"
              onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-sm flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-left"
            >
              <span>
                {selectedBranches.length === 0
                  ? 'All Branches'
                  : `${selectedBranches.length} selected`}
              </span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Dropdown Menu */}
            {isBranchDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-card border border-border rounded-2xl shadow-xl p-3 max-h-60 overflow-y-auto space-y-1">
                <div className="flex items-center justify-between pb-2 border-b border-border text-xs mb-1">
                  <span className="font-bold text-foreground">Select Engineering Branches</span>
                  <button
                    type="button"
                    onClick={() => setSelectedBranches([])}
                    className="text-[11px] text-primary hover:underline font-bold"
                  >
                    Clear
                  </button>
                </div>
                {POPULAR_BRANCH_OPTIONS.map(branch => {
                  const isChecked = selectedBranches.includes(branch.id);
                  return (
                    <label
                      key={branch.id}
                      className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-muted cursor-pointer text-xs font-medium text-foreground transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleBranch(branch.id)}
                        className="rounded border-border accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span>{branch.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Row 5: Preferred District (Optional Multi-Select) */}
        <div className="space-y-1.5 relative" ref={districtDropdownRef}>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            PREFERRED DISTRICT <span className="text-[10px] text-muted-foreground font-normal">(optional)</span>
          </label>
          <button
            type="button"
            onClick={() => setIsDistrictDropdownOpen(!isDistrictDropdownOpen)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground font-semibold text-sm flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-left"
          >
            <span>
              {selectedDistricts.length === 0
                ? 'All Districts'
                : `${selectedDistricts.length} selected`}
            </span>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </button>

          {/* District Dropdown Menu */}
          {isDistrictDropdownOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-card border border-border rounded-2xl shadow-xl p-3 max-h-60 overflow-y-auto space-y-1">
              <div className="flex items-center justify-between pb-2 border-b border-border text-xs mb-1">
                <span className="font-bold text-foreground">Select Districts</span>
                <button
                  type="button"
                  onClick={() => setSelectedDistricts([])}
                  className="text-[11px] text-primary hover:underline font-bold"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {POPULAR_DISTRICTS.map(dist => {
                  const isChecked = selectedDistricts.includes(dist);
                  return (
                    <label
                      key={dist}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted cursor-pointer text-xs font-medium text-foreground transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleDistrict(dist)}
                        className="rounded border-border accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="truncate">{dist}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* CTA Button: Find Colleges */}
        <div className="pt-2">
          <button
            type="button"
            onClick={scrollToResults}
            className="w-full py-3.5 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-md hover:shadow-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Find Colleges</span>
          </button>
        </div>

        {/* Tip Box */}
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Tip:</strong> Select <strong>Round 1</strong> for the most complete and accurate cutoff data. Other rounds may not have cutoffs for all branches &mdash; seats that filled in earlier rounds won't appear again.
          </p>
        </div>

      </div>

      {/* 3. Home University Info & Cutoff Type Legend Banner */}
      <div className="max-w-4xl mx-auto rounded-2xl bg-secondary/50 border border-border p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-primary" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary block">
              YOUR HOME UNIVERSITY
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-foreground">
              {currentCityInfo.universityName}
            </span>
          </div>
        </div>

        {/* Legend Badges */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-bold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>H = Home University Cutoff</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-bold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
            <span>O = Other University Cutoff</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 font-bold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>
            <span>S = State Level Cutoff</span>
          </span>
        </div>
      </div>

      {/* 4. Results Header: Count & Scope Toggle & Range Pill */}
      <div id="results-section" className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-3 pt-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-black text-foreground">
            {allCalculatedResults.length} colleges found
          </h2>
          
          {/* Scope Toggle: Realistic vs All */}
          <div className="inline-flex p-0.5 rounded-xl bg-muted border border-border text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilterScope('realistic')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterScope === 'realistic'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              🎯 Realistic Fits
            </button>
            <button
              type="button"
              onClick={() => setFilterScope('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterScope === 'all'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              🌐 All Choices
            </button>
          </div>
        </div>

        <div className="px-3.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide">
          {rangeDisplay}
        </div>
      </div>

      {/* 5. Results Table View */}
      <div className="max-w-4xl mx-auto bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-195">
            
            {/* Table Header */}
            <thead>
              <tr className="bg-primary text-primary-foreground text-[11px] font-extrabold uppercase tracking-wider">
                <th className="py-3 px-3 text-center w-12">Sr.No</th>
                <th className="py-3 px-3 text-center w-18">Code</th>
                <th className="py-3 px-4 min-w-50">College Name</th>
                <th className="py-3 px-3 text-center w-28">Choice Code</th>
                <th className="py-3 px-3 min-w-37.5">Branch</th>
                <th className="py-3 px-3 w-20">Location</th>
                <th className="py-3 px-3 text-center w-20">Type</th>
                <th className="py-3 px-3 text-center w-28">{category} Cutoff / Rank</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-border text-xs">
              {visibleResults.map((item, idx) => {
                const isLocked = idx >= TEASER_LIMIT;
                const typeTag = getTypeTag(item);
                const displayRank = getDisplayRank(item);

                return (
                  <tr
                    key={`${item.collegeId}-${item.branchId}-${idx}`}
                    className={`transition-colors ${
                      isLocked
                        ? 'opacity-40 select-none blur-[2px] pointer-events-none'
                        : 'hover:bg-muted/50 cursor-pointer'
                    }`}
                    onClick={() => {
                      if (!isLocked) {
                        setSelectedSeatMatrix({
                          college: { name: item.collegeName, code: item.collegeCode, city: item.city },
                          branch: { name: item.branchName, intake: item.intake, choiceCode: item.choiceCode }
                        });
                      }
                    }}
                  >
                    {/* 1. Sr.No */}
                    <td className="py-3 px-3 text-center font-bold text-muted-foreground">
                      {idx + 1}
                    </td>

                    {/* 2. Code */}
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono font-bold text-[11px]">
                        {item.collegeCode || '06274'}
                      </span>
                    </td>

                    {/* 3. College Name */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-foreground leading-snug">
                        {item.collegeName}
                      </p>
                    </td>

                    {/* 4. Choice Code */}
                    <td className="py-3 px-3 text-center">
                      <div className="inline-flex items-center gap-1 bg-muted px-2 py-0.5 rounded border border-border">
                        <span className="font-mono font-semibold text-[11px] text-foreground">
                          {item.choiceCode}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyChoiceCode(item.choiceCode);
                          }}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                          title="Copy Choice Code"
                        >
                          {copiedCode === item.choiceCode ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* 5. Branch */}
                    <td className="py-3 px-3 font-semibold text-foreground">
                      {item.branchName}
                    </td>

                    {/* 6. Location */}
                    <td className="py-3 px-3 text-muted-foreground font-medium">
                      {item.city || 'Pune'}
                    </td>

                    {/* 7. Type */}
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${typeTag.badgeClass}`}>
                        {typeTag.label}
                      </span>
                    </td>

                    {/* 8. Cutoff / Rank */}
                    <td className="py-3 px-3 text-center">
                      <div className="px-2 py-1 rounded-lg bg-secondary/80 border border-border inline-block min-w-17.5">
                        <span className="font-extrabold text-foreground text-xs block">
                          {typeof item.activeCutoff === 'number' ? item.activeCutoff.toFixed(2) : item.activeCutoff}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-medium block">
                          {displayRank}
                        </span>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>

        {/* 6. Locked Paywall Banner Section below table */}
        {allCalculatedResults.length > TEASER_LIMIT && (
          <div className="p-6 sm:p-8 bg-linear-to-r from-amber-500/10 via-primary/10 to-transparent border-t-2 border-dashed border-primary/40 text-center space-y-4">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold text-xs">
              <Lock className="w-3.5 h-3.5" />
              <span>{remainingCount} More Predicted College Matches Locked</span>
            </div>

            {/* Heading */}
            <h3 className="text-xl sm:text-2xl font-black text-foreground">
              Unlock All {allCalculatedResults.length} Eligible College Choices &amp; Cutoff Trends
            </h3>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Upgrade to Counselor-Assisted Package to unlock complete multi-round cutoffs, auto-freeze safety audit, multi-year trends, and official DTE choice codes.
            </p>

            {/* Main CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenCounselorModal}
                className="px-8 py-3.5 rounded-xl bg-linear-to-r from-primary via-primary/95 to-accent hover:from-primary/90 hover:to-accent/90 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all transform hover:scale-[1.02] cursor-pointer inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Unlock All {allCalculatedResults.length} Colleges (₹2,499)</span>
              </button>
            </div>

            {/* Secondary Login CTA Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  if (onUnlockInPortal) {
                    onUnlockInPortal({
                      percentile,
                      category,
                      branch: selectedBranches.join(',')
                    });
                  }
                }}
                className="px-5 py-2 rounded-xl border border-border bg-card/80 hover:bg-muted text-muted-foreground hover:text-foreground font-bold text-xs transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>🔐</span>
                <span>Login to Access Full List &amp; Option Form</span>
              </button>
            </div>

          </div>
        )}

      </div>

      {/* Detailed Seat Matrix Modal */}
      <SeatMatrixModal
        isOpen={!!selectedSeatMatrix}
        onClose={() => setSelectedSeatMatrix(null)}
        college={selectedSeatMatrix?.college}
        branch={selectedSeatMatrix?.branch}
      />

    </section>
  );
}
