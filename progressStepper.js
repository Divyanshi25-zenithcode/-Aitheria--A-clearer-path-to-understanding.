import { FLOW_STEPS } from './topics.js';
import { store } from './store.js';

export function renderProgressStepper(container, state) {
  if (state.activeRoute === 'teacher') {
    container.innerHTML = '';
    return;
  }

  const activeIndex = FLOW_STEPS.findIndex((s) => s.id === state.currentStep);

  const itemsHtml = FLOW_STEPS.map((step, idx) => {
    const isActive = idx === activeIndex;
    const isDone = idx < activeIndex || (idx <= state.maxReachedStepIndex && !isActive);
    const canJump = step.id === 'topic' || (state.selectedTopicId && idx <= state.maxReachedStepIndex);

    const statusClass = isActive ? 'is-active' : isDone ? 'is-done' : '';
    const clickClass = canJump && !isActive ? 'is-clickable' : '';
    const dotContent = isDone && !isActive ? '✓' : String(idx + 1);

    return `
      <li class="progress-step-item">
        <button
          type="button"
          class="progress-step-btn ${statusClass} ${clickClass}"
          data-step-id="${step.id}"
          data-step-idx="${idx}"
          ${!canJump ? 'disabled' : ''}
          ${isActive ? 'aria-current="step"' : ''}
          aria-label="Step ${idx + 1}: ${step.label}${isActive ? ' (current)' : isDone ? ' (completed)' : ''}"
        >
          <span class="step-dot" aria-hidden="true">${dotContent}</span>
          <span>${step.label}</span>
        </button>
        ${idx < FLOW_STEPS.length - 1 ? '<span class="progress-arrow" aria-hidden="true">→</span>' : ''}
      </li>
    `;
  }).join('');

  container.innerHTML = `
    <nav class="progress-track" aria-label="Learning flow progress">
      <ol class="progress-steps">
        ${itemsHtml}
      </ol>
    </nav>
  `;

  container.querySelectorAll('.progress-step-btn[data-step-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stepId = btn.dataset.stepId;
      const stepIdx = Number(btn.dataset.stepIdx);
      if (stepId === 'topic') {
        store.resetToTopicHome();
      } else if (state.selectedTopicId && stepIdx <= state.maxReachedStepIndex) {
        store.goToStep(stepId, stepIdx);
      }
    });
  });
}
