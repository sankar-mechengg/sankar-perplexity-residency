// === THEME TOGGLE ===
(function() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);

  if (toggle) {
    updateToggleIcon();
    toggle.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      updateToggleIcon();
      // Reinit charts with new theme
      initCharts();
    });
  }

  function updateToggleIcon() {
    if (!toggle) return;
    toggle.innerHTML = theme === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
})();

// === PARTICLE BACKGROUND ===
(function() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((w * h) / 20000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark 
        ? `rgba(32, 178, 170, ${p.opacity * 0.3})` 
        : `rgba(32, 178, 170, ${p.opacity * 0.2})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = isDark
            ? `rgba(32, 178, 170, ${0.06 * (1 - dist / 120)})`
            : `rgba(32, 178, 170, ${0.04 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
})();

// === COUNTER ANIMATION ===
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const duration = 1500;
    const start = performance.now();
    
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
    }
    
    requestAnimationFrame(update);
  });
}

// Trigger counters when hero is visible
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      heroObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const heroSection = document.querySelector('.hero-stats');
if (heroSection) heroObserver.observe(heroSection);

// === SCROLL REVEAL ===
function initReveal() {
  const elements = document.querySelectorAll('.why-card, .contribution-card, .shipped-card, .system-card, .pillar, .alignment-row');
  elements.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => observer.observe(el));
}

initReveal();

// === SHIPPED FILTER ===
document.querySelectorAll('.shipped-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.shipped-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filter = btn.dataset.filter;
    document.querySelectorAll('.shipped-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// === CHARTS ===
let radarChartInstance = null;
let pubChartInstance = null;

function getChartColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    text: isDark ? '#e8e8e8' : '#1a1a1a',
    textMuted: isDark ? '#9a9a9a' : '#6b6b6b',
    grid: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
    primary: 'rgba(32, 178, 170, 0.3)',
    primaryBorder: '#20B2AA',
    secondary: 'rgba(139, 92, 246, 0.3)',
    secondaryBorder: '#8b5cf6',
  };
}

function initCharts() {
  const colors = getChartColors();

  // Radar Chart
  const radarCtx = document.getElementById('radarChart');
  if (radarCtx) {
    if (radarChartInstance) radarChartInstance.destroy();
    radarChartInstance = new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: [
          'Agentic AI\nArchitectures',
          'Multi-Agent\nOrchestration',
          'Implicit User\nModeling',
          'Semantic\nAnalysis / RAG',
          'Human-in-the-Loop\nDesign',
          'Prompt\nEngineering',
          'Research\nSynthesis',
          'Builder\nMindset'
        ],
        datasets: [
          {
            label: 'Sankar\'s Expertise',
            data: [95, 95, 90, 88, 92, 95, 85, 98],
            backgroundColor: colors.primary,
            borderColor: colors.primaryBorder,
            borderWidth: 2,
            pointBackgroundColor: colors.primaryBorder,
            pointRadius: 4,
          },
          {
            label: 'Perplexity\'s Needs',
            data: [90, 92, 85, 95, 80, 88, 95, 90],
            backgroundColor: colors.secondary,
            borderColor: colors.secondaryBorder,
            borderWidth: 2,
            pointBackgroundColor: colors.secondaryBorder,
            pointRadius: 4,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: colors.text, font: { size: 12, family: 'Inter' }, padding: 20 }
          }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { 
              stepSize: 20, 
              display: false 
            },
            grid: { color: colors.grid },
            pointLabels: { 
              color: colors.textMuted, 
              font: { size: 10, family: 'Inter' }
            },
            angleLines: { color: colors.grid }
          }
        }
      }
    });
  }

  // Publications Bar Chart
  const pubCtx = document.getElementById('pubChart');
  if (pubCtx) {
    if (pubChartInstance) pubChartInstance.destroy();
    pubChartInstance = new Chart(pubCtx, {
      type: 'bar',
      data: {
        labels: ['2023', '2024', '2025', '2026'],
        datasets: [
          {
            label: 'Publications',
            data: [4, 3, 6, 8],
            backgroundColor: 'rgba(32, 178, 170, 0.7)',
            borderColor: '#20B2AA',
            borderWidth: 1,
            borderRadius: 4,
            barPercentage: 0.5,
          },
          {
            label: 'IR Relevance Score',
            data: [60, 70, 85, 95],
            type: 'line',
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#8b5cf6',
            pointRadius: 5,
            yAxisID: 'y1',
            fill: true,
            tension: 0.4,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: colors.text, font: { size: 12, family: 'Inter' }, padding: 20 }
          }
        },
        scales: {
          x: {
            ticks: { color: colors.textMuted, font: { family: 'JetBrains Mono' } },
            grid: { display: false }
          },
          y: {
            position: 'left',
            title: { display: true, text: 'Publications', color: colors.textMuted, font: { size: 11 } },
            ticks: { color: colors.textMuted, stepSize: 2 },
            grid: { color: colors.grid }
          },
          y1: {
            position: 'right',
            title: { display: true, text: 'IR Relevance (%)', color: colors.textMuted, font: { size: 11 } },
            ticks: { color: colors.textMuted },
            grid: { display: false },
            min: 0,
            max: 100
          }
        }
      }
    });
  }
}

// Initialize charts after a short delay to ensure DOM is ready
setTimeout(initCharts, 300);

// === NAV SCROLL BEHAVIOR ===
let lastScroll = 0;
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;
  if (currentScroll > lastScroll && currentScroll > 100) {
    nav.style.transform = 'translateY(-100%)';
  } else {
    nav.style.transform = 'translateY(0)';
  }
  lastScroll = currentScroll;
}, { passive: true });

// === SMOOTH SCROLL FOR NAV LINKS ===
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
