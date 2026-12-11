/* Rewind 2020 — unofficial fan project. Not affiliated with Roblox Corporation.
   Vanilla JS single-page app. All game facts come from /api/catalog, which the
   server builds from Roblox's public APIs. Nothing here invents stats. */
'use strict';

// ---------------------------------------------------------------- icons (original simple glyphs)
const P = {
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  search: 'M10 3a7 7 0 015.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1110 3zm0 2a5 5 0 100 10 5 5 0 000-10z',
  moon: 'M14.5 2.5A9.5 9.5 0 1021.5 14 7.5 7.5 0 0114.5 2.5z',
  sun: 'M12 7a5 5 0 110 10 5 5 0 010-10zM11 1h2v3h-2zm0 19h2v3h-2zM1 11h3v2H1zm19 0h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zm12.1 12.1l1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z',
  clock: 'M12 2a10 10 0 110 20 10 10 0 010-20zm0 2a8 8 0 100 16 8 8 0 000-16zm-1 3h2v5.4l3.7 2.2-1 1.7L11 13.6z',
  thumb: 'M2 10h4v11H2zm6 11V10l5-8 1.3.6c.8.4 1.2 1.3 1 2.2L14.4 9H20a2 2 0 012 2.3l-1.3 7.9A2 2 0 0118.7 21z',
  thumbdown: 'M2 3h4v11H2zm6-0V14l5 8 1.3-.6c.8-.4 1.2-1.3 1-2.2L14.4 15H20a2 2 0 002-2.3l-1.3-7.9A2 2 0 0018.7 3z',
  person: 'M12 3a4.5 4.5 0 110 9 4.5 4.5 0 010-9zM3 21c0-4.4 4-7 9-7s9 2.6 9 7z',
  star: 'M12 2.5l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.2l-5.9 3.5 1.5-6.7-5.1-4.6 6.8-.7z',
  play: 'M7 4.5v15l12.5-7.5z',
  share: 'M18 2a3 3 0 11-2.9 3.7L8.6 9.2a3 3 0 010 1.6l6.5 3.5A3 3 0 1114.4 16l-6.6-3.6a3 3 0 110-4.8l6.6-3.6A3 3 0 0118 2z',
  close: 'M5.6 4.2L12 10.6l6.4-6.4 1.4 1.4-6.4 6.4 6.4 6.4-1.4 1.4-6.4-6.4-6.4 6.4-1.4-1.4 6.4-6.4-6.4-6.4z',
  left: 'M15.4 4.6L8 12l7.4 7.4-1.4 1.4L5.2 12 14 3.2z', right: 'M8.6 4.6L16 12l-7.4 7.4 1.4 1.4L18.8 12 10 3.2z',
  home: 'M12 3l10 8.5-1.3 1.5L19 11.6V21h-5v-6h-4v6H5v-9.4L3.3 13 2 11.5z',
  grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
  compass: 'M12 2a10 10 0 110 20 10 10 0 010-20zm4.5 5.5l-6.4 2.6-2.6 6.4 6.4-2.6z',
  rewind: 'M11 6v12L2.5 12zm10 0v12l-8.5-6z',
  list: 'M3 5h2v2H3zm4 0h14v2H7zM3 11h2v2H3zm4 0h14v2H7zM3 17h2v2H3zm4 0h14v2H7z',
  users: 'M8 4a3.5 3.5 0 110 7 3.5 3.5 0 010-7zm8.5 1a3 3 0 110 6 3 3 0 010-6zM1 20c0-3.6 3.1-6 7-6s7 2.4 7 6zm15.5-6c3.5 0 6.5 2 6.5 5v1h-6c0-2.2-.9-4.2-2.6-5.6.7-.3 1.4-.4 2.1-.4z',
  eyeoff: 'M2.8 2.4l18.8 18.8-1.4 1.4-3.5-3.5A11 11 0 0112 20C6 20 2 14 1.5 12a14 14 0 014.2-5.5L1.4 3.8zM12 4c6 0 10 6 10.5 8a14.6 14.6 0 01-3 4.2L15.8 12.5A4 4 0 0011.5 8.2L8.7 5.4A11.5 11.5 0 0112 4zM8.1 9.9a4 4 0 005.9 5.9z',
  gear: 'M10.3 2h3.4l.5 2.6 1.7.9 2.4-1.2 2.4 2.4-1.2 2.4.9 1.7 2.6.5v3.4l-2.6.5-.9 1.7 1.2 2.4-2.4 2.4-2.4-1.2-1.7.9-.5 2.6h-3.4l-.5-2.6-1.7-.9-2.4 1.2-2.4-2.4 1.2-2.4-.9-1.7L2 13.7v-3.4l2.6-.5.9-1.7-1.2-2.4 2.4-2.4 2.4 1.2 1.7-.9zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
  info: 'M12 2a10 10 0 110 20 10 10 0 010-20zm-1 8v8h2v-8zm0-4v2h2V6z',
  dice: 'M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1zm3.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm9 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM12 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM7.5 15a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm9 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',
  plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
  check: 'M9 16.2l-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4z',
  ext: 'M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14zM5 5h6v2H5v12h12v-6h2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z',
  moonstar: 'M10 3a8 8 0 1010.5 10.5A7 7 0 0110 3zm8-1l.8 1.7 1.7.8-1.7.8L18 7l-.8-1.7-1.7-.8 1.7-.8z',
  verified: 'M12 1l2.6 2 3.2-.2.9 3.1 2.7 1.8-1.2 3 1.2 3-2.7 1.8-.9 3.1-3.2-.2L12 23l-2.6-2-3.2.2-.9-3.1-2.7-1.8 1.2-3-1.2-3 2.7-1.8.9-3.1 3.2.2zm-1.2 13.6l-3-3-1.4 1.4 4.4 4.4 7-7-1.4-1.4z',
  up: 'M12 5l7 7-1.4 1.4L13 8.8V20h-2V8.8l-4.6 4.6L5 12z', down: 'M12 19l-7-7 1.4-1.4 4.6 4.6V4h2v11.2l4.6-4.6L19 12z',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

// ---------------------------------------------------------------- utilities
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const YEARS = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022];
const fmt = (n) => {
  if (n == null) return '—';
  if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B+';
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M+';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
};
const fmtFull = (n) => (n == null ? '—' : Number(n).toLocaleString());
const fmtDate = (s) => (s ? new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—');
const yearOf = (g) => new Date(g.cr).getUTCFullYear();
const pct = (g) => (g.vu != null && g.vu + g.vd > 0 ? Math.round((g.vu / (g.vu + g.vd)) * 100) : null);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const playUrl = (g) => `https://www.roblox.com/games/start?placeId=${g.p}`; // official deep link: opens the Roblox app
const pageUrl = (g) => `https://www.roblox.com/games/${g.p}/`;
const siteUrl = (hash) => `${location.origin}${location.pathname}${hash}`;

// ---------------------------------------------------------------- persistent state
const store = {
  get(k, d) { try { const v = localStorage.getItem('rw.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('rw.' + k, JSON.stringify(v)); } catch { toast('Could not save — your browser storage is full or blocked.'); } },
};
const DEFAULT_FILTERS = { afterYear: true, ai: false, clickbait: true, sims: false, copies: true, changed: false, hidden: true };
const S = {
  settings: Object.assign({ theme: 'light', year: 2020, nick: '', banner: true }, store.get('settings', {})),
  filters: Object.assign({}, DEFAULT_FILTERS, store.get('filters', {})),
  favs: store.get('favs', []), hidden: store.get('hidden', []), recent: store.get('recent', []),
  playlists: store.get('playlists', []), rooms: store.get('rooms', {}), night: store.get('night', { played: [] }),
};
const save = (k) => store.set(k, S[k]);
window.addEventListener('storage', (e) => { // keep tabs in sync
  if (!e.key || !e.key.startsWith('rw.')) return;
  const k = e.key.slice(3); if (k in S) { S[k] = store.get(k, S[k]); if (k === 'settings') applyTheme(); render(); }
});

// ---------------------------------------------------------------- catalog
let CAT = null, BY = new Map(), GENRES = [];
async function loadCatalog() {
  const tryUrls = ['api/catalog', 'data/catalog.json'];
  let lastErr;
  for (const u of tryUrls) {
    try {
      const r = await fetch(u, { cache: 'no-cache' });
      if (r.status === 503) { const j = await r.json().catch(() => ({})); const e = new Error(j.error || 'Building'); e.building = j.state !== 'error'; e.progress = j.progress || ''; throw e; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (!j || !Array.isArray(j.games)) throw new Error('Unexpected data');
      CAT = j; BY = new Map(j.games.map((g) => [g.u, g]));
      GENRES = [...new Set(j.games.map((g) => g.g).filter(Boolean))].sort();
      return;
    } catch (e) { lastErr = e; if (e.building) throw e; }
  }
  throw lastErr;
}
let HAS_API = null;
async function hasApi() {
  if (HAS_API != null) return HAS_API;
  try { HAS_API = (await fetch('api/health', { cache: 'no-store' })).ok; } catch { HAS_API = false; }
  return HAS_API;
}

// visible = passes time machine + content filters
function visible(g, { ignoreHidden = false } = {}) {
  const f = S.filters, y = S.settings.year;
  if (f.afterYear && yearOf(g) > y) return false;
  if (f.ai && g.fl.ai === 'likely') return false;
  if (f.clickbait && g.fl.cb >= 3) return false;
  if (f.sims && g.fl.sim) return false;
  if (f.copies && g.fl.copy) return false;
  if (f.changed && g.fl.chg) return false;
  if (!ignoreHidden && f.hidden && S.hidden.includes(g.u)) return false;
  return true;
}
const pool = () => CAT.games.filter((g) => visible(g));
const byVisits = (a, b) => (b.v || 0) - (a.v || 0);
const byPlaying = (a, b) => (b.pl || 0) - (a.pl || 0);
const byRating = (a, b) => (pct(b) ?? -1) - (pct(a) ?? -1) || byVisits(a, b);
const rated = (g) => g.vu != null && g.vu + g.vd >= 500;
const isForgotten = (g) => (g.v || 0) >= 1e6 && g.pl != null && g.pl < 100 && yearOf(g) <= 2019;
const isGem = (g) => rated(g) && pct(g) >= 85 && (g.v || 0) < 25e6 && (g.pl ?? 0) < 3000;
const tagged = (t) => (g) => g.tags.includes(t);

// ---------------------------------------------------------------- UI helpers
function toast(msg) {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
function modal(title, bodyHtml, buttons = []) {
  return new Promise((resolve) => {
    const back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><span>${esc(title)}</span><button class="icon-btn" data-x aria-label="Close">${ic('close')}</button></header><div class="body">${bodyHtml}</div>${buttons.length ? `<footer>${buttons.map((b, i) => `<button class="btn ${b.cls || 'btn-secondary'}" data-b="${i}">${esc(b.label)}</button>`).join('')}</footer>` : ''}</div>`;
    const close = (v) => { back.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    back.addEventListener('click', (e) => {
      if (e.target === back || e.target.closest('[data-x]')) return close(null);
      const b = e.target.closest('[data-b]'); if (b) close({ button: Number(b.dataset.b), el: back });
      const v = e.target.closest('[data-value]'); if (v) close({ value: v.dataset.value, el: back });
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(back);
    const first = back.querySelector('input, button.btn, [data-value]'); if (first) first.focus();
  });
}
async function copyText(text, okMsg = 'Copied!') {
  try { await navigator.clipboard.writeText(text); toast(okMsg); }
  catch { await modal('Copy this', `<input class="input" style="width:100%" readonly value="${esc(text)}">`, [{ label: 'Done', cls: 'btn-primary' }]); }
}
async function shareLink(title, url) {
  if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copyText(url, 'Link copied — paste it to your cousins!');
}

function card(g, { badge = '' } = {}) {
  const r = pct(g), fav = S.favs.includes(g.u);
  return `<a class="game-card" href="#/game/${g.u}" data-u="${g.u}">
    <div class="game-card-thumb">${g.i ? `<img referrerpolicy="no-referrer" loading="lazy" decoding="async" src="${esc(g.i)}" alt="" width="150" height="150">` : ''}</div>
    ${badge ? `<span class="card-badge">${esc(badge)}</span>` : ''}
    <button class="card-star${fav ? ' on' : ''}" data-fav="${g.u}" aria-label="${fav ? 'Remove from' : 'Add to'} favorites" aria-pressed="${fav}">${ic('star')}</button>
    <div class="game-card-body">
      <div class="game-card-name" title="${esc(g.n)}">${esc(g.cn || g.n)}</div>
      <div class="game-card-creator">By ${esc(g.c)}</div>
      <div class="game-card-info">
        <span title="Rating (likes)">${ic('thumb')} ${r == null ? '--' : r + '%'}</span>
        <span title="Playing right now (today, not ${S.settings.year})">${ic('person')} ${fmt(g.pl)}</span>
      </div>
    </div></a>`;
}
function row(key, title, games, { info = '', seeAll = '', limit = 30 } = {}) {
  if (!games.length) return '';
  return `<section class="games-list-container" data-row="${esc(key)}">
    <div class="container-header"><h2>${esc(title)}</h2>${info ? `<span class="sort-info">${esc(info)}</span>` : ''}${seeAll ? `<a class="btn btn-secondary btn-xs see-all" href="${seeAll}">See All</a>` : ''}</div>
    <div class="hlist-wrap"><button class="scroller prev" aria-label="Scroll left" hidden>${ic('left')}</button>
    <div class="hlist">${games.slice(0, limit).map((g) => card(g)).join('')}</div>
    <button class="scroller next" aria-label="Scroll right">${ic('right')}</button></div></section>`;
}
function hydrate(root = document) {
  $$('.game-card-thumb img', root).forEach((img) => {
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
    img.addEventListener('error', function onErr() {
      if (!img.dataset.retried) { img.dataset.retried = '1'; img.src = img.src + (img.src.includes('?') ? '&' : '?') + 'r=1'; return; }
      img.removeEventListener('error', onErr);
      console.warn('[rewind] thumbnail failed:', img.src);
      const name = img.closest('.game-card')?.querySelector('.game-card-name')?.textContent || '';
      img.parentElement.innerHTML = `<div class="noimg">${esc(name)}</div>`; // honest fallback: the name, not a fake image
    });
  });
  $$('.hlist-wrap', root).forEach((w) => {
    const list = $('.hlist', w), prev = $('.prev', w), next = $('.next', w);
    const upd = () => { prev.hidden = list.scrollLeft < 8; next.hidden = list.scrollLeft + list.clientWidth >= list.scrollWidth - 8; };
    prev.onclick = () => list.scrollBy({ left: -list.clientWidth * 0.85 });
    next.onclick = () => list.scrollBy({ left: list.clientWidth * 0.85 });
    list.addEventListener('scroll', upd, { passive: true }); requestAnimationFrame(upd);
  });
}
document.addEventListener('click', (e) => {
  const star = e.target.closest('[data-fav]');
  if (star) { e.preventDefault(); e.stopPropagation(); toggleFav(Number(star.dataset.fav)); }
});
function toggleFav(u) {
  const on = !S.favs.includes(u);
  S.favs = on ? [u, ...S.favs] : S.favs.filter((x) => x !== u); save('favs');
  $$(`[data-fav="${u}"]`).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} favorites`); });
  $$(`[data-fav-big="${u}"]`).forEach((b) => { b.classList.toggle('on', on); b.innerHTML = `${ic('star')} ${on ? 'Favorited' : 'Favorite'}`; });
  toast(on ? 'Added to favorites' : 'Removed from favorites');
}
function remember(u) { S.recent = [u, ...S.recent.filter((x) => x !== u)].slice(0, 40); save('recent'); }

// ---------------------------------------------------------------- shell
function applyTheme() {
  const html = document.documentElement;
  html.classList.toggle('dark', S.settings.theme === 'dark');
  html.classList.toggle('era-blue', S.settings.year <= 2018);
  $('#themeBtn').innerHTML = ic(S.settings.theme === 'dark' ? 'sun' : 'moon');
  $('#themeBtn').setAttribute('aria-label', S.settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  $('#brandYear').textContent = S.settings.year;
  const meta = $('meta[name="theme-color"]');
  meta.content = getComputedStyle(html).getPropertyValue('--header').trim() || '#fff';
}
function buildShell() {
  $('#menuBtn').innerHTML = ic('menu'); $('#searchGo').innerHTML = ic('search'); $('#clockIc').innerHTML = ic('clock');
  $('#yearSelect').innerHTML = YEARS.map((y) => `<option value="${y}"${y === S.settings.year ? ' selected' : ''}>${y}</option>`).join('');
  $('#yearSelect').onchange = (e) => { S.settings.year = Number(e.target.value); save('settings'); applyTheme(); render(); toast(`Time machine set to ${S.settings.year}`); };
  $('#themeBtn').onclick = () => { S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; save('settings'); applyTheme(); };
  const openNav = (o) => { document.body.classList.toggle('nav-open', o); $('#menuBtn').setAttribute('aria-expanded', o); };
  $('#menuBtn').onclick = () => openNav(!document.body.classList.contains('nav-open'));
  $('#scrim').onclick = () => openNav(false);
  window.addEventListener('hashchange', () => openNav(false));
  buildNav(); applyTheme(); setupSearch();
}
function buildNav() {
  const nick = S.settings.nick || 'Friend';
  const items = [['home', 'Home', 'home'], ['games', 'Games', 'grid'], ['discover', 'Discover', 'compass'], ['nostalgia', 'Nostalgia', 'rewind'], ['favorites', 'Favorites', 'star'], ['playlists', 'Playlists', 'list'], ['rooms', 'Game Night', 'users'], ['hidden', 'Hidden Games', 'eyeoff'], ['settings', 'Settings', 'gear'], ['about', 'About', 'info']];
  $('#leftNav').innerHTML = `<a class="hello" href="#/settings" title="Change nickname"><span class="avatar">${esc(nick[0].toUpperCase())}</span><span>Hello, ${esc(nick)}</span></a>
    <ul>${items.map(([k, l, i]) => `${k === 'hidden' ? '<li class="nav-sep" role="separator"></li>' : ''}<li><a href="#/${k}" data-nav="${k}">${ic(i)}<span>${l}</span></a></li>`).join('')}</ul>
    <div class="nav-cta"><a class="btn btn-cta" href="#/night">${ic('moonstar')} Nostalgia Night</a></div>`;
}
function markNav(name) { $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === name)); }

// ---------------------------------------------------------------- search
function searchGames(q, list = CAT.games) {
  const nq = norm(q); if (!nq) return [];
  const toks = nq.split(' ');
  const out = [];
  for (const g of list) {
    const hay = norm(g.cn + ' ' + g.n), cre = norm(g.c);
    if (!toks.every((t) => hay.includes(t) || cre.includes(t))) continue;
    let s = Math.log10((g.v || 0) + 10);
    const cn = norm(g.cn);
    if (cn === nq) s += 20; else if (cn.startsWith(nq)) s += 10; else if (hay.includes(nq)) s += 5;
    out.push([s, g]);
  }
  return out.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
function setupSearch() {
  const input = $('#searchInput'), drop = $('#searchDrop');
  let hl = -1;
  const close = () => { drop.classList.remove('open'); hl = -1; };
  const draw = () => {
    const q = input.value.trim();
    if (!q || !CAT) return close();
    const res = searchGames(q, pool()).slice(0, 6);
    drop.innerHTML = res.map((g) => `<li><a href="#/game/${g.u}" role="option"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt="" loading="lazy"><span><b>${esc(g.cn)}</b><br><span class="muted">By ${esc(g.c)} · ${yearOf(g)}</span></span></a></li>`).join('')
      + `<li><a href="#/discover?q=${encodeURIComponent(q)}" role="option">${ic('search')} <span>Search “${esc(q)}” in Games</span></a></li>`;
    drop.classList.add('open'); hl = -1;
  };
  input.addEventListener('input', draw);
  input.addEventListener('focus', draw);
  input.addEventListener('keydown', (e) => {
    const links = $$('a', drop);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!links.length) return;
      hl = (hl + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach((a, i) => a.classList.toggle('hl', i === hl));
    } else if (e.key === 'Escape') { close(); input.blur(); }
  });
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const links = $$('a', drop);
    if (hl >= 0 && links[hl]) location.hash = links[hl].getAttribute('href');
    else if (input.value.trim()) location.hash = `#/discover?q=${encodeURIComponent(input.value.trim())}`;
    close(); input.blur(); input.value = '';
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#searchForm')) close(); });
  drop.addEventListener('click', () => { setTimeout(close, 0); input.value = ''; });
}

// ---------------------------------------------------------------- router
const routes = {};
const route = (name, fn) => (routes[name] = fn);
let cleanup = null;
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [pathPart, qs] = h.split('?');
  const parts = pathPart.split('/').map(decodeURIComponent);
  return { name: parts[0], args: parts.slice(1), q: new URLSearchParams(qs || '') };
}
function banner() {
  if (!S.settings.banner) return '';
  return `<div class="fan-banner" role="note">${ic('info')}<span><b>Unofficial fan project.</b> Not made by, endorsed by, or affiliated with Roblox Corporation. Games open on the real Roblox website or app. <a href="#/about">Learn more</a></span><button class="btn btn-control btn-xs" data-hide-banner>Got it</button></div>`;
}
function footer() {
  const live = CAT ? `Player counts are live counts from Roblox as of ${new Date(CAT.liveAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, not ${S.settings.year} figures.` : '';
  return `<footer class="site-footer">Rewind 2020 is an unofficial, non-commercial fan project and is not affiliated with Roblox Corporation. Roblox and game names, thumbnails and descriptions belong to their respective owners and are shown as provided by Roblox's public APIs. ${live} <a href="#/about">About &amp; limitations</a></footer>`;
}
async function render() {
  const main = $('#main');
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  if (!CAT) return;
  const { name, args, q } = parseHash();
  const fn = routes[name] || routes.notfound;
  markNav(name);
  main.classList.toggle('wide', ['discover', 'favorites', 'hidden'].includes(name) || (name === 'see'));
  try {
    const html = await fn(args, q);
    if (typeof html === 'string') main.innerHTML = banner() + html + footer();
    main.classList.remove('view-enter'); void main.offsetWidth; main.classList.add('view-enter');
    hydrate(main);
    const after = main._after; main._after = null; if (after) cleanup = after(main) || null;
    $('[data-hide-banner]', main)?.addEventListener('click', (e) => { S.settings.banner = false; save('settings'); e.target.closest('.fan-banner').remove(); });
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="empty"><h3>Something went wrong</h3><p>${esc(e.message)}</p><a class="btn btn-primary" href="#/home">Go home</a></div>`;
  }
}
const after = (fn) => { $('#main')._after = fn; };

// ---------------------------------------------------------------- pages
route('home', () => {
  const y = S.settings.year, P0 = pool();
  const recent = S.recent.map((u) => BY.get(u)).filter(Boolean);
  const favs = S.favs.map((u) => BY.get(u)).filter((g) => g && visible(g, { ignoreHidden: true }));
  const favGenres = new Set(favs.map((g) => g.g));
  const recommended = favGenres.size ? shuffle(P0.filter((g) => favGenres.has(g.g) && !S.favs.includes(g.u)).sort(byVisits).slice(0, 60)) : [];
  const hits = P0.filter(tagged('hits2020')).sort(byVisits);
  const classics = P0.slice().sort(byVisits);
  return `<h1 class="page-title">Home</h1>
    ${!S.settings.nick ? `<div class="callout"><b>Welcome back to ${y}!</b> Pick a nickname so your cousins can see who's who in Game Night rooms. <a href="#/settings">Set nickname</a></div>` : ''}
    ${row('continue', 'Continue', recent, { info: 'Games you opened recently' })}
    ${row('favs', 'Favorites', favs, { seeAll: '#/favorites' })}
    ${y >= 2020 ? row('hits', 'Popular around 2020', hits, { info: "Editor's picks · not official historical stats", seeAll: '#/see/hits2020' }) : ''}
    ${row('recommended', 'Recommended For You', recommended, { info: 'Based on the genres of your favorites' })}
    ${row('classics', `Most Visited Games That Existed in ${y}`, classics, { info: 'All-time visit totals as of today', seeAll: '#/see/visits' })}
    ${row('new', `New in ${y}`, P0.filter((g) => yearOf(g) === y).sort(byVisits), { info: `Created during ${y}`, seeAll: '#/see/newin' })}
    ${!recent.length && !favs.length ? `<div class="callout">Tap the ${ic('star')} on any game to save it to your favorites. Opened games show up under <b>Continue</b>.</div>` : ''}`;
});

const SORTS = {
  hits2020: { title: 'Popular around 2020', info: "Editor's picks of games widely played in 2020. Not official Roblox statistics.", get: (p) => p.filter(tagged('hits2020')).sort(byVisits) },
  visits: { title: 'Most Visited', info: 'All-time visit totals as reported by Roblox today.', get: (p) => p.slice().sort(byVisits) },
  playing: { title: 'Playing Right Now', info: 'Live player counts from Roblox today (not historical).', get: (p) => p.filter((g) => g.pl).sort(byPlaying) },
  toprated: { title: 'Top Rated', info: 'Highest like ratio (at least 500 votes).', get: (p) => p.filter(rated).sort(byRating) },
  newin: { title: null, info: 'Games created during the selected year.', get: (p) => p.filter((g) => yearOf(g) === S.settings.year).sort(byVisits) },
  upcoming: { title: null, info: 'Created in the year before the selected year — the up-and-comers of the time.', get: (p) => p.filter((g) => yearOf(g) === S.settings.year - 1).sort(byVisits) },
  favorites: { title: 'Favorited the Most', info: 'All-time favorite totals as reported by Roblox today.', get: (p) => p.slice().sort((a, b) => (b.f || 0) - (a.f || 0)) },
  forgotten: { title: 'Forgotten Games', info: 'Over 1M visits, created by 2019, fewer than 100 people playing today.', get: (p) => p.filter(isForgotten).sort(byVisits) },
  gems: { title: 'Hidden Gems', info: 'Rated 85%+ but with fewer than 25M visits.', get: (p) => p.filter(isGem).sort(byRating) },
  story: { title: 'Classic Story Games', get: (p) => p.filter(tagged('story')).sort(byVisits) },
  tycoon: { title: 'Classic Tycoons', get: (p) => p.filter(tagged('tycoon')).sort(byVisits) },
  obby: { title: 'Classic Obbies', get: (p) => p.filter(tagged('obby')).sort(byVisits) },
  survival: { title: 'Classic Survival Games', get: (p) => p.filter(tagged('survival')).sort(byVisits) },
  roleplay: { title: 'Classic Roleplay Games', get: (p) => p.filter(tagged('roleplay')).sort(byVisits) },
};
const sortTitle = (k) => SORTS[k].title || (k === 'newin' ? `New in ${S.settings.year}` : `Up-and-Coming in ${S.settings.year}`);

route('games', () => {
  const p = pool(), y = S.settings.year;
  const keys = [y >= 2020 ? 'hits2020' : null, 'visits', 'toprated', 'upcoming', 'newin', 'favorites', 'playing'].filter(Boolean);
  return `<h1 class="page-title">Games</h1>
    ${keys.map((k) => row(k, sortTitle(k), SORTS[k].get(p), { info: SORTS[k].info, seeAll: `#/see/${k}` })).join('')}
    ${GENRES.slice(0, 12).map((gn) => row('g-' + gn, gn, p.filter((g) => g.g === gn).sort(byVisits), { seeAll: `#/discover?genre=${encodeURIComponent(gn)}` })).join('')}`;
});

route('see', ([k]) => {
  if (!SORTS[k]) return routes.notfound();
  const list = SORTS[k].get(pool());
  return `<h1 class="page-title">${esc(sortTitle(k))}</h1>${SORTS[k].info ? `<p class="page-sub">${esc(SORTS[k].info)}</p>` : ''}
    <p class="result-count">${list.length} games</p>
    ${list.length ? `<div class="game-grid">${list.slice(0, 300).map((g) => card(g)).join('')}</div>` : emptyFiltered()}`;
});

function emptyFiltered() {
  return `<div class="empty"><h3>No games match</h3><p>Try another year in the time machine, or loosen the filters in <a href="#/settings">Settings</a>.</p></div>`;
}
function filterChips() {
  const f = S.filters;
  const c = (k, label, title) => `<label class="chip${f[k] ? ' on' : ''}" title="${esc(title)}"><input type="checkbox" data-filter="${k}"${f[k] ? ' checked' : ''}>${esc(label)}</label>`;
  return `<div class="chips" role="group" aria-label="Filters">
    ${c('afterYear', `Hide games made after ${S.settings.year}`, 'Time machine: only games created by the end of the selected year')}
    ${c('clickbait', 'Hide clickbait titles', 'Estimate based on emoji spam, all-caps, "FREE ROBUX"-style words')}
    ${c('ai', 'Hide likely AI thumbnails', 'Imperfect estimate from creation date and title style — no image analysis')}
    ${c('sims', 'Hide simulators', 'Titles or genres like Simulator, Clicker, Idle')}
    ${c('copies', 'Hide obvious copies', 'Same title as an older, far more visited game')}
    ${c('changed', 'Hide heavily changed games', 'Estimate: old games still being pushed with update tags')}
    ${c('hidden', 'Hide games I hid', 'Games you hid manually')}</div>`;
}
function bindChips(root, onChange) {
  $$('[data-filter]', root).forEach((cb) => cb.addEventListener('change', () => {
    S.filters[cb.dataset.filter] = cb.checked; save('filters');
    cb.parentElement.classList.toggle('on', cb.checked); onChange();
  }));
}

route('discover', (_, q) => {
  const sorts = [['relevance', 'Best match'], ['visits', 'Most visited'], ['playing', 'Playing now'], ['rating', 'Top rated'], ['favs', 'Most favorited'], ['old', 'Oldest first'], ['new', 'Newest first'], ['az', 'A–Z']];
  const genre = q.get('genre') || '', text = q.get('q') || '', sort = q.get('sort') || (text ? 'relevance' : 'visits');
  after((main) => {
    const input = $('#dq', main), gsel = $('#dg', main), ssel = $('#ds', main), grid = $('#dgrid', main), count = $('#dcount', main), more = $('#dmore', main);
    let list = [], shown = 0, io;
    const compute = () => {
      const qq = input.value.trim(); let l = pool();
      if (gsel.value) l = l.filter((g) => g.g === gsel.value);
      const s = ssel.value;
      if (qq) l = searchGames(qq, l); else if (s === 'relevance') l.sort(byVisits);
      const cmp = { visits: byVisits, playing: byPlaying, rating: byRating, favs: (a, b) => (b.f || 0) - (a.f || 0), old: (a, b) => a.cr.localeCompare(b.cr), new: (a, b) => b.cr.localeCompare(a.cr), az: (a, b) => a.cn.localeCompare(b.cn) }[s];
      if (cmp) l.sort(cmp);
      list = l; shown = 0; grid.innerHTML = '';
      count.textContent = `${l.length.toLocaleString()} game${l.length === 1 ? '' : 's'}${S.filters.afterYear ? ` that existed in ${S.settings.year}` : ''}`;
      grid.parentElement.querySelector('.empty')?.remove();
      if (!l.length) grid.insertAdjacentHTML('afterend', emptyFiltered());
      page();
      const params = new URLSearchParams(); if (qq) params.set('q', qq); if (gsel.value) params.set('genre', gsel.value); if (s !== (qq ? 'relevance' : 'visits')) params.set('sort', s);
      history.replaceState(null, '', `#/discover${params.toString() ? '?' + params : ''}`);
    };
    const page = () => {
      const chunk = list.slice(shown, shown + 60); shown += chunk.length;
      const tmp = document.createElement('div'); tmp.innerHTML = chunk.map((g) => card(g)).join('');
      hydrate(tmp); grid.append(...tmp.children);
      more.hidden = shown >= list.length;
    };
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(compute, 180); });
    gsel.onchange = compute; ssel.onchange = compute; more.onclick = page;
    bindChips(main, compute);
    if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !more.hidden) page(); }, { rootMargin: '600px' }); io.observe(more); }
    compute();
    return () => io && io.disconnect();
  });
  return `<h1 class="page-title">Discover</h1>
    <div class="toolbar">
      <input class="input" id="dq" type="search" placeholder="Search games or creators" value="${esc(text)}" aria-label="Search games">
      <select class="select" id="dg" aria-label="Genre"><option value="">All genres</option>${GENRES.map((g) => `<option${g === genre ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select>
      <select class="select" id="ds" aria-label="Sort">${sorts.map(([k, l]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${l}</option>`).join('')}</select>
      ${filterChips()}
    </div>
    <p class="result-count" id="dcount"></p>
    <div class="game-grid" id="dgrid"></div>
    <div style="text-align:center;margin-top:18px"><button class="btn btn-secondary" id="dmore">Load more</button></div>`;
});

route('game', ([id]) => {
  const g = BY.get(Number(id));
  if (!g) return `<div class="empty"><h3>Game not found</h3><p>It may have been removed from Roblox or from this list.</p><a class="btn btn-primary" href="#/discover">Browse games</a></div>`;
  remember(g.u);
  const r = pct(g), fav = S.favs.includes(g.u), hidden = S.hidden.includes(g.u);
  const imgs = g.t && g.t.length ? g.t : [g.i];
  const flags = [];
  if (yearOf(g) > S.settings.year) flags.push(['warn', `Created in ${yearOf(g)} — after your time-machine year (${S.settings.year})`]);
  if (g.cn !== g.n) flags.push(['', `Title cleaned up — on Roblox today it's “${g.n}”`]);
  if (g.fl.chg) flags.push(['warn', 'Probably changed a lot since release (estimate)']);
  if (g.fl.cb >= 3) flags.push(['warn', 'Clickbait-style title (estimate)']);
  if (g.fl.ai !== 'low') flags.push(['warn', `${g.fl.ai === 'likely' ? 'Likely' : 'Possible'} AI-style thumbnail (rough estimate, not image analysis)`]);
  if (g.fl.sim) flags.push(['', 'Simulator-style game']);
  if (g.fl.copy && BY.get(g.fl.copy)) flags.push(['warn', `Looks like a copy of “${BY.get(g.fl.copy).cn}”`]);
  g.tags.forEach((t) => CAT.collections[t] && flags.push(['', CAT.collections[t].title]));
  const similar = pool().filter((x) => x.g === g.g && x.u !== g.u).sort(byVisits).slice(0, 40);
  after((main) => {
    const imgsEl = $$('.carousel img', main), dots = $$('.carousel .dots button', main);
    let i = 0, timer;
    const show = (n) => { i = (n + imgsEl.length) % imgsEl.length; imgsEl.forEach((im, k) => im.classList.toggle('show', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
    const auto = () => { clearInterval(timer); if (imgsEl.length > 1) timer = setInterval(() => show(i + 1), 5000); };
    dots.forEach((d, k) => (d.onclick = () => { show(k); auto(); }));
    $('.carousel .prev', main)?.addEventListener('click', () => { show(i - 1); auto(); });
    $('.carousel .next', main)?.addEventListener('click', () => { show(i + 1); auto(); });
    imgsEl.forEach((im) => im.addEventListener('error', () => { im.remove(); }, { once: true }));
    auto();
    $('[data-fav-big]', main).onclick = () => toggleFav(g.u);
    $('#gShare', main).onclick = () => shareGame(g);
    $('#gPlaylist', main).onclick = () => addToPlaylistDialog([g.u]);
    $('#gRoom', main).onclick = () => addToRoomDialog([g.u]);
    $('#gHide', main).onclick = () => { toggleHidden(g.u); render(); };
    $$('.tabs button', main).forEach((b) => (b.onclick = () => { $$('.tabs button', main).forEach((x) => x.classList.toggle('on', x === b)); $$('[data-tab]', main).forEach((p) => (p.hidden = p.dataset.tab !== b.dataset.t)); }));
    return () => clearInterval(timer);
  });
  return `<div class="game-main">
      <div class="carousel" aria-label="Game thumbnails">${imgs.map((u, k) => `<img referrerpolicy="no-referrer" src="${esc(u)}" alt="${esc(g.cn)} thumbnail ${k + 1}"${k === 0 ? ' class="show"' : ' loading="lazy"'}>`).join('')}
        ${imgs.length > 1 ? `<button class="nav prev" aria-label="Previous image">${ic('left')}</button><button class="nav next" aria-label="Next image">${ic('right')}</button><div class="dots">${imgs.map((_, k) => `<button aria-label="Image ${k + 1}"${k === 0 ? ' class="on"' : ''}></button>`).join('')}</div>` : ''}</div>
      <div>
        <h1 class="game-title">${esc(g.cn)}</h1>
        <div class="game-creator">By <b>${esc(g.c)}</b>${g.cv ? ` <span class="verified" title="Verified creator">${ic('verified')}</span>` : ''}</div>
        <div class="game-buttons">
          <a class="btn btn-cta btn-play" href="${playUrl(g)}" target="_blank" rel="noopener" aria-label="Play ${esc(g.cn)} on Roblox">${ic('play')}<span class="sr-only">Play</span></a>
          <div class="game-actions">
            <button class="btn btn-secondary${fav ? ' on' : ''}" data-fav-big="${g.u}">${ic('star')} ${fav ? 'Favorited' : 'Favorite'}</button>
            <button class="btn btn-secondary" id="gShare">${ic('share')} Share</button>
          </div>
          <div class="game-actions">
            <button class="btn btn-secondary" id="gPlaylist">${ic('list')} Add to playlist</button>
            <button class="btn btn-secondary" id="gRoom">${ic('users')} Add to Game Night</button>
          </div>
          <div class="game-actions">
            <a class="btn btn-control" href="${pageUrl(g)}" target="_blank" rel="noopener">${ic('ext')} View on Roblox.com</a>
            <button class="btn btn-control" id="gHide">${ic('eyeoff')} ${hidden ? 'Unhide' : 'Hide this game'}</button>
          </div>
        </div>
        <div class="vote-bar" title="Likes vs dislikes on Roblox">
          <div class="bar"><span style="width:${r ?? 0}%"></span></div>
          <div class="counts"><span>${ic('thumb')} ${fmt(g.vu)}</span><span>${r == null ? '' : r + '% liked'}</span><span>${ic('thumbdown')} ${fmt(g.vd)}</span></div>
        </div>
        ${flags.length ? `<div class="flags">${flags.map(([c, t]) => `<span class="flag ${c}">${esc(t)}</span>`).join('')}</div>` : ''}
      </div>
    </div>
    <div class="tabs" role="tablist"><button class="on" data-t="about" role="tab">About</button><button data-t="similar" role="tab">Similar Games</button></div>
    <div data-tab="about">
      <h2 style="font-size:20px;margin-bottom:8px">Description</h2>
      <div class="desc">${esc(g.d || 'No description.')}</div>
      <div class="stats">
        <div><div class="label">Playing (now)</div><div class="value">${fmtFull(g.pl)}</div></div>
        <div><div class="label">Favorites</div><div class="value">${fmtFull(g.f)}</div></div>
        <div><div class="label">Visits</div><div class="value">${fmt(g.v)}</div></div>
        <div><div class="label">Created</div><div class="value">${fmtDate(g.cr)}</div></div>
        <div><div class="label">Updated</div><div class="value">${fmtDate(g.up)}</div></div>
        <div><div class="label">Server Size</div><div class="value">${g.mx ?? '—'}</div></div>
        <div><div class="label">Genre</div><div class="value">${esc(g.g || '—')}</div></div>
      </div>
      <p class="note" style="margin-top:10px">Description, thumbnails and numbers are what Roblox shows today. Roblox doesn't publish how a game looked or how many people played it in past years, so the game you join is its current version.</p>
    </div>
    <div data-tab="similar" hidden>${similar.length ? `<div class="game-grid">${similar.map((x) => card(x)).join('')}</div>` : '<p class="note">No similar games with the current filters.</p>'}</div>`;
});

function shareGame(g) { shareLink(`${g.cn} — play it with me`, siteUrl(`#/game/${g.u}`)); }
function toggleHidden(u) {
  const on = !S.hidden.includes(u);
  S.hidden = on ? [u, ...S.hidden] : S.hidden.filter((x) => x !== u); save('hidden');
  toast(on ? 'Hidden. Find it again under Hidden Games.' : 'Game unhidden');
}

// ---- favorites / hidden
route('favorites', () => {
  const favs = S.favs.map((u) => BY.get(u)).filter(Boolean);
  after((main) => {
    $('#favShare', main)?.addEventListener('click', () => shareLink('Our favorite classic Roblox games', siteUrl(`#/shared?name=${encodeURIComponent((S.settings.nick || 'My') + "'s favorites")}&g=${encodeList(S.favs)}`)));
    $('#favRoom', main)?.addEventListener('click', () => addToRoomDialog(S.favs));
    $('#favPl', main)?.addEventListener('click', () => addToPlaylistDialog(S.favs));
  });
  return `<h1 class="page-title">Favorites <span class="btn-row">${favs.length ? `<button class="btn btn-secondary btn-xs" id="favShare">${ic('share')} Share list</button><button class="btn btn-secondary btn-xs" id="favPl">${ic('list')} Save as playlist</button><button class="btn btn-secondary btn-xs" id="favRoom">${ic('users')} Send to Game Night</button>` : ''}</span></h1>
    ${favs.length ? `<p class="result-count">${favs.length} favorites · saved on this device</p><div class="game-grid">${favs.map((g) => card(g, { badge: yearOf(g) > S.settings.year ? `${yearOf(g)}` : '' })).join('')}</div>`
      : `<div class="empty"><h3>No favorites yet</h3><p>Tap the ${ic('star')} on any game to keep it here.</p><a class="btn btn-primary" href="#/games">Browse games</a></div>`}`;
});
route('hidden', () => {
  const list = S.hidden.map((u) => BY.get(u)).filter(Boolean);
  after((main) => {
    $$('[data-unhide]', main).forEach((b) => (b.onclick = () => { toggleHidden(Number(b.dataset.unhide)); render(); }));
    $('#unhideAll', main)?.addEventListener('click', () => { S.hidden = []; save('hidden'); render(); toast('All games unhidden'); });
  });
  return `<h1 class="page-title">Hidden Games ${list.length ? '<button class="btn btn-secondary btn-xs" id="unhideAll">Unhide all</button>' : ''}</h1>
    ${list.length ? `<div class="panel"><ul class="list">${list.map((g) => `<li class="list-row"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt="" loading="lazy"><div class="grow"><a class="name" href="#/game/${g.u}">${esc(g.cn)}</a><div class="meta">By ${esc(g.c)} · ${yearOf(g)}</div></div><button class="btn btn-secondary btn-xs" data-unhide="${g.u}">Unhide</button></li>`).join('')}</ul></div>`
      : '<div class="empty"><h3>Nothing hidden</h3><p>Use “Hide this game” on a game page to keep it out of every list.</p></div>'}`;
});

// ---- playlists
const encodeList = (ids) => ids.map((u) => Number(u).toString(36)).join('.');
const decodeList = (s) => String(s || '').split('.').map((x) => parseInt(x, 36)).filter((n) => Number.isFinite(n) && BY.has(n));
const newId = () => Math.random().toString(36).slice(2, 10);
async function addToPlaylistDialog(ids) {
  const opts = S.playlists.map((p) => `<button class="btn btn-secondary" style="width:100%;margin-bottom:6px;justify-content:flex-start" data-value="${p.id}">${ic('list')} ${esc(p.name)} <span class="note">(${p.games.length})</span></button>`).join('');
  const res = await modal('Add to playlist', `${opts}<div class="form-row" style="margin-top:8px"><label for="npName">New playlist</label><input class="input" id="npName" placeholder="e.g. Saturday classics" maxlength="40"></div>`, [{ label: 'Create & add', cls: 'btn-primary' }]);
  if (!res) return;
  let pl;
  if (res.value) pl = S.playlists.find((p) => p.id === res.value);
  else { const name = $('#npName', res.el)?.value.trim() || 'New playlist'; pl = { id: newId(), name, games: [], created: Date.now() }; S.playlists.unshift(pl); }
  const before = pl.games.length; pl.games = [...new Set([...pl.games, ...ids])]; save('playlists');
  toast(`${pl.games.length - before} added to “${pl.name}”`);
}
route('playlists', () => {
  after((main) => {
    $('#plNew', main).onclick = async () => {
      const res = await modal('New playlist', '<div class="form-row"><label for="pn">Name</label><input class="input" id="pn" maxlength="40" placeholder="Cousins game night"></div>', [{ label: 'Create', cls: 'btn-primary' }]);
      if (!res) return; const name = $('#pn', res.el).value.trim() || 'New playlist';
      const pl = { id: newId(), name, games: [], created: Date.now() }; S.playlists.unshift(pl); save('playlists'); location.hash = `#/playlist/${pl.id}`;
    };
  });
  return `<h1 class="page-title">Playlists <button class="btn btn-primary btn-xs" id="plNew">${ic('plus')} New playlist</button></h1>
    ${S.playlists.length ? `<div class="panel"><ul class="list">${S.playlists.map((p) => { const first = BY.get(p.games[0]); return `<li class="list-row">${first ? `<img referrerpolicy="no-referrer" src="${esc(first.i)}" alt="">` : '<span class="avatar" style="width:56px;height:56px;border-radius:3px">' + ic('list') + '</span>'}<div class="grow"><a class="name" href="#/playlist/${p.id}">${esc(p.name)}</a><div class="meta">${p.games.length} games</div></div><a class="btn btn-secondary btn-xs" href="#/playlist/${p.id}">Open</a></li>`; }).join('')}</ul></div>`
      : '<div class="empty"><h3>No playlists yet</h3><p>Group games for game night, then share the link with your cousins — it opens the same list on their device.</p></div>'}`;
});
route('playlist', ([id]) => {
  const pl = S.playlists.find((p) => p.id === id);
  if (!pl) return '<div class="empty"><h3>Playlist not found</h3><p>Playlists are saved on the device that made them. Ask for a share link instead.</p><a class="btn btn-primary" href="#/playlists">Your playlists</a></div>';
  const games = pl.games.map((u) => BY.get(u)).filter(Boolean);
  after((main) => {
    const saveR = () => { save('playlists'); render(); };
    $$('[data-mv]', main).forEach((b) => (b.onclick = () => { const [u, d] = b.dataset.mv.split(':').map(Number); const i = pl.games.indexOf(u), j = i + d; if (j < 0 || j >= pl.games.length) return; [pl.games[i], pl.games[j]] = [pl.games[j], pl.games[i]]; saveR(); }));
    $$('[data-rm]', main).forEach((b) => (b.onclick = () => { pl.games = pl.games.filter((x) => x !== Number(b.dataset.rm)); saveR(); }));
    $('#plShare', main).onclick = () => shareLink(pl.name, siteUrl(`#/shared?name=${encodeURIComponent(pl.name)}&g=${encodeList(pl.games)}`));
    $('#plRand', main).onclick = () => { if (!games.length) return toast('Add some games first'); location.hash = `#/game/${pickOne(games).u}`; };
    $('#plRoom', main).onclick = () => addToRoomDialog(pl.games);
    $('#plRename', main).onclick = async () => { const res = await modal('Rename playlist', `<input class="input" id="rn" style="width:100%" maxlength="40" value="${esc(pl.name)}">`, [{ label: 'Save', cls: 'btn-primary' }]); if (res) { pl.name = $('#rn', res.el).value.trim() || pl.name; saveR(); } };
    $('#plDel', main).onclick = async () => { const res = await modal('Delete playlist?', `<p>“${esc(pl.name)}” will be removed from this device.</p>`, [{ label: 'Cancel' }, { label: 'Delete', cls: 'btn-primary' }]); if (res && res.button === 1) { S.playlists = S.playlists.filter((p) => p !== pl); save('playlists'); location.hash = '#/playlists'; } };
  });
  return `<h1 class="page-title">${esc(pl.name)}</h1>
    <div class="btn-row" style="margin-bottom:14px">
      <button class="btn btn-primary" id="plShare">${ic('share')} Share with cousins</button>
      <button class="btn btn-secondary" id="plRand">${ic('dice')} Random from list</button>
      <button class="btn btn-secondary" id="plRoom">${ic('users')} Send to Game Night</button>
      <button class="btn btn-control" id="plRename">Rename</button><button class="btn btn-control" id="plDel">Delete</button>
    </div>
    ${games.length ? `<div class="panel"><ul class="list">${games.map((g, i) => `<li class="list-row"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt="" loading="lazy"><div class="grow"><a class="name" href="#/game/${g.u}">${esc(g.cn)}</a><div class="meta">By ${esc(g.c)} · ${yearOf(g)} · ${fmt(g.pl)} playing now</div></div>
      <a class="btn btn-cta btn-xs" href="${playUrl(g)}" target="_blank" rel="noopener">${ic('play')} Play</a>
      <button class="btn btn-control btn-xs" data-mv="${g.u}:-1" aria-label="Move up"${i === 0 ? ' disabled' : ''}>${ic('up')}</button><button class="btn btn-control btn-xs" data-mv="${g.u}:1" aria-label="Move down"${i === games.length - 1 ? ' disabled' : ''}>${ic('down')}</button>
      <button class="btn btn-control btn-xs" data-rm="${g.u}" aria-label="Remove">${ic('close')}</button></li>`).join('')}</ul></div>`
      : '<div class="empty"><h3>Empty playlist</h3><p>Open any game and choose “Add to playlist”.</p></div>'}`;
});
route('shared', (_, q) => {
  const ids = decodeList(q.get('g')), name = (q.get('name') || 'Shared list').slice(0, 40);
  const games = ids.map((u) => BY.get(u));
  after((main) => {
    $('#shSave', main)?.addEventListener('click', () => { const pl = { id: newId(), name, games: ids, created: Date.now() }; S.playlists.unshift(pl); save('playlists'); toast('Saved to your playlists'); location.hash = `#/playlist/${pl.id}`; });
    $('#shFav', main)?.addEventListener('click', () => { S.favs = [...new Set([...S.favs, ...ids])]; save('favs'); toast('Added to your favorites'); render(); });
    $('#shRoom', main)?.addEventListener('click', () => addToRoomDialog(ids));
  });
  return `<h1 class="page-title">${esc(name)}</h1><p class="page-sub">A list someone shared with you.</p>
    ${games.length ? `<div class="btn-row" style="margin-bottom:14px"><button class="btn btn-primary" id="shSave">${ic('list')} Save as my playlist</button><button class="btn btn-secondary" id="shFav">${ic('star')} Add all to favorites</button><button class="btn btn-secondary" id="shRoom">${ic('users')} Send to Game Night</button></div>
      <div class="game-grid">${games.map((g) => card(g)).join('')}</div>` : '<div class="empty"><h3>This link has no games we recognise</h3><p>It may be incomplete — ask for the link again.</p></div>'}`;
});

// ---- nostalgia
route('nostalgia', () => {
  const p = pool();
  const forgotten = SORTS.forgotten.get(p);
  after((main) => {
    const btn = $('#roll', main), slot = $('#slot', main), out = $('#rollOut', main);
    btn.onclick = () => {
      const src = SORTS.forgotten.get(pool()); const base = src.length ? src : pool();
      if (!base.length) return toast('No games with the current filters');
      btn.disabled = true; slot.classList.add('spinning');
      const choice = pickOne(base); let n = 0;
      const tick = () => {
        const g = n < 11 ? pickOne(base) : choice;
        slot.innerHTML = `<img referrerpolicy="no-referrer" src="${esc(g.i)}" alt="">`;
        if (n++ < 11) setTimeout(tick, 60 + n * 14);
        else {
          slot.classList.remove('spinning'); btn.disabled = false;
          out.innerHTML = `<h3>${esc(choice.cn)}</h3><div class="note">By ${esc(choice.c)} · made in ${yearOf(choice)} · ${fmt(choice.v)} visits · ${fmt(choice.pl)} playing now</div>
            <div class="btn-row" style="justify-content:center;margin-top:10px"><a class="btn btn-cta" href="${playUrl(choice)}" target="_blank" rel="noopener">${ic('play')} Play</a><a class="btn btn-secondary" href="#/game/${choice.u}">Details</a><button class="btn btn-secondary" data-fav="${choice.u}">${ic('star')} Save</button></div>`;
          out.classList.remove('pulse'); void out.offsetWidth; out.classList.add('pulse');
        }
      };
      tick();
    };
  });
  return `<h1 class="page-title">Nostalgia</h1>
    <p class="page-sub">Classic games that existed in ${S.settings.year}. Change the year in the time machine at the top.</p>
    <div class="roller"><div class="slot" id="slot">${forgotten[0] ? `<img referrerpolicy="no-referrer" src="${esc(forgotten[0].i)}" alt="">` : ''}</div><div id="rollOut"><h3>Random Forgotten Game</h3><div class="note">${forgotten.length} forgotten games to roll from (over 1M visits, almost nobody playing today)</div></div>
      <div class="btn-row"><button class="btn btn-primary btn-lg" id="roll">${ic('dice')} Roll a forgotten game</button><a class="btn btn-cta btn-lg" href="#/night">${ic('moonstar')} Nostalgia Night</a></div></div>
    ${['forgotten', 'story', 'tycoon', 'obby', 'survival', 'roleplay', 'gems'].map((k) => row(k, sortTitle(k), SORTS[k].get(p), { info: SORTS[k].info, seeAll: `#/see/${k}` })).join('')}
    ${S.settings.year >= 2020 ? row('hits2020', 'Popular around 2020', SORTS.hits2020.get(p), { info: SORTS.hits2020.info, seeAll: '#/see/hits2020' }) : ''}`;
});

route('night', () => {
  const cats = [['all', 'Any classic'], ['forgotten', 'Forgotten'], ['story', 'Story'], ['tycoon', 'Tycoon'], ['obby', 'Obby'], ['survival', 'Survival'], ['roleplay', 'Roleplay'], ['gems', 'Hidden gems']];
  after((main) => {
    let cat = 'all', deck = [];
    const played = new Set(S.night.played || []);
    const src = () => { const p = pool().filter((g) => !played.has(g.u)); const l = cat === 'all' ? p.filter((g) => yearOf(g) <= Math.min(S.settings.year, 2020)).sort(byVisits).slice(0, 400) : SORTS[cat].get(p); return l; };
    const deal = () => {
      const l = src(); const el = $('#deck', main);
      if (l.length < 1) { el.innerHTML = '<p>No unplayed games left in this category. Try another one or reset tonight.</p>'; return; }
      deck = shuffle(l).slice(0, 3);
      el.innerHTML = deck.map((g) => `<div class="choice"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt=""><div><div class="t">${esc(g.cn)}</div><div class="m">${yearOf(g)} · ${esc(g.g || 'Game')} · ${fmt(g.pl)} playing now</div>
        <div class="btn-row" style="margin-top:8px"><a class="btn btn-cta btn-xs" href="${playUrl(g)}" target="_blank" rel="noopener" data-played="${g.u}">${ic('play')} Play</a><button class="btn btn-secondary btn-xs" data-sendroom="${g.u}">To room</button></div></div></div>`).join('');
      $$('[data-played]', el).forEach((a) => a.addEventListener('click', () => { played.add(Number(a.dataset.played)); S.night.played = [...played]; save('night'); drawPlayed(); }));
      $$('[data-sendroom]', el).forEach((b) => (b.onclick = () => addToRoomDialog([Number(b.dataset.sendroom)])));
    };
    const drawPlayed = () => {
      const l = [...played].map((u) => BY.get(u)).filter(Boolean);
      $('#played', main).innerHTML = l.length ? `<ul class="list">${l.map((g) => `<li class="list-row"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt=""><div class="grow"><a class="name" href="#/game/${g.u}">${esc(g.cn)}</a><div class="meta">${yearOf(g)}</div></div>${ic('check')}</li>`).join('')}</ul>` : '<p class="note">Games you launch from the deck show up here so they don\'t come round again tonight.</p>';
    };
    $$('[data-cat]', main).forEach((c) => (c.onclick = () => { cat = c.dataset.cat; $$('[data-cat]', main).forEach((x) => x.classList.toggle('on', x === c)); deal(); }));
    $('#redeal', main).onclick = deal;
    $('#resetNight', main).onclick = () => { played.clear(); S.night.played = []; save('night'); drawPlayed(); deal(); toast('Fresh night started'); };
    deal(); drawPlayed();
  });
  return `<div class="night"><div class="stars"></div><h2>${ic('moonstar')} Nostalgia Night</h2>
      <p>Get everyone on a call, deal three classic games, and pick one together. Each of you presses Play on your own device, then join each other from your Roblox friends list. Want to vote from different houses? <a href="#/rooms" style="color:#8fd3ff">Open a Game Night room</a>.</p>
      <div class="chips" style="position:relative">${cats.map(([k, l], i) => `<button class="chip${i === 0 ? ' on' : ''}" data-cat="${k}">${l}</button>`).join('')}</div>
      <div class="deck" id="deck"></div>
      <div class="btn-row" style="margin-top:16px;position:relative"><button class="btn btn-primary" id="redeal">${ic('dice')} Deal again</button><button class="btn btn-secondary" id="resetNight">Start a fresh night</button></div></div>
    <div class="panel"><h2>Played tonight</h2><div id="played"></div></div>`;
});

// ---- game night rooms
const api = async (url, body) => {
  let r;
  try { r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' }); }
  catch { throw new Error('Could not reach the server. Check your connection.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || `Error ${r.status}`), { status: r.status });
  return j;
};
async function needNick() {
  if (S.settings.nick) return S.settings.nick;
  const res = await modal('Pick a nickname', '<p class="note">Shown to your cousins in the room. Don\'t use your Roblox password or anything private.</p><input class="input" id="nk" style="width:100%" maxlength="20" placeholder="e.g. Sam">', [{ label: 'Continue', cls: 'btn-primary' }]);
  if (!res) return null;
  S.settings.nick = $('#nk', res.el).value.trim().slice(0, 20) || 'Player'; save('settings'); buildNav();
  return S.settings.nick;
}
async function addToRoomDialog(ids) {
  const codes = Object.keys(S.rooms);
  if (!(await hasApi())) return toast('Game Night rooms need the server version of this site.');
  if (!codes.length) { toast('Create or join a Game Night room first'); location.hash = '#/rooms'; return; }
  let code = codes[0];
  if (codes.length > 1) {
    const res = await modal('Send to which room?', codes.map((c) => `<button class="btn btn-secondary" style="width:100%;margin-bottom:6px" data-value="${c}">Room ${c}</button>`).join(''));
    if (!res || !res.value) return; code = res.value;
  }
  try { await api(`api/rooms/${code}/action`, ids.length === 1 ? { action: 'add', memberId: S.rooms[code], u: ids[0] } : { action: 'addMany', memberId: S.rooms[code], list: ids }); toast(`Sent to room ${code}`); }
  catch (e) { toast(e.message); if (e.status === 404) { delete S.rooms[code]; save('rooms'); } }
}
route('rooms', async () => {
  const ok = await hasApi();
  if (!ok) return `<h1 class="page-title">Game Night</h1><div class="callout"><b>Rooms need the server.</b> This copy of the site is running without its backend (for example on static hosting), so live rooms are off. Playlists and share links still work. See the README for one-click hosting with rooms.</div>`;
  after((main) => {
    $('#mkRoom', main).onclick = async () => {
      const nick = await needNick(); if (!nick) return;
      try { const r = await api('api/rooms', { name: $('#rName', main).value, nick, year: S.settings.year }); S.rooms[r.room.code] = r.memberId; save('rooms'); location.hash = `#/room/${r.room.code}`; }
      catch (e) { toast(e.message); }
    };
    $('#joinForm', main).onsubmit = (e) => { e.preventDefault(); const c = $('#rCode', main).value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 4) return toast('Enter the 5-letter room code'); location.hash = `#/room/${c}`; };
    $$('[data-forget]', main).forEach((b) => (b.onclick = () => { delete S.rooms[b.dataset.forget]; save('rooms'); render(); }));
  });
  const mine = Object.keys(S.rooms);
  return `<h1 class="page-title">Game Night</h1>
    <p class="page-sub">Vote on what to play from different houses. No accounts, no Roblox login — just a nickname and a room code.</p>
    <div class="two-col">
      <div class="panel"><h2>Start a room</h2><div class="form-row"><label for="rName">Room name</label><input class="input" id="rName" maxlength="40" placeholder="Cousins Game Night"></div><button class="btn btn-primary" id="mkRoom">${ic('plus')} Create room</button></div>
      <form class="panel" id="joinForm"><h2>Join a room</h2><div class="form-row"><label for="rCode">Room code</label><input class="input" id="rCode" maxlength="8" placeholder="ABCDE" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:3px;font-weight:700"></div><button class="btn btn-cta" type="submit">Join</button></form>
    </div>
    ${mine.length ? `<div class="panel"><h2>Your rooms</h2><ul class="list">${mine.map((c) => `<li class="list-row"><div class="grow"><a class="name" href="#/room/${c}">Room ${c}</a></div><a class="btn btn-secondary btn-xs" href="#/room/${c}">Open</a><button class="btn btn-control btn-xs" data-forget="${c}">Forget</button></li>`).join('')}</ul></div>` : ''}
    <div class="callout"><b>How joining the same game works:</b> everyone presses Play on the picked game. Roblox puts you in a server; the first person in can be joined from the others' Roblox friends list (“Join” on their profile), or use a private server if the game offers one. A website can't choose a Roblox server for you.</div>`;
});
route('room', async ([codeRaw]) => {
  const code = String(codeRaw || '').toUpperCase();
  if (!(await hasApi())) { location.hash = '#/rooms'; return ''; }
  let room;
  try {
    if (!S.rooms[code]) {
      const nick = await needNick(); if (!nick) { location.hash = '#/rooms'; return ''; }
      const r = await api(`api/rooms/${code}/action`, { action: 'join', nick }); S.rooms[code] = r.memberId; save('rooms'); room = r.room;
    } else room = (await api(`api/rooms/${code}?member=${S.rooms[code]}`)).room;
    if (!room.members.some((m) => m.you)) { const r = await api(`api/rooms/${code}/action`, { action: 'join', nick: S.settings.nick || 'Player', memberId: S.rooms[code] }); S.rooms[code] = r.memberId; save('rooms'); room = r.room; }
  } catch (e) {
    if (e.status === 404) { delete S.rooms[code]; save('rooms'); }
    return `<div class="empty"><h3>Can't open room ${esc(code)}</h3><p>${esc(e.message)}</p><a class="btn btn-primary" href="#/rooms">Back to Game Night</a></div>`;
  }
  const me = S.rooms[code];
  after((main) => {
    let version = -1, timer, lastPick = room.pick && room.pick.at;
    const act = async (body) => {
      try { const r = await api(`api/rooms/${code}/action`, { ...body, memberId: me }); if (r.room) draw(r.room); }
      catch (e) { toast(e.message); }
    };
    const draw = (r) => {
      if (r.version === version) return; version = r.version;
      $('#members', main).innerHTML = r.members.map((m) => `<span class="member${m.online ? ' online' : ''}"><span class="avatar">${esc(m.nick[0] || '?')}</span>${esc(m.nick)}${m.you ? ' (you)' : ''}<span class="dot" title="${m.online ? 'online' : 'away'}"></span></span>`).join('');
      const pick = r.pick && BY.get(r.pick.u);
      $('#pick', main).innerHTML = pick ? `<div class="pick-card"><img referrerpolicy="no-referrer" src="${esc(pick.i)}" alt=""><div class="grow"><div class="note">Tonight's pick</div><h3>${esc(pick.cn)}</h3><div class="note">By ${esc(pick.c)} · ${yearOf(pick)}</div></div><a class="btn btn-cta btn-play" href="${playUrl(pick)}" target="_blank" rel="noopener">${ic('play')} Play</a></div>` : '<p class="note">No pick yet. Add games, vote, then lock in the winner — or roll a random one.</p>';
      if (r.pick && r.pick.at !== lastPick) { lastPick = r.pick.at; $('#pick', main).classList.remove('pulse'); void main.offsetWidth; $('#pick', main).classList.add('pulse'); toast(`Pick: ${pick ? pick.cn : 'a game'}!`); }
      const q = r.queue.map((u) => BY.get(u)).filter(Boolean).sort((a, b) => (r.votes[b.u] || []).length - (r.votes[a.u] || []).length);
      $('#queue', main).innerHTML = q.length ? `<ul class="list">${q.map((g) => { const v = r.votes[g.u] || []; const mine = v.includes(me); const who = v.map((id) => (r.members.find((m) => m.id === id) || {}).nick).filter(Boolean).join(', '); return `<li class="list-row"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt="" loading="lazy"><div class="grow"><a class="name" href="#/game/${g.u}">${esc(g.cn)}</a><div class="meta">${yearOf(g)} · ${who ? 'Votes: ' + esc(who) : 'No votes yet'}</div></div><button class="btn btn-secondary btn-xs vote-btn${mine ? ' on' : ''}" data-vote="${g.u}" aria-pressed="${mine}">${ic('thumb')} ${v.length}</button><button class="btn btn-control btn-xs" data-rmq="${g.u}" aria-label="Remove from queue">${ic('close')}</button></li>`; }).join('')}</ul>` : '<p class="note">The queue is empty. Search below, or send games from any game page, your favorites or a playlist.</p>';
      $('#log', main).innerHTML = r.log.slice().reverse().map((l) => `<div>${new Date(l.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${esc(l.msg)}</div>`).join('');
      $$('[data-vote]', main).forEach((b) => (b.onclick = () => act({ action: 'vote', u: Number(b.dataset.vote) })));
      $$('[data-rmq]', main).forEach((b) => (b.onclick = () => act({ action: 'remove', u: Number(b.dataset.rmq) })));
    };
    const poll = async () => {
      if (document.hidden) return;
      try { const j = await api(`api/rooms/${code}?member=${me}`); draw(j.room); $('#conn', main).textContent = ''; }
      catch (e) { $('#conn', main).textContent = e.status === 404 ? 'This room has closed.' : 'Reconnecting…'; }
    };
    draw(room); timer = setInterval(poll, 2500);
    document.addEventListener('visibilitychange', poll);
    $('#rShare', main).onclick = () => shareLink(`Join my Game Night room ${code}`, siteUrl(`#/room/${code}`));
    $('#rTop', main).onclick = () => act({ action: 'pickTop' });
    $('#rRand', main).onclick = () => act({ action: 'pickRandom' });
    $('#rClassic', main).onclick = () => { const p = pool().filter((g) => yearOf(g) <= 2020).sort(byVisits).slice(0, 300); if (!p.length) return toast('No games with current filters'); act({ action: 'pick', u: pickOne(p).u }); };
    $('#rClear', main).onclick = () => act({ action: 'clearVotes' });
    $('#rFavs', main).onclick = () => S.favs.length ? act({ action: 'addMany', list: S.favs.slice(0, 60) }) : toast('You have no favorites yet');
    $('#rLeave', main).onclick = async () => { await act({ action: 'leave' }); delete S.rooms[code]; save('rooms'); location.hash = '#/rooms'; };
    const si = $('#rSearch', main), sr = $('#rResults', main);
    si.addEventListener('input', () => {
      const res = searchGames(si.value, pool()).slice(0, 8);
      sr.innerHTML = res.map((g) => `<li class="list-row"><img referrerpolicy="no-referrer" src="${esc(g.i)}" alt=""><div class="grow"><span class="name">${esc(g.cn)}</span><div class="meta">${yearOf(g)} · By ${esc(g.c)}</div></div><button class="btn btn-primary btn-xs" data-addq="${g.u}">${ic('plus')} Add</button></li>`).join('');
      $$('[data-addq]', sr).forEach((b) => (b.onclick = () => { act({ action: 'add', u: Number(b.dataset.addq) }); b.disabled = true; b.textContent = 'Added'; }));
    });
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', poll); };
  });
  return `<h1 class="page-title">${esc(room.name)} <span class="note" id="conn"></span></h1>
    <div class="two-col">
      <div class="panel"><div class="note">Room code</div><div class="room-code">${esc(code)}</div>
        <div class="btn-row" style="margin-top:10px"><button class="btn btn-primary" id="rShare">${ic('share')} Invite cousins</button><button class="btn btn-control" id="rLeave">Leave room</button></div>
        <h2 style="margin-top:16px">Who's here</h2><div class="members" id="members"></div></div>
      <div class="panel"><h2>Tonight's pick</h2><div id="pick"></div>
        <div class="btn-row" style="margin-top:12px"><button class="btn btn-cta" id="rTop">${ic('check')} Lock in top vote</button><button class="btn btn-secondary" id="rRand">${ic('dice')} Random from queue</button><button class="btn btn-secondary" id="rClassic">${ic('rewind')} Random classic</button></div></div>
    </div>
    <div class="two-col">
      <div class="panel"><h2>Vote for the next game</h2><div id="queue"></div><div class="btn-row" style="margin-top:10px"><button class="btn btn-control btn-xs" id="rClear">Reset votes</button></div></div>
      <div class="panel"><h2>Add games</h2><input class="input" id="rSearch" type="search" style="width:100%" placeholder="Search games to add"><ul class="list" id="rResults"></ul>
        <div class="btn-row" style="margin-top:10px"><button class="btn btn-secondary btn-xs" id="rFavs">${ic('star')} Add my favorites</button></div>
        <h2 style="margin-top:16px">Activity</h2><div class="log" id="log"></div></div>
    </div>`;
});

// ---- settings & about
route('settings', () => {
  after((main) => {
    $('#nick', main).onchange = (e) => { S.settings.nick = e.target.value.trim().slice(0, 20); save('settings'); buildNav(); markNav('settings'); toast('Nickname saved'); };
    $$('[name=theme]', main).forEach((r) => (r.onchange = () => { S.settings.theme = r.value; save('settings'); applyTheme(); }));
    bindChips(main, () => {});
    $('#addForm', main).onsubmit = async (e) => {
      e.preventDefault(); const btn = $('#addBtn', main); btn.disabled = true;
      try { const r = await api('api/add-game', { link: $('#addLink', main).value }); toast(r.existed ? 'Already in the list' : `Added ${r.game.cn}`); await loadCatalog(); location.hash = `#/game/${r.game.u}`; }
      catch (err) { toast(err.status === 404 ? 'Adding games needs the server version.' : err.message); }
      finally { btn.disabled = false; }
    };
    $('#reset', main).onclick = async () => { const r = await modal('Clear everything on this device?', '<p>Favorites, playlists, hidden games, history and settings will be erased from this browser.</p>', [{ label: 'Cancel' }, { label: 'Erase', cls: 'btn-primary' }]); if (r && r.button === 1) { Object.keys(localStorage).filter((k) => k.startsWith('rw.')).forEach((k) => localStorage.removeItem(k)); location.hash = '#/home'; location.reload(); } };
    $('#export', main).onclick = () => copyText(JSON.stringify({ favs: S.favs, playlists: S.playlists, hidden: S.hidden }), 'Backup copied — paste it somewhere safe');
    $('#import', main).onclick = async () => { const r = await modal('Restore a backup', '<textarea class="input" id="imp" rows="5" style="width:100%" placeholder="Paste backup text"></textarea>', [{ label: 'Restore', cls: 'btn-primary' }]); if (!r) return; try { const j = JSON.parse($('#imp', r.el).value); ['favs', 'playlists', 'hidden'].forEach((k) => { if (Array.isArray(j[k])) { S[k] = j[k]; save(k); } }); toast('Backup restored'); render(); } catch { toast('That backup text is not valid'); } };
  });
  return `<h1 class="page-title">Settings</h1>
    <div class="two-col">
      <div class="panel"><h2>You</h2><div class="form-row"><label for="nick">Nickname (shown in Game Night rooms)</label><input class="input" id="nick" maxlength="20" value="${esc(S.settings.nick)}" placeholder="e.g. Sam"></div>
        <p class="note">This site never asks for your Roblox username, password or cookies. Your favorites and playlists are stored only in this browser.</p>
        <h2 style="margin-top:14px">Theme</h2>
        <label class="switch-row"><input type="radio" name="theme" value="light"${S.settings.theme !== 'dark' ? ' checked' : ''}><span>Light<small>The classic white look</small></span></label>
        <label class="switch-row"><input type="radio" name="theme" value="dark"${S.settings.theme === 'dark' ? ' checked' : ''}><span>Dark<small>The 2019–2020 dark theme</small></span></label></div>
      <div class="panel"><h2>Content filters</h2><p class="note" style="margin-bottom:10px">Filters are estimates from public data — they will miss some games and catch a few good ones. You can always hide games yourself.</p>${filterChips()}</div>
    </div>
    <div class="two-col">
      <form class="panel" id="addForm"><h2>Add a game you remember</h2><p class="note">Paste its Roblox link (roblox.com/games/…). It's checked against Roblox and added for everyone on this site if it was created before 2023.</p>
        <div class="btn-row" style="margin-top:8px"><input class="input" id="addLink" style="flex:1" placeholder="https://www.roblox.com/games/…" required><button class="btn btn-primary" id="addBtn">Add</button></div></form>
      <div class="panel"><h2>Your data</h2><div class="btn-row"><button class="btn btn-secondary" id="export">Copy backup</button><button class="btn btn-secondary" id="import">Restore backup</button><button class="btn btn-control" id="reset">Erase all</button></div></div>
    </div>`;
});
route('about', () => `<h1 class="page-title">About Rewind 2020</h1>
  <div class="panel"><h2>Unofficial fan project</h2><p>Rewind 2020 is a fan-made, non-commercial site that recreates the feel of browsing Roblox around 2020 so friends and family can rediscover classic games together. It is <b>not</b> made by, endorsed by, or affiliated with Roblox Corporation. The look is an approximation built from scratch — no Roblox logos or site code are used.</p></div>
  <div class="panel"><h2>Where the data comes from</h2><p>${CAT.games.length.toLocaleString()} games, collected from Roblox's public web APIs (game details, thumbnails, votes and search). Game names, creators, descriptions, creation dates, thumbnails, visits, favorites and player counts are exactly what Roblox reports. The list was rebuilt ${fmtDate(CAT.generatedAt)}; player counts last refreshed ${new Date(CAT.liveAt).toLocaleString()}.</p>
    <p>The “Popular around 2020” and “Classic …” collections are hand-picked titles looked up on Roblox — an editor's memory of the era, not official historical rankings.</p></div>
  <div class="panel"><h2>Limitations</h2><ul>
    <li><b>Games open as they are today.</b> A website can't bring back old versions of Roblox games. When you press Play you get the current game, which may have changed a lot since 2020.</li>
    <li><b>No historical statistics exist publicly.</b> Roblox doesn't publish past player counts, rankings or front pages. All numbers shown are today's. The time machine filters by each game's real creation date.</li>
    <li><b>Thumbnails are current.</b> Roblox's API only serves a game's current icon and screenshots, so some classic games show their modern artwork.</li>
    <li><b>Titles are tidied.</b> Update tags and emoji like “[UPD 🎁]” are stripped to show the classic name; the real current title is on each game page.</li>
    <li><b>Filters are estimates.</b> Clickbait, simulator, copy, “changed a lot” and AI-thumbnail labels come from simple rules on public data, not from image analysis.</li>
    <li><b>Joining the same server.</b> Everyone presses Play, then joins each other through the Roblox friends list or a private server. Websites can't pick a server.</li>
    <li><b>Era looks.</b> Years 2014–2018 switch to the blue-header look of that period; the layout itself stays 2020-style.</li></ul></div>
  <div class="panel"><h2>Safety</h2><p>This site never asks for Roblox passwords, cookies, tokens or downloads. Every Play button goes to <b>roblox.com</b>, which opens the official Roblox app. Game Night rooms use a nickname only and close after 48 hours of no activity.</p></div>`);
route('notfound', () => '<div class="empty"><h3>Page not found</h3><a class="btn btn-primary" href="#/home">Go home</a></div>');

// ---------------------------------------------------------------- boot
async function boot() {
  buildShell();
  const main = $('#main');
  main.innerHTML = '<div class="loading"><div class="spinner"></div><div>Loading classic games…</div></div>';
  for (let attempt = 0; ; attempt++) {
    try { await loadCatalog(); break; }
    catch (e) {
      if (e.building) {
        main.innerHTML = `<div class="loading"><div class="spinner"></div><div><b>Setting up for the first time</b></div><div class="note" style="max-width:420px;text-align:center">${esc(e.message)} This page refreshes by itself.</div>${e.progress ? `<div style="font-weight:700">${esc(e.progress)}</div>` : ''}</div>`;
        await new Promise((r) => setTimeout(r, 5000)); continue;
      }
      main.innerHTML = `<div class="empty"><h3>Couldn't load the game list</h3><p>${esc(e.message)}. Check your internet connection.</p><button class="btn btn-primary" id="retry">Try again</button></div>`;
      await new Promise((r) => $('#retry').addEventListener('click', r, { once: true }));
      main.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    }
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
  // refresh live counts quietly every 10 minutes
  setInterval(async () => { if (document.hidden) return; try { await loadCatalog(); } catch {} }, 600000);
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
