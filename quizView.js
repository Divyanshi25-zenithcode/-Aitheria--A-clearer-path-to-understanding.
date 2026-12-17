import { findTopicById } from './topics.js';
import { store } from './store.js';
import { gradeShortAnswer } from './personalization.js';

export function renderQuizView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  const questions = topic.quiz;
  const idx = Math.max(0, Math.min(questions.length - 1, state.quizIndex || 0));
  const q = questions[idx];
  const resp = state.quizResponses?.[q.id] || null;
  const hintVisible = Boolean(state[`hint_${q.id}`]);

  const answeredCount = questions.filter((item) => Boolean(state.quizResponses?.[item.id])).length;
  const allAnswered = answeredCount === questions.length;

  const navDotsHtml = questions
    .map((item, i) => {
      const done = state.quizResponses?.[item.id];
      const active = i === idx;
      let style = '';
      if (active) style = 'border-color:var(--accent-quiz-strong);font-weight:800;';
      else if (done?.isCorrect) style = 'background:var(--status-success-bg);color:var(--status-success-text);';
      else if (done) style = 'background:var(--status-warn-bg);color:var(--status-warn-text);';

      return `
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          style="${style}"
          data-jump-q="${i}"
          aria-label="Question ${i + 1}${done ? ' (answered)' : ''}"
        >
          Q${i + 1}
        </button>
      `;
    })
    .join('');

  let inputHtml = '';
  if (q.kind === 'mcq') {
    const draftSelection = state[`draft_${q.id}`];
    const selectedIdx = resp ? resp.selectedIndex : draftSelection;

    inputHtml = `
      <div class="option-list" role="radiogroup" aria-label="${q.prompt}">
        ${q.options
          .map((opt, optIdx) => {
            const isSel = selectedIdx === optIdx;
            let cls = isSel ? 'is-selected' : '';
            if (resp) {
              if (optIdx === q.correctIndex) cls = 'is-correct';
              else if (isSel) cls = 'is-wrong';
            }
            return `
              <label class="option-card ${cls}">
                <input
                  type="radio"
                  name="quiz-${q.id}"
                  value="${optIdx}"
                  ${isSel ? 'checked' : ''}
                  ${resp ? 'disabled' : ''}
                />
                <span>${opt}</span>
              </label>
            `;
          })
          .join('')}
      </div>
    `;
  } else {
    const draftText = resp ? resp.text : state[`draft_text_${q.id}`] || '';
    inputHtml = `
      <div>
        <label for="short-answer-${q.id}" class="skip-link">Your short answer</label>
        <textarea
          id="short-answer-${q.id}"
          class="short-answer-box"
          placeholder="${q.placeholder || 'Write your explanation here...'}"
          ${resp ? 'readonly' : ''}
        >${draftText}</textarea>
        <p style="margin:0.45rem 0 0;font-size:0.84rem;color:var(--text-muted);">
          Grading criteria: ${q.rubric.summary}
        </p>
      </div>
    `;
  }

  let feedbackHtml = '';
  if (resp) {
    if (q.kind === 'mcq') {
      feedbackHtml = `
        <div class="callout ${resp.isCorrect ? 'callout-success' : 'callout-warn'}" role="status">
          <p class="callout-title">${resp.isCorrect ? '✓ Correct' : 'Not quite — here is why'}</p>
          <p>${resp.feedbackText}</p>
          <p style="margin-top:0.45rem;font-size:0.84rem;opacity:0.9;"><strong>Grading criterion:</strong> ${q.criteria}</p>
        </div>
      `;
    } else {
      const checklistHtml = resp.criteriaResults
        .map(
          (c) => `<li>${c.met ? '✓' : '○'} ${c.label}</li>`
        )
        .join('');
      feedbackHtml = `
        <div class="callout ${resp.isCorrect ? 'callout-success' : 'callout-warn'}" role="status">
          <p class="callout-title">${resp.isCorrect ? '✓ Criteria Met' : resp.partialCredit ? '◐ Partial Match' : 'Let’s review the criteria'}</p>
          <p>${resp.feedbackText}</p>
          <ul style="margin:0.5rem 0;padding-left:1.2rem;font-size:0.9rem;">
            ${checklistHtml}
          </ul>
          <p style="margin-top:0.45rem;font-size:0.88rem;"><strong>Sample strong response:</strong> ${q.rubric.sampleAnswer}</p>
        </div>
      `;
    }
  }

  const hintHtml = hintVisible
    ? `<div class="callout callout-info" style="margin-top:0.75rem;">
         <p class="callout-title">💡 Hint</p>
         <p>${q.hint}</p>
       </div>`
    : '';

  container.innerHTML = `
    <article class="section-card theme-quiz" aria-labelledby="quiz-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 6 · Practice Quiz</div>
          <h1 id="quiz-title" class="section-title">${topic.icon} ${topic.title} Quiz</h1>
          <p class="section-subtitle">Question ${idx + 1} of ${questions.length} · ${q.concept}</p>
        </div>
        <span class="accent-pill">${answeredCount} / ${questions.length} Answered</span>
      </div>

      <div class="section-body">
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:1.1rem;" aria-label="Question navigator">
          ${navDotsHtml}
        </div>

        <div class="question-block">
          <p class="question-legend" style="margin-top:0;">${idx + 1}. ${q.prompt}</p>
          ${inputHtml}

          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;margin-top:1rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="quiz-hint-btn">
              ${hintVisible ? 'Hide Hint' : '💡 Show Hint'}
            </button>
            ${
              !resp
                ? `<button type="button" class="btn btn-primary btn-sm" id="quiz-submit-btn">Check Answer</button>`
                : ''
            }
          </div>

          <div id="quiz-err-slot" aria-live="polite"></div>
          ${hintHtml}
          ${feedbackHtml}
        </div>

        <div class="section-actions">
          <button type="button" class="btn btn-ghost" id="quiz-back-viz-btn">← Back to Visualizer</button>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
            ${idx > 0 ? '<button type="button" class="btn btn-secondary" id="quiz-prev-btn">Previous</button>' : ''}
            ${
              idx < questions.length - 1
                ? '<button type="button" class="btn btn-primary" id="quiz-next-btn">Next Question →</button>'
                : `<button type="button" class="btn btn-primary" id="quiz-finish-btn" ${!allAnswered ? 'disabled' : ''}>View Results &amp; Tips →</button>`
            }
          </div>
        </div>
      </div>
    </article>
  `;

  container.querySelectorAll('[data-jump-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setState({ quizIndex: Number(btn.dataset.jumpQ) });
    });
  });

  if (q.kind === 'mcq' && !resp) {
    container.querySelectorAll(`input[name="quiz-${q.id}"]`).forEach((radio) => {
      radio.addEventListener('change', (e) => {
        store.setState({ [`draft_${q.id}`]: Number(e.target.value) });
      });
    });
  } else if (q.kind === 'short' && !resp) {
    const ta = container.querySelector(`#short-answer-${q.id}`);
    ta.addEventListener('input', (e) => {
      store.state[`draft_text_${q.id}`] = e.target.value;
    });
  }

  container.querySelector('#quiz-hint-btn').addEventListener('click', () => {
    store.setState({ [`hint_${q.id}`]: !hintVisible });
  });

  const submitBtn = container.querySelector('#quiz-submit-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const errSlot = container.querySelector('#quiz-err-slot');
      if (q.kind === 'mcq') {
        const chosen = store.state[`draft_${q.id}`];
        if (chosen === undefined) {
          errSlot.innerHTML = '<div class="callout callout-warn"><p>Please choose an option before checking your answer.</p></div>';
          return;
        }
        const isCorrect = chosen === q.correctIndex;
        const nextResponses = {
          ...store.state.quizResponses,
          [q.id]: {
            selectedIndex: chosen,
            isCorrect,
            feedbackText: isCorrect ? q.feedback.correct : q.feedback.incorrect,
          },
        };
        store.setState({ quizResponses: nextResponses });
      } else {
        const text = (container.querySelector(`#short-answer-${q.id}`)?.value || '').trim();
        if (!text) {
          errSlot.innerHTML = '<div class="callout callout-warn"><p>Write 1–3 sentences before checking against the criteria.</p></div>';
          return;
        }
        const graded = gradeShortAnswer(text, q.rubric);
        const nextResponses = {
          ...store.state.quizResponses,
          [q.id]: {
            text,
            ...graded,
          },
        };
        store.setState({ quizResponses: nextResponses });
      }
    });
  }

  container.querySelector('#quiz-back-viz-btn').addEventListener('click', () => {
    store.goToStep('visualizer', 4);
  });

  const prevBtn = container.querySelector('#quiz-prev-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      store.setState({ quizIndex: idx - 1 });
    });
  }

  const nextBtn = container.querySelector('#quiz-next-btn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      store.setState({ quizIndex: idx + 1 });
    });
  }

  const finishBtn = container.querySelector('#quiz-finish-btn');
  if (finishBtn) {
    finishBtn.addEventListener('click', () => {
      store.goToStep('results', 6);
    });
  }
}
