import { TOPICS, searchTopics } from './topics.js';
import { store } from './store.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderTopicSelector(container, state) {
  let searchNoticeHtml = '';
  if (state.searchState) {
    if (state.searchState.type === 'empty') {
      searchNoticeHtml = `
        <div class="callout callout-warn" role="status">
          <p class="callout-title">Please enter a topic to search</p>
          <p>Try typing <strong>Linear Regression</strong> or <strong>Gradient Descent</strong>, or pick any card below.</p>
        </div>
      `;
    } else if (state.searchState.type === 'unsupported') {
      const suggestionButtons = state.searchState.suggestions
        .map(
          (t) => `<button type="button" class="btn btn-secondary btn-sm" data-pick-topic="${t.id}">${t.icon} Try ${escapeHtml(t.title)}</button>`
        )
        .join('');
      searchNoticeHtml = `
        <div class="callout callout-warn" role="status">
          <p class="callout-title">“${escapeHtml(state.searchState.query)}” is not available in this demo</p>
          <p>This introductory ML demo includes reviewed lessons for <strong>Linear Regression</strong>, <strong>Gradient Descent</strong>, <strong>Classification</strong>, <strong>Overfitting</strong>, and <strong>Neural Networks</strong>. Try one of these instead:</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.75rem;">
            ${suggestionButtons}
          </div>
        </div>
      `;
    } else if (state.searchState.type === 'ambiguous') {
      const suggestionButtons = state.searchState.suggestions
        .map(
          (t) => `<button type="button" class="btn btn-secondary btn-sm" data-pick-topic="${t.id}">${t.icon} ${escapeHtml(t.title)}</button>`
        )
        .join('');
      searchNoticeHtml = `
        <div class="callout callout-info" role="status">
          <p class="callout-title">Multiple demo topics match “${escapeHtml(state.searchState.query)}”</p>
          <p>Pick the closest match to start your check-in:</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.75rem;">
            ${suggestionButtons}
          </div>
        </div>
      `;
    }
  }

  const cardsHtml = TOPICS.map(
    (topic) => `
      <button type="button" class="topic-card" data-topic-id="${topic.id}">
        <div>
          <div class="topic-card-top">
            <span class="topic-icon-box" aria-hidden="true">${topic.icon}</span>
            <span class="accent-pill">${escapeHtml(topic.level)} · ${escapeHtml(topic.estimatedMinutes)}</span>
          </div>
          <h2 class="topic-card-title">${escapeHtml(topic.title)}</h2>
          <p class="topic-card-desc">${escapeHtml(topic.shortDesc)}</p>
        </div>
        <div class="topic-card-footer">
          <span>Start Check-in</span>
          <span aria-hidden="true">→</span>
        </div>
      </button>
    `
  ).join('');

  container.innerHTML = `
    <section class="surface-card hero-card" aria-labelledby="hero-heading">
      <div class="hero-badge-row">
        <span class="accent-pill">Introductory Machine Learning</span>
        <span class="accent-pill">Reviewed Sample Content · Rule-Based Coach</span>
      </div>

      <div>
        <h1 id="hero-heading" class="hero-title">A clearer path to understanding.</h1>
        <p class="hero-tagline">
          Choose an introductory machine learning topic below or search for one. Aitheria checks what you already know, adapts a calm plain-language lesson, pairs it with a verified video and interactive visualizer, and wraps up with supportive quiz feedback.
        </p>
      </div>

      <form id="topic-search-form" class="search-bar-form" role="search">
        <div class="search-input-wrap">
          <span class="search-input-icon" aria-hidden="true">🔍</span>
          <label for="topic-search-input" class="skip-link">Search a machine learning topic</label>
          <input
            id="topic-search-input"
            class="search-input"
            type="search"
            placeholder="Search a topic (e.g., Linear Regression, Gradient Descent)..."
            value="${escapeHtml(state.searchQuery)}"
            autocomplete="off"
          />
        </div>
        <button type="submit" class="btn btn-primary">Find Topic</button>
      </form>

      ${searchNoticeHtml}
    </section>

    <section aria-labelledby="demo-topics-heading">
      <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
        <h2 id="demo-topics-heading" style="margin:0;font-size:1.25rem;">Demo ML Topics</h2>
        <span style="font-size:0.88rem;color:var(--text-muted);">No sign-in required · Pick any topic to begin</span>
      </div>
      <div class="topic-grid">
        ${cardsHtml}
      </div>
    </section>
  `;

  const form = container.querySelector('#topic-search-form');
  const input = container.querySelector('#topic-search-input');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) {
      store.setState({ searchQuery: '', searchState: { type: 'empty', query: '', suggestions: TOPICS } });
      return;
    }

    const result = searchTopics(query);
    if (result.match) {
      store.setState({ searchQuery: query });
      store.selectTopic(result.match.id);
    } else if (result.ambiguous) {
      store.setState({
        searchQuery: query,
        searchState: { type: 'ambiguous', query, suggestions: result.suggestions },
      });
    } else {
      store.setState({
        searchQuery: query,
        searchState: { type: 'unsupported', query, suggestions: result.suggestions },
      });
    }
  });

  container.querySelectorAll('[data-topic-id]').forEach((card) => {
    card.addEventListener('click', () => {
      store.selectTopic(card.dataset.topicId);
    });
  });

  container.querySelectorAll('[data-pick-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.selectTopic(btn.dataset.pickTopic);
    });
  });
}
