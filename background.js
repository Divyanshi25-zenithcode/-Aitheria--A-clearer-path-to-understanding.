/**
 * Renders a gentle, sparse space sky with average-sized visible stars and
 * subtle diagonal falling stars for Dark Mode. Respects prefers-reduced-motion.
 */
export function initDarkStarsBackground(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;
  let width = 0;
  let height = 0;
  let dpr = 1;

  const ambientStars = [];
  const fallingStars = [];

  function seedStars() {
    ambientStars.length = 0;
    fallingStars.length = 0;

    // Sparse, gentle background stars (average visible size 1.6px - 2.8px)
    const starCount = Math.min(55, Math.max(24, Math.floor((width * height) / 28000)));
    for (let i = 0; i < starCount; i++) {
      ambientStars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 1.4,
        baseAlpha: 0.22 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.7,
        tint: i % 5 === 0 ? '194, 217, 250' : i % 7 === 0 ? '213, 198, 250' : '232, 238, 248',
      });
    }

    // Sparse, average-sized visible falling stars
    const fallingCount = Math.max(4, Math.min(8, Math.floor(width / 220)));
    for (let i = 0; i < fallingCount; i++) {
      fallingStars.push(createFallingStar(true));
    }
  }

  function createFallingStar(randomStart = false) {
    const startX = randomStart ? Math.random() * width : width * (0.2 + Math.random() * 0.95);
    const startY = randomStart ? Math.random() * height * 0.7 : -30 - Math.random() * 160;
    const speed = 1.15 + Math.random() * 0.95; // calm pace
    return {
      x: startX,
      y: startY,
      vx: -speed * 0.65,
      vy: speed,
      radius: 2.3 + Math.random() * 1.2, // average size, clearly visible yet gentle
      tailLength: 42 + Math.random() * 34,
      alpha: 0.34 + Math.random() * 0.24,
      delay: randomStart ? 0 : Math.floor(Math.random() * 120),
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
    drawStaticFrame();
  }

  function drawStaticFrame(time = 0) {
    ctx.clearRect(0, 0, width, height);

    for (const s of ambientStars) {
      const twinkle = motionQuery.matches ? 0 : Math.sin(time * 0.0012 * s.speed + s.phase) * 0.1;
      const alpha = Math.max(0.12, s.baseAlpha + twinkle);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    for (const f of fallingStars) {
      if (f.delay > 0) continue;
      const norm = Math.hypot(f.vx, f.vy) || 1;
      const tx = f.x - (f.vx / norm) * f.tailLength;
      const ty = f.y - (f.vy / norm) * f.tailLength;

      const grad = ctx.createLinearGradient(f.x, f.y, tx, ty);
      grad.addColorStop(0, `rgba(214, 228, 252, ${f.alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(214, 228, 252, 0)');

      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = grad;
      ctx.lineWidth = f.radius * 0.9;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 246, 255, ${(f.alpha + 0.14).toFixed(3)})`;
      ctx.fill();
    }
  }

  function tick(time) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!isDark || motionQuery.matches) {
      drawStaticFrame(0);
      rafId = null;
      return;
    }

    for (let i = 0; i < fallingStars.length; i++) {
      const f = fallingStars[i];
      if (f.delay > 0) {
        f.delay -= 1;
        continue;
      }
      f.x += f.vx;
      f.y += f.vy;

      if (f.y - f.tailLength > height + 40 || f.x + f.tailLength < -40) {
        fallingStars[i] = createFallingStar(false);
      }
    }

    drawStaticFrame(time);
    rafId = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark && !motionQuery.matches) {
      if (!rafId) rafId = requestAnimationFrame(tick);
    } else {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawStaticFrame(0);
    }
  }

  resize();
  syncAnimation();

  window.addEventListener('resize', resize);
  const observer = new MutationObserver(syncAnimation);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  motionQuery.addEventListener('change', syncAnimation);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    observer.disconnect();
    motionQuery.removeEventListener('change', syncAnimation);
  };
}
