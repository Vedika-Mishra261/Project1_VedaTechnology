/**
 * Novacore Labs - Main Script
 * Handles navigation, scroll effects, FAQ accordion,
 * form validation, counters, and reveal animations.
 */

document.addEventListener('DOMContentLoaded', function () {
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');
  var navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  var backToTop = document.getElementById('back-to-top');
  var contactForm = document.getElementById('contact-form');
  var yearEl = document.getElementById('current-year');
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* Mobile navigation */
  function openMenu() {
    navMenu.classList.add('open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    document.addEventListener('click', function (e) {
      if (!navMenu.classList.contains('open')) return;
      var clickedInside = navMenu.contains(e.target) || navToggle.contains(e.target);
      if (!clickedInside) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) {
        closeMenu();
      }
    });
  }

  /* Smooth scrolling with header offset */
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(targetId) {
    var target = document.querySelector(targetId);
    if (!target) return;
    var top = target.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
    window.scrollTo({
      top: top,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        smoothScrollTo(href);
        history.pushState(null, '', href);
      }
    });
  });

  /* Header scroll state & back-to-top visibility */
  function handleScroll() {
    var scrollY = window.pageYOffset;

    if (header) {
      if (scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    if (backToTop) {
      if (scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* Back to top */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* Active nav link on scroll */
  var sections = document.querySelectorAll('section[id]');

  function updateActiveLink() {
    var scrollPos = window.pageYOffset + getHeaderOffset() + 80;
    var currentId = '';

    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + currentId) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* FAQ Accordion */
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    var button = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');
    if (!button || !answer) return;

    button.addEventListener('click', function () {
      var isActive = item.classList.contains('active');

      // Close all other items
      faqItems.forEach(function (otherItem) {
        var otherBtn = otherItem.querySelector('.faq-question');
        var otherAnswer = otherItem.querySelector('.faq-answer');
        otherItem.classList.remove('active');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAnswer) otherAnswer.style.maxHeight = null;
      });

      // Toggle current
      if (!isActive) {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // Recalculate open FAQ height on resize
  window.addEventListener('resize', function () {
    var activeItem = document.querySelector('.faq-item.active .faq-answer');
    if (activeItem) {
      activeItem.style.maxHeight = activeItem.scrollHeight + 'px';
    }
  });

  /* Scroll reveal animations */
  var revealElements = document.querySelectorAll('.reveal');

  function revealOnLoad() {
    revealElements.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        el.classList.add('visible');
      }
    });
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
    // Fallback for elements already in view
    revealOnLoad();
  }

  /* Animated counters */
  var counters = document.querySelectorAll('.stat-number[data-target]');
  var countersDone = false;

  function animateCounters() {
    if (countersDone) return;
    countersDone = true;
    counters.forEach(function (counter) {
      var target = parseInt(counter.getAttribute('data-target'), 10);
      if (prefersReducedMotion) {
        counter.textContent = target;
        return;
      }
      var duration = 1800;
      var start = 0;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        // ease out
        var eased = 1 - Math.pow(1 - progress, 3);
        var value = Math.floor(eased * (target - start) + start);
        counter.textContent = value;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          counter.textContent = target;
        }
      }
      window.requestAnimationFrame(step);
    });
  }

  var statsContainer = document.querySelector('.hero-stats');
  if (statsContainer) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      animateCounters();
    } else {
      var counterObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counterObserver.observe(statsContainer);
    }
  }

  /* Pre-fill subject when clicking program/track interest links */
  var interestLinks = document.querySelectorAll('[data-interest]');
  var subjectInput = document.getElementById('subject');
  var messageInput = document.getElementById('message');

  interestLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var interest = this.getAttribute('data-interest');
      if (subjectInput && interest) {
        subjectInput.value = interest;
        // If message is empty, add a helpful starter
        if (messageInput && messageInput.value.trim() === '') {
          messageInput.value = 'Hello Novacore Labs team,\n\nI am interested in learning more about the ' + interest + '. Please share the details.\n\nThank you.';
        }
        clearError(subjectInput);
      }
    });
  });

  /* Contact form validation */
  function getErrorEl(input) {
    var id = input.id;
    return document.getElementById('error-' + id);
  }

  function showError(input, message) {
    var errorEl = getErrorEl(input);
    input.classList.add('error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(input) {
    var errorEl = getErrorEl(input);
    input.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateField(input) {
    var value = input.value.trim();
    var name = input.name;

    if (name === 'name') {
      if (!value) { showError(input, 'Please enter your full name.'); return false; }
      if (value.length < 2) { showError(input, 'Name is too short.'); return false; }
    }

    if (name === 'email') {
      if (!value) { showError(input, 'Please enter your email address.'); return false; }
      if (!isValidEmail(value)) { showError(input, 'Please enter a valid email address.'); return false; }
    }

    if (name === 'subject') {
      if (!value) { showError(input, 'Please enter a subject.'); return false; }
      if (value.length < 3) { showError(input, 'Subject is too short.'); return false; }
    }

    if (name === 'message') {
      if (!value) { showError(input, 'Please enter your message.'); return false; }
      if (value.length < 10) { showError(input, 'Please provide a bit more detail (at least 10 characters).'); return false; }
    }

    clearError(input);
    return true;
  }

  if (contactForm) {
    var formInputs = contactForm.querySelectorAll('input, textarea');

    formInputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(input);
      });
      input.addEventListener('input', function () {
        if (input.classList.contains('error')) {
          validateField(input);
        }
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var isValid = true;
      var status = document.getElementById('form-status');

      formInputs.forEach(function (input) {
        var fieldValid = validateField(input);
        if (!fieldValid) isValid = false;
      });

      if (!isValid) {
        if (status) {
          status.className = 'form-status error-msg';
          status.textContent = 'Please fix the highlighted fields and try again.';
        }
        var firstError = contactForm.querySelector('.error');
        if (firstError) firstError.focus();
        return;
      }

      // Simulated submission (no backend)
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      window.setTimeout(function () {
        if (status) {
          status.className = 'form-status success';
          status.textContent = 'Thank you! Your message has been received (demo). This is a sample form with no backend connected.';
        }
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message';
        }
      }, 700);
    });
  }
});
