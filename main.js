import { store } from './store.js';
import { initDarkStarsBackground } from './background.js';
import { renderHeader } from './header.js';
import { renderProgressStepper } from './progressStepper.js';
import { renderTopicSelector } from './topicSelector.js';
import { renderDiagnosticView } from './diagnosticView.js';
import { renderLessonView } from './lessonView.js';
import { renderVideoView } from './videoView.js';
import { renderVisualizerView } from './visualizerView.js';
import { renderQuizView } from './quizView.js';
import { renderResultsView } from './resultsView.js';
import { renderTeacherView } from './teacherView.js';

const headerEl = document.getElementById('app-header');
const progressEl = document.getElementById('progress-region');
const viewEl = document.getElementById('app-view');
const starsCanvas = document.getElementById('dark-stars-canvas');

initDarkStarsBackground(starsCanvas);

let lastRenderKey = null;

function getViewKey(state) {
  return JSON.stringify([
    state.activeRoute,
    state.currentStep,
    state.selectedTopicId,
    state.searchState,
    state.isTransitioning,
    state.errorMessage,
    state.diagnosticAnswers,
    state.quickCheckAnswers,
    state.quizIndex,
    state.quizResponses,
    state.helpfulRating,
    state.teacherSelectedTopicId,
    Object.keys(state).filter((k) => k.startsWith('hint_') || k.startsWith('draft_')).map((k) => [k, state[k]]),
  ]);
}

function renderApp(state) {
  try {
    renderHeader(headerEl, state);
    renderProgressStepper(progressEl, state);

    const viewKey = getViewKey(state);
    if (viewKey === lastRenderKey) {
      return;
    }
    lastRenderKey = viewKey;

    if (state.isTransitioning) {
      viewEl.innerHTML = `
        <div class="surface-card loading-card" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p style="margin:0;font-weight:600;">Preparing your next step...</p>
        </div>
      `;
      return;
    }

    if (state.errorMessage) {
      viewEl.innerHTML = `
        <div class="surface-card">
          <div class="callout callout-error">
            <p class="callout-title">Something went wrong</p>
            <p>${state.errorMessage}</p>
          </div>
          <button type="button" class="btn btn-primary" id="err-recover-btn">Return to Topic Selection</button>
        </div>
      `;
      viewEl.querySelector('#err-recover-btn').addEventListener('click', () => store.resetToTopicHome());
      return;
    }

    if (state.activeRoute === 'teacher') {
      renderTeacherView(viewEl, state);
      return;
    }

    switch (state.currentStep) {
      case 'checkin':
        renderDiagnosticView(viewEl, state);
        break;
      case 'lesson':
        renderLessonView(viewEl, state);
        break;
      case 'video':
        renderVideoView(viewEl, state);
        break;
      case 'visualizer':
        renderVisualizerView(viewEl, state);
        break;
      case 'quiz':
        renderQuizView(viewEl, state);
        break;
      case 'results':
        renderResultsView(viewEl, state);
        break;
      case 'topic':
      default:
        renderTopicSelector(viewEl, state);
        break;
    }
  } catch (err) {
    console.error('Aitheria render error:', err);
    viewEl.innerHTML = `
      <div class="surface-card">
        <div class="callout callout-error">
          <p class="callout-title">Unable to display this section</p>
          <p>Please return to the topic menu and try again.</p>
        </div>
        <button type="button" class="btn btn-primary" id="fatal-recover-btn">Back to Topics</button>
      </div>
    `;
    viewEl.querySelector('#fatal-recover-btn')?.addEventListener('click', () => store.resetToTopicHome());
  }
}

store.subscribe(renderApp);
renderApp(store.state);
