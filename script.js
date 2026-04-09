/* =============================================
   SecureAware — script.js
   Handles: loader, canvas, scroll animations,
   tips, quiz logic, stat counters, navbar
   ============================================= */

/* =========================================
   1. LOADER
   ========================================= */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('fade-out');
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 2000);
});

/* =========================================
   2. NAVBAR SCROLL BEHAVIOR
   ========================================= */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* =========================================
   3. HAMBURGER / MOBILE NAV
   ========================================= */
const hamburger  = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobileNav');
let navOpen = false;

hamburger.addEventListener('click', () => {
  navOpen = !navOpen;
  mobileNav.classList.toggle('open', navOpen);
  // Animate hamburger icon
  const spans = hamburger.querySelectorAll('span');
  if (navOpen) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

function closeMobileNav() {
  navOpen = false;
  mobileNav.classList.remove('open');
  const spans = hamburger.querySelectorAll('span');
  spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
}

/* =========================================
   4. SMOOTH SCROLL
   ========================================= */
function smoothScroll(selector) {
  const target = document.querySelector(selector);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Nav links smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    smoothScroll(link.getAttribute('href'));
  });
});

/* =========================================
   5. HERO CANVAS — PARTICLE NETWORK
   ========================================= */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles, animId;

  const PARTICLE_COUNT    = 80;
  const CONNECTION_RADIUS = 140;
  const COLORS = ['rgba(0,212,255,', 'rgba(0,255,136,'];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticle() {
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      vx:   (Math.random() - 0.5) * 0.5,
      vy:   (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: Math.random() * 0.6 + 0.2,
    };
  }

  function initParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function drawParticle(p) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color + p.opacity + ')';
    ctx.fill();
  }

  function drawConnection(p1, p2, dist) {
    const opacity = (1 - dist / CONNECTION_RADIUS) * 0.3;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = `rgba(0,212,255,${opacity})`;
    ctx.lineWidth   = 0.6;
    ctx.stroke();
  }

  function update() {
    ctx.clearRect(0, 0, W, H);

    // Update positions
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      drawParticle(p);
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_RADIUS) {
          drawConnection(particles[i], particles[j], dist);
        }
      }
    }

    animId = requestAnimationFrame(update);
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    resize();
    update();
  });

  resize();
  initParticles();
  update();
})();

/* =========================================
   6. SCROLL REVEAL ANIMATIONS
   ========================================= */
const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Staggered delay for sibling elements
        const siblings = entry.target.parentElement.querySelectorAll(
          '.reveal-up, .reveal-left, .reveal-right'
        );
        const idx = Array.from(siblings).indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);

revealElements.forEach(el => revealObserver.observe(el));

/* =========================================
   7. STAT COUNTER ANIMATION
   ========================================= */
const statNums = document.querySelectorAll('.stat-num');

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

statNums.forEach(el => counterObserver.observe(el));

function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const step     = 16;
  const steps    = duration / step;
  let current    = 0;

  const timer = setInterval(() => {
    current += target / steps;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString();
  }, step);
}

/* =========================================
   8. TIPS SECTION — DYNAMIC RENDER & TOGGLE
   ========================================= */
const tipsData = [
  {
    icon: 'fa-lock',
    title: 'Use Strong, Unique Passwords',
    detail: 'Create passwords with at least 16 characters using a mix of uppercase, lowercase, numbers, and symbols. Never reuse passwords across different accounts. Use a password manager like Bitwarden or 1Password.',
  },
  {
    icon: 'fa-shield-halved',
    title: 'Enable Multi-Factor Authentication',
    detail: 'MFA adds a second verification layer so that even if your password is compromised, attackers cannot access your account. Use authenticator apps (not SMS) for the strongest protection.',
  },
  {
    icon: 'fa-arrow-up-from-bracket',
    title: 'Keep Software Updated',
    detail: 'Software updates often contain critical security patches. Enable automatic updates for your OS, browser, and applications. Outdated software is one of the most exploited attack vectors.',
  },
  {
    icon: 'fa-wifi',
    title: 'Beware of Public Wi-Fi',
    detail: 'Avoid accessing sensitive accounts on public Wi-Fi. If you must, use a reputable VPN to encrypt your traffic. Attackers can set up rogue hotspots to intercept your data via man-in-the-middle attacks.',
  },
  {
    icon: 'fa-database',
    title: 'Back Up Your Data Regularly',
    detail: 'Follow the 3-2-1 backup rule: 3 copies of your data, on 2 different media types, with 1 stored offsite or offline. This is your best defense against ransomware.',
  },
  {
    icon: 'fa-envelope',
    title: 'Think Before You Click',
    detail: 'Hover over links to inspect the URL before clicking. Be skeptical of unexpected emails, especially those with urgency, threats, or prize offers. When in doubt, go directly to the company\'s website.',
  },
  {
    icon: 'fa-user-shield',
    title: 'Use Principle of Least Privilege',
    detail: 'Only grant the minimum permissions needed to applications and users. Avoid using admin accounts for daily tasks. This limits damage if an account is compromised.',
  },
  {
    icon: 'fa-magnifying-glass',
    title: 'Monitor Your Digital Footprint',
    detail: 'Regularly check HaveIBeenPwned.com for breached credentials. Set up Google Alerts for your name. Review your social media privacy settings periodically to limit what attackers can learn about you.',
  },
];

