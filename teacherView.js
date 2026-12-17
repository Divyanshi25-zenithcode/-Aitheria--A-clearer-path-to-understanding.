import { TOPICS, findTopicById } from './topics.js';
import { store } from './store.js';

export function renderTeacherView(container, state) {
  const topic = findTopicById(state.teacherSelectedTopicId) || TOPICS[0];
  const td = topic.teacherData;

  const tabsHtml = TOPICS.map(
    (t) => `
      <button
        type="button"
        class="btn ${t.id === topic.id ? 'btn-primary' : 'btn-secondary'} btn-sm"
        data-teacher-topic="${t.id}"
      >
        ${t.icon} ${t.title}
      </button>
    `
  ).join('');

  const stickingRowsHtml = td.stickingPoints
    .map(
      (sp) => `
        <tr>
          <td><strong>${sp.concept}</strong></td>
          <td>
            <div style="display:flex;align-items:center;gap:0.65rem;">
              <div class="bar-track" aria-hidden="true">
                <div class="bar-fill" style="width:${sp.missRate}%;"></div>
              </div>
              <span>${sp.missRate}%</span>
            </div>
          </td>
          <td style="color:var(--text-secondary);">${sp.note}</td>
        </tr>
      `
    )
    .join('');

  container.innerHTML = `
    <article class="section-card theme-checkin" aria-labelledby="teacher-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Educator View · Illustrative Demo Cohort</div>
          <h1 id="teacher-title" class="section-title">Teacher Overview</h1>
          <p class="section-subtitle">Aggregate sticking points and cohort pacing for introductory machine learning topics.</p>
        </div>
        <span class="accent-pill">Sample Demo Data Only</span>
      </div>

      <div class="section-body">
        <div class="callout callout-warn" style="margin-top:0;">
          <p class="callout-title">Privacy &amp; Demo Data Notice</p>
          <p>
            The figures below are <strong>illustrative sample cohort statistics</strong> for demonstration purposes. No real student accounts are connected, and individual student answers are never exposed to other learners.
          </p>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:1.1rem 0 1.35rem;" role="tablist" aria-label="Select topic for teacher overview">
          ${tabsHtml}
        </div>

        <div class="metric-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:1.35rem;">
          <div class="metric-tile">
            <div class="metric-label">Demo Cohort Size</div>
            <div class="metric-value">${td.cohortSize} learners</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Completion Rate</div>
            <div class="metric-value">${td.completionRate}%</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Avg. Quiz Score</div>
            <div class="metric-value">${td.avgScorePct}%</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Avg. Study Time</div>
            <div class="metric-value">${td.avgMinutes} min</div>
          </div>
        </div>

        <section class="lesson-block" aria-labelledby="sticking-heading">
          <h2 id="sticking-heading" style="margin:0 0 0.75rem;font-size:1.12rem;">Common Sticking Points — ${topic.title}</h2>
          <div style="overflow-x:auto;">
            <table class="teacher-table">
              <thead>
                <tr>
                  <th scope="col">Concept</th>
                  <th scope="col">Demo Miss Rate</th>
                  <th scope="col">Observed Pattern</th>
                </tr>
              </thead>
              <tbody>
                ${stickingRowsHtml}
              </tbody>
            </table>
          </div>
        </section>

        <div class="section-actions">
          <button type="button" class="btn btn-secondary" id="teacher-back-student">← Return to Student Coach</button>
          <button type="button" class="btn btn-primary" id="teacher-preview-lesson">Preview “${topic.title}” as Student →</button>
        </div>
      </div>
    </article>
  `;

  container.querySelectorAll('[data-teacher-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setState({ teacherSelectedTopicId: btn.dataset.teacherTopic });
    });
  });

  container.querySelector('#teacher-back-student').addEventListener('click', () => {
    store.setRoute('student');
  });

  container.querySelector('#teacher-preview-lesson').addEventListener('click', () => {
    store.selectTopic(topic.id);
  });
}
