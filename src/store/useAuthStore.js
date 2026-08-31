import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../api/apiClient';
import { getUrlNavigationState, updateUrlNavigation } from '../utils/urlRouter';
import { useStudentProfileStore } from './useStudentProfileStore';

export const useAuthStore = create(
  persist(
    (set, get) => ({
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

    // Zustand persist already restored currentUser from localStorage automatically.
    // Use it immediately to set the correct view so there's no lock screen flash.
    const persistedUser = get().currentUser;
    if (persistedUser) {
      const targetView = persistedUser.role === 'admin' ? 'admin' : persistedUser.role === 'counselor' ? 'counselor' : 'dashboard';
      const currentView = getUrlNavigationState().view;
      const resolvedView = (currentView && currentView !== 'landing') ? currentView : targetView;
      useStudentProfileStore.getState().setProfileFromUser(persistedUser);
      set({ viewMode: resolvedView });
    }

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

        // Keep localStorage in sync with fresh server data
        try { localStorage.setItem('praveshak_user', JSON.stringify(user)); } catch (e) {}
        if (res.token) {
          try { localStorage.setItem('praveshak_token', res.token); } catch (e) {}
        }

        updateUrlNavigation(targetView, currentUrlState.tab);
        set({
          currentUser: user,
          isAuthenticated: true,
          viewMode: targetView,
          isCheckingAuth: false
        });
        return user;
      } else {
        // Only log out if no localStorage token (explicit unauthenticated state)
        const hasLocalToken = (() => { try { return !!localStorage.getItem('praveshak_token'); } catch(e) { return false; } })();
        if (hasLocalToken) {
          // Server said not authenticated but we have a token - clear it
          try { localStorage.removeItem('praveshak_token'); } catch(e) {}
        }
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
      // Network error (e.g. Render free tier cold start) - don't log user out if token exists
      const hasLocalToken = (() => { try { return !!localStorage.getItem('praveshak_token'); } catch(e) { return false; } })();
      const currentUrlState = getUrlNavigationState();
      
      if (hasLocalToken && currentUrlState.view && currentUrlState.view !== 'landing') {
        // Keep user on current view - server may be waking up
        console.warn('[Auth] getMe failed but token exists, keeping session view:', currentUrlState.view);
        set({ isCheckingAuth: false });
        return null;
      }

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
    try {
      localStorage.removeItem('praveshak_token');
      localStorage.removeItem('praveshak_user');
    } catch (e) {}
    useStudentProfileStore.getState().resetProfile();
    updateUrlNavigation('landing');
    set({
      currentUser: null,
      isAuthenticated: false,
      viewMode: 'landing'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  }),
  {
    name: 'praveshak_auth_v1',
    partialize: (state) => ({
      currentUser: state.currentUser,
      isAuthenticated: state.isAuthenticated
    })
  }
));

