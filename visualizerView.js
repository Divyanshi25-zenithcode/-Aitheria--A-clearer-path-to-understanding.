import { findTopicById } from './topics.js';
import { store } from './store.js';

/**
 * Interactive visualizers for each ML concept.
 * Keeps clean local state per topic view with an explicit Reset control.
 */
export function renderVisualizerView(container, state) {
  const topic = findTopicById(state.selectedTopicId);
  if (!topic) return;

  container.innerHTML = `
    <article class="section-card theme-viz" aria-labelledby="viz-title">
      <div class="section-banner">
        <div>
          <div class="section-kicker">Step 5 · Interactive Visualizer</div>
          <h1 id="viz-title" class="section-title">${topic.icon} ${topic.visualizer.title}</h1>
          <p class="section-subtitle">${topic.visualizer.instructions}</p>
        </div>
        <span class="accent-pill">Hands-On Exploration</span>
      </div>

      <div class="section-body">
        <div id="viz-mount"></div>

        <div class="section-actions">
          <button type="button" class="btn btn-ghost" id="viz-back-btn">← Back to Video</button>
          <button type="button" class="btn btn-primary" id="viz-next-btn">Take the Quiz →</button>
        </div>
      </div>
    </article>
  `;

  const mount = container.querySelector('#viz-mount');
  let cleanup = () => {};

  if (topic.visualizer.type === 'linear-regression') {
    cleanup = mountLinearRegressionViz(mount);
  } else if (topic.visualizer.type === 'gradient-descent') {
    cleanup = mountGradientDescentViz(mount);
  } else if (topic.visualizer.type === 'classification') {
    cleanup = mountClassificationViz(mount);
  } else if (topic.visualizer.type === 'overfitting') {
    cleanup = mountOverfittingViz(mount);
  } else if (topic.visualizer.type === 'neural-network') {
    cleanup = mountNeuralNetViz(mount);
  }

  container.querySelector('#viz-back-btn').addEventListener('click', () => {
    cleanup();
    store.goToStep('video', 3);
  });

  container.querySelector('#viz-next-btn').addEventListener('click', () => {
    cleanup();
    store.goToStep('quiz', 5);
  });
}

/* ============================================================================
 * 1. Linear Regression Visualizer (Add / Drag Points + Live OLS Fit)
 * ========================================================================== */