function renderTips() {
  const grid = document.getElementById('tipsGrid');
  grid.innerHTML = tipsData.map((tip, i) => `
    <div class="tip-card reveal-up" data-tip="${i}">
      <div class="tip-number">TIP ${String(i + 1).padStart(2, '0')}</div>
      <div class="tip-card-top">
        <div class="tip-icon"><i class="fa ${tip.icon}"></i></div>
        <span class="tip-title">${tip.title}</span>
        <div class="tip-toggle"><i class="fa fa-plus"></i></div>
      </div>
      <div class="tip-detail">${tip.detail}</div>
    </div>
  `).join('');

  // Re-observe new elements
  document.querySelectorAll('.tip-card').forEach(card => {
    revealObserver.observe(card);

    card.addEventListener('click', () => {
      const isOpen = card.classList.contains('open');
      // Close all
      document.querySelectorAll('.tip-card.open').forEach(c => c.classList.remove('open'));
      // Toggle clicked
      if (!isOpen) card.classList.add('open');
    });
  });
}

renderTips();

/* =========================================
   9. PHISHING QUIZ MODULE
   ========================================= */
const quizQuestions = [
  {
    from:    'security-alert@paypa1-verification.com',
    subject: '⚠️ Your account has been limited — Action Required',
    body:    'Dear Valued Customer,<br><br>We have detected unusual activity on your PayPal account. Your account access has been <strong>temporarily limited</strong>. To restore full access, please verify your identity immediately by clicking the button below.<br><br>Failure to verify within 24 hours will result in permanent account suspension.',
    link:    'http://paypa1-verification.com/secure/verify?token=a9f3k2m',
    answer:  'phishing',
    feedback: {
      correct: 'Correct! This is a phishing email. Key red flags: misspelled domain "paypa1" (using the number 1 instead of letter l), artificial urgency ("24 hours"), and the suspicious verification link pointing to a lookalike domain.',
      wrong:   'This IS a phishing email. Spot the red flags: "paypa1" uses a "1" instead of "l", the sender domain is not paypal.com, the link goes to a fake site, and the extreme urgency is a classic manipulation tactic.',
    },
  },
  {
    from:    'noreply@github.com',
    subject: 'Your pull request #4821 has been merged',
    body:    'Hi there,<br><br><strong>Pull request #4821</strong> was successfully merged into <code>main</code> by @codereviewer.<br><br>Changes include: updated authentication middleware and improved error handling in the login flow. You can view the full diff and discussion in the repository.',
    link:    'https://github.com/your-org/repo/pull/4821',
    answer:  'safe',
    feedback: {
      correct: 'Correct! This is a legitimate email. The sender is @github.com (not a lookalike), the link points to the real github.com domain, there is no urgency or threat, and the content is relevant and expected.',
      wrong:   'This is actually a safe email. It comes from the legitimate github.com domain, contains no suspicious links, uses no fear or urgency tactics, and relates to an expected developer workflow action.',
    },
  },
  {
    from:    'IT-Support@your-cornpany.com',
    subject: 'Mandatory: Update Your VPN Credentials By End of Day',
    body:    'Hello Employee,<br><br>Our IT department is rolling out a <strong>mandatory security update</strong> to all VPN systems. You must update your credentials through our secure portal by end of business today or you will lose remote access.<br><br>Please enter your current username and password on the portal to complete the transition.',
    link:    'http://vpn-portal.your-cornpany.com/credential-update',
    answer:  'phishing',
    feedback: {
      correct: 'Great catch! Multiple red flags: "cornpany" is misspelled (corN instead of comP), legitimate IT departments never ask for existing credentials to "update" them, the extreme deadline creates panic, and the link uses the same misspelled domain.',
      wrong:   'This IS phishing. Notice "cornpany" vs "company", the suspicious credential-harvesting request (real IT never asks for your current password), and the fake urgency. Classic corporate impersonation attack.',
    },
  },
  {
    from:    'orders@amazon.com',
    subject: 'Your order #114-7832651-0192847 has shipped',
    body:    'Hello,<br><br>Your order has shipped and is on its way!<br><br><strong>Amazon Basics USB-C Cable (2-Pack)</strong><br>Estimated delivery: Tomorrow by 8 PM<br><br>Your package is being handled by UPS. You can track your shipment using your Amazon account.',
    link:    'https://www.amazon.com/gp/your-account/order-history',
    answer:  'safe',
    feedback: {
      correct: 'Correct! This is a legitimate shipping notification. The sender is @amazon.com, the link goes to amazon.com, there is no urgency or threat, no requests for credentials, and the content is a routine order update.',
      wrong:   'This is actually a safe email! The domain is legitimately amazon.com, the link points to the real Amazon order page, there are no credential requests, and the tone is informational — not threatening.',
    },
  },
  {
    from:    'admin@microsoft-account-alert.net',
    subject: 'URGENT: Suspicious sign-in to your Microsoft account from Russia',
    body:    'Microsoft Security Alert<br><br>We detected a <strong>sign-in attempt from Moscow, Russia</strong> at 03:14 AM. If this wasn\'t you, your account may be compromised.<br><br>Click below immediately to lock your account and reset credentials. <strong>You have 30 minutes before auto-lockout proceeds.</strong>',
    link:    'http://microsoft-account-alert.net/security/lock?id=ms991234',
    answer:  'phishing',
    feedback: {
      correct: 'Excellent! Obvious phishing. Microsoft emails come from @microsoft.com, never from "microsoft-account-alert.net". The extreme 30-minute countdown is a pressure tactic, and the link domain is clearly fake. Legitimate alerts direct you to account.microsoft.com.',
      wrong:   'This is definitely phishing! Microsoft\'s real domain is microsoft.com, not "microsoft-account-alert.net". The extreme time pressure (30 minutes!), foreign login scare, and fake domain are textbook social engineering techniques.',
    },
  },
];

