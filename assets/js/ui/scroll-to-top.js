// Scroll-to-top: create button if missing, attach click, and toggle .visible on scroll
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = prefersReduced ? 'auto' : 'smooth';

  // Ensure button exists (you can also provide it statically in HTML)
  let topBtn = document.getElementById('scrollToTop');
  if (!topBtn) {
    topBtn = document.createElement('button');
    topBtn.id = 'scrollToTop';
    topBtn.setAttribute('aria-label', 'Scroll to top');
    topBtn.title = 'Scroll to top';
    topBtn.textContent = '↑';
    document.body.appendChild(topBtn);
  }

  // Detect scroller (same logic as other file)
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

  // Click handler: scroll the detected scroller to top
  topBtn.addEventListener('click', () => {
    const scroller = detectScroller();
    if (scroller === document.scrollingElement || scroller === document.documentElement) {
      try { window.scrollTo({ top: 0, behavior }); } catch (e) { (document.scrollingElement || document.documentElement).scrollTop = 0; }
    } else {
      try { scroller.scrollTo({ top: 0, behavior }); } catch (e) { scroller.scrollTop = 0; }
    }
  });

  // Toggle .visible class based on scroll position (style .visible in CSS)
  function updateVisibility() {
    const scroller = detectScroller();
    const pos = (scroller === document.scrollingElement || scroller === document.documentElement)
      ? window.pageYOffset
      : scroller.scrollTop;
    topBtn.classList.toggle('visible', pos > 300);
  }

  // Attach appropriate scroll listener
  (function attachListener() {
    const scroller = detectScroller();
    if (scroller === document.scrollingElement || scroller === document.documentElement) {
      window.addEventListener('scroll', updateVisibility, { passive: true });
    } else {
      scroller.addEventListener('scroll', updateVisibility, { passive: true });
    }
    updateVisibility();
  })();
});