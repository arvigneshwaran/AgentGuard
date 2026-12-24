// Simple hash-based view router
import { state } from './state.js';

const views = {
  dashboard: null,
  pipeline: null,
  simulator: null,
  adaptive: null,
  results: null,
  about: null,
};

export function registerView(name, renderFn) {
  views[name] = renderFn;
}

export function navigate(viewName) {
  const currentHash = window.location.hash.slice(1);

  state.set('currentView', viewName);

  if (currentHash === viewName) {
    // Hash won't change, so no 'hashchange' event will fire.
    // Render directly to avoid a silent no-op navigation.
    if (views[viewName]) {
      views[viewName]();
    }
  } else {
    // Changing the hash fires 'hashchange', which renders the view.
    // This is the single source of truth for rendering, so we don't
    // also render here (that used to cause every view to render twice).
    window.location.hash = viewName;
  }
}

export function initRouter() {
  // Handle hash changes (covers navigate(), back/forward, and manual edits)
  window.addEventListener('hashchange', () => {
    const viewName = window.location.hash.slice(1) || 'dashboard';
    state.set('currentView', viewName);
    if (views[viewName]) {
      views[viewName]();
    }
  });

  // Handle initial view on load
  const initialView = window.location.hash.slice(1) || 'dashboard';
  state.set('currentView', initialView);
  if (views[initialView]) {
    views[initialView]();
  }
}
