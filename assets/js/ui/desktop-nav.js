// assets/js/desktop-nav.js (improved active-section logic - robust against smooth-scroll timing)
// - Smooth scroll on click (respects reduced motion)
// - Active state set on click immediately
// - IntersectionObserver selects the most visible section (highest intersectionRatio)
// - Prevent IO from overriding active immediately after a user click by ignoring IO updates
//   until the estimated scroll duration has passed.

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navLinks = Array.from(document.querySelectorAll('.nav-left.desktop-only a'));
  const sectionIds = navLinks
    .map(a => a.getAttribute('href'))
    .filter(h => h && h.startsWith('#'))
    .map(h => h.slice(1));
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  // Helper: detect which element is the scroller (body/document/#scroll)
  function detectScroller() {
    const s = document.querySelector('#scroll');
    if (s) {
      const st = getComputedStyle(s);
      if (/(auto|scroll)/.test(st.overflowY)) return s;
    }
    if (document.body && (document.body.scrollTop > 0 || document.body.scrollHeight > document.documentElement.scrollHeight)) {
      return document.body;
    }
    return document.scrollingElement || document.documentElement;
  }

  // Smooth scroll to element and return an estimated duration (ms) for the scroll
  function scrollToElement(target) {
    if (!target) return 0;
    const behavior = prefersReduced ? 'auto' : 'smooth';
    const scroller = detectScroller();

    // compute start and target positions (in scroller-space)
    let start, targetTop;
    if (scroller === document.scrollingElement || scroller === document.documentElement) {
      start = window.pageYOffset || document.documentElement.scrollTop || 0;
      targetTop = Math.max(0, Math.round(target.getBoundingClientRect().top + start));
    } else {
      start = scroller.scrollTop;
      const scRect = scroller.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      targetTop = Math.max(0, Math.round(start + (tRect.top - scRect.top)));
    }

    const distance = Math.abs(targetTop - start);

    // Estimate duration: proportional to distance but clamped (keeps it reasonable)
    // If reduced motion, duration 0 (instant).
    if (prefersReduced) {
      // instant jump
      if (scroller === document.scrollingElement || scroller === document.documentElement) {
        (document.scrollingElement || document.documentElement).scrollTop = targetTop;
      } else {
        scroller.scrollTop = targetTop;
      }
      return 0;
    }

    // Duration heuristic: ~distance/2, clamped
    const estimated = Math.min(1400, Math.max(360, Math.round(distance / 2)));

    // Perform scroll
    try {
      if (scroller === document.scrollingElement || scroller === document.documentElement) {
        window.scrollTo({ top: targetTop, behavior });
      } else {
        scroller.scrollTo({ top: targetTop, behavior });
      }
    } catch (e) {
      // fallback
      if (scroller === document.scrollingElement || scroller === document.documentElement) {
        (document.scrollingElement || document.documentElement).scrollTop = targetTop;
      } else {
        scroller.scrollTop = targetTop;
      }
    }

    return estimated;
  }

  // Set active helper
  function setActiveById(id) {
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  }

  // Click handlers: scroll and mark active immediately
  let lastClickAt = 0;
  let ignoreUntil = 0; // timestamp until which IO updates are ignored (ms)

  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;

      // mark active immediately for visual feedback
      setActiveById(id);

      // update URL without jump
      try { history.replaceState(null, '', `#${id}`); } catch (err) { /* ignore */ }

      // perform the scroll and get an estimated duration
      const duration = scrollToElement(target) || 0;

      // Prevent IO from overriding active state until scroll likely completes.
      lastClickAt = Date.now();
      ignoreUntil = Date.now() + duration + 200; // small buffer

      // If the scroll is instant (reduced-motion or zero distance), clear ignore quickly
      if (duration === 0) {
        // ensure any pending IO updates won't be blocked unnecessarily
        setTimeout(() => { ignoreUntil = 0; }, 50);
      }
    });
  });

  // IntersectionObserver: track intersectionRatio for each observed section
  const ratios = new Map(); // id -> ratio
  sections.forEach(s => ratios.set(s.id, 0));

  // choose the most visible section (highest intersectionRatio)
  function chooseMostVisible() {
    // If we're still within the ignore window after a click, do not update
    if (Date.now() < ignoreUntil) return;

    let bestId = null;
    let bestRatio = 0;
    for (const [id, r] of ratios.entries()) {
      if (r > bestRatio) { bestRatio = r; bestId = id; }
    }
    // only update if some reasonable visibility
    if (bestId && bestRatio > 0.12) {
      setActiveById(bestId);
      try { history.replaceState(null, '', `#${bestId}`); } catch (err) { /* ignore */ }
    }
  }

  // Build thresholds for IO for smoother ratio reporting
  const thresholds = [];
  for (let i=0; i<=1.0; i+=0.05) thresholds.push(i);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const ratio = entry.intersectionRatio || 0;
      ratios.set(id, ratio);
    });
    // Debounce slightly via requestAnimationFrame so multiple entries coalesce
    requestAnimationFrame(chooseMostVisible);
  }, {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: thresholds
  });

  sections.forEach(s => io.observe(s));

  // Fallback when IntersectionObserver is not available
  if (!('IntersectionObserver' in window)) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (Date.now() < ignoreUntil) return; // skip while ignoring
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        let bestId = null;
        let bestDist = Infinity;
        sections.forEach(s => {
          const rect = s.getBoundingClientRect();
          const dist = Math.abs(rect.top);
          if (dist < bestDist) { bestDist = dist; bestId = s.id; }
        });
        if (bestId) setActiveById(bestId);
        ticking = false;
      });
    }, { passive: true });
  }
});