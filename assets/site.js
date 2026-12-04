/**
 * JLing's Frontend 暖窝 — Interactive Behaviors
 * Drawer navigation · Spring indicator · Focus trap · Scroll tracking
 */

(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────────── */
  /* DOM References                                                   */
  /* ────────────────────────────────────────────────────────────── */

  const handle         = document.getElementById('handle');
  const drawer         = document.getElementById('drawer');
  const backdrop       = document.getElementById('drawer-backdrop');
  const closeBtn       = document.getElementById('drawer-close');
  const indicator      = document.getElementById('drawer-indicator');
  const nav            = drawer?.querySelector('.drawer-nav');
  const pageContent    = document.querySelectorAll('main, footer');
  const progress       = document.getElementById('progress');
  const links          = Array.from(document.querySelectorAll('.drawer-link'));
  const reveals        = Array.from(document.querySelectorAll('.reveal'));

  if (!handle || !drawer || !backdrop || !closeBtn) return;

  /* ────────────────────────────────────────────────────────────── */
  /* State                                                            */
  /* ────────────────────────────────────────────────────────────── */

  let drawerOpen = false;
  let activeLink = null;
  let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ────────────────────────────────────────────────────────────── */
  /* Drawer: Open                                                     */
  /* ────────────────────────────────────────────────────────────── */

  function openDrawer() {
    if (drawerOpen) return;

    drawerOpen = true;

    drawer.classList.add('open');
    backdrop.classList.add('active');
    document.body.classList.add('scroll-locked');

    drawer.inert = false;
    pageContent.forEach(element => { element.inert = true; });
    handle.setAttribute('aria-expanded', 'true');
    updateActiveLink();

    // Focus close button after transition starts
    requestAnimationFrame(function () {
      if (drawerOpen) closeBtn.focus({ preventScroll: true });
    });

    document.addEventListener('keydown', handleKeyDown);
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Drawer: Close                                                    */
  /* ────────────────────────────────────────────────────────────── */

  function closeDrawer() {
    if (!drawerOpen) return;

    drawerOpen = false;

    drawer.classList.remove('open');
    backdrop.classList.remove('active');
    document.body.classList.remove('scroll-locked');

    drawer.inert = true;
    pageContent.forEach(element => { element.inert = false; });
    handle.setAttribute('aria-expanded', 'false');

    document.removeEventListener('keydown', handleKeyDown);
    handle.focus({ preventScroll: true });
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Keyboard & Focus Management                                     */
  /* ────────────────────────────────────────────────────────────── */

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }

    if (e.key === 'Tab') {
      if (!drawerOpen) return;

      const focusable = Array.from(
        drawer.querySelectorAll('a, button:not([disabled])')
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function handleBackdropClick(e) {
    if (drawerOpen && e.target === backdrop) {
      closeDrawer();
    }
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Spring Indicator: Update Position                               */
  /* ────────────────────────────────────────────────────────────── */

  function updateIndicator(link) {
    if (!indicator || !nav) return;

    if (activeLink !== link) {
      activeLink = link;
      links.forEach(item => {
        const current = item === link;
        item.classList.toggle('active', current);
        if (current) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
    }
    if (!drawerOpen) return;
    indicator.classList.toggle('visible', Boolean(link));
    if (!link) return;
    const linkRect = link.getBoundingClientRect();
    const relativeTop = linkRect.top - nav.getBoundingClientRect().top + nav.scrollTop;
    indicator.style.transform = `translateY(${relativeTop + linkRect.height * .175}px)`;
    indicator.style.height = `${linkRect.height * .65}px`;
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Scroll Tracking: Active Section                                 */
  /* ────────────────────────────────────────────────────────────── */

  function findActiveSection() {
    let current = null;
    for (const link of links) {
      if (!link.hash || link.origin !== location.origin) continue;
      const section = document.getElementById(link.hash.slice(1));
      if (section && section.getBoundingClientRect().top <= window.innerHeight * .32) current = link;
    }
    return current;
  }

  function updateActiveLink() {
    updateIndicator(findActiveSection());
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Scroll Progress Bar                                              */
  /* ────────────────────────────────────────────────────────────── */

  function updateProgress() {
    if (!progress) return;

    const scrolled = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;

    progress.style.width = percent + '%';
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Reveal Animation: IntersectionObserver                           */
  /* ────────────────────────────────────────────────────────────── */

  if ('IntersectionObserver' in window && reveals.length > 0) {
    document.documentElement.classList.add('reveal-ready');
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -32px 0px',
        threshold: 0,
      }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Event Bindings                                                   */
  /* ────────────────────────────────────────────────────────────── */

  handle.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', handleBackdropClick);

  // Close drawer when a link is clicked
  drawer.addEventListener('click', event => {
    if (event.target.closest('a[href]')) closeDrawer();
  });

  // Track scroll
  window.addEventListener('scroll', function () {
    updateProgress();
    updateActiveLink();
  }, { passive: true });

  window.addEventListener('resize', updateActiveLink, { passive: true });

  /* ────────────────────────────────────────────────────────────── */
  /* Reduced Motion Support                                           */
  /* ────────────────────────────────────────────────────────────── */

  function applyMotionPreference(mq) {
    if (mq.matches) {
      document.documentElement.style.setProperty('--dur-drawer', '0ms');
      document.documentElement.style.setProperty('--dur-ind', '0ms');
    } else {
      document.documentElement.style.removeProperty('--dur-drawer');
      document.documentElement.style.removeProperty('--dur-ind');
    }
  }

  applyMotionPreference(reduceMotion);

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', applyMotionPreference);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(applyMotionPreference);
  }

  /* ────────────────────────────────────────────────────────────── */
  /* Initialization                                                   */
  /* ────────────────────────────────────────────────────────────── */

  document.documentElement.classList.add('js');
  updateProgress();
  updateActiveLink();
})();
