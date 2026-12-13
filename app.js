let filter = 'all';
let current = null;
let currentToggles = [];

const $ = id => document.getElementById(id);
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

function isAdmin() {
  return sessionStorage.getItem('wlAdmin') === '1';
}

function applyAdminUI() {
  document.body.classList.toggle('admin', isAdmin());
  $('mode').textContent = isAdmin() ? 'Admin' : 'Guest';
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function toggleAdmin() {
  if (isAdmin()) {
    sessionStorage.removeItem('wlAdmin');
    applyAdminUI();
    if (current) drawToggles();
    return;
  }
  const pin = prompt('Admin PIN');
  if (!pin) return;
  const hash = await sha256(pin);
  const saved = localStorage.getItem('wlAdminHash');
  if (!saved) {
    if (!confirm('No Admin PIN set on this device yet. Set this as your PIN?')) return;
    localStorage.setItem('wlAdminHash', hash);
  } else if (hash !== saved) {
    alert('Wrong PIN');
    return;
  }
  sessionStorage.setItem('wlAdmin', '1');
  applyAdminUI();
  if (current) drawToggles();
}

function requireAdmin() {
  if (isAdmin()) return true;
  alert('Admin only');
  return false;
}

function getToggles(title) {
  const saved = localStorage.getItem('tgl:' + title);
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }
  return WL_TEMPLATE.map(name => ({ name, body: '', subs: [] }));
}

function saveToggles() {
  localStorage.setItem('tgl:' + current, JSON.stringify(currentToggles));
}

function render() {
  const q = $('q').value.toLowerCase().trim();
  const list = WL_TITLES.filter(x =>
    (filter === 'all' || x.cat === filter) &&
    x.title.toLowerCase().includes(q)
  );
  $('grid').innerHTML = list.map(x => {
    const done = localStorage.getItem('tgl:' + x.title) ? ' • ◆ Decoded' : '';
    return `<button class="card" type="button" data-title="${esc(x.title)}" data-cat="${x.cat}" data-num="${x.num}">
      <div class="badge">${x.cat} • #${x.num}${done}</div>
      <h3>${esc(x.title)}</h3>
      <p>Tap to open decode toggles</p>
    </button>`;
  }).join('') || '<p style="text-align:center;color:#888">No title found.</p>';

  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => openTitle(card.dataset.title, card.dataset.cat, card.dataset.num));
  });
}

function toggleHTML(item, i, subIndex) {
  const path = subIndex === null ? String(i) : i + '-' + subIndex;
  const subs = subIndex === null
    ? (item.subs || []).map((s, j) => toggleHTML(s, i, j)).join('')
    : '';
  return `<div class="tgl ${subIndex !== null ? 'sub' : ''}" id="tg-${path}">
    <button class="thead" type="button" data-toggle="${path}">
      <span class="arrow">▶</span><span>${esc(item.name)}</span>
    </button>
    <div class="tbody">${esc(item.body || '—')}${subs}</div>
    <div class="tools">
      <button type="button" data-act="rename" data-path="${path}">Rename</button>
      <button type="button" data-act="edit" data-path="${path}">Edit text</button>
      ${subIndex === null ? `<button type="button" data-act="addsub" data-path="${path}">+ Sub-toggle</button>` : ''}
      <button type="button" class="del" data-act="delete" data-path="${path}">Delete</button>
    </div>
  </div>`;
}

function drawToggles() {
  $('toggles').innerHTML = currentToggles.map((x, i) => toggleHTML(x, i, null)).join('');

  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      $('tg-' + btn.dataset.toggle).classList.toggle('open');
    });
  });

  document.querySelectorAll('.tools button').forEach(btn => {
    btn.addEventListener('click', () => handleTool(btn.dataset.act, btn.dataset.path));
  });
}

function findToggle(path) {
  const parts = path.split('-');
  return parts.length === 1
    ? currentToggles[Number(parts[0])]
    : currentToggles[Number(parts[0])].subs[Number(parts[1])];
}

function handleTool(act, path) {
  if (!requireAdmin()) return;
  const item = findToggle(path);
  if (act === 'rename') {
    const v = prompt('Toggle name', item.name);
    if (v) item.name = v;
  }
  if (act === 'edit') {
    const v = prompt('Text for ' + item.name, item.body || '');
    if (v !== null) item.body = v;
  }
  if (act === 'addsub') {
    const name = prompt('New sub-toggle name', 'Note 1');
    if (!name) return;
    item.subs = item.subs || [];
    item.subs.push({ name, body: '', subs: [] });
  }
  if (act === 'delete') {
    if (!confirm('Delete this toggle?')) return;
    const parts = path.split('-');
    if (parts.length === 1) currentToggles.splice(Number(parts[0]), 1);
    else currentToggles[Number(parts[0])].subs.splice(Number(parts[1]), 1);
  }
  saveToggles();
  drawToggles();
}

function addToggle() {
  if (!requireAdmin()) return;
  const name = prompt('New toggle name', 'Note 1');
  if (!name) return;
  currentToggles.push({ name, body: '', subs: [] });
  saveToggles();
  drawToggles();
}

