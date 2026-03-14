/* ================================================================
   NEXUS LANDING PAGE  |  script.js
   Handles: Nav scroll, mobile menu, scroll-reveal,
            pricing toggle, form validation, toast notifications
================================================================ */

'use strict';

/* ================================================================
   UTILITY
================================================================ */
function $(selector, context = document) {
  return context.querySelector(selector);
}
function $$(selector, context = document) {
  return [...context.querySelectorAll(selector)];
}

/* ================================================================
   NAVBAR — scroll shadow + active state
================================================================ */
const navbar   = $('#navbar');
const hamburger = $('#hamburger');
const navLinks  = $('#navLinks');

// Add .scrolled class when user scrolls past 40px
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ================================================================
   MOBILE MENU TOGGLE
================================================================ */
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile menu when a nav link is clicked
navLinks.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

// Close mobile menu on outside click
document.addEventListener('click', e => {
  if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ================================================================
   ACTIVE NAV LINK — highlight based on scroll position
================================================================ */
const sections  = $$('section[id], section[id]');
const navAnchors = $$('.nav-links a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      const active = navAnchors.find(a => a.getAttribute('href') === '#' + entry.target.id);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ================================================================
   SCROLL-REVEAL — IntersectionObserver for [data-reveal] elements
================================================================ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // fire once
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Observe all elements with data-reveal attribute
function initScrollReveal() {
  $$('[data-reveal]').forEach(el => revealObserver.observe(el));
}

/* ================================================================
   PRICING TOGGLE — Monthly / Annual billing switch
================================================================ */
const billingToggle = $('#billingToggle');
let   isAnnual = false;

function updatePrices() {
  $$('.price-amount').forEach(el => {
    const target = isAnnual
      ? parseInt(el.dataset.annual, 10)
      : parseInt(el.dataset.monthly, 10);

    animateCounter(el, parseInt(el.textContent, 10) || 0, target, 400);
  });
}

// Smooth number animation for price changes
function animateCounter(el, from, to, duration) {
  const startTime = performance.now();
  function step(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(from + (to - from) * easeOutCubic(progress));
    el.textContent = value;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

billingToggle.addEventListener('click', () => {
  isAnnual = !isAnnual;
  billingToggle.setAttribute('aria-checked', String(isAnnual));
  updatePrices();
});

// Keyboard support for toggle
billingToggle.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    billingToggle.click();
  }
});

/* ================================================================
   CONTACT FORM — Validation + Submission
================================================================ */
const contactForm = $('#contactForm');

function validateField(input, errorEl, message) {
  const value = input.value.trim();
  if (!value) {
    showError(input, errorEl, `${message} is required.`);
    return false;
  }
  if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    showError(input, errorEl, 'Please enter a valid email address.');
    return false;
  }
  clearError(input, errorEl);
  return true;
}

function showError(input, errorEl, message) {
  input.classList.add('error');
  if (errorEl) errorEl.textContent = message;
}

function clearError(input, errorEl) {
  input.classList.remove('error');
  if (errorEl) errorEl.textContent = '';
}

// Real-time validation on blur
$$('.form-input', contactForm).forEach(input => {
  input.addEventListener('blur', () => {
    const errorId = input.id + 'Error';
    // Map input IDs to friendly names
    const labels = { cname: 'Name', cemail: 'Email', cmessage: 'Message' };
    const errorEl = $('#' + errorId);
    validateField(input, errorEl, labels[input.id] || 'This field');
  });

  // Clear error on typing
  input.addEventListener('input', () => {
    clearError(input, $('#' + input.id + 'Error'));
  });
});

contactForm.addEventListener('submit', e => {
  e.preventDefault();

  const nameInput    = $('#cname');
  const emailInput   = $('#cemail');
  const messageInput = $('#cmessage');

  const nameValid    = validateField(nameInput,    $('#nameError'),    'Name');
  const emailValid   = validateField(emailInput,   $('#emailError'),   'Email');
  const messageValid = validateField(messageInput, $('#messageError'), 'Message');

  if (!nameValid || !emailValid || !messageValid) return;

  // Simulate form submission
  const submitBtn = contactForm.querySelector('[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Sending…';

  setTimeout(() => {
    // Reset form
    contactForm.reset();
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-text').textContent = 'Send Message';

    // Show success message
    const successEl = $('#formSuccess');
    successEl.textContent = '✓ Message sent! We\'ll be in touch within 2 hours.';
    setTimeout(() => { successEl.textContent = ''; }, 5000);

    showToast('✅ Message received — we\'ll reply soon!');
  }, 1400);
});

/* ================================================================
   TOAST NOTIFICATION
================================================================ */
function showToast(message, duration = 3500) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ================================================================
   SMOOTH SCROLL — for all anchor links with href="#..."
================================================================ */
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;

  const target = document.getElementById(link.getAttribute('href').slice(1));
  if (!target) return;

  e.preventDefault();
  const navHeight = navbar.offsetHeight;
  const top       = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;

  window.scrollTo({ top, behavior: 'smooth' });
});

/* ================================================================
   HERO STATS — count-up animation on page load
================================================================ */
function animateHeroStats() {
  const stats = [
    { el: null, target: 50, suffix: 'k+', label: 'Active teams' },
    { el: null, target: 99.9, suffix: '%', label: 'Uptime SLA', decimal: true },
    { el: null, target: 4.9, suffix: '★', label: 'Average rating', decimal: true },
  ];

  $$('.stat strong').forEach((el, i) => {
    if (!stats[i]) return;
    const from = 0;
    const to   = stats[i].target;
    const isDecimal = stats[i].decimal;
    const suffix    = stats[i].suffix;

    setTimeout(() => {
      const startTime = performance.now();
      const duration  = 1600;

      function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value    = from + (to - from) * easeOutCubic(progress);
        el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value)) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, 400 + i * 200);
  });
}

/* ================================================================
   KEYBOARD NAVIGATION ACCESSIBILITY
================================================================ */
// Trap focus in open mobile nav
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }
});

/* ================================================================
   INIT — run after DOM is ready
================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  animateHeroStats();
});
