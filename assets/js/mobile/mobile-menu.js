// assets/mobile-menu.js
// Mobile menu: open/close, focus manage, close-on-link-click + smooth navigation,
// adds/removes .menu-open on documentElement so other UI (scrollToTop, hamburger) can hide.

document.addEventListener('DOMContentLoaded', () => {
  const menu = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('openMenu');
  const closeBtn = document.getElementById('closeMenu');
  if (!menu || !openBtn || !closeBtn) return;

  const menuLinks = Array.from(menu.querySelectorAll('.menu-links a'));
  let lastFocused = null;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = prefersReduced ? 'auto' : 'smooth';

  // Open menu: set attributes, lock background scroll, set .menu-open on documentElement
  function openMenu() {
    lastFocused = document.activeElement;
    menu.classList.add('open');
    document.documentElement.classList.add('menu-open');
    menu.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    openBtn.setAttribute('aria-hidden', 'true'); // hide opener to AT while open
    // Prevent background scroll (apply to both html and body)
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    // Focus first link after a tiny delay so transition begins
    setTimeout(() => { (menuLinks[0] || closeBtn).focus(); }, 120);
  }

  // Close menu: reverse open steps, restore focus
  function closeMenu() {
    menu.classList.remove('open');
    document.documentElement.classList.remove('menu-open');
    menu.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);

  // Backdrop click: if click target is the overlay itself (not inner content), close
  menu.addEventListener('click', (e) => {
    if (e.target === menu) closeMenu();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });

  // Helper: detect which element is the actual scroller (body, documentElement, or #scroll)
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

  // Scroll-to-element using detected scroller (handles element scroller and document)
  function scrollToElement(target) {
    if (!target) return;
    const scroller = detectScroller();
    if (scroller === document.scrollingElement || scroller === document.documentElement) {
      try { target.scrollIntoView({ behavior, block: 'start' }); } catch (e) { /* ignore */ }
    } else {
      const scRect = scroller.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const top = Math.max(0, Math.round(scroller.scrollTop + (tRect.top - scRect.top)));
      try { scroller.scrollTo({ top, behavior }); } catch (e) { scroller.scrollTop = top; }
    }
  }

  // Link handlers: close menu, then navigate/scroll to section smoothly (or follow external link)
  menuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) {
        // external link or other: close menu and allow navigation
        closeMenu();
        return;
      }
      e.preventDefault();
      const id = href.slice(1);
      const target = document.getElementById(id);
      closeMenu();
      const delay = prefersReduced ? 0 : 280; // wait for close animation
      setTimeout(() => scrollToElement(target), delay);
    });
  });
});