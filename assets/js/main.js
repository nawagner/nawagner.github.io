/* =====================================================
   main.js — theme, mobile nav, card rendering
   ===================================================== */

// ── Theme ─────────────────────────────────────────────
const THEME_KEY = 'nw-theme';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = theme === 'light' ? '☀︎' : '☾';
  document.querySelectorAll('.js-theme-icon').forEach(el => el.textContent = icon);
  document.querySelectorAll('.js-theme-label').forEach(el => el.textContent = theme === 'light' ? 'Light mode' : 'Dark mode');
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const preferred = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(saved || preferred);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

// ── Mobile nav ────────────────────────────────────────
function initMobileNav() {
  const toggle = document.getElementById('mobileMenuToggle');
  const nav    = document.getElementById('mobileNav');
  const overlay = document.getElementById('mobileOverlay');
  if (!toggle || !nav) return;

  function open() {
    nav.classList.add('open');
    overlay.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    nav.classList.remove('open');
    overlay.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () =>
    nav.classList.contains('open') ? close() : open()
  );
  overlay.addEventListener('click', close);
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) close();
  });
}

// ── XSS helpers ───────────────────────────────────────
function esc(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Card renderer ─────────────────────────────────────
function cardHTML(item, type = 'project') {
  const title   = esc(item.title || '');
  const desc    = esc(item.description || '');
  const img     = item.image ? esc(item.image) : '';
  const tech    = (item.tech || item.topics || []).slice(0, 4);
  const liveUrl = item.liveUrl || '';
  const repoUrl = item.repoUrl || item.slidesUrl || '';
  const primaryUrl = liveUrl || repoUrl;

  const imgHTML = img
    ? `<div class="card-media">${primaryUrl ? `<a href="${esc(primaryUrl)}" target="_blank" rel="noopener" tabindex="-1">` : ''}
         <img src="${img}" alt="${title}" loading="lazy">
       ${primaryUrl ? '</a>' : ''}</div>`
    : '';

  const tagsHTML = tech.length
    ? `<ul class="card-tags">${tech.map(t => `<li class="card-tag">${esc(t)}</li>`).join('')}</ul>`
    : '';

  const linksHTML = [
    liveUrl ? `<a href="${esc(liveUrl)}" class="btn btn--ghost btn--sm" target="_blank" rel="noopener">${type === 'talk' ? 'Slides' : 'Live →'}</a>` : '',
    repoUrl && type !== 'talk' ? `<a href="${esc(repoUrl)}" class="btn btn--ghost btn--sm" target="_blank" rel="noopener">Repo</a>` : '',
    repoUrl && type === 'talk' ? `<a href="${esc(repoUrl)}" class="btn btn--ghost btn--sm" target="_blank" rel="noopener">Slides →</a>` : '',
  ].filter(Boolean).join('');

  return `
  <article class="card">
    ${imgHTML}
    <div class="card-body">
      <h3 class="card-title">${primaryUrl ? `<a href="${esc(primaryUrl)}" target="_blank" rel="noopener">${title}</a>` : title}</h3>
      <p class="card-desc">${desc}</p>
      ${tagsHTML}
      ${linksHTML ? `<div class="card-links">${linksHTML}</div>` : ''}
    </div>
  </article>`;
}

// ── Card loader (used by homepage) ────────────────────
async function loadCards({ mountId, src, limit, type = 'project' }) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  try {
    const res  = await fetch(src);
    const data = await res.json();
    const items = limit ? data.slice(0, limit) : data;
    mount.innerHTML = items.map(item => cardHTML(item, type)).join('');
  } catch (e) {
    mount.innerHTML = '<p style="color:var(--muted);font-size:.88rem">Could not load content.</p>';
  }
}

// ── Footer year ───────────────────────────────────────
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

// ── Active nav link ───────────────────────────────────
function initActiveNav() {
  const path = location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('a[data-nav]').forEach(a => {
    const href = a.getAttribute('href').replace(/\/$/, '') || '/';
    if (path.endsWith(href) || (href === '/' && (path === '' || path.endsWith('index.html')))) {
      a.setAttribute('aria-current', 'page');
    }
  });
}

// ── Boot ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initYear();
  initActiveNav();

  document.querySelectorAll('.js-theme-toggle').forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });

  // Homepage: load featured cards
  if (document.getElementById('featuredProjects')) {
    loadCards({ mountId: 'featuredProjects', src: 'assets/data/projects.json', limit: 3 });
  }
  if (document.getElementById('featuredTalks')) {
    loadCards({ mountId: 'featuredTalks', src: 'assets/data/talks.json', limit: 3, type: 'talk' });
  }
});
