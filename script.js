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
   Phone helpers (shared by both forms)
   - Accepts any US format: 10 digits, or 11 starting with 1.
   -------------------------------------------------------------------------- */
const toPhoneDigits = (value) => {
  const digits = value.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
};

const formatPhone = (digits) =>
  `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;

/* --------------------------------------------------------------------------
   Callback form (call to action banner)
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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const digits = toPhoneDigits(input.value);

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

    input.removeAttribute('aria-invalid');
    show(`Thanks! We'll call you at ${formatPhone(digits)} within one business day.`, 'success');
    form.reset();
  });

  // Clear the error as soon as the visitor starts fixing it
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') !== 'true') return;
    input.removeAttribute('aria-invalid');
    show('', null);
  });
}

/* --------------------------------------------------------------------------
   Quote request form (contact section)
   - Each rule returns an error message, or '' when the value is fine.
   - Submit: checks every field, shows each error under its field
     (linked with aria-describedby) and moves focus to the first problem.
   - A field is re-checked when the visitor leaves it, once they've typed
     in it or tried to submit, and live while they fix an error.
   - Valid: shows a thank-you box, moves focus to it so screen readers
     read it, and clears the form. Nothing is sent: this is a sample site.
   -------------------------------------------------------------------------- */
function initQuoteForm() {
  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const status = form.querySelector('[data-quote-status]');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    name: (v) => (v.length >= 2 ? '' : 'Please enter your name.'),
    phone: (v) => {
      if (!v) return 'Please enter your phone number.';
      return toPhoneDigits(v).length === 10 ? '' : 'Please enter a 10-digit phone number, like (555) 123-4567.';
    },
    email: (v) => {
      if (!v) return 'Please enter your email address.';
      return EMAIL.test(v) ? '' : 'Please enter a valid email address, like you@example.com.';
    },
    service: (v) => (v ? '' : 'Please choose a service.'),
    address: (v) => (v.length >= 5 ? '' : 'Please enter the property address.'),
  };

  const fields = Object.keys(rules).map((name) => form.elements[name]);
  let submitted = false;

  // Show or clear one field's error. Returns true when the field is valid.
  const check = (field) => {
    const error = rules[field.name](field.value.trim());
    const slot = form.querySelector(`[data-error-for="${field.id}"]`);
    slot.textContent = error;
    if (error) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !error;
  };

  fields.forEach((field) => {
    field.addEventListener('blur', () => {
      if (submitted || field.value.trim()) check(field);
    });
    const live = () => {
      if (field.getAttribute('aria-invalid') === 'true') check(field);
    };
    field.addEventListener('input', live);
    field.addEventListener('change', live);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;
    status.textContent = '';

    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const firstName = form.elements.name.value.trim().split(/\s+/)[0];
    const phone = formatPhone(toPhoneDigits(form.elements.phone.value));
    status.textContent = `Thanks, ${firstName}! Your request is in. We'll call you at ${phone} within one business day.`;
    form.reset();
    submitted = false;
    status.focus();
  });
}

/* --------------------------------------------------------------------------
   Scroll reveal
   - Blocks marked [data-reveal], and every child of [data-reveal-stagger],
     fade up once when they enter the screen (styles in 7.12).
   - Blocks that enter in the same moment get a rising --reveal-i, so a
     grid ripples in while a card scrolled in on its own shows at once.
   - Skipped for reduced motion and without IntersectionObserver: then
     .has-reveal is never added and nothing is hidden.
   -------------------------------------------------------------------------- */
function initReveal() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child) => child.setAttribute('data-reveal', ''));
  });

  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  const MAX_STEPS = 5;
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry, index) => {
        entry.target.style.setProperty('--reveal-i', Math.min(index, MAX_STEPS));
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
  }, { rootMargin: '0px 0px -10% 0px' });

  document.documentElement.classList.add('has-reveal');
  items.forEach((el) => observer.observe(el));
}

initHeader();
initAccordions();
initCounters();
initCallbackForm();
initQuoteForm();
initReveal();
