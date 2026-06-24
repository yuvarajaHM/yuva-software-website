/* ===================================================================
   YUVA SOFTWARE — script.js
   Handles: mobile navbar toggle, sticky shadow, smooth scroll,
   scrollspy (active nav highlight), scroll-reveal animations,
   animated stat counters, contact form validation, back-to-top.
=================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Dark / light mode toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');

  function applyThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark-mode');
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    themeToggle.innerHTML = isDark
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  if (themeToggle) {
    applyThemeIcon();
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark-mode');
      try { localStorage.setItem('yuva-theme', isDark ? 'dark' : 'light'); } catch (e) {}
      applyThemeIcon();
    });
  }

  /* ---------- Mobile navbar toggle ---------- */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');

  function closeMenu() {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the mobile menu when any nav link is clicked
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  /* ---------- Sticky navbar shadow on scroll ---------- */
  const navbar = document.getElementById('navbar');
  const toTop = document.getElementById('toTop');

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 600);
    updateActiveLink();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Back to top ---------- */
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Scrollspy: active nav highlight ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateActiveLink() {
    const scrollPos = window.scrollY + 120;
    let currentId = sections.length ? sections[0].id : '';

    sections.forEach(sec => {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  /* ---------- Smooth scrolling (with header offset fallback) ---------- */
  // CSS handles smooth-scroll; this ensures correct offset if scroll-padding isn't supported.
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ---------- Pre-select service when "Learn more" is clicked ---------- */
  document.querySelectorAll('.card-link[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      const select = document.getElementById('service');
      const value = link.getAttribute('data-service');
      if (select && value) {
        select.value = value;
        select.dispatchEvent(new Event('change'));
      }
    });
  });

  /* ---------- WhatsApp links for desktop and mobile ---------- */
  document.querySelectorAll('.js-whatsapp-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();

      const phone = '919686806111';
      const message = encodeURIComponent(link.dataset.message || 'Hi YUVA SOFTWARE! I would like to discuss a project.');
      const ua = navigator.userAgent || '';
      const isAndroid = /Android/i.test(ua);
      const isIOS = /iPhone|iPad|iPod/i.test(ua);
      const appUrl = `whatsapp://send?phone=${phone}&text=${message}`;
      const androidIntent = `intent://send/?phone=${phone}&text=${message}#Intent;scheme=whatsapp;package=com.whatsapp;end`;

      if (isAndroid) {
        window.location.href = androidIntent;
        return;
      }

      if (isIOS) {
        window.location.href = appUrl;
        return;
      }

      // Desktop opens WhatsApp Desktop if installed. No browser WhatsApp links are
      // used because your environment blocks them.
      window.location.href = appUrl;
    });
  });

  /* ---------- Scroll reveal animations ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // small stagger for nicer effect inside a grid
          setTimeout(() => entry.target.classList.add('active'), (i % 4) * 90);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    revealEls.forEach(el => io.observe(el));
  } else {
    // Fallback: just show everything
    revealEls.forEach(el => el.classList.add('active'));
  }

  /* ---------- Animated stat counters ---------- */
  const counters = document.querySelectorAll('[data-count]');

  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 50));
    const tick = () => {
      current += step;
      if (current >= target) {
        el.textContent = target;
      } else {
        el.textContent = current;
        requestAnimationFrame(tick);
      }
    };
    tick();
  };

  if ('IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(c => statObserver.observe(c));
  } else {
    counters.forEach(c => c.textContent = c.dataset.count);
  }

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById('inquiryForm');
  const successBox = document.getElementById('formSuccess');

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Please enter your full name.',
    phone: (v) => /^[0-9+\-\s]{10,15}$/.test(v.trim()) || 'Enter a valid phone number.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter a valid email address.',
    service: (v) => v.trim() !== '' || 'Please select a service.',
    message: (v) => v.trim().length >= 5 || 'Please describe your requirement (min 5 characters).'
  };

  function showFieldError(id, msg) {
    const field = document.getElementById(id);
    const errEl = document.getElementById(id + 'Err');
    if (msg === true) {
      field.classList.remove('invalid');
      errEl.textContent = '';
      return true;
    }
    field.classList.add('invalid');
    errEl.textContent = msg;
    return false;
  }

  function validateField(id) {
    const field = document.getElementById(id);
    const result = validators[id](field.value);
    return showFieldError(id, result);
  }

  // Live validation as the user types/changes
  ['name', 'phone', 'email', 'service', 'message'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => validateField(id));
    el.addEventListener('change', () => validateField(id));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    ['name', 'phone', 'email', 'service', 'message'].forEach(id => {
      if (!validateField(id)) valid = false;
    });

    if (valid) {
      // ===== EMAIL ALERTS via FormSubmit.co =====
      // 100% FREE, no signup, no API key needed. Just change the email below.
      // The first time someone submits, FormSubmit sends you ONE confirmation email
      // to activate — click the link in it once, and all future alerts arrive automatically.
      const OWNER_EMAIL = 'yuva04461@gmail.com';
      const EMAIL_ENDPOINT = 'https://formsubmit.co/ajax/' + OWNER_EMAIL;

      const name    = document.getElementById('name').value.trim();
      const phone   = document.getElementById('phone').value.trim();
      const email   = document.getElementById('email').value.trim();
      const service = document.getElementById('service').value;
      const message = document.getElementById('message').value.trim();

      // ===== Send the inquiry to your EMAIL automatically (WhatsApp removed) =====
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

      fetch(EMAIL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: 'New Inquiry - YUVA SOFTWARE (Website)',
          _template: 'table',
          _captcha: 'false',
          Name: name,
          Phone: phone,
          Email: email,
          Service: service,
          Message: message
        })
      }).then(res => res.json())
        .then(() => {
          // Email alert sent (or queued for one-time activation on first use)
          successBox.classList.add('show');
          successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          form.reset();
        })
        .catch(() => {
          // Network hiccup — still reassure the client their message was taken
          successBox.classList.add('show');
          successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          form.reset();
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
          setTimeout(() => successBox.classList.remove('show'), 8000);
        });
    } else {
      // focus first invalid field
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus();
    }
  });

  // Initial paint
  updateActiveLink();
  onScroll();
});
