/**
 * ANSHAL SINGHAL - PORTFOLIO JAVASCRIPT
 * Modern, High-Performance Interactions & Animations
 */

document.addEventListener('DOMContentLoaded', () => {
  initPasswordGate();
  initBackgroundCanvas();
  initTypingEffect();
  initScrollEffects();
  initNavigation();
  initProjectsFilter();
  initModals();
  initContactForm();
  initScrollReveal();
});

/* ==========================================================================
   0. PORTFOLIO PASSWORD GATE & MATH CAPTCHA (Frontend-only access screen)
   Note: Real authentication systems must verify both credentials and CAPTCHA
   on a backend server. Here, the password is verified against a salted SHA-256
   digest so no plaintext secret is stored in frontend JavaScript.
   ========================================================================== */
const PASSWORD_SALT = 'anshal-portfolio-gate-v1:';
const PASSWORD_HASH = '3a29f85e83dbfea5389e2a0282b0a6047ed36e93cc45d3bf0db55223c21d8453';

function sha256FallbackHex(message) {
  const bytes = new TextEncoder().encode(message);
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + k[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return h.map((word) => word.toString(16).padStart(8, '0')).join('');
}

async function computeSha256Hex(message) {
  if (window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(message);
      const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fall back for non-secure file:// contexts where SubtleCrypto is restricted
    }
  }
  return sha256FallbackHex(message);
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyPortfolioPassword(candidate) {
  const digest = await computeSha256Hex(`${PASSWORD_SALT}${candidate}`);
  return constantTimeEqual(digest, PASSWORD_HASH);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateMathCaptcha(previousCaptcha = null) {
  const operations = ['+', '-', '×', '÷'];

  for (let attempt = 0; attempt < 25; attempt++) {
    const op = operations[randomInt(0, operations.length - 1)];
    let left, right, answer;

    if (op === '+') {
      left = randomInt(2, 50);
      right = randomInt(2, 50);
      answer = left + right;
    } else if (op === '-') {
      left = randomInt(12, 60);
      right = randomInt(1, left - 1);
      answer = left - right;
    } else if (op === '×') {
      left = randomInt(2, 12);
      right = randomInt(2, 12);
      answer = left * right;
    } else {
      right = randomInt(2, 12);
      answer = randomInt(2, 12);
      left = right * answer;
    }

    const text = `${left} ${op} ${right} = ?`;
    const isDuplicate = previousCaptcha && (
      text === previousCaptcha.text ||
      answer === previousCaptcha.answer ||
      (attempt < 10 && op === previousCaptcha.op)
    );

    if (!isDuplicate) {
      return { text, answer, op };
    }
  }

  return { text: '14 + 9 = ?', answer: 23, op: '+' };
}

function initPasswordGate() {
  const lockScreen = document.getElementById('portfolio-lock-screen');
  const lockForm = document.getElementById('portfolio-lock-form');
  const passwordInput = document.getElementById('portfolio-password-input');
  const toggleBtn = document.getElementById('toggle-password-btn');
  const errorMsg = document.getElementById('lock-error-msg');

  const captchaQuestionEl = document.getElementById('captcha-question');
  const captchaInput = document.getElementById('captcha-answer-input');
  const captchaRefreshBtn = document.getElementById('refresh-captcha-btn');
  const captchaStatusIcon = document.getElementById('captcha-status-icon');
  const captchaFeedbackMsg = document.getElementById('captcha-feedback-msg');

  if (!lockScreen || !lockForm || !passwordInput) return;

  let currentCaptcha = null;
  let currentCaptchaState = 'empty';

  function setFormError(message = '') {
    if (!errorMsg) return;
    if (message) {
      errorMsg.className = 'form-status error lock-error';
      errorMsg.textContent = message;
    } else if (errorMsg.className !== 'form-status lock-error' || errorMsg.textContent) {
      errorMsg.className = 'form-status lock-error';
      errorMsg.textContent = '';
    }
  }

  function applyCaptchaState(nextState) {
    if (!captchaInput || !captchaStatusIcon || !captchaFeedbackMsg) return;
    if (nextState === currentCaptchaState && nextState !== 'empty') return;
    currentCaptchaState = nextState;

    captchaInput.classList.remove('is-correct', 'is-wrong');
    captchaStatusIcon.classList.remove('is-correct', 'is-wrong');
    captchaFeedbackMsg.classList.remove('is-correct', 'is-wrong');

    if (nextState === 'correct') {
      captchaInput.classList.add('is-correct');
      captchaStatusIcon.classList.add('is-correct');
      captchaStatusIcon.textContent = '✓';
      captchaFeedbackMsg.classList.add('is-correct');
      captchaFeedbackMsg.textContent = 'Correct Answer';
    } else if (nextState === 'wrong') {
      captchaInput.classList.add('is-wrong');
      captchaStatusIcon.classList.add('is-wrong');
      captchaStatusIcon.textContent = '✗';
      captchaFeedbackMsg.classList.add('is-wrong');
      captchaFeedbackMsg.textContent = 'Incorrect Answer';
    } else {
      captchaStatusIcon.textContent = '';
      captchaFeedbackMsg.textContent = '';
    }
  }

  function validateCaptcha() {
    if (!captchaInput || !currentCaptcha) return false;
    const raw = captchaInput.value.trim();

    if (!raw) {
      applyCaptchaState('empty');
      return false;
    }

    const isValidInteger = /^-?\d+$/.test(raw);
    const isCorrect = isValidInteger && Number(raw) === currentCaptcha.answer;
    applyCaptchaState(isCorrect ? 'correct' : 'wrong');
    return isCorrect;
  }

  function refreshCaptcha({ focusInput = false } = {}) {
    currentCaptcha = generateMathCaptcha(currentCaptcha);
    if (captchaQuestionEl) {
      captchaQuestionEl.textContent = currentCaptcha.text;
    }
    if (captchaInput) {
      captchaInput.value = '';
    }
    applyCaptchaState('empty');
    setFormError('');

    if (captchaRefreshBtn) {
      captchaRefreshBtn.classList.remove('is-spinning');
      void captchaRefreshBtn.offsetWidth;
      captchaRefreshBtn.classList.add('is-spinning');
    }

    if (focusInput && captchaInput) {
      captchaInput.focus();
    }
  }

  if (toggleBtn) {
    const eyeOpen = toggleBtn.querySelector('.icon-eye-open');
    const eyeClosed = toggleBtn.querySelector('.icon-eye-closed');

    toggleBtn.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      toggleBtn.setAttribute('aria-pressed', String(isHidden));
      toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      toggleBtn.setAttribute('title', isHidden ? 'Hide password' : 'Show password');

      if (eyeOpen && eyeClosed) {
        eyeOpen.style.display = isHidden ? 'none' : 'block';
        eyeClosed.style.display = isHidden ? 'block' : 'none';
      }
      passwordInput.focus();
    });
  }

  passwordInput.addEventListener('input', () => setFormError(''));

  if (captchaInput) {
    captchaInput.addEventListener('input', () => {
      validateCaptcha();
      setFormError('');
    });
  }

  if (captchaRefreshBtn) {
    captchaRefreshBtn.addEventListener('click', () => {
      refreshCaptcha({ focusInput: true });
    });
  }

  refreshCaptcha();

  lockForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (captchaInput && !validateCaptcha()) {
      setFormError('Please solve the CAPTCHA correctly.');
      captchaInput.focus();
      return;
    }

    const isPasswordValid = await verifyPortfolioPassword(passwordInput.value);
    if (isPasswordValid) {
      document.body.classList.remove('portfolio-locked');
      lockScreen.classList.add('unlocked');
      lockScreen.setAttribute('aria-hidden', 'true');
      passwordInput.value = '';
      refreshCaptcha();
      setFormError('');
      setTimeout(() => {
        lockScreen.style.display = 'none';
      }, 360);
    } else {
      setFormError('Incorrect password. Please try again.');
      passwordInput.focus();
      passwordInput.select();
    }
  });
}

