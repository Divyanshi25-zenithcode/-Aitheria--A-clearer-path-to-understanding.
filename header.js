import { store } from './store.js';

export function renderHeader(container, state) {
  const isDark = state.theme === 'dark';
  const toggleLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  container.innerHTML = `
    <div class="header-inner">
      <div class="brand-group">
        <button type="button" class="brand-button" id="brand-home-btn" aria-label="Aitheria home — return to topic selection">
          <span class="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3v3m0 12v3M4.93 4.93l2.12 2.12m9.9 9.9l2.12 2.12M3 12h3m12 0h3M4.93 19.07l2.12-2.12m9.9-9.9l2.12-2.12"/>
              <circle cx="12" cy="12" r="4"/>
            </svg>
          </span>
          <span class="brand-text-wrap">
            <span class="brand-name">Aitheria</span>
            <span class="brand-tagline">A clearer path to understanding.</span>
          </span>
        </button>
      </div>

      <div class="header-actions">
        <nav class="nav-segmented" aria-label="Mode switch">
          <button
            type="button"
            class="nav-seg-btn"
            id="nav-student-btn"
            ${state.activeRoute === 'student' ? 'aria-current="page"' : ''}
          >
            Student Coach
          </button>
          <button
            type="button"
            class="nav-seg-btn"
            id="nav-teacher-btn"
            ${state.activeRoute === 'teacher' ? 'aria-current="page"' : ''}
          >
            Teacher Overview
          </button>
        </nav>

        <button
          type="button"
          class="theme-toggle-btn"
          id="theme-toggle-btn"
          aria-pressed="${isDark ? 'true' : 'false'}"
          aria-label="${toggleLabel}"
        >
          <span aria-hidden="true">${isDark ? '🌙' : '☀️'}</span>
          <span>${isDark ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </div>
  `;

  container.querySelector('#brand-home-btn').addEventListener('click', () => {
    store.resetToTopicHome();
  });

  container.querySelector('#nav-student-btn').addEventListener('click', () => {
    store.setRoute('student');
  });

  container.querySelector('#nav-teacher-btn').addEventListener('click', () => {
    store.setRoute('teacher');
  });

  container.querySelector('#theme-toggle-btn').addEventListener('click', () => {
    store.toggleTheme();
  });
}