function populateFromMarkdown() {
  if (!requireAdmin()) return;
  const lines = $('md').value.split('\n');
  const out = [];
  let cur = null;
  let sub = null;

  lines.forEach(line => {
    if (line.startsWith('## ')) {
      if (!cur) { cur = { name: 'Notes', body: '', subs: [] }; out.push(cur); }
      sub = { name: line.slice(3).trim(), body: '', subs: [] };
      cur.subs.push(sub);
    } else if (line.startsWith('# ')) {
      cur = { name: line.slice(2).trim(), body: '', subs: [] };
      sub = null;
      out.push(cur);
    } else if (sub) {
      sub.body += line + '\n';
    } else if (cur) {
      cur.body += line + '\n';
    }
  });

  if (!out.length) return alert('Paste Markdown first, starting with # Theme');
  out.forEach(x => {
    x.body = x.body.trim();
    x.subs.forEach(s => { s.body = s.body.trim(); });
  });
  currentToggles = out;
  saveToggles();
  drawToggles();
  render();
  alert('Populated: ' + out.length + ' toggles');
}

function exportMarkdown() {
  const text = currentToggles.map(x =>
    '# ' + x.name + '\n' + (x.body || '') + '\n' +
    (x.subs || []).map(s => '## ' + s.name + '\n' + (s.body || '')).join('\n')
  ).join('\n\n');
  $('md').value = text;
  if (navigator.clipboard) navigator.clipboard.writeText(text);
  alert('Markdown copied');
}

function openTitle(title, cat, num) {
  current = title;
  $('scene').textContent = title.slice(0, 18);
  $('mBadge').textContent = cat + ' • #' + num;
  $('mTitle').textContent = title;
  currentToggles = getToggles(title);
  drawToggles();
  $('likeBtn').textContent = '♥ Like (' + (localStorage.getItem('like:' + title) || 0) + ')';
  showComments();
  $('modal').style.display = 'block';
  window.scrollTo(0, 0);
}

function closeTitle() {
  $('modal').style.display = 'none';
  $('scene').textContent = 'Library';
  current = null;
  render();
}

function showComments() {
  const list = JSON.parse(localStorage.getItem('com:' + current) || '[]');
  $('comments').innerHTML = list.map(x => '<p>• ' + esc(x) + '</p>').join('');
}

function saveComment() {
  const text = $('comment').value.trim();
  if (!text || !current) return;
  const list = JSON.parse(localStorage.getItem('com:' + current) || '[]');
  list.push(text);
  localStorage.setItem('com:' + current, JSON.stringify(list));
  $('comment').value = '';
  showComments();
}

function shareTitle() {
  if (navigator.share) {
    navigator.share({ title: current, text: 'Wavelord Entertainment Decrypted: ' + current, url: location.href });
  } else {
    alert(location.href);
  }
}

document.querySelectorAll('.f').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.f').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    render();
  });
});

document.querySelectorAll('#bottomNav button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#bottomNav button').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    const nav = btn.dataset.nav;
    if (nav === 'library') closeTitle();
    if (nav === 'toolkit') alert('Toolkit: Goroawase, Kotodama, Etymology, Geometria');
    if (nav === 'board') alert('Whiteboard: next feature');
    if (nav === 'profile') alert('Profile / Movie Night: Supabase step');
  });
});

$('q').addEventListener('input', render);
$('adminBtn').addEventListener('click', toggleAdmin);
$('backBtn').addEventListener('click', closeTitle);
$('populateBtn').addEventListener('click', populateFromMarkdown);
$('addToggleBtn').addEventListener('click', addToggle);
$('exportBtn').addEventListener('click', exportMarkdown);
$('commentBtn').addEventListener('click', saveComment);
$('shareBtn').addEventListener('click', shareTitle);
$('likeBtn').addEventListener('click', () => {
  if (!current) return;
  const v = Number(localStorage.getItem('like:' + current) || 0) + 1;
  localStorage.setItem('like:' + current, String(v));
  $('likeBtn').textContent = '♥ Like (' + v + ')';
});

/* Wave Buddy clapperboard: tap opens menu, drag moves */
const buddy = $('buddy');
const menu = $('menu');
let dragging = false;
let moved = false;
let startX = 0;
let startY = 0;

function placeMenu() {
  const r = buddy.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(window.innerWidth - 208, r.left - 100)) + 'px';
  menu.style.top = (r.top > 220 ? r.top - 170 : r.bottom + 10) + 'px';
}

function closeMenu() {
  menu.style.display = 'none';
  buddy.classList.remove('open');
}

buddy.addEventListener('pointerdown', e => {
  dragging = true;
  moved = false;
  const r = buddy.getBoundingClientRect();
  startX = e.clientX - r.left;
  startY = e.clientY - r.top;
  buddy.setPointerCapture(e.pointerId);
});

buddy.addEventListener('pointermove', e => {
  if (!dragging) return;
  if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) moved = true;
  buddy.style.left = Math.max(0, Math.min(window.innerWidth - 92, e.clientX - startX)) + 'px';
  buddy.style.top = Math.max(0, Math.min(window.innerHeight - 90, e.clientY - startY)) + 'px';
  buddy.style.right = 'auto';
  buddy.style.bottom = 'auto';
  if (menu.style.display === 'block') placeMenu();
});

buddy.addEventListener('pointerup', () => {
  dragging = false;
  if (!moved) {
    buddy.classList.toggle('open');
    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    placeMenu();
  }
});

$('menuReturn').addEventListener('click', closeMenu);
$('menuExit').addEventListener('click', () => {
  buddy.style.display = 'none';
  closeMenu();
  if (window.AndroidBridge && window.AndroidBridge.minimizeToBubble) {
    window.AndroidBridge.minimizeToBubble();
  }
});
$('menuAI').addEventListener('click', async () => {
  closeMenu();
  const message = prompt('Ask Wave Buddy');
  if (!message) return;
  try {
    const res = await fetch('/.netlify/functions/groq-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context: current || 'Library' })
    });
    const data = await res.json();
    alert(data.reply || data.error || 'No reply');
  } catch (e) {
    alert('AI function not deployed yet');
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

applyAdminUI();
render();
