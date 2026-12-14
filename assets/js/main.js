// ── Collapsible sections ──────────────────────────────────────────────────
document.querySelectorAll('.section-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const body = btn.closest('.section').querySelector('.section-body');
    const collapsed = body.classList.toggle('collapsed');
    btn.textContent = collapsed ? 'Expand' : 'Collapse';
  });
});

// ── Smooth-scroll nav links with offset compensation ─────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ── Active nav link on scroll ─────────────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a[href^="#"]');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.style.color = '');
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) active.style.color = 'var(--accent)';
    }
  });
}, { rootMargin: '-30% 0px -60% 0px' });

sections.forEach(s => observer.observe(s));

// ── Theme toggle ──────────────────────────────────────────────────────────
const themeBtn = document.getElementById('theme-toggle');
function applyThemeIcon() {
  if (!themeBtn) return;
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  themeBtn.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}
if (themeBtn) {
  applyThemeIcon();
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    applyThemeIcon();
  });
}

// ── Mobile menu ───────────────────────────────────────────────────────────
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-links');
if (navToggle && navMenu) {
  const setOpen = open => {
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  };
  navToggle.addEventListener('click', () => setOpen(!navMenu.classList.contains('open')));
  navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
}

// ── Back to top ───────────────────────────────────────────────────────────
const toTop = document.getElementById('to-top');
if (toTop) {
  window.addEventListener('scroll', () => toTop.classList.toggle('show', window.scrollY > 600), { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ── Home: numbers and top repositories from assets/contributions.json ─────
(function () {
  const statsEl = document.getElementById('home-stats');
  const reposEl = document.getElementById('home-repos');
  if (!statsEl && !reposEl) return;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  fetch('assets/contributions.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      if (statsEl) {
        const stat = (n, l) => '<div class="stat"><b>' + esc(n) + '</b><span>' + l + '</span></div>';
        statsEl.innerHTML = stat(d.merged + d.in_review, 'Pull requests') + stat(d.merged, 'Merged') +
                            stat(d.in_review, 'In review') + stat(d.repo_count, 'Repositories');
      }
      if (reposEl) {
        const top = (d.repos || []).slice().sort((a, b) => (b.merged + b.open) - (a.merged + a.open)).slice(0, 6);
        reposEl.innerHTML = top.map(r =>
          '<a class="card" href="https://github.com/' + esc(r.repo) + '" target="_blank" rel="noopener">' +
          '<div class="card-icon"><i class="fa-solid fa-code-pull-request"></i></div>' +
          '<div><div class="card-title">' + esc(r.repo) + '</div>' +
          '<div class="card-sub">' + esc(r.merged) + ' merged &middot; ' + esc(r.open) + ' in review</div></div></a>'
        ).join('');
      }
    })
    .catch(() => {
      if (statsEl) statsEl.remove();
      if (reposEl) reposEl.innerHTML = '<p class="card-sub">See <a href="contributions.html">all contributions</a>.</p>';
    });
})();

// ── CV viewer ─────────────────────────────────────────────────────────────
(function () {
  const dlg = document.getElementById('cv-dialog');
  const openBtn = document.getElementById('cv-open');
  if (!dlg || !openBtn || typeof dlg.showModal !== 'function') {
    if (openBtn) openBtn.addEventListener('click', () => window.open('assets/Basil_K_Aji_Resume.pdf', '_blank', 'noopener'));
    return;
  }
  const frame = document.getElementById('cv-frame');
  openBtn.addEventListener('click', () => {
    if (!frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src);
    dlg.showModal();
  });
  document.getElementById('cv-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
