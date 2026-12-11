// Thin client for Roblox's public, unauthenticated web APIs.
// No cookies, tokens or passwords are ever sent. Base URLs can be overridden
// (ROBLOX_API_OVERRIDE) so the test suite can point at a local mock.
'use strict';

const OVERRIDE = process.env.ROBLOX_API_OVERRIDE || '';
const host = (sub) => OVERRIDE ? `${OVERRIDE}/${sub}` : `https://${sub}.roblox.com`;

const UA = 'Rewind2020-FanProject/1.0 (+unofficial; public data only)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCall = 0;
const MIN_GAP_MS = Number(process.env.ROBLOX_MIN_GAP_MS || 350); // be polite

async function getJSON(url, { tries = 4 } = {}) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    let res;
    try {
      res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
    } catch (e) {
      if (attempt === tries) throw new Error(`network error for ${url}: ${e.message}`);
      await sleep(1000 * attempt);
      continue;
    }
    if (res.status === 429 || res.status >= 500) {
      if (attempt === tries) throw new Error(`HTTP ${res.status} for ${url}`);
      const ra = Number(res.headers.get('retry-after')) || 0;
      await sleep(Math.min(Math.max(ra * 1000, 1500 * attempt), 8000));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }
}

const chunk = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };

// Full game details (name, description, creator, created, playing, visits…), 50 per call.
async function gameDetails(universeIds) {
  const out = [];
  for (const part of chunk(universeIds, 50)) {
    const j = await getJSON(`${host('games')}/v1/games?universeIds=${part.join(',')}`);
    out.push(...(j.data || []));
  }
  return out;
}

async function votes(universeIds) {
  const out = {};
  for (const part of chunk(universeIds, 50)) {
    try {
      const j = await getJSON(`${host('games')}/v1/games/votes?universeIds=${part.join(',')}`);
      for (const v of j.data || []) out[v.id] = { up: v.upVotes, down: v.downVotes };
    } catch (e) { console.warn('[roblox] votes:', e.message); }
  }
  return out;
}

// Square game icons.
async function icons(universeIds, size = '256x256') {
  const out = {};
  for (const part of chunk(universeIds, 100)) {
    try {
      const j = await getJSON(`${host('thumbnails')}/v1/games/icons?universeIds=${part.join(',')}&returnPolicy=PlaceHolder&size=${size}&format=Png&isCircular=false`);
      for (const t of j.data || []) if (t.state === 'Completed' && t.imageUrl) out[t.targetId] = t.imageUrl;
    } catch (e) { console.warn('[roblox] icons:', e.message); }
  }
  return out;
}

// Wide (16:9) game thumbnails, up to `count` per game.
async function thumbnails(universeIds, count = 3) {
  const out = {};
  for (const part of chunk(universeIds, 30)) {
    try {
      const j = await getJSON(`${host('thumbnails')}/v1/games/multiget/thumbnails?universeIds=${part.join(',')}&countPerUniverse=${count}&defaults=true&size=768x432&format=Png&isCircular=false`);
      for (const g of j.data || []) {
        out[g.universeId] = (g.thumbnails || []).filter((t) => t.state === 'Completed' && t.imageUrl).map((t) => t.imageUrl);
      }
    } catch (e) { console.warn('[roblox] thumbnails:', e.message); }
  }
  return out;
}

async function universeForPlace(placeId) {
  const j = await getJSON(`${host('apis')}/universes/v1/places/${placeId}/universe`);
  return j && j.universeId ? Number(j.universeId) : null;
}

// Collect every object carrying a universeId from a search response,
// whatever nesting Roblox uses this month.
function collectGames(node, out) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) { node.forEach((n) => collectGames(n, out)); return out; }
  if (node.universeId && (node.name || node.contentType === 'Game')) {
    out.push({ universeId: Number(node.universeId), name: node.name, rootPlaceId: node.rootPlaceId });
  }
  for (const k of Object.keys(node)) if (typeof node[k] === 'object') collectGames(node[k], out);
  return out;
}

// Game search. Returns [{universeId, name, rootPlaceId}] for up to `pages` pages.
async function search(query, pages = 1) {
  const sessionId = cryptoRandom();
  const results = [];
  let token = '';
  for (let p = 0; p < pages; p++) {
    const url = `${host('apis')}/search-api/omni-search?searchQuery=${encodeURIComponent(query)}&sessionId=${sessionId}&pageType=all${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`;
    let j;
    try { j = await getJSON(url, { tries: 2 }); } catch (e) { console.warn('[roblox] search:', query, e.message); break; }
    collectGames(j.searchResults || j, results);
    token = j.nextPageToken;
    if (!token) break;
  }
  const seen = new Set();
  return results.filter((r) => !seen.has(r.universeId) && seen.add(r.universeId));
}

// Front-page sorts (a second, independent discovery source).
async function exploreSorts() {
  try {
    const j = await getJSON(`${host('apis')}/explore-api/v1/get-sorts?sessionId=${cryptoRandom()}`);
    return collectGames(j.sorts || j, []);
  } catch (e) { console.warn('[roblox] explore:', e.message); return []; }
}

function cryptoRandom() { return require('crypto').randomUUID(); }

module.exports = { gameDetails, votes, icons, thumbnails, universeForPlace, search, exploreSorts, getJSON };