let currentQuestion = 0;
let score           = 0;
let answered        = false;

// DOM refs
const quizStart     = document.getElementById('quizStart');
const quizActive    = document.getElementById('quizActive');
const quizResults   = document.getElementById('quizResults');
const startQuizBtn  = document.getElementById('startQuizBtn');
const safeBtn       = document.getElementById('safeBtn');
const phishBtn      = document.getElementById('phishBtn');
const nextBtn       = document.getElementById('nextBtn');
const retakeBtn     = document.getElementById('retakeBtn');

startQuizBtn.addEventListener('click', startQuiz);
safeBtn.addEventListener('click', ()  => submitAnswer('safe'));
phishBtn.addEventListener('click', () => submitAnswer('phishing'));
nextBtn.addEventListener('click', nextQuestion);
retakeBtn.addEventListener('click', resetQuiz);

function startQuiz() {
  currentQuestion = 0;
  score           = 0;
  answered        = false;

  quizStart.classList.add('hidden');
  quizActive.classList.remove('hidden');
  quizResults.classList.add('hidden');

  loadQuestion();
}

function loadQuestion() {
  if (currentQuestion >= quizQuestions.length) {
    showResults();
    return;
  }

  answered = false;
  const q  = quizQuestions[currentQuestion];

  // Update progress
  const pct = (currentQuestion / quizQuestions.length) * 100;
  document.getElementById('quizProgressFill').style.width = pct + '%';
  document.getElementById('quizQuestionNum').textContent  = `Question ${currentQuestion + 1} / ${quizQuestions.length}`;
  document.getElementById('quizScore').textContent        = `Score: ${score}`;

  // Populate email
  document.getElementById('emailFrom').textContent    = q.from;
  document.getElementById('emailSubject').textContent = q.subject;
  document.getElementById('emailBody').innerHTML      = q.body;

  const linkEl = document.getElementById('emailLink');
  if (q.link) {
    linkEl.textContent  = '🔗 ' + q.link;
    linkEl.className    = 'email-link-preview has-link';
  } else {
    linkEl.textContent = '';
    linkEl.className   = 'email-link-preview';
  }

  // Reset buttons & feedback
  safeBtn.disabled  = false;
  phishBtn.disabled = false;
  safeBtn.style.borderColor  = '';
  safeBtn.style.color        = '';
  phishBtn.style.borderColor = '';
  phishBtn.style.color       = '';

  const feedback = document.getElementById('quizFeedback');
  feedback.classList.add('hidden');
  feedback.className = 'quiz-feedback hidden';

  // Animate email in
  const mockup = document.getElementById('emailMockup');
  mockup.style.opacity   = '0';
  mockup.style.transform = 'translateY(15px)';
  requestAnimationFrame(() => {
    mockup.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    mockup.style.opacity    = '1';
    mockup.style.transform  = 'translateY(0)';
  });
}

