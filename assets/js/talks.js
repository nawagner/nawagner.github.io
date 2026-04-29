/* talks.js — filtering and search for talks page */

async function initTalksPage() {
  const mount   = document.getElementById('talksGrid');
  const search  = document.getElementById('talkSearch');
  const tagWrap = document.getElementById('talkTagFilters');
  const count   = document.getElementById('talkCount');
  if (!mount) return;

  let allTalks = [];
  let activeTag = 'all';

  try {
    const res = await fetch('assets/data/talks.json');
    allTalks = await res.json();
  } catch {
    mount.innerHTML = '<p style="color:var(--muted)">Could not load talks.</p>';
    return;
  }

  const tags = ['all', ...new Set(allTalks.flatMap(t => t.tags || []))];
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

  if (search) search.addEventListener('input', render);

  function esc(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function render() {
    const q = (search ? search.value : '').toLowerCase().trim();
    const filtered = allTalks.filter(t => {
      const matchTag = activeTag === 'all' || (t.tags || []).includes(activeTag);
      const matchQ   = !q
        || (t.title || '').toLowerCase().includes(q)
        || (t.description || '').toLowerCase().includes(q)
        || (t.topics || []).some(tp => tp.toLowerCase().includes(q));
      return matchTag && matchQ;
    });

    if (count) {
      count.textContent = filtered.length === 1 ? '1 talk' : `${filtered.length} talks`;
    }

    if (!filtered.length) {
      mount.innerHTML = '<p style="color:var(--muted);padding:24px 0">No talks match that filter.</p>';
      return;
    }

    mount.innerHTML = filtered.map(item => cardHTML(item, 'talk')).join('');
  }

  render();
}

document.addEventListener('DOMContentLoaded', initTalksPage);