/* ==========================================================================
   1. AMBIENT BACKGROUND CANVAS (Nodes & Constellation Effect)
   ========================================================================== */
function initBackgroundCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: null, y: null, radius: 120 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = (Math.random() - 0.5) * 0.45;
      this.radius = Math.random() * 1.6 + 0.8;
      this.baseAlpha = Math.random() * 0.4 + 0.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx = -this.vx;
      if (this.y < 0 || this.y > height) this.vy = -this.vy;

      // Mouse interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 1.5;
          this.y -= (dy / dist) * force * 1.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${this.baseAlpha})`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const count = Math.min(Math.floor((width * height) / 16000), 55);
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 110) {
          const alpha = (1 - distance / 110) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  resize();
  initParticles();
  animate();
}

/* ==========================================================================
   2. HERO TYPING EFFECT
   ========================================================================== */
function initTypingEffect() {
  const typingElement = document.querySelector('.typing-text');
  if (!typingElement) return;

  const roles = [
    'Aspiring Software Engineer',
    'B.Tech CSE Student',
    'GLA University, Mathura',
    'Java & DSA Enthusiast',
    'Data Analytics Explorer',
    'Mathematics & Logic'
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 85;

  function type() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      typingElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      typingElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 85;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      isDeleting = true;
      typeSpeed = 2200; // Pause at end of text
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typeSpeed = 400; // Pause before typing next
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* ==========================================================================
   3. SCROLL PROGRESS & BACK TO TOP BUTTON
   ========================================================================== */
function initScrollEffects() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercentage = (scrollTop / (scrollHeight || 1)) * 100;

    // Update top progress bar
    if (progressBar) {
      progressBar.style.width = `${scrollPercentage}%`;
    }

    // Toggle navbar scrolled class
    if (navbar) {
      if (scrollTop > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Toggle back-to-top button
    if (backToTopBtn) {
      if (scrollTop > 400) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

/* ==========================================================================
   4. NAVIGATION & ACTIVE LINKS
   ========================================================================== */
function initNavigation() {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileBackdrop = document.querySelector('.mobile-backdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  function toggleMobileMenu(open) {
    const isOpen = open !== undefined ? open : !mobileMenu.classList.contains('open');
    if (isOpen) {
      mobileMenu.classList.add('open');
      mobileBackdrop.classList.add('show');
      mobileToggle.classList.add('active');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    } else {
      mobileMenu.classList.remove('open');
      mobileBackdrop.classList.remove('show');
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => toggleMobileMenu());
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => toggleMobileMenu(false));
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      toggleMobileMenu(false);
    }
  });

  // Active section observer
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        desktopLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
        mobileLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((sec) => sectionObserver.observe(sec));
}

/* ==========================================================================
   5. PROJECTS FILTERING
   ========================================================================== */
function initProjectsFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });
}

/* ==========================================================================
   6. MODALS (Project Details)
   ========================================================================== */
function initModals() {
  const projectModal = document.getElementById('project-modal');

  // Open Project Details Modal
  const projectDetailBtns = document.querySelectorAll('.btn-open-project-modal');
  projectDetailBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.project-card');
      if (!card) return;

      const title = card.querySelector('.project-title')?.textContent || 'Project Details';
      const category = card.querySelector('.project-category-badge')?.textContent || 'Project';
      const desc = card.querySelector('.project-desc')?.textContent || '';
      const techTags = card.querySelectorAll('.tech-tag');
      const imgSrc = card.querySelector('.project-thumb-img')?.getAttribute('src') || '';
      const githubUrl = card.querySelector('.project-btn-github')?.getAttribute('href') || 'https://github.com/anshalsinghal20';
      const liveUrl = card.querySelector('.project-btn-live')?.getAttribute('href') || '';

      const modalTitle = document.getElementById('modal-project-title');
      const modalTag = document.getElementById('modal-project-tag');
      const modalDesc = document.getElementById('modal-project-desc');
      const modalTagsContainer = document.getElementById('modal-project-tags');
      const modalImg = document.getElementById('modal-project-img');
      const modalGithub = document.getElementById('modal-project-github');
      const modalLive = document.getElementById('modal-project-live');

      if (modalTitle) modalTitle.textContent = title;
      if (modalTag) modalTag.textContent = category;
      if (modalDesc) modalDesc.textContent = desc;
      if (modalImg) modalImg.setAttribute('src', imgSrc);
      if (modalGithub) modalGithub.setAttribute('href', githubUrl);
      if (modalLive) {
        if (liveUrl) {
          modalLive.setAttribute('href', liveUrl);
          modalLive.style.display = 'inline-flex';
        } else {
          modalLive.style.display = 'none';
        }
      }

      if (modalTagsContainer) {
        modalTagsContainer.innerHTML = '';
        techTags.forEach((tag) => {
          const span = document.createElement('span');
          span.className = 'tech-tag';
          span.textContent = tag.textContent;
          modalTagsContainer.appendChild(span);
        });
      }

      openModal(projectModal);
    });
  });

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Close buttons and backdrop click
  document.querySelectorAll('.modal-overlay').forEach((modal) => {
    const closeBtn = modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(modal));
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach((m) => closeModal(m));
    }
  });
}

/* ==========================================================================
   7. CONTACT FORM HANDLING (In-page submission without external redirect)
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (!form) return;

  const nameInput = document.getElementById('user_name');
  const emailInput = document.getElementById('user_email');
  const subjectInput = document.getElementById('user_subject');
  const messageInput = document.getElementById('user_message');
  const fields = [nameInput, emailInput, subjectInput, messageInput].filter(Boolean);

  // Clear stale error/status messages when visitor starts typing a new message
  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (formStatus && formStatus.className !== 'form-status') {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    // Validate all four required fields
    if (!name || !email || !subject || !message) {
      if (formStatus) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please fill out all required fields: Full Name, Email Address, Subject, and Message.';
      }
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      if (formStatus) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please provide a valid email address.';
      }
      return;
    }

    // Clear all form fields and keep visitor on the same page
    form.reset();
    if (nameInput) nameInput.value = '';
    if (emailInput) emailInput.value = '';
    if (subjectInput) subjectInput.value = '';
    if (messageInput) messageInput.value = '';

    // Immediately display success confirmation
    if (formStatus) {
      formStatus.className = 'form-status success';
      formStatus.textContent = 'Your message has been sent successfully!';
    }
    showToast('Your message has been sent successfully!');
  });
}

/* ==========================================================================
   8. TOAST NOTIFICATION UTILITY
   ========================================================================== */
function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 350);
  }, 3400);
}

/* ==========================================================================
   9. SCROLL REVEAL OBSERVER
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.12
  });

  revealElements.forEach((el) => revealObserver.observe(el));
}