function submitAnswer(choice) {
  if (answered) return;
  answered = true;

  const q       = quizQuestions[currentQuestion];
  const correct = choice === q.answer;

  if (correct) score++;

  // Visual feedback on buttons
  safeBtn.disabled  = true;
  phishBtn.disabled = true;

  const chosenBtn  = choice === 'safe' ? safeBtn : phishBtn;
  const color      = correct ? 'var(--neon-green)' : 'var(--neon-red)';
  chosenBtn.style.borderColor = color;
  chosenBtn.style.color       = color;

  // Show feedback panel
  const feedback     = document.getElementById('quizFeedback');
  const feedbackIcon = document.getElementById('feedbackIcon');
  const feedbackText = document.getElementById('feedbackText');

  feedback.classList.remove('hidden', 'correct', 'wrong');
  feedback.classList.add(correct ? 'correct' : 'wrong');

  feedbackIcon.textContent = correct ? '✅' : '❌';
  feedbackText.innerHTML   = `
    <strong>${correct ? 'Correct!' : 'Incorrect!'}</strong>
    ${correct ? q.feedback.correct : q.feedback.wrong}
  `;
}

function nextQuestion() {
  currentQuestion++;
  loadQuestion();
}

function showResults() {
  quizActive.classList.add('hidden');
  quizResults.classList.remove('hidden');

  const percentage = (score / quizQuestions.length) * 100;

  // Animate ring
  const circumference = 2 * Math.PI * 54; // r = 54
  const offset        = circumference - (percentage / 100) * circumference;
  setTimeout(() => {
    document.getElementById('scoreRing').style.strokeDashoffset = offset;
    // Color by score
    const ringColor = score >= 4 ? 'var(--neon-green)'
                    : score >= 3 ? 'var(--neon-blue)'
                    : 'var(--neon-red)';
    document.getElementById('scoreRing').style.stroke = ringColor;
  }, 100);

  document.getElementById('finalScore').textContent = score;

  // Result messages
  const titles = [
    'High Risk!', 'Stay Alert!', 'Getting There',
    'Well Aware', 'Cybersecurity Expert!'
  ];
  const messages = [
    'You\'re currently very vulnerable to phishing attacks. Review the threat cards and tips above to sharpen your detection skills.',
    'You caught some, but attackers may still fool you. Study the red flags: domain spoofing, urgency, and credential requests.',
    'Decent awareness! With more practice you\'ll be able to spot even sophisticated attacks. Keep learning.',
    'You\'re more aware than most people. A little more training and you\'ll be phishing-proof.',
    'Outstanding! You have excellent threat detection skills. Share your knowledge to help protect others around you.',
  ];

  document.getElementById('resultsTitle').textContent   = titles[score];
  document.getElementById('resultsMessage').textContent = messages[score];

  // Animate ring fill color based on performance
  if (score >= 4) {
    document.querySelector('.results-score-ring').style.setProperty('--ring-color', 'var(--neon-green)');
  }
}

function resetQuiz() {
  quizResults.classList.add('hidden');
  quizStart.classList.remove('hidden');
  // Reset ring
  document.getElementById('scoreRing').style.strokeDashoffset = 339;
}

/* =========================================
   10. THREAT CARDS — TOUCH SUPPORT
   (flip on tap for mobile)
   ========================================= */
document.querySelectorAll('.threat-card').forEach(card => {
  let flipped = false;
  card.addEventListener('touchend', (e) => {
    e.preventDefault();
    flipped = !flipped;
    card.querySelector('.threat-card-inner').style.transform =
      flipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
  });
});

/* =========================================
   11. ACTIVE NAV LINK HIGHLIGHTING
   ========================================= */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle('active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  },
  { rootMargin: '-50% 0px -50% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));
