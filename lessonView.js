import { findTopicById } from './topics.js';
import { store } from './store.js';

export function renderLessonView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  const profile = store.getPersonalization();
  const levelLabel =
    profile.level === 'beginner'
      ? 'Gentle Foundations Pace'
      : profile.level === 'advanced'
        ? 'Focused Mechanics Pace'
        : 'Balanced Pace';

  const summaryText = topic.lesson.summaryByLevel[profile.level] || topic.lesson.summaryByLevel.intermediate;

  const clarifiersHtml = profile.misconceptions
    .map((key) => {
      const callout = topic.lesson.misconceptionCallouts[key];
      if (!callout) return '';
      const qc = callout.quickCheck;
      const answeredIdx = state.quickCheckAnswers?.[key];

      let quickCheckHtml = '';
      if (qc) {
        const optsHtml = qc.options
          .map((optText, i) => {
            const isSelected = answeredIdx === i;
            let stateClass = isSelected ? 'is-selected' : '';
            if (answeredIdx !== undefined) {
              if (i === qc.correctIndex) stateClass = 'is-correct';
              else if (isSelected) stateClass = 'is-wrong';
            }
            return `
              <button
                type="button"
                class="option-card ${stateClass}"
                style="text-align:left;width:100%;"
                data-qc-key="${key}"
                data-qc-idx="${i}"
              >
                <span>${optText}</span>
              </button>
            `;
          })
          .join('');

        const fbHtml =
          answeredIdx !== undefined
            ? `<div class="callout ${answeredIdx === qc.correctIndex ? 'callout-success' : 'callout-warn'}" style="margin-top:0.75rem;">
                 <p>${qc.explanation}</p>
               </div>`
            : '';

        quickCheckHtml = `
          <div style="margin-top:0.9rem;padding-top:0.85rem;border-top:1px solid var(--border-subtle);">
            <p style="margin:0 0 0.5rem;font-weight:700;color:var(--text-primary);">${qc.prompt}</p>
            <div class="option-list">${optsHtml}</div>
            ${fbHtml}
          </div>
        `;
      }

      return `
        <div class="callout callout-info" style="margin-bottom:1.25rem;">
          <p class="callout-title">✨ ${callout.title}</p>
          <p>${callout.body}</p>
          ${quickCheckHtml}
        </div>
      `;
    })
    .join('');

  const sectionsHtml = topic.lesson.sections
    .map((sec) => {
      const defsHtml = sec.definitions
        ? `<div class="definition-list">
            ${sec.definitions
              .map(
                (d) => `
                  <div class="definition-chip">
                    <strong>${d.term}</strong>
                    <span>${d.meaning}</span>
                  </div>
                `
              )
              .join('')}
          </div>`
        : '';
      return `
        <section class="lesson-block">
          <h3>${sec.heading}</h3>
          <p>${sec.body}</p>
          ${defsHtml}
        </section>
      `;
    })
    .join('');

  const we = topic.lesson.workedExample;
  const workedHtml = `
    <section class="worked-example-box" aria-labelledby="worked-example-heading">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
        <h3 id="worked-example-heading" style="margin:0;font-size:1.12rem;">🧮 ${we.title}</h3>
        <span class="formula-pill">${we.formula}</span>
      </div>
      <p style="margin:0.55rem 0 0;color:var(--text-secondary);">${we.intro}</p>
      <ol class="worked-steps">
        ${we.steps.map((s) => `<li>${s}</li>`).join('')}
      </ol>
    </section>
  `;

  container.innerHTML = `
    <article class="section-card theme-lesson" aria-labelledby="lesson-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 3 · Tailored Text Lesson</div>
          <h1 id="lesson-title" class="section-title">${topic.icon} ${topic.title}</h1>
          <p class="section-subtitle">${summaryText}</p>
        </div>
        <span class="accent-pill">${levelLabel}</span>
      </div>

      <div class="section-body">
        <div class="callout" style="margin-top:0;">
          <p class="callout-title">How this lesson was adapted (Rule-Based Coach)</p>
          <p>${profile.summaryNotes.join(' ')} Grounded in reviewed introductory ML material.</p>
        </div>

        ${clarifiersHtml}

        <div class="lesson-grid">
          ${sectionsHtml}
          ${workedHtml}
        </div>

        <div class="section-actions">
          <button type="button" class="btn btn-ghost" id="lesson-back-btn">← Back to Check-in</button>
          <button type="button" class="btn btn-primary" id="lesson-next-btn">Continue to Video Lesson →</button>
        </div>
      </div>
    </article>
  `;

  container.querySelectorAll('[data-qc-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.qcKey;
      const idx = Number(btn.dataset.qcIdx);
      store.setState({
        quickCheckAnswers: { ...store.state.quickCheckAnswers, [key]: idx },
      });
    });
  });

  container.querySelector('#lesson-back-btn').addEventListener('click', () => {
    store.goToStep('checkin', 1);
  });

  container.querySelector('#lesson-next-btn').addEventListener('click', () => {
    store.goToStep('video', 3);
  });
}
