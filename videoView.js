import { findTopicById } from './topics.js';
import { store } from './store.js';

export function renderVideoView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  const video = topic.video;
  const hasVerifiedVideo = Boolean(video && video.youtubeId && video.url && video.title);

  let videoContentHtml = '';
  if (!hasVerifiedVideo) {
    videoContentHtml = `
      <div class="callout callout-warn">
        <p class="callout-title">Developer Placeholder: Verified Video Not Configured</p>
        <p>No verified video resource has been configured for <strong>${topic.title}</strong> yet. Developers: add a verified <code>youtubeId</code>, <code>title</code>, and <code>url</code> in <code>topics.js</code>.</p>
      </div>
    `;
  } else {
    const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?rel=0`;
    const watchForHtml = (video.watchFor || [])
      .map((item) => `<li>${item}</li>`)
      .join('');

    videoContentHtml = `
      <div class="video-frame-wrap">
        <iframe
          src="${embedSrc}"
          title="${video.title} — ${video.channel}"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>

      <div class="video-meta-row">
        <div>
          <strong style="display:block;font-size:1.05rem;">${video.title}</strong>
          <span style="font-size:0.9rem;color:var(--text-muted);">Channel: ${video.channel}</span>
        </div>
        <a
          href="${video.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-secondary btn-sm"
        >
          Watch on YouTube ↗
        </a>
      </div>

      <div class="callout" style="margin-top:1.1rem;">
        <p class="callout-title">What to watch for</p>
        <ul style="margin:0.4rem 0 0;padding-left:1.2rem;color:var(--text-secondary);">
          ${watchForHtml}
        </ul>
      </div>

      <p style="font-size:0.84rem;color:var(--text-muted);margin:0.65rem 0 0;">
        If your browser privacy settings or network block embedded players, use the “Watch on YouTube ↗” button above to open the verified video directly.
      </p>
    `;
  }

  container.innerHTML = `
    <article class="section-card theme-video" aria-labelledby="video-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 4 · Video Resource</div>
          <h1 id="video-title" class="section-title">${topic.icon} ${topic.title} — Visual Explanation</h1>
          <p class="section-subtitle">Reinforce the written lesson with a concise, curated explanation.</p>
        </div>
        <span class="accent-pill">Verified External Video</span>
      </div>

      <div class="section-body">
        ${videoContentHtml}

        <div class="section-actions">
          <button type="button" class="btn btn-ghost" id="video-back-btn">← Back to Lesson</button>
          <button type="button" class="btn btn-primary" id="video-next-btn">Try Interactive Visualizer →</button>
        </div>
      </div>
    </article>
  `;

  container.querySelector('#video-back-btn').addEventListener('click', () => {
    store.goToStep('lesson', 2);
  });

  container.querySelector('#video-next-btn').addEventListener('click', () => {
    store.goToStep('visualizer', 4);
  });
}