function mountLinearRegressionViz(mount) {
  const DEFAULT_POINTS = [
    { x: 1.2, y: 58 },
    { x: 2.3, y: 66 },
    { x: 3.1, y: 69 },
    { x: 4.5, y: 79 },
    { x: 5.8, y: 86 },
    { x: 7.2, y: 94 },
  ];

  const OUTLIER_POINTS = [
    { x: 1.2, y: 58 },
    { x: 2.3, y: 65 },
    { x: 3.4, y: 72 },
    { x: 4.6, y: 78 },
    { x: 6.2, y: 88 },
    { x: 7.5, y: 42 },
  ];

  let points = DEFAULT_POINTS.map((p) => ({ ...p }));
  let showResiduals = true;
  let draggingIdx = -1;

  const W = 560;
  const H = 360;
  const PAD = { left: 52, right: 24, top: 22, bottom: 44 };
  const X_MIN = 0;
  const X_MAX = 10;
  const Y_MIN = 30;
  const Y_MAX = 110;

  const toPxX = (x) => PAD.left + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.left - PAD.right);
  const toPxY = (y) => H - PAD.bottom - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD.top - PAD.bottom);
  const toDataX = (px) => Math.max(X_MIN + 0.2, Math.min(X_MAX - 0.2, X_MIN + ((px - PAD.left) / (W - PAD.left - PAD.right)) * (X_MAX - X_MIN)));
  const toDataY = (py) => Math.max(Y_MIN + 2, Math.min(Y_MAX - 2, Y_MIN + ((H - PAD.bottom - py) / (H - PAD.top - PAD.bottom)) * (Y_MAX - Y_MIN)));

  function computeOLS(pts) {
    if (pts.length < 2) return { m: 0, b: pts[0]?.y ?? 70, mse: 0, r2: 0 };
    const n = pts.length;
    const meanX = pts.reduce((s, p) => s + p.x, 0) / n;
    const meanY = pts.reduce((s, p) => s + p.y, 0) / n;
    let num = 0;
    let den = 0;
    for (const p of pts) {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) ** 2;
    }
    const m = den > 1e-6 ? num / den : 0;
    const b = meanY - m * meanX;
    let sse = 0;
    let sst = 0;
    for (const p of pts) {
      const pred = m * p.x + b;
      sse += (p.y - pred) ** 2;
      sst += (p.y - meanY) ** 2;
    }
    const mse = sse / n;
    const r2 = sst > 1e-6 ? Math.max(0, 1 - sse / sst) : 1;
    return { m, b, mse, r2 };
  }

  mount.innerHTML = `
    <div class="viz-layout">
      <div class="viz-canvas-card">
        <svg id="lr-svg" class="viz-canvas" viewBox="0 0 ${W} ${H}" role="img" aria-label="Interactive scatter plot showing data points and best-fit regression line">
        </svg>
        <p style="margin:0.65rem 0 0;font-size:0.84rem;color:var(--text-muted);">
          Tip: Click empty space to add a data point · Drag any dot to move it · Right-click (or Shift+click) a dot to remove it.
        </p>
      </div>

      <div class="viz-controls-card">
        <div class="metric-grid">
          <div class="metric-tile">
            <div class="metric-label">Slope (m)</div>
            <div class="metric-value" id="lr-slope">—</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Intercept (b)</div>
            <div class="metric-value" id="lr-intercept">—</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">MSE Error</div>
            <div class="metric-value" id="lr-mse">—</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">R² Fit</div>
            <div class="metric-value" id="lr-r2">—</div>
          </div>
        </div>

        <div class="callout" style="margin:0;">
          <p class="callout-title" style="font-size:0.88rem;">Current Line Formula</p>
          <p id="lr-formula" class="formula-pill" style="margin-top:0.25rem;">ŷ = 0x + 0</p>
        </div>

        <label style="display:flex;align-items:center;gap:0.55rem;font-size:0.9rem;font-weight:600;cursor:pointer;">
          <input type="checkbox" id="lr-toggle-residuals" checked style="accent-color:var(--brand-accent);width:17px;height:17px;" />
          Show vertical residual errors
        </label>

        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          <button type="button" class="btn btn-secondary btn-sm" id="lr-add-random">+ Add Point</button>
          <button type="button" class="btn btn-secondary btn-sm" id="lr-load-outlier">Try Outlier</button>
          <button type="button" class="btn btn-ghost btn-sm" id="lr-reset">Reset</button>
        </div>
      </div>
    </div>
  `;

  const svg = mount.querySelector('#lr-svg');
  const slopeEl = mount.querySelector('#lr-slope');
  const interceptEl = mount.querySelector('#lr-intercept');
  const mseEl = mount.querySelector('#lr-mse');
  const r2El = mount.querySelector('#lr-r2');
  const formulaEl = mount.querySelector('#lr-formula');

  function render() {
    const { m, b, mse, r2 } = computeOLS(points);
    slopeEl.textContent = m.toFixed(2);
    interceptEl.textContent = b.toFixed(1);
    mseEl.textContent = mse.toFixed(1);
    r2El.textContent = `${(r2 * 100).toFixed(0)}%`;
    const sign = b >= 0 ? '+' : '−';
    formulaEl.textContent = `ŷ = ${m.toFixed(2)}x ${sign} ${Math.abs(b).toFixed(1)}`;

    // Build grid lines
    let grid = '';
    for (let x = 0; x <= 10; x += 2) {
      const px = toPxX(x);
      grid += `<line x1="${px}" y1="${PAD.top}" x2="${px}" y2="${H - PAD.bottom}" stroke="currentColor" stroke-opacity="0.09" />`;
      grid += `<text x="${px}" y="${H - 18}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">${x}h</text>`;
    }
    for (let y = 40; y <= 100; y += 20) {
      const py = toPxY(y);
      grid += `<line x1="${PAD.left}" y1="${py}" x2="${W - PAD.right}" y2="${py}" stroke="currentColor" stroke-opacity="0.09" />`;
      grid += `<text x="${PAD.left - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity="0.65">${y}</text>`;
    }

    const x1 = X_MIN;
    const x2 = X_MAX;
    const y1 = m * x1 + b;
    const y2 = m * x2 + b;

    const residualsHtml = showResiduals
      ? points
          .map((p) => {
            const predY = m * p.x + b;
            return `<line x1="${toPxX(p.x)}" y1="${toPxY(p.y)}" x2="${toPxX(p.x)}" y2="${toPxY(predY)}" stroke="#d97757" stroke-width="2" stroke-dasharray="4 3" opacity="0.85" />`;
          })
          .join('')
      : '';

    const dotsHtml = points
      .map(
        (p, idx) => `
          <circle
            cx="${toPxX(p.x)}"
            cy="${toPxY(p.y)}"
            r="8"
            fill="#236e56"
            stroke="#ffffff"
            stroke-width="2"
            data-pt-idx="${idx}"
            style="cursor:grab;"
          />
        `
      )
      .join('');

    svg.innerHTML = `
      ${grid}
      <line x1="${PAD.left}" y1="${H - PAD.bottom}" x2="${W - PAD.right}" y2="${H - PAD.bottom}" stroke="currentColor" stroke-opacity="0.35" />
      <line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${H - PAD.bottom}" stroke="currentColor" stroke-opacity="0.35" />
      <text x="${W / 2}" y="${H - 3}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">Study Hours (x)</text>
      <text x="14" y="${H / 2}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7" transform="rotate(-90 14 ${H / 2})">Score (y)</text>
      ${residualsHtml}
      <line x1="${toPxX(x1)}" y1="${toPxY(y1)}" x2="${toPxX(x2)}" y2="${toPxY(y2)}" stroke="#6449a6" stroke-width="3" stroke-linecap="round" />
      ${dotsHtml}
    `;
  }

  function getSvgCoords(e) {
    const rect = svg.getBoundingClientRect();
    return {
      px: ((e.clientX - rect.left) / rect.width) * W,
      py: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  svg.addEventListener('pointerdown', (e) => {
    const idxAttr = e.target?.getAttribute?.('data-pt-idx');
    if (idxAttr !== null && idxAttr !== undefined) {
      const idx = Number(idxAttr);
      if (e.shiftKey || e.button === 2) {
        if (points.length > 2) {
          points.splice(idx, 1);
          render();
        }
        return;
      }
      draggingIdx = idx;
      svg.setPointerCapture(e.pointerId);
      return;
    }

    const { px, py } = getSvgCoords(e);
    if (px >= PAD.left && px <= W - PAD.right && py >= PAD.top && py <= H - PAD.bottom) {
      points.push({ x: toDataX(px), y: toDataY(py) });
      render();
    }
  });

  svg.addEventListener('pointermove', (e) => {
    if (draggingIdx < 0) return;
    const { px, py } = getSvgCoords(e);
    points[draggingIdx] = { x: toDataX(px), y: toDataY(py) };
    render();
  });

  const endDrag = () => {
    draggingIdx = -1;
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('contextmenu', (e) => e.preventDefault());

  mount.querySelector('#lr-toggle-residuals').addEventListener('change', (e) => {
    showResiduals = e.target.checked;
    render();
  });

  mount.querySelector('#lr-add-random').addEventListener('click', () => {
    const rx = 1 + Math.random() * 8;
    const ry = Math.max(35, Math.min(105, 52 + 6 * rx + (Math.random() - 0.5) * 16));
    points.push({ x: rx, y: ry });
    render();
  });

  mount.querySelector('#lr-load-outlier').addEventListener('click', () => {
    points = OUTLIER_POINTS.map((p) => ({ ...p }));
    render();
  });

  mount.querySelector('#lr-reset').addEventListener('click', () => {
    points = DEFAULT_POINTS.map((p) => ({ ...p }));
    showResiduals = true;
    mount.querySelector('#lr-toggle-residuals').checked = true;
    render();
  });

  render();
  return () => {};
}

/* ============================================================================
 * 2. Gradient Descent Visualizer (Learning Rate & Valley Descent)
 * ========================================================================== */
function mountGradientDescentViz(mount) {
  let lr = 0.2;
  let startW = 7.0;
  let w = startW;
  let history = [w];
  let timerId = null;

  const lossFn = (val) => (val - 3) ** 2 + 1;
  const gradFn = (val) => 2 * (val - 3);

  const W = 560;
  const H = 350;
  const PAD = { left: 48, right: 24, top: 24, bottom: 42 };
  const W_MIN = -2;
  const W_MAX = 8;
  const J_MIN = 0;
  const J_MAX = 28;

  const toPxX = (val) => PAD.left + ((val - W_MIN) / (W_MAX - W_MIN)) * (W - PAD.left - PAD.right);
  const toPxY = (j) => H - PAD.bottom - ((Math.min(j, J_MAX) - J_MIN) / (J_MAX - J_MIN)) * (H - PAD.top - PAD.bottom);

  mount.innerHTML = `
    <div class="viz-layout">
      <div class="viz-canvas-card">
        <svg id="gd-svg" class="viz-canvas" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gradient descent parabola J(w) = (w - 3)^2 + 1 with animated step trail">
        </svg>
        <div id="gd-status-box" class="callout" style="margin:0.75rem 0 0;">
          <p id="gd-status-text"></p>
        </div>
      </div>

      <div class="viz-controls-card">
        <div class="metric-grid">
          <div class="metric-tile">
            <div class="metric-label">Weight (w)</div>
            <div class="metric-value" id="gd-w">7.00</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Loss J(w)</div>
            <div class="metric-value" id="gd-loss">17.00</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Slope</div>
            <div class="metric-value" id="gd-slope">+8.00</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Steps Taken</div>
            <div class="metric-value" id="gd-steps">0</div>
          </div>
        </div>

        <div class="control-group">
          <label for="gd-lr-slider">
            <span>Learning Rate (α)</span>
            <span id="gd-lr-val">0.20</span>
          </label>
          <input id="gd-lr-slider" type="range" min="0.03" max="1.06" step="0.01" value="0.20" />
          <span style="font-size:0.8rem;color:var(--text-muted);">Try 0.05 (slow), 0.25 (smooth), or 0.98+ (oscillating/overshooting).</span>
        </div>

        <div class="control-group">
          <label for="gd-start-slider">
            <span>Starting Weight (w₀)</span>
            <span id="gd-start-val">7.0</span>
          </label>
          <input id="gd-start-slider" type="range" min="-1.5" max="7.5" step="0.5" value="7.0" />
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          <button type="button" class="btn btn-primary btn-sm" id="gd-step-btn">Take 1 Step</button>
          <button type="button" class="btn btn-secondary btn-sm" id="gd-run-btn">Auto-Run</button>
          <button type="button" class="btn btn-ghost btn-sm" id="gd-reset-btn">Reset</button>
        </div>
      </div>
    </div>
  `;

  const svg = mount.querySelector('#gd-svg');
  const wEl = mount.querySelector('#gd-w');
  const lossEl = mount.querySelector('#gd-loss');
  const slopeEl = mount.querySelector('#gd-slope');
  const stepsEl = mount.querySelector('#gd-steps');
  const statusEl = mount.querySelector('#gd-status-text');
  const runBtn = mount.querySelector('#gd-run-btn');
  const lrSlider = mount.querySelector('#gd-lr-slider');
  const lrVal = mount.querySelector('#gd-lr-val');
  const startSlider = mount.querySelector('#gd-start-slider');
  const startVal = mount.querySelector('#gd-start-val');

  function stopAuto() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      runBtn.textContent = 'Auto-Run';
    }
  }

  function stepOnce() {
    const g = gradFn(w);
    const nextW = w - lr * g;
    w = Math.max(-10, Math.min(16, nextW));
    history.push(w);
    if (Math.abs(w - 3) < 0.005 || Math.abs(w) >= 15) {
      stopAuto();
    }
    render();
  }

  function render() {
    const curLoss = lossFn(w);
    const curGrad = gradFn(w);
    wEl.textContent = w.toFixed(2);
    lossEl.textContent = curLoss > 100 ? '>100' : curLoss.toFixed(2);
    slopeEl.textContent = (curGrad >= 0 ? '+' : '') + curGrad.toFixed(2);
    stepsEl.textContent = String(history.length - 1);

    if (Math.abs(w - 3) < 0.03) {
      statusEl.innerHTML = '<strong>Minimum reached!</strong> At w ≈ 3.00, the slope is near 0 and loss sits at J(3) = 1.00.';
    } else if (lr >= 1.0) {
      statusEl.innerHTML = '<strong>Overshooting / Diverging!</strong> Because α ≥ 1.00 on this curve, every step leaps farther up the opposite wall.';
    } else if (lr > 0.75) {
      statusEl.innerHTML = '<strong>Bouncing across the valley:</strong> α is high enough that the point zig-zags past w = 3 before settling.';
    } else if (lr <= 0.07) {
      statusEl.innerHTML = '<strong>Slow, cautious steps:</strong> With a tiny α, convergence is steady but takes many iterations.';
    } else {
      statusEl.innerHTML = '<strong>Smooth descent:</strong> Each step moves opposite the slope: w_new = w − α · slope.';
    }

    // Parabola path
    let pathD = '';
    for (let x = W_MIN; x <= W_MAX; x += 0.1) {
      const px = toPxX(x);
      const py = toPxY(lossFn(x));
      pathD += (x === W_MIN ? 'M' : 'L') + `${px.toFixed(1)} ${py.toFixed(1)} `;
    }

    // Trail segments
    let trailHtml = '';
    for (let i = 1; i < history.length; i++) {
      const p1x = toPxX(Math.max(W_MIN, Math.min(W_MAX, history[i - 1])));
      const p1y = toPxY(lossFn(history[i - 1]));
      const p2x = toPxX(Math.max(W_MIN, Math.min(W_MAX, history[i])));
      const p2y = toPxY(lossFn(history[i]));
      trailHtml += `<line x1="${p1x}" y1="${p1y}" x2="${p2x}" y2="${p2y}" stroke="#d97757" stroke-width="2" stroke-dasharray="4 3" opacity="0.8" />`;
    }

    const clampedW = Math.max(W_MIN, Math.min(W_MAX, w));
    const ballX = toPxX(clampedW);
    const ballY = toPxY(curLoss);

    svg.innerHTML = `
      <line x1="${PAD.left}" y1="${H - PAD.bottom}" x2="${W - PAD.right}" y2="${H - PAD.bottom}" stroke="currentColor" stroke-opacity="0.35" />
      <line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${H - PAD.bottom}" stroke="currentColor" stroke-opacity="0.35" />
      <line x1="${toPxX(3)}" y1="${PAD.top}" x2="${toPxX(3)}" y2="${H - PAD.bottom}" stroke="#236e56" stroke-dasharray="4 4" stroke-opacity="0.5" />
      <text x="${toPxX(3)}" y="${PAD.top + 12}" text-anchor="middle" font-size="11" fill="#236e56" font-weight="700">Min (w = 3)</text>
      <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">Parameter Weight (w)</text>
      <path d="${pathD}" fill="none" stroke="#6449a6" stroke-width="3" />
      ${trailHtml}
      <circle cx="${ballX}" cy="${ballY}" r="9" fill="#d97757" stroke="#ffffff" stroke-width="2.5" />
    `;
  }

  lrSlider.addEventListener('input', (e) => {
    lr = Number(e.target.value);
    lrVal.textContent = lr.toFixed(2);
    render();
  });

  startSlider.addEventListener('input', (e) => {
    stopAuto();
    startW = Number(e.target.value);
    startVal.textContent = startW.toFixed(1);
    w = startW;
    history = [w];
    render();
  });

  mount.querySelector('#gd-step-btn').addEventListener('click', () => {
    stopAuto();
    stepOnce();
  });

  runBtn.addEventListener('click', () => {
    if (timerId) {
      stopAuto();
      return;
    }
    runBtn.textContent = 'Pause';
    timerId = setInterval(stepOnce, 420);
  });

  mount.querySelector('#gd-reset-btn').addEventListener('click', () => {
    stopAuto();
    lr = 0.2;
    startW = 7.0;
    lrSlider.value = '0.20';
    lrVal.textContent = '0.20';
    startSlider.value = '7.0';
    startVal.textContent = '7.0';
    w = startW;
    history = [w];
    render();
  });

  render();
  return stopAuto;
}

