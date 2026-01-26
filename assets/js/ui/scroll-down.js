// Scroll-down arrows: scroll to next .panel or explicit data-target
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = prefersReduced ? 'auto' : 'smooth';

  // Detect scroller (body, documentElement/scrollingElement, or #scroll if it scrolls)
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

  // Scroll target into view using the detected scroller
  function scrollToElement(target, behaviorOption = behavior) {
    if (!target) return;
    const scroller = detectScroller();

    if (scroller === document.scrollingElement || scroller === document.documentElement) {
      // scrollIntoView is fine for document-scrolling cases
      try { target.scrollIntoView({ behavior: behaviorOption, block: 'start' }); } catch (e) { /* ignore */ }
      return;
    }

    // For element-based scroller, compute offset relative to scroller
    const scRect = scroller.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const top = Math.max(0, Math.round(scroller.scrollTop + (tRect.top - scRect.top)));
    try { scroller.scrollTo({ top, behavior: behaviorOption }); } catch (e) { scroller.scrollTop = top; }
  }

  document.querySelectorAll('.scroll-down').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      let target = targetId ? document.getElementById(targetId) : null;

      if (!target) {
        const current = btn.closest('.panel');
        if (!current) return;
        const next = current.nextElementSibling;
        if (next && next.classList.contains('panel')) target = next;
      }

      if (target) scrollToElement(target);
    });
  });
});