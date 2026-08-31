import { create } from 'zustand';
import { collegeAPI } from '../api/apiClient';

export const useCollegeExplorerStore = create((set, get) => ({
  collegesData: [],
  metadata: null,
  isLoadingColleges: false,
  error: null,

  // Selected comparison colleges (up to 3)
  selectedForComparison: [],
  isComparatorOpen: false,

  fetchColleges: async () => {
    set({ isLoadingColleges: true, error: null });
    try {
      const [collegesRes, metaRes] = await Promise.allSettled([
        collegeAPI.getAll(1000),
        collegeAPI.getMetadata()
      ]);

      const colleges = collegesRes.status === 'fulfilled' && collegesRes.value?.success && Array.isArray(collegesRes.value.data)
        ? collegesRes.value.data
        : [];
      
      const metadata = metaRes.status === 'fulfilled' && metaRes.value?.success
        ? metaRes.value.data
        : null;

      set({ collegesData: colleges, metadata, isLoadingColleges: false });
      return colleges;
    } catch (err) {
      console.error('Failed to fetch colleges into Zustand store:', err);
      set({ error: err.message, isLoadingColleges: false });
      return [];
    }
  },

  toggleCompare: (collegeCode) => {
    const { selectedForComparison } = get();
    if (selectedForComparison.includes(collegeCode)) {
      set({ selectedForComparison: selectedForComparison.filter(c => c !== collegeCode) });
      return;
    }
    if (selectedForComparison.length >= 3) {
      alert('You can compare a maximum of 3 colleges side-by-side.');
      return;
    }
    set({ selectedForComparison: [...selectedForComparison, collegeCode] });
  },

  clearComparison: () => {
    set({ selectedForComparison: [], isComparatorOpen: false });
  },

  setIsComparatorOpen: (isOpen) => {
    set({ isComparatorOpen: isOpen });
  }
}));
