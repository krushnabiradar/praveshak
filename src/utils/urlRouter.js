// URL Routing & State Synchronization for Praveshak

/**
 * Parse the current browser URL query parameters
 * @returns {{ view: 'landing' | 'predictor' | 'dashboard' | 'admin' | 'counselor', tab: string | null }}
 */
export const getUrlNavigationState = () => {
  if (typeof window === 'undefined') {
    return { view: 'landing', tab: null };
  }

  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  const tabParam = params.get('tab');

  if (viewParam === 'admin') {
    return { view: 'admin', tab: tabParam || 'ingestion' };
  }

  if (viewParam === 'counselor') {
    return { view: 'counselor', tab: tabParam || 'queue' };
  }

  if (viewParam === 'predictor') {
    return { view: 'predictor', tab: null };
  }

  if (viewParam === 'dashboard' || tabParam) {
    return { view: 'dashboard', tab: tabParam || 'overview' };
  }

  return { view: 'landing', tab: null };
};

/**
 * Push updated navigation state to the browser URL
 * @param {'landing' | 'predictor' | 'dashboard' | 'admin' | 'counselor'} view 
 * @param {string} [tab] 
 */
export const updateUrlNavigation = (view, tab) => {
  if (typeof window === 'undefined') return;

  const params = new URLSearchParams();

  if (view === 'admin') {
    params.set('view', 'admin');
    if (tab) params.set('tab', tab);
  } else if (view === 'counselor') {
    params.set('view', 'counselor');
    if (tab) params.set('tab', tab);
  } else if (view === 'predictor') {
    params.set('view', 'predictor');
  } else if (view === 'dashboard') {
    if (tab) {
      params.set('tab', tab);
    } else {
      params.set('tab', 'overview');
    }
  }

  const queryString = params.toString();
  const targetUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;

  const currentSearch = window.location.search.replace(/^\?/, '');
  if (currentSearch !== queryString) {
    window.history.pushState({ view, tab }, '', targetUrl);
  }
};