/* ============================================================================
 * 3. Classification Visualizer (Decision Boundary)
 * ========================================================================== */
function mountClassificationViz(mount) {
  const POINTS = [
    { x: 1.5, y: 2.2, cls: 0 },
    { x: 2.2, y: 3.1, cls: 0 },
    { x: 3.0, y: 2.4, cls: 0 },
    { x: 3.5, y: 4.0, cls: 0 },
    { x: 4.5, y: 3.2, cls: 0 },
    { x: 5.5, y: 2.6, cls: 0 },
    { x: 3.2, y: 6.4, cls: 1 },
    { x: 4.4, y: 7.2, cls: 1 },
    { x: 5.2, y: 6.0, cls: 1 },
    { x: 6.4, y: 7.8, cls: 1 },
    { x: 7.3, y: 6.5, cls: 1 },
    { x: 8.2, y: 8.4, cls: 1 },
  ];

  let slope = 0.2;
  let offset = 4.0;
  const W = 540;
  const H = 340;
  const PAD = 38;

  const toPxX = (x) => PAD + (x / 10) * (W - PAD * 2);
  const toPxY = (y) => H - PAD - (y / 10) * (H - PAD * 2);

  mount.innerHTML = `
    <div class="viz-layout">
      <div class="viz-canvas-card">
        <svg id="cl-svg" class="viz-canvas" viewBox="0 0 ${W} ${H}" role="img" aria-label="Classification scatter plot with adjustable decision boundary"></svg>
      </div>
      <div class="viz-controls-card">
        <div class="metric-grid">
          <div class="metric-tile">
            <div class="metric-label">Accuracy</div>
            <div class="metric-value" id="cl-acc">—</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Misclassified</div>
            <div class="metric-value" id="cl-miss">—</div>
          </div>
        </div>
        <div class="control-group">
          <label for="cl-slope"><span>Boundary Slope</span><span id="cl-slope-val">0.20</span></label>
          <input id="cl-slope" type="range" min="-0.8" max="0.8" step="0.05" value="0.20" />
        </div>
        <div class="control-group">
          <label for="cl-offset"><span>Threshold Height</span><span id="cl-offset-val">4.0</span></label>
          <input id="cl-offset" type="range" min="1.5" max="8.0" step="0.1" value="4.0" />
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="cl-reset">Reset Boundary</button>
      </div>
    </div>
  `;

  const svg = mount.querySelector('#cl-svg');
  const accEl = mount.querySelector('#cl-acc');
  const missEl = mount.querySelector('#cl-miss');
  const slopeInput = mount.querySelector('#cl-slope');
  const offsetInput = mount.querySelector('#cl-offset');

  function render() {
    let correct = 0;
    const dots = POINTS.map((p) => {
      const pred = p.y >= slope * p.x + offset ? 1 : 0;
      const isOk = pred === p.cls;
      if (isOk) correct += 1;
      const fill = p.cls === 1 ? '#236e56' : '#d97757';
      return `<circle cx="${toPxX(p.x)}" cy="${toPxY(p.y)}" r="8" fill="${fill}" stroke="${isOk ? '#ffffff' : '#111111'}" stroke-width="${isOk ? 2 : 3}" />`;
    }).join('');

    accEl.textContent = `${Math.round((correct / POINTS.length) * 100)}%`;
    missEl.textContent = `${POINTS.length - correct} / ${POINTS.length}`;

    const y0 = slope * 0 + offset;
    const y10 = slope * 10 + offset;

    svg.innerHTML = `
      <rect x="${PAD}" y="${PAD}" width="${W - PAD * 2}" height="${H - PAD * 2}" fill="none" stroke="currentColor" stroke-opacity="0.2" />
      <line x1="${toPxX(0)}" y1="${toPxY(y0)}" x2="${toPxX(10)}" y2="${toPxY(y10)}" stroke="#2d629c" stroke-width="3" stroke-dasharray="6 4" />
      ${dots}
      <text x="${W / 2}" y="${H - 10}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">Practice Score (x₁)</text>
    `;
  }

  slopeInput.addEventListener('input', (e) => {
    slope = Number(e.target.value);
    mount.querySelector('#cl-slope-val').textContent = slope.toFixed(2);
    render();
  });
  offsetInput.addEventListener('input', (e) => {
    offset = Number(e.target.value);
    mount.querySelector('#cl-offset-val').textContent = offset.toFixed(1);
    render();
  });
  mount.querySelector('#cl-reset').addEventListener('click', () => {
    slope = 0.2;
    offset = 4.0;
    slopeInput.value = '0.20';
    offsetInput.value = '4.0';
    mount.querySelector('#cl-slope-val').textContent = '0.20';
    mount.querySelector('#cl-offset-val').textContent = '4.0';
    render();
  });

  render();
  return () => {};
}

