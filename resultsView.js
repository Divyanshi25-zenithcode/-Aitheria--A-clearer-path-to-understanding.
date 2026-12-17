import { findTopicById } from './topics.js';
import { store } from './store.js';
import { buildResultsReview } from './personalization.js';

export function renderResultsView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  const profile = store.getPersonalization();
  const review = buildResultsReview(topic, state.quizResponses || {}, profile);
  const nextTopic = findTopicById(review.nextTopicId);

  const understoodHtml = review.understood.length
    ? `<ul style="margin:0.5rem 0 0;padding-left:1.2rem;display:grid;gap:0.45rem;">
         ${review.understood.map((u) => `<li><strong>${u.concept}:</strong> ${u.detail}</li>`).join('')}
       </ul>`
    : '<p style="margin:0.5rem 0 0;color:var(--text-secondary);">Keep practicing—revisit the worked example and retake the quiz to lock in your first wins.</p>';

  const reviewHtml = review.toReview.length
    ? `<ul style="margin:0.5rem 0 0;padding-left:1.2rem;display:grid;gap:0.45rem;">
         ${review.toReview.map((r) => `<li><strong>${r.concept}:</strong> ${r.detail}</li>`).join('')}
       </ul>`
    : '<p style="margin:0.5rem 0 0;color:var(--status-success-text);">Nothing flagged for review—you covered every concept cleanly!</p>';

  const tipsHtml = review.studyTips.map((tip) => `<li>${tip}</li>`).join('');

  const ratingOptions = [
    { id: 'yes', label: 'Yes, very helpful' },
    { id: 'somewhat', label: 'Somewhat helpful' },
    { id: 'no', label: 'Needs more clarity' },
  ];

  const ratingButtonsHtml = ratingOptions
    .map(
      (opt) => `
        <button
          type="button"
          class="btn ${state.helpfulRating === opt.id ? 'btn-primary' : 'btn-secondary'} btn-sm"
          data-helpful="${opt.id}"
          aria-pressed="${state.helpfulRating === opt.id ? 'true' : 'false'}"
        >
          ${opt.label}
        </button>
      `
    )
    .join('');

  container.innerHTML = `
    <article class="section-card theme-results" aria-labelledby="results-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 7 · Results &amp; Study Plan</div>
          <h1 id="results-title" class="section-title">${topic.icon} ${topic.title} Summary</h1>
          <p class="section-subtitle">Performance review, strengths, and tailored next steps.</p>
        </div>
        <span class="accent-pill">Session Complete</span>
      </div>

      <div class="section-body">
        <div class="score-hero">
          <div class="score-circle" aria-label="Score ${review.pct} percent, ${review.score} out of ${review.total}">
            <div>
              <div class="score-pct">${review.pct}%</div>
              <div class="score-raw">${review.score} / ${review.total}</div>
            </div>
          </div>
          <div style="flex:1 1 260px;">
            <h2 style="margin:0 0 0.35rem;font-size:1.25rem;">Overall Performance Review</h2>
            <p style="margin:0;color:var(--text-secondary);">${review.overallReview}</p>
          </div>
        </div>

        <div class="two-col-grid">
          <section class="lesson-block" aria-labelledby="understood-heading">
            <h3 id="understood-heading" style="color:var(--status-success-text);">✓ Concepts You Understand</h3>
            ${understoodHtml}
          </section>

          <section class="lesson-block" aria-labelledby="review-heading">
            <h3 id="review-heading" style="color:var(--status-warn-text);">↻ Concepts to Review</h3>
            ${reviewHtml}
          </section>
        </div>

        <section class="lesson-block" style="margin-top:1rem;" aria-labelledby="tips-heading">
          <h3 id="tips-heading">Actionable Tips for Future Study</h3>
          <ol style="margin:0.5rem 0 0;padding-left:1.25rem;display:grid;gap:0.5rem;color:var(--text-secondary);">
            ${tipsHtml}
          </ol>
        </section>

        <section class="callout" style="margin-top:1rem;" aria-labelledby="helpful-heading">
          <p id="helpful-heading" class="callout-title">Did this lesson help you understand ${topic.title}?</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.65rem;">
            ${ratingButtonsHtml}
          </div>
          ${
            state.helpfulRating
              ? `<p style="margin-top:0.65rem;font-size:0.88rem;color:var(--text-secondary);">Thank you for your feedback! (Stored only for this browser session in demo mode.)</p>`
              : ''
          }
        </section>

        <div class="section-actions">
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
            <button type="button" class="btn btn-ghost" id="results-retake-btn">↻ Retake Quiz</button>
            <button type="button" class="btn btn-secondary" id="results-viz-btn">Revisit Visualizer</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
            ${
              nextTopic
                ? `<button type="button" class="btn btn-primary" id="results-next-topic-btn" data-next-id="${nextTopic.id}">
                     Next Practice Topic: ${nextTopic.title} →
                   </button>`
                : ''
            }
            <button type="button" class="btn btn-secondary" id="results-all-topics-btn">All Topics</button>
          </div>
        </div>
      </div>
    </article>
  `;

  container.querySelectorAll('[data-helpful]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setState({ helpfulRating: btn.dataset.helpful });
    });
  });

  container.querySelector('#results-retake-btn').addEventListener('click', () => {
    store.setState({ quizIndex: 0, quizResponses: {} });
    store.goToStep('quiz', 5);
  });

  container.querySelector('#results-viz-btn').addEventListener('click', () => {
    store.goToStep('visualizer', 4);
  });

  const nextTopicBtn = container.querySelector('#results-next-topic-btn');
  if (nextTopicBtn) {
    nextTopicBtn.addEventListener('click', () => {
      store.selectTopic(nextTopicBtn.dataset.nextId);
    });
  }

  container.querySelector('#results-all-topics-btn').addEventListener('click', () => {
    store.resetToTopicHome();
  });
}
