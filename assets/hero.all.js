// assets/js/hero.all.js (robust version)
// Combined hero intro + scroll reveal with safe fallbacks

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Helper: ensure element has 'reveal' class so observer / intro can work
  function ensureReveal(el) {
    if (!el) return;
    if (!el.classList.contains('reveal')) el.classList.add('reveal');
  }

  // HERO intro (staged) — add reveal when missing, then in-view
  if (!prefersReduced) {
    const title = document.querySelector('.hero-title');
    const sub = document.querySelector('.hero-sub');
    const ctas = Array.from(document.querySelectorAll('.hero-ctas .btn'));
    const floats = Array.from(document.querySelectorAll('.float-item'));

    // If expected hero elements are missing, attempt to find sensible fallbacks
    if (!title) {
      const alt = document.querySelector('.hero h1') || document.querySelector('.hero .title');
      if (alt) alt.classList.add('hero-title');
    }
    if (!sub) {
      const altSub = document.querySelector('.hero p') || document.querySelector('.hero .subtitle');
      if (altSub) altSub.classList.add('hero-sub');
    }

    // Re-query after potential fallback assignments
    const realTitle = document.querySelector('.hero-title');
    const realSub = document.querySelector('.hero-sub');
    const realCtas = ctas.length ? ctas : Array.from(document.querySelectorAll('.hero-ctas .btn'));

    // Ensure reveal class exists so Observer can pick them up if needed
    ensureReveal(realTitle);
    ensureReveal(realSub);
    realCtas.forEach(ensureReveal);
    floats.forEach(ensureReveal);

    // Staged reveal helper
    function stagedReveal(el, ms = 0) {
      if (!el) return;
      // add reveal class (if not applied)
      ensureReveal(el);
      if (ms) el.style.setProperty('--delay', `${ms}ms`);
      setTimeout(() => requestAnimationFrame(() => el.classList.add('in-view')), ms);
    }

    // Kick off hero sequence (safe even if some are null)
    stagedReveal(realTitle, 80);
    stagedReveal(realSub, 220);
    realCtas.forEach((b, i) => stagedReveal(b, 360 + i * 80));

    // animate floats with a gentle opacity fade (no layout change)
    floats.forEach((f, i) => {
      f.style.opacity = '0';
      const t = 520 + i * 110;
      setTimeout(() => {
        requestAnimationFrame(() => {
          f.style.transition = 'opacity 420ms ease, transform 600ms ease';
          f.style.opacity = '1';
        });
      }, t);
    });
  } else {
    // Reduced motion: make hero visible immediately if present
    document.querySelectorAll('.hero-title, .hero-sub, .hero-ctas .btn, .float-item')
      .forEach(el => { if (el) { el.classList.add('reveal', 'in-view'); } });
  }

  // --- Scroll reveal (IntersectionObserver) ---
  const reveals = Array.from(document.querySelectorAll('.reveal'));

  // If no reveal elements exist (maybe markup doesn't use .reveal), ensure hero items are visible
  if (reveals.length === 0) {
    // make any likely hero elements visible so page isn't blank
    document.querySelectorAll('.hero-title, .hero-sub, .hero-ctas .btn, .card, .panel').forEach(el => el && el.classList.add('reveal', 'in-view'));
    return;
  }

  if (prefersReduced) {
    reveals.forEach(el => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = el.dataset.delay;
      if (delay) el.style.setProperty('--delay', `${delay}ms`);
      requestAnimationFrame(() => el.classList.add('in-view'));
      obs.unobserve(el);
    });
  }, { root: null, rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

  reveals.forEach(el => io.observe(el));
});