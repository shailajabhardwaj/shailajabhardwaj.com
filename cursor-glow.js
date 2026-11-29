/*
 * cursor-glow.js — tracks the mouse and exposes a smoothed position to CSS.
 *
 * Drop-in: add <script src="cursor-glow.js" defer></script> to any page.
 *
 * It sets these on <html>, for any element to use in its styles:
 *   --glow-x, --glow-y   smoothed cursor position in px (viewport coordinates)
 *   .glow-active         class present while the mouse is over the page
 *
 * Example: reveal an element around the cursor with a mask
 *   .thing {
 *     mask-image: radial-gradient(circle 200px at var(--glow-x) var(--glow-y), #000, transparent);
 *   }
 */
(function () {
  const EASE = 0.14; // 0–1: fraction of the remaining distance moved per frame (lower = more trailing)

  // Only for devices with a real pointer that can hover (skips phones/tablets).
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  let targetX = -9999, targetY = -9999; // off-screen until the mouse moves
  let x = targetX, y = targetY;
  let rafId = null;

  function apply() {
    root.style.setProperty('--glow-x', x.toFixed(1) + 'px');
    root.style.setProperty('--glow-y', y.toFixed(1) + 'px');
  }

  function render() {
    // Lerp: move a fraction of the way to the cursor each frame -> smooth trailing motion.
    // With "reduce motion" turned on, jump straight to the cursor instead.
    const k = reduceMotion.matches ? 1 : EASE;
    x += (targetX - x) * k;
    y += (targetY - y) * k;
    apply();
    // Keep animating only while catching up; stop when settled to save battery.
    rafId = (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1)
      ? requestAnimationFrame(render)
      : null;
  }

  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!root.classList.contains('glow-active')) {
      // Entering the page: start at the cursor rather than sliding in from elsewhere.
      x = targetX; y = targetY;
      apply();
      root.classList.add('glow-active');
    }
    if (rafId === null) rafId = requestAnimationFrame(render);
  }, { passive: true });

  // Fade out when the mouse leaves the window.
  root.addEventListener('mouseleave', () => root.classList.remove('glow-active'));
})();