/* ============================================================================
 * 4. Overfitting Visualizer (Polynomial Degree Complexity)
 * ========================================================================== */
function mountOverfittingViz(mount) {
  const TRAIN = [
    { x: -1.0, y: 1.9 },
    { x: -0.65, y: 0.7 },
    { x: -0.25, y: 0.55 },
    { x: 0.15, y: 0.25 },
    { x: 0.5, y: 0.8 },
    { x: 0.85, y: 1.35 },
    { x: 1.0, y: 2.3 },
  ];
  const TEST = [
    { x: -0.82, y: 1.35 },
    { x: -0.45, y: 0.65 },
    { x: 0.0, y: 0.35 },
    { x: 0.35, y: 0.55 },
    { x: 0.7, y: 1.1 },
  ];

  let degree = 2;
  const W = 540;
  const H = 340;
  const PAD = 38;
  const toPxX = (x) => PAD + ((x + 1.15) / 2.3) * (W - PAD * 2);
  const toPxY = (y) => H - PAD - ((y + 0.4) / 3.4) * (H - PAD * 2);

  function fitPoly(pts, deg) {
    const m = deg + 1;
    const A = Array.from({ length: m }, () => Array(m + 1).fill(0));
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < m; c++) {
        for (const p of pts) A[r][c] += p.x ** (r + c);
      }
      A[r][r] += 1e-6;
      for (const p of pts) A[r][m] += p.y * p.x ** r;
    }
    for (let i = 0; i < m; i++) {
      let maxR = i;
      for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[maxR][i])) maxR = r;
      [A[i], A[maxR]] = [A[maxR], A[i]];
      const piv = A[i][i] || 1e-8;
      for (let c = i; c <= m; c++) A[i][c] /= piv;
      for (let r = 0; r < m; r++) {
        if (r === i) continue;
        const factor = A[r][i];
        for (let c = i; c <= m; c++) A[r][c] -= factor * A[i][c];
      }
    }
    return A.map((row) => row[m]);
  }

  const evalPoly = (coeffs, x) => coeffs.reduce((s, c, i) => s + c * x ** i, 0);

  mount.innerHTML = `
    <div class="viz-layout">
      <div class="viz-canvas-card">
        <svg id="of-svg" class="viz-canvas" viewBox="0 0 ${W} ${H}" role="img" aria-label="Polynomial fit curve comparing training points and unseen test points"></svg>
        <p style="margin:0.6rem 0 0;font-size:0.84rem;color:var(--text-muted);">Green dots = Training data · Coral squares = Unseen Test data.</p>
      </div>
      <div class="viz-controls-card">
        <div class="metric-grid">
          <div class="metric-tile">
            <div class="metric-label">Train MSE</div>
            <div class="metric-value" id="of-train-mse">—</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Test MSE</div>
            <div class="metric-value" id="of-test-mse">—</div>
          </div>
        </div>
        <div class="control-group">
          <label for="of-deg"><span>Polynomial Degree</span><span id="of-deg-val">2</span></label>
          <input id="of-deg" type="range" min="1" max="6" step="1" value="2" />
        </div>
        <div class="callout" style="margin:0;">
          <p id="of-regime" style="font-weight:700;"></p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="of-reset">Reset to Degree 2</button>
      </div>
    </div>
  `;

  const svg = mount.querySelector('#of-svg');
  const degSlider = mount.querySelector('#of-deg');

  function render() {
    const coeffs = fitPoly(TRAIN, degree);
    const mse = (pts) => pts.reduce((s, p) => s + (p.y - evalPoly(coeffs, p.x)) ** 2, 0) / pts.length;
    const trainMse = mse(TRAIN);
    const testMse = mse(TEST);

    mount.querySelector('#of-train-mse').textContent = trainMse.toFixed(3);
    mount.querySelector('#of-test-mse').textContent = testMse.toFixed(3);
    mount.querySelector('#of-regime').textContent =
      degree === 1
        ? 'Underfitting: Too rigid to capture the U-curve.'
        : degree <= 3
          ? 'Good Generalization: Smooth curve fits both train and test points!'
          : 'Overfitting: Training error drops near 0 by memorizing noise, hurting test error.';

    let d = '';
    for (let x = -1.08; x <= 1.08; x += 0.03) {
      const py = Math.max(PAD - 10, Math.min(H - PAD + 10, toPxY(evalPoly(coeffs, x))));
      d += (d === '' ? 'M' : 'L') + `${toPxX(x).toFixed(1)} ${py.toFixed(1)} `;
    }

    const trainDots = TRAIN.map((p) => `<circle cx="${toPxX(p.x)}" cy="${toPxY(p.y)}" r="7" fill="#236e56" stroke="#fff" stroke-width="2" />`).join('');
    const testDots = TEST.map((p) => `<rect x="${toPxX(p.x) - 6}" y="${toPxY(p.y) - 6}" width="12" height="12" rx="2" fill="#d97757" stroke="#fff" stroke-width="2" />`).join('');

    svg.innerHTML = `
      <rect x="${PAD}" y="${PAD}" width="${W - PAD * 2}" height="${H - PAD * 2}" fill="none" stroke="currentColor" stroke-opacity="0.2" />
      <path d="${d}" fill="none" stroke="#6449a6" stroke-width="3" />
      ${trainDots}
      ${testDots}
    `;
  }

  degSlider.addEventListener('input', (e) => {
    degree = Number(e.target.value);
    mount.querySelector('#of-deg-val').textContent = String(degree);
    render();
  });
  mount.querySelector('#of-reset').addEventListener('click', () => {
    degree = 2;
    degSlider.value = '2';
    mount.querySelector('#of-deg-val').textContent = '2';
    render();
  });

  render();
  return () => {};
}

