import { findTopicById } from './topics.js';
import { store } from './store.js';

export function renderDiagnosticView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  const answers = state.diagnosticAnswers || {};
  const questionsHtml = topic.diagnostic.questions
    .map((q, idx) => {
      const selected = answers[q.id];
      const optionsHtml = q.options
        .map((opt) => {
          const isChecked = selected === opt.id;
          return `
            <label class="option-card ${isChecked ? 'is-selected' : ''}">
              <input
                type="radio"
                name="${q.id}"
                value="${opt.id}"
                ${isChecked ? 'checked' : ''}
              />
              <span>${opt.label}</span>
            </label>
          `;
        })
        .join('');

      return `
        <fieldset class="question-block" style="border:1px solid var(--border-subtle);">
          <legend class="question-legend">${idx + 1}. ${q.prompt}</legend>
          <div class="option-list">
            ${optionsHtml}
          </div>
        </fieldset>
      `;
    })
    .join('');

  container.innerHTML = `
    <article class="section-card theme-checkin" aria-labelledby="checkin-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 2 · Diagnostic Check-in</div>
          <h1 id="checkin-title" class="section-title">${topic.icon} ${topic.title}</h1>
          <p class="section-subtitle">${topic.diagnostic.intro}</p>
        </div>
        <span class="accent-pill">${topic.diagnostic.questions.length} Quick Questions</span>
      </div>

      <form id="diagnostic-form" class="section-body">
        <div class="question-stack">
          ${questionsHtml}
        </div>

        <div id="diagnostic-validation" aria-live="polite"></div>

        <div class="section-actions">
          <button type="button" class="btn btn-ghost" id="checkin-back-btn">← Change Topic</button>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" id="checkin-skip-btn">Skip &amp; Use Standard Lesson</button>
            <button type="submit" class="btn btn-primary">Personalize My Lesson →</button>
          </div>
        </div>
      </form>
    </article>
  `;

  const form = container.querySelector('#diagnostic-form');
  form.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const next = { ...store.state.diagnosticAnswers, [e.target.name]: e.target.value };
      store.setState({ diagnosticAnswers: next });
    });
  });

  container.querySelector('#checkin-back-btn').addEventListener('click', () => {
    store.resetToTopicHome();
  });

  container.querySelector('#checkin-skip-btn').addEventListener('click', () => {
    store.goToStep('lesson', 2);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const currentAnswers = store.state.diagnosticAnswers || {};
    const unanswered = topic.diagnostic.questions.filter((q) => !currentAnswers[q.id]);
    if (unanswered.length > 0) {
      container.querySelector('#diagnostic-validation').innerHTML = `
        <div class="callout callout-warn">
          <p><strong>Almost ready:</strong> Please answer all ${topic.diagnostic.questions.length} quick questions, or choose “Skip &amp; Use Standard Lesson”.</p>
        </div>
      `;
      return;
    }
    store.goToStep('lesson', 2);
  });
}
