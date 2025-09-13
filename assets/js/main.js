// Main JS for MediCare Plus
// Handles: theme, mobile nav, tabs, carousel, form validation, FAQ, back-to-top, toasts

(function () {
  // Utility: Toast
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const baseClasses = 'pointer-events-auto flex items-start gap-3 w-[22rem] max-w-[85vw] p-4 rounded-xl shadow-soft ring-1';
    const variant =
      type === 'error'
        ? 'bg-red-50 dark:bg-red-900/30 ring-red-200 dark:ring-red-800 text-red-900 dark:text-red-100'
        : type === 'warning'
        ? 'bg-amber-50 dark:bg-amber-900/30 ring-amber-200 dark:ring-amber-800 text-amber-900 dark:text-amber-100'
        : 'bg-white dark:bg-slate-950 ring-slate-200 dark:ring-slate-800 text-slate-900 dark:text-slate-100';

    toast.className = baseClasses + ' ' + variant + ' translate-y-2 opacity-0 transition-all duration-300';
    toast.innerHTML = `
      <div class="shrink-0 pt-0.5">
        ${type === 'error'
          ? '<svg class="w-5 h-5 text-red-600 dark:text-red-400" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M11.001 10h2v5h-2z"/><path d="M11 16h2v2h-2z"/><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 s10-4.486 10-10S17.514 2 12 2zm0 18c-4.413 0-8-3.588-8-8s3.587-8 8-8s8 3.588 8 8s-3.587 8-8 8z"/></svg>'
          : type === 'warning'
          ? '<svg class="w-5 h-5 text-amber-600 dark:text-amber-400" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>'
          : '<svg class="w-5 h-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm-1 15l-4-4 1.414-1.414L11 13.172l5.586-5.586L18 9l-7 8z"/></svg>'}
      </div>
      <div class="text-sm leading-5">${message}</div>
      <button type="button" aria-label="Close" class="ml-auto shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900">
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });
    const remove = () => {
      toast.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    };
    toast.querySelector('button')?.addEventListener('click', remove);
    setTimeout(remove, 4000);
  }

  // Theme toggle
  function setTheme(mode) {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'light' : 'dark');
  }

  // Mobile menu
  function openMobileMenu() {
    const menu = document.querySelector('[data-mobile-menu]');
    const overlay = document.querySelector('[data-overlay]');
    if (!menu || !overlay) return;
    menu.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    const closeBtn = menu.querySelector('[data-mobile-close]');
    closeBtn?.focus();
  }

  function closeMobileMenu() {
    const menu = document.querySelector('[data-mobile-menu]');
    if (!menu) return;
    menu.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Tabs
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach((tabs) => {
      const buttons = tabs.querySelectorAll('[data-tab-target]');
      const panels = tabs.parentElement?.querySelectorAll('[data-tab-panel]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-tab-target');
          if (!targetId || !panels) return;
          buttons.forEach((b) => b.setAttribute('aria-selected', 'false'));
          btn.setAttribute('aria-selected', 'true');
          panels.forEach((p) => p.classList.add('hidden'));
          const target = document.getElementById(targetId);
          target?.classList.remove('hidden');
        });
      });
    });
  }

  // Carousel
  function initCarousel() {
    const scroller = document.querySelector('[data-carousel]');
    if (!scroller) return;
    const prevs = document.querySelectorAll('[data-carousel-prev]');
    const nexts = document.querySelectorAll('[data-carousel-next]');

    function getStep() {
      const first = scroller.querySelector(':scope > *');
      if (!first) return 300;
      const rect = first.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(scroller).columnGap || getComputedStyle(scroller).gap || '24');
      return rect.width + gap;
    }

    prevs.forEach((btn) => btn.addEventListener('click', () => scroller.scrollBy({ left: -getStep(), behavior: 'smooth' })));
    nexts.forEach((btn) => btn.addEventListener('click', () => scroller.scrollBy({ left: getStep(), behavior: 'smooth' })));

    // Keyboard accessibility
    scroller.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') scroller.scrollBy({ left: getStep(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') scroller.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });
  }

  // Appointment form validation
  function initAppointmentForm() {
    const form = document.getElementById('appointment-form');
    if (!form) return;

    function setError(id, message) {
      const input = document.getElementById(id);
      const errorEl = form.querySelector(`[data-error-for="${id}"]`);
      if (!input || !errorEl) return;
      errorEl.textContent = message;
      errorEl.classList.toggle('hidden', !message);
      input.classList.toggle('ring-2', !!message);
      input.classList.toggle('ring-red-600', !!message);
    }

    function isEmail(value) {
      return /\S+@\S+\.\S+/.test(value);
    }

    function isPhone(value) {
      return /[\d\s()+-]{7,}/.test(value);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const department = form.department.value.trim();
      const date = form.date.value;
      const time = form.time.value;

      setError('name', name ? '' : 'Please enter your full name');
      if (!name) valid = false;

      setError('email', isEmail(email) ? '' : 'Enter a valid email address');
      if (!isEmail(email)) valid = false;

      setError('phone', isPhone(phone) ? '' : 'Enter a valid phone number');
      if (!isPhone(phone)) valid = false;

      setError('department', department ? '' : 'Please select a department');
      if (!department) valid = false;

      setError('date', date ? '' : 'Please choose a date');
      if (!date) valid = false;

      setError('time', time ? '' : 'Please choose a time');
      if (!time) valid = false;

      if (!valid) {
        showToast('Please correct the highlighted fields.', 'error');
        return;
      }

      // Simulate async submission
      const submitBtn = form.querySelector('button[type="submit"]');
      const original = submitBtn?.textContent;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      setTimeout(() => {
        showToast('Appointment requested successfully! We will contact you soon.');
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = original || 'Submit';
        }
      }, 900);
    });
  }

  // FAQ accordion
  function initAccordion() {
    document.querySelectorAll('[data-accordion-item]').forEach((item) => {
      const button = item.querySelector('[data-accordion-button]');
      const panel = item.querySelector('[data-accordion-panel]');
      if (!button || !panel) return;
      button.addEventListener('click', () => {
        const isOpen = !panel.classList.contains('hidden');
        document.querySelectorAll('[data-accordion-panel]').forEach((p) => p.classList.add('hidden'));
        document.querySelectorAll('[data-accordion-button] svg').forEach((i) => i.classList.remove('rotate-45'));
        if (!isOpen) {
          panel.classList.remove('hidden');
          button.querySelector('svg')?.classList.add('rotate-45');
        }
      });
    });
  }

  // Back to top
  function initBackToTop() {
    const btn = document.querySelector('[data-back-to-top]');
    if (!btn) return;
    function toggle() {
      if (window.scrollY > 400) btn.classList.remove('hidden');
      else btn.classList.add('hidden');
    }
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Smooth close mobile menu on nav click
  function initNavLinksCloseMenu() {
    document.querySelectorAll('#mobile-menu a[href^="#"]').forEach((a) => {
      a.addEventListener('click', () => closeMobileMenu());
    });
  }

  // Footer year
  function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    // Theme toggle buttons
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', toggleTheme));

    // Mobile menu
    document.querySelector('[data-mobile-toggle]')?.addEventListener('click', openMobileMenu);
    document.querySelector('[data-mobile-close]')?.addEventListener('click', closeMobileMenu);
    document.querySelector('[data-overlay]')?.addEventListener('click', closeMobileMenu);

    initTabs();
    initCarousel();
    initAppointmentForm();
    initAccordion();
    initBackToTop();
    initNavLinksCloseMenu();
    setYear();

    // Announce ready
    // showToast('Welcome to MediCarePlus!'); // Optional greeting
  });
})();


