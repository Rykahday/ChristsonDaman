/* ============================================================
   PORTFOLIO — SHARED JAVASCRIPT
   - Aurora cursor spotlight (requestAnimationFrame, 60fps)
   - Card glow awareness
   - Scroll-reveal observer
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. AURORA CURSOR GLOW ──────────────────────────────── */
  const glowEl = document.querySelector('.cursor-glow');
  const cards  = document.querySelectorAll('.card');

  // Target position (where mouse actually is)
  let targetX = window.innerWidth  / 2;
  let targetY = window.innerHeight / 2;

  // Current position (lags behind target for smooth feel)
  let currentX = targetX;
  let currentY = targetY;

  // Track mouse position
  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  // Animation loop — lerps current toward target each frame
  function animateCursor() {
    // Ease factor: 0.08 = silky lag, higher = snappier
    const ease = 0.08;
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;

    // Update the CSS variable that the radial-gradient reads
    if (glowEl) {
      glowEl.style.setProperty('--glow-x', currentX + 'px');
      glowEl.style.setProperty('--glow-y', currentY + 'px');
      glowEl.style.background = `radial-gradient(
        600px circle at ${currentX}px ${currentY}px,
        rgba(131,135,195,0.09) 0%,
        transparent 70%
      )`;
    }

    // Per-card glow: calculate cursor position relative to each card
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      // Relative position inside the card (as %)
      const cx = ((currentX - rect.left) / rect.width)  * 100;
      const cy = ((currentY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--card-glow-x', cx + '%');
      card.style.setProperty('--card-glow-y', cy + '%');

      // Distance from cursor center to card center
      const cardCenterX = rect.left + rect.width  / 2;
      const cardCenterY = rect.top  + rect.height / 2;
      const dist = Math.hypot(currentX - cardCenterX, currentY - cardCenterY);
      const maxDist = 350; // px — glow radius

      // Boost card brightness based on proximity
      const proximity = Math.max(0, 1 - dist / maxDist);
      card.style.setProperty('--proximity', proximity);
    });

    requestAnimationFrame(animateCursor);
  }

  requestAnimationFrame(animateCursor);

  /* ── 2. SCROLL REVEAL ───────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Staggered reveal via data-delay attribute
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    // Fallback: show all immediately
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ── 3. ACTIVE NAV LINK ─────────────────────────────────── */
  const navLinks = document.querySelectorAll('.nav-links a');
  const current  = window.location.pathname.split('/').pop() || 'index.html';

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === current) link.classList.add('active');
  });

})();