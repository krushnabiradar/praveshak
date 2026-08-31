import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const DEFAULT_STUDENT_STATE = {
  name: 'Candidate Student',
  email: 'candidate@student.praveshak.com',
  phone: '9876543210',
  isPremium: false,
  planTier: 'free', // 'free' | 'counselor_assisted' | 'mentorship'
  admissionType: 'first_year', // 'first_year' | 'direct_second_year'
  primaryExam: 'mht_cet', // 'mht_cet' | 'jee_main' | 'diploma'
  cetPercentile: 95.0,
  cetMeritRank: 5000,
  jeePercentile: 92.5,
  jeeMeritRank: 14500,
  diplomaPercentage: 0,
  diplomaBranch: 'Computer Technology / IT',
  diplomaCollege: '',
  category: 'OBC',
  subCaste: 'Kunbi',
  gender: 'General',
  homeUniversity: 'SPPU',
  hscDistrict: 'Pune',
  candidatureType: 'Type A',
  domicile: 'Maharashtra (Type A)',
  minorityStatus: 'None',
  dteApplicationId: '',
  annualIncomeNumber: 600000,
  annualFamilyIncome: '₹6,00,000',
  isTFWS: false,
  isDEF: false,
  isPWD: false,
  targetBranches: ['all'],
  targetUniversities: ['all'],
  targetDistricts: ['all'],
  strictLocation: false,
  targetColleges: [],
  currentStage: 'Option Form Filling (CAP Round 1)',
  assignedCounselor: null
};

export const useStudentProfileStore = create(
  persist(
    (set, get) => ({
      profile: DEFAULT_STUDENT_STATE,

      updateProfile: (updates) => {
        set((state) => ({
          profile: { ...state.profile, ...updates }
        }));
      },

      setProfileFromUser: (user) => {
        if (!user) return;
        const sp = user.studentProfile || {};
        set((state) => ({
          profile: {
            ...state.profile,
            id: user.id || user._id,
            name: user.name || state.profile.name,
            email: user.email || state.profile.email,
            phone: user.phone || state.profile.phone,
            isPremium: Boolean(sp.isPremium),
            planTier: sp.planTier || 'free',
            assignedCounselor: user.assignedCounselor || null,
            admissionType: sp.admissionType || state.profile.admissionType || 'first_year',
            primaryExam: sp.primaryExam || state.profile.primaryExam,
            cetPercentile: sp.cetPercentile !== undefined ? sp.cetPercentile : state.profile.cetPercentile,
            cetMeritRank: sp.cetMeritRank !== undefined ? sp.cetMeritRank : state.profile.cetMeritRank,
            jeePercentile: sp.jeePercentile !== undefined ? sp.jeePercentile : state.profile.jeePercentile,
            jeeMeritRank: sp.jeeMeritRank !== undefined ? sp.jeeMeritRank : state.profile.jeeMeritRank,
            diplomaPercentage: sp.diplomaPercentage !== undefined ? sp.diplomaPercentage : state.profile.diplomaPercentage,
            diplomaBranch: sp.diplomaBranch || state.profile.diplomaBranch || '',
            diplomaCollege: sp.diplomaCollege || state.profile.diplomaCollege || '',
            category: sp.category || state.profile.category,
            homeUniversity: sp.homeUniversity || state.profile.homeUniversity,
            hscDistrict: sp.hscDistrict || state.profile.hscDistrict,
            candidatureType: sp.candidatureType || state.profile.candidatureType,
            minorityStatus: sp.minorityStatus || state.profile.minorityStatus,
            dteApplicationId: sp.dteApplicationId || state.profile.dteApplicationId,
            annualIncomeNumber: sp.annualIncomeNumber !== undefined ? sp.annualIncomeNumber : state.profile.annualIncomeNumber,
            isTFWS: sp.isTFWS !== undefined ? sp.isTFWS : state.profile.isTFWS,
            isEWS: sp.isEWS !== undefined ? sp.isEWS : state.profile.isEWS,
            isPWD: sp.isPWD !== undefined ? sp.isPWD : state.profile.isPWD,
            isDEF: sp.isDEF !== undefined ? sp.isDEF : state.profile.isDEF,
            targetBranches: Array.isArray(sp.targetBranches) ? sp.targetBranches : state.profile.targetBranches,
            targetUniversities: Array.isArray(sp.targetUniversities) ? sp.targetUniversities : state.profile.targetUniversities,
            targetDistricts: Array.isArray(sp.targetDistricts) ? sp.targetDistricts : state.profile.targetDistricts,
            strictLocation: typeof sp.strictLocation === 'boolean' ? sp.strictLocation : state.profile.strictLocation,
            targetColleges: Array.isArray(sp.targetColleges) ? sp.targetColleges : state.profile.targetColleges
          }
        }));
      },

      resetProfile: () => {
        set({ profile: DEFAULT_STUDENT_STATE });
      }
    }),
    {
      name: 'praveshak_student_profile_v3'
    }
  )
);
