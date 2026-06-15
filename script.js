/**
 * DecodeLabs – Project 1: Responsive Frontend Interface
 * Vanilla JavaScript — no frameworks or libraries
 */

'use strict';

/* ============================================================
   1. DOM READY
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollBehaviours();
  initScrollReveal();
  initContactForm();
  initFooterYear();
});

/* ============================================================
   2. NAVIGATION
   ============================================================ */
function initNav() {
  const toggle   = document.querySelector('.nav-toggle');
  const menu     = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const header   = document.querySelector('.site-header');

  if (!toggle || !menu) return;

  /* ── Hamburger toggle ── */
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    // Prevent body scroll while mobile menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  /* ── Close menu on link click ── */
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.style.overflow = '';
    });
  });

  /* ── Close on Escape key ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });

  /* ── Close on outside click ── */
  document.addEventListener('click', e => {
    if (menu.classList.contains('open') &&
        !menu.contains(e.target) &&
        !toggle.contains(e.target)) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  /* ── Header scroll shadow ── */
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial call
}

/* ============================================================
   3. ACTIVE NAV LINK (highlight current section)
   ============================================================ */
function initScrollBehaviours() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const href = link.getAttribute('href').replace('#', '');
          link.classList.toggle('active', href === id);
        });
      }
    });
  }, {
    root: null,
    threshold: 0.35,
    rootMargin: '-60px 0px 0px 0px'
  });

  sections.forEach(section => observer.observe(section));
}

/* ============================================================
   4. SCROLL REVEAL (intersection observer)
   ============================================================ */
function initScrollReveal() {
  // Add .reveal classes programmatically to section children
  const revealTargets = [
    { selector: '.feature-card',    delays: true },
    { selector: '.roadmap-step',    delays: true },
    { selector: '.about-text',      delays: false },
    { selector: '.about-visual',    delays: false },
    { selector: '.contact-info',    delays: false },
    { selector: '.contact-form',    delays: false },
    { selector: '.mandate-banner',  delays: false },
    { selector: '.section-header',  delays: false },
  ];

  revealTargets.forEach(({ selector, delays }) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      if (delays && i > 0) {
        el.classList.add(`reveal-delay-${Math.min(i, 3)}`);
      }
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, {
    root: null,
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ============================================================
   5. CONTACT FORM
   ============================================================ */
function initContactForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('form-success');

  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const fields = {
      name:    { el: form.querySelector('#name'),    rules: ['required', 'minLength:2'] },
      email:   { el: form.querySelector('#email'),   rules: ['required', 'email'] },
      message: { el: form.querySelector('#message'), rules: ['required', 'minLength:10'] },
    };

    let isValid = true;

    // Clear previous errors
    form.querySelectorAll('.form-error').forEach(err => err.textContent = '');
    form.querySelectorAll('input, textarea').forEach(el => el.classList.remove('error'));

    // Validate each field
    Object.entries(fields).forEach(([name, { el, rules }]) => {
      const error = validate(el.value.trim(), rules);
      if (error) {
        isValid = false;
        el.classList.add('error');
        const errEl = el.parentElement.querySelector('.form-error');
        if (errEl) errEl.textContent = error;
        if (isValid === false && form.querySelector('.error') === el) {
          el.focus();
        }
      }
    });

    if (!isValid) return;

    // Simulate async send
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.reset();
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
      if (success) {
        success.removeAttribute('hidden');
        success.focus();
        setTimeout(() => success.setAttribute('hidden', ''), 5000);
      }
    }, 1200);
  });

  // Clear error on input
  form.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('input', () => {
      el.classList.remove('error');
      const errEl = el.parentElement.querySelector('.form-error');
      if (errEl) errEl.textContent = '';
    });
  });
}

/* ── Validation helpers ── */
function validate(value, rules) {
  for (const rule of rules) {
    if (rule === 'required' && !value) {
      return 'This field is required.';
    }
    if (rule === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Please enter a valid email address.';
    }
    if (rule.startsWith('minLength:')) {
      const min = parseInt(rule.split(':')[1], 10);
      if (value && value.length < min) {
        return `Must be at least ${min} characters.`;
      }
    }
  }
  return null;
}

/* ============================================================
   6. FOOTER YEAR
   ============================================================ */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ============================================================
   7. SMOOTH SCROLL OFFSET (account for fixed header)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '60',
      10
    );
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
