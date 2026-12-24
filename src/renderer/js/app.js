// Main app bootstrap
import { state } from './state.js';
import { initRouter, registerView, navigate } from './router.js';
import { Icons, getIcon } from './icons.js';
import * as DashboardView from './views/dashboardView.js';
import * as PipelineView from './views/pipelineView.js';
import * as SimulatorView from './views/simulatorView.js';
import * as AdaptiveView from './views/adaptiveView.js';
import * as ResultsView from './views/resultsView.js';
import * as AboutView from './views/aboutView.js';
import * as SettingsView from './views/settingsView.js';

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Setup titlebar buttons
  setupTitlebar();
  
  // Setup sidebar navigation
  setupSidebar();
  
  // Register views
  registerView('dashboard', DashboardView.render);
  registerView('pipeline', PipelineView.render);
  registerView('simulator', SimulatorView.render);
  registerView('adaptive', AdaptiveView.render);
  registerView('results', ResultsView.render);
  registerView('about', AboutView.render);
  registerView('settings', SettingsView.render);
  
  // Initialize router
  initRouter();
});

function setupTitlebar() {
  const minimizeBtn = document.getElementById('titlebar-minimize');
  const maximizeBtn = document.getElementById('titlebar-maximize');
  const closeBtn = document.getElementById('titlebar-close');
  
  if (minimizeBtn) {
    minimizeBtn.addEventListener('click', () => {
      if (window.sentinelAPI) {
        window.sentinelAPI.minimize();
      }
    });
  }
  
  if (maximizeBtn) {
    maximizeBtn.addEventListener('click', () => {
      if (window.sentinelAPI) {
        window.sentinelAPI.maximize();
      }
    });
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (window.sentinelAPI) {
        window.sentinelAPI.close();
      }
    });
  }
}

function setupSidebar() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.dataset.view;
      if (view) {
        navigate(view);
      }
    });
  });
  
  // Update active state on hash change
  window.addEventListener('hashchange', () => {
    const currentView = window.location.hash.slice(1) || 'dashboard';
    navItems.forEach(item => {
      if (item.dataset.view === currentView) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  });
}

// Export for use in views
export { Icons, getIcon };