/* ============================================================================
 * 5. Neural Network Single-Neuron Playground
 * ========================================================================== */
function mountNeuralNetViz(mount) {
  let x1 = 2.0;
  let x2 = 1.0;
  let w1 = 1.5;
  let w2 = -1.0;
  let b = -0.5;
  let act = 'relu';

  mount.innerHTML = `
    <div class="viz-layout">
      <div class="viz-canvas-card">
        <svg id="nn-svg" class="viz-canvas" viewBox="0 0 540 310" role="img" aria-label="Single neuron diagram showing weighted inputs, bias, and activation output"></svg>
      </div>
      <div class="viz-controls-card">
        <div class="metric-grid">
          <div class="metric-tile">
            <div class="metric-label">Weighted Sum (z)</div>
            <div class="metric-value" id="nn-z">1.50</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Output (a)</div>
            <div class="metric-value" id="nn-a">1.50</div>
          </div>
        </div>
        <div class="control-group">
          <label for="nn-w1"><span>Weight w₁ (on x₁ = 2)</span><span id="nn-w1-v">1.5</span></label>
          <input id="nn-w1" type="range" min="-2" max="3" step="0.5" value="1.5" />
        </div>
        <div class="control-group">
          <label for="nn-w2"><span>Weight w₂ (on x₂ = 1)</span><span id="nn-w2-v">-1.0</span></label>
          <input id="nn-w2" type="range" min="-3" max="3" step="0.5" value="-1.0" />
        </div>
        <div class="control-group">
          <label for="nn-b"><span>Bias (b)</span><span id="nn-b-v">-0.5</span></label>
          <input id="nn-b" type="range" min="-3" max="3" step="0.5" value="-0.5" />
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-secondary btn-sm" id="nn-act-toggle">Activation: ReLU</button>
          <button type="button" class="btn btn-ghost btn-sm" id="nn-reset">Reset</button>
        </div>
      </div>
    </div>
  `;

  const svg = mount.querySelector('#nn-svg');
  const actBtn = mount.querySelector('#nn-act-toggle');

  function render() {
    const z = w1 * x1 + w2 * x2 + b;
    const a = act === 'relu' ? Math.max(0, z) : 1 / (1 + Math.exp(-z));
    mount.querySelector('#nn-z').textContent = z.toFixed(2);
    mount.querySelector('#nn-a').textContent = a.toFixed(2);
    actBtn.textContent = `Activation: ${act === 'relu' ? 'ReLU' : 'Sigmoid'}`;

    svg.innerHTML = `
      <line x1="115" y1="95" x2="265" y2="155" stroke="${w1 >= 0 ? '#236e56' : '#d97757'}" stroke-width="${Math.max(2, Math.abs(w1) * 2.5)}" />
      <line x1="115" y1="215" x2="265" y2="155" stroke="${w2 >= 0 ? '#236e56' : '#d97757'}" stroke-width="${Math.max(2, Math.abs(w2) * 2.5)}" />
      <line x1="295" y1="155" x2="425" y2="155" stroke="#6449a6" stroke-width="3.5" />

      <circle cx="90" cy="95" r="28" fill="var(--bg-surface-solid)" stroke="#236e56" stroke-width="2.5" />
      <text x="90" y="99" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">x₁=${x1}</text>

      <circle cx="90" cy="215" r="28" fill="var(--bg-surface-solid)" stroke="#236e56" stroke-width="2.5" />
      <text x="90" y="219" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">x₂=${x2}</text>

      <text x="182" y="108" font-size="12" font-weight="700" fill="currentColor">w₁=${w1.toFixed(1)}</text>
      <text x="182" y="206" font-size="12" font-weight="700" fill="currentColor">w₂=${w2.toFixed(1)}</text>

      <circle cx="280" cy="155" r="42" fill="var(--accent-lesson-bg)" stroke="#6449a6" stroke-width="2.5" />
      <text x="280" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">z=${z.toFixed(2)}</text>
      <text x="280" y="168" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">b=${b.toFixed(1)}</text>

      <rect x="415" y="120" width="96" height="70" rx="14" fill="var(--accent-viz-bg)" stroke="#236e56" stroke-width="2.5" />
      <text x="463" y="149" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${act.toUpperCase()}(z)</text>
      <text x="463" y="171" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${a.toFixed(2)}</text>
    `;
  }

  mount.querySelector('#nn-w1').addEventListener('input', (e) => {
    w1 = Number(e.target.value);
    mount.querySelector('#nn-w1-v').textContent = w1.toFixed(1);
    render();
  });
  mount.querySelector('#nn-w2').addEventListener('input', (e) => {
    w2 = Number(e.target.value);
    mount.querySelector('#nn-w2-v').textContent = w2.toFixed(1);
    render();
  });
  mount.querySelector('#nn-b').addEventListener('input', (e) => {
    b = Number(e.target.value);
    mount.querySelector('#nn-b-v').textContent = b.toFixed(1);
    render();
  });
  actBtn.addEventListener('click', () => {
    act = act === 'relu' ? 'sigmoid' : 'relu';
    render();
  });
  mount.querySelector('#nn-reset').addEventListener('click', () => {
    w1 = 1.5;
    w2 = -1.0;
    b = -0.5;
    act = 'relu';
    mount.querySelector('#nn-w1').value = '1.5';
    mount.querySelector('#nn-w2').value = '-1.0';
    mount.querySelector('#nn-b').value = '-0.5';
    mount.querySelector('#nn-w1-v').textContent = '1.5';
    mount.querySelector('#nn-w2-v').textContent = '-1.0';
    mount.querySelector('#nn-b-v').textContent = '-0.5';
    render();
  });

  render();
  return () => {};
}
