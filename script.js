/* ==========================================================================
   Summit Peak Roofing: script
   Small vanilla JS, no dependencies. Each feature is a self-contained
   init function called once the DOM is ready (script is loaded with defer).
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   Header: scrolled state and mobile menu
   - Adds .is-scrolled once the page scrolls past a small threshold
   - Hamburger toggles a full-screen menu below the desktop breakpoint
   - Open menu: aria-expanded, page scroll lock, background made inert
     (keeps keyboard focus inside the header), Esc to close
   -------------------------------------------------------------------------- */
function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const toggle = header.querySelector('[data-nav-toggle]');
  const menu = header.querySelector('[data-nav-menu]');
  const label = header.querySelector('[data-nav-label]');
  const desktop = window.matchMedia('(min-width: 64em)');
  const SCROLL_THRESHOLD = 24;

  // Scrolled state, throttled to one update per animation frame
  let ticking = false;
  const updateScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrolled);
    }
  }, { passive: true });
  updateScrolled();

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setMenu = (open, { restoreFocus = true } = {}) => {
    header.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close menu' : 'Open menu';
    document.documentElement.classList.toggle('has-menu-open', open);

    // Everything outside the header is unreachable while the menu is open
    document.querySelectorAll('body > :not(.site-header, script)').forEach((el) => {
      el.inert = open;
    });

    if (open) {
      menu.querySelector('a').focus();
    } else if (restoreFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setMenu(!isOpen()));

  // Close after choosing a link (the browser then scrolls to the section)
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && isOpen()) setMenu(false, { restoreFocus: false });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setMenu(false);
  });

  // Growing to desktop width closes the mobile menu
  desktop.addEventListener('change', (event) => {
    if (event.matches && isOpen()) setMenu(false, { restoreFocus: false });
  });
}

/* --------------------------------------------------------------------------
   Accordion (services)
   - Heading > button pattern: aria-expanded on the button, [hidden] on the
     panel. One panel open at a time; the open one can be closed again.
   - Panels are visible in the HTML, so content is still readable if this
     script never runs.
   - Optional slides ([data-accordion-slide]) show the photo for the most
     recently opened item.
   -------------------------------------------------------------------------- */
function initAccordions() {
  document.querySelectorAll('[data-accordion]').forEach((accordion) => {
    const triggers = [...accordion.querySelectorAll('[data-accordion-trigger]')];
    const section = accordion.closest('section') || document;
    const slides = [...section.querySelectorAll('[data-accordion-slide]')];

    const showSlide = (key) => {
      slides.forEach((slide) => {
        slide.classList.toggle('is-active', slide.dataset.accordionSlide === key);
      });
    };

    const setOpen = (trigger, open) => {
      trigger.setAttribute('aria-expanded', String(open));
      document.getElementById(trigger.getAttribute('aria-controls')).hidden = !open;
    };

    // Sync panels with the initial aria-expanded values
    triggers.forEach((trigger) => {
      setOpen(trigger, trigger.getAttribute('aria-expanded') === 'true');
    });

    accordion.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-accordion-trigger]');
      if (!trigger) return;

      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
      triggers.forEach((other) => setOpen(other, other === trigger && willOpen));
      if (willOpen) showSlide(trigger.dataset.accordionTrigger);
    });
  });
}

/* --------------------------------------------------------------------------
   Counters (why choose us stats)
   - Elements with [data-count-to] hold their final value in the HTML.
   - When one scrolls into view it counts up from zero once, with ease-out.
   - Skipped for reduced motion and when IntersectionObserver is missing,
     so the final value simply stays in place.
   -------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!counters.length || reduceMotion || !('IntersectionObserver' in window)) return;

  const DURATION = 1600;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const format = (value, decimals) =>
    value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const run = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.countDecimals || '0', 10);
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / DURATION, 1);
      el.textContent = format(target * easeOut(progress), decimals);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      run(entry.target);
    });
  }, { threshold: 0.6 });

  counters.forEach((el) => {
    el.textContent = format(0, parseInt(el.dataset.countDecimals || '0', 10));
    observer.observe(el);
  });
}

/* --------------------------------------------------------------------------
   Callback form (call to action banner)
   - Accepts any US phone format: 10 digits, or 11 starting with 1.
   - Invalid: sets aria-invalid, shows the error in the status line
     (announced politely) and returns focus to the input.
   - Valid: thanks the visitor with their formatted number and clears the
     field. This is a sample site, so nothing is sent anywhere.
   -------------------------------------------------------------------------- */
function initCallbackForm() {
  const form = document.querySelector('[data-callback]');
  if (!form) return;

  const input = form.querySelector('[data-callback-input]');
  const message = document.querySelector('[data-callback-message]');

  const show = (text, type) => {
    message.textContent = text;
    message.classList.toggle('is-error', type === 'error');
    message.classList.toggle('is-success', type === 'success');
  };

  const toDigits = (value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const digits = toDigits(input.value);

    if (digits.length !== 10) {
      input.setAttribute('aria-invalid', 'true');
      show(
        input.value.trim()
          ? 'Please enter a 10-digit phone number, like (555) 123-4567.'
          : 'Please enter your phone number so we can call you back.',
        'error'
      );
      input.focus();
      return;
    }

    const formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    input.removeAttribute('aria-invalid');
    show(`Thanks! We'll call you at ${formatted} within one business day.`, 'success');
    form.reset();
  });

  // Clear the error as soon as the visitor starts fixing it
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') !== 'true') return;
    input.removeAttribute('aria-invalid');
    show('', null);
  });
}

initHeader();
initAccordions();
initCounters();
initCallbackForm();
