/* projects.js — filtering and search for projects page */

async function initProjectsPage() {
  const mount   = document.getElementById('projectsGrid');
  const search  = document.getElementById('projectSearch');
  const tagWrap = document.getElementById('tagFilters');
  const count   = document.getElementById('resultsCount');
  if (!mount) return;

  let allProjects = [];
  let activeTag   = 'all';

  try {
    const res = await fetch('assets/data/projects.json');
    allProjects = await res.json();
  } catch {
    mount.innerHTML = '<p style="color:var(--muted)">Could not load projects.</p>';
    return;
  }

  // Build tag list from data
  const tags = ['all', ...new Set(allProjects.flatMap(p => p.tags || []))];
  if (tagWrap) {
    tagWrap.innerHTML = tags.map(t =>
      `<button class="filter-tag${t === 'all' ? ' active' : ''}" data-tag="${esc(t)}">${esc(t)}</button>`
    ).join('');

    tagWrap.addEventListener('click', e => {
      const btn = e.target.closest('.filter-tag');
      if (!btn) return;
      tagWrap.querySelectorAll('.filter-tag').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTag = btn.dataset.tag;
      render();
    });
  }

  if (search) {
    search.addEventListener('input', render);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function render() {
    const q = (search ? search.value : '').toLowerCase().trim();
    const filtered = allProjects.filter(p => {
      const matchTag = activeTag === 'all' || (p.tags || []).includes(activeTag);
      const matchQ   = !q
        || (p.title || '').toLowerCase().includes(q)
        || (p.description || '').toLowerCase().includes(q)
        || (p.tech || []).some(t => t.toLowerCase().includes(q));
      return matchTag && matchQ;
    });

    if (count) {
      count.textContent = filtered.length === 1
        ? '1 project'
        : `${filtered.length} projects`;
    }

    if (!filtered.length) {
      mount.innerHTML = '<p style="color:var(--muted);padding:24px 0">No projects match that filter.</p>';
      return;
    }

    mount.innerHTML = filtered.map(item => cardHTML(item, 'project')).join('');
  }

  render();
}

document.addEventListener('DOMContentLoaded', initProjectsPage);
