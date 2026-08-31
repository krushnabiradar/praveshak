import { create } from 'zustand';
import { authAPI } from '../api/apiClient';
import { getUrlNavigationState, updateUrlNavigation } from '../utils/urlRouter';
import { useStudentProfileStore } from './useStudentProfileStore';

export const useAuthStore = create((set, get) => ({
  currentUser: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  viewMode: (() => {
    const { view } = getUrlNavigationState();
    return view;
  })(),

  setViewMode: (viewMode, tab) => {
    updateUrlNavigation(viewMode, tab);
    set({ viewMode });
  },

  setCurrentUser: (user) => {
    set({
      currentUser: user,
      isAuthenticated: Boolean(user)
    });
  },

  restoreSession: async () => {
    set({ isCheckingAuth: true });
    try {
      const res = await authAPI.getMe();
      if (res.success && res.user) {
        const user = res.user;
        const currentUrlState = getUrlNavigationState();
        
        let targetView = user.role === 'admin' ? 'admin' : user.role === 'counselor' ? 'counselor' : 'dashboard';
        // If the URL already specifies a valid view matching authorization, honor it
        if (currentUrlState.view && currentUrlState.view !== 'landing') {
          if (user.role === 'admin' || currentUrlState.view === 'dashboard') {
            targetView = currentUrlState.view;
          }
        }

        // Sync student profile store directly from DB response
        useStudentProfileStore.getState().setProfileFromUser(user);

        updateUrlNavigation(targetView, currentUrlState.tab);
        set({
          currentUser: user,
          isAuthenticated: true,
          viewMode: targetView,
          isCheckingAuth: false
        });
        return user;
      } else {
        const currentUrlState = getUrlNavigationState();
        const fallbackView = currentUrlState.view === 'predictor' ? 'predictor' : 'landing';
        updateUrlNavigation(fallbackView);
        useStudentProfileStore.getState().resetProfile();
        set({
          currentUser: null,
          isAuthenticated: false,
          viewMode: fallbackView,
          isCheckingAuth: false
        });
        return null;
      }
    } catch (error) {
      const currentUrlState = getUrlNavigationState();
      const fallbackView = currentUrlState.view === 'predictor' ? 'predictor' : 'landing';
      updateUrlNavigation(fallbackView);
      useStudentProfileStore.getState().resetProfile();
      set({
        currentUser: null,
        isAuthenticated: false,
        viewMode: fallbackView,
        isCheckingAuth: false
      });
      return null;
    }
  },

  login: async (identifier, password) => {
    const res = await authAPI.login(identifier, password);
    if (res.success && res.user) {
      const user = res.user;
      const targetView = user.role === 'admin' ? 'admin' : user.role === 'counselor' ? 'counselor' : 'dashboard';
      
      // Sync student profile store directly from DB response
      useStudentProfileStore.getState().setProfileFromUser(user);

      updateUrlNavigation(targetView);
      set({
        currentUser: user,
        isAuthenticated: true,
        viewMode: targetView
      });
      return res;
    }
    return res;
  },

  logout: async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      console.error('Logout error:', e);
    }
    useStudentProfileStore.getState().resetProfile();
    updateUrlNavigation('landing');
    set({
      currentUser: null,
      isAuthenticated: false,
      viewMode: 'landing'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}));

