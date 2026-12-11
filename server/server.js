// Rewind 2020 — unofficial fan project server. Zero dependencies (Node 18+).
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { crawl, refreshLive, addGame, loadCatalog } = require('./crawl');
const rooms = require('./rooms');

const PORT = Number(process.env.PORT || 8080);
const PUBLIC = path.join(__dirname, '..', 'public');
const RECRAWL_HOURS = Number(process.env.RECRAWL_HOURS || 24);
const LIVE_MINUTES = Number(process.env.LIVE_MINUTES || 10);

let catalog = loadCatalog();
let catalogGz = null, catalogEtag = null, knownIds = new Set();
const status = { state: catalog ? 'ready' : 'building', error: null, progress: '', startedAt: new Date().toISOString() };

function setCatalog(c) {
  catalog = c;
  const body = Buffer.from(JSON.stringify(c));
  catalogGz = zlib.gzipSync(body);
  catalogEtag = `"${c.liveAt}-${c.games.length}"`;
  knownIds = new Set(c.games.map((g) => g.u));
  status.state = 'ready'; status.error = null;
}
if (catalog) setCatalog(catalog);

let busy = false;
async function rebuild() {
  if (busy) return; busy = true;
  if (!catalog) status.state = 'building';
  try { setCatalog(await crawl({ onPartial: (c) => { if (!catalog || catalog.games.length < c.games.length) setCatalog(c); }, onProgress: (t) => { status.progress = t; } })); status.progress = ''; }
  catch (e) { status.error = e.message; if (!catalog) status.state = 'error'; console.error('[server] crawl failed:', e.message); }
  finally { busy = false; }
}
async function live() {
  if (busy || !catalog) return; busy = true;
  try { setCatalog(await refreshLive(catalog)); }
  catch (e) { console.warn('[server] live refresh failed:', e.message); }
  finally { busy = false; }
}

if (process.env.NO_CRAWL !== '1') {
  const age = catalog ? Date.now() - Date.parse(catalog.generatedAt) : Infinity;
  if (age > RECRAWL_HOURS * 3600e3) rebuild(); else setTimeout(live, 5000);
  setInterval(() => {
    const a = catalog ? Date.now() - Date.parse(catalog.generatedAt) : Infinity;
    if (a > RECRAWL_HOURS * 3600e3) rebuild(); else live();
  }, LIVE_MINUTES * 60e3).unref();
}

// --- tiny helpers ---
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': `default-src 'self'; img-src 'self' https: data:${process.env.CSP_EXTRA_IMG ? ' ' + process.env.CSP_EXTRA_IMG : ''}; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`,
};
function send(res, code, obj, headers = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...headers });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 64 * 1024) { reject(Object.assign(new Error('Body too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('Invalid JSON'), { status: 400 })); } });
    req.on('error', reject);
  });
}
// simple per-IP rate limit for writes
const hits = new Map();
function limited(ip, max = 120) {
  const now = Date.now(), w = hits.get(ip) || { n: 0, t: now };
  if (now - w.t > 60000) { w.n = 0; w.t = now; }
  w.n++; hits.set(ip, w);
  return w.n > max;
}
setInterval(() => hits.clear(), 300000).unref();

function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel === '/' || !path.extname(rel)) rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain', ...SECURITY_HEADERS }); return res.end('Not found'); }
    const ext = path.extname(file);
    const longCache = /\/(fonts|icons)\//.test(file);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': longCache ? 'public, max-age=2592000, immutable' : 'no-cache', ...SECURITY_HEADERS };
    if (ext === '.webmanifest' || file.endsWith('sw.js')) headers['Cache-Control'] = 'no-cache';
    const gz = /gzip/.test(req.headers['accept-encoding'] || '') && /\.(html|js|css|json|svg|webmanifest)$/.test(ext);
    if (gz) headers['Content-Encoding'] = 'gzip';
    res.writeHead(200, headers);
    const stream = fs.createReadStream(file);
    (gz ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    if (p === '/api/health') return send(res, 200, { ok: true });
    if (p === '/api/status') return send(res, 200, { ...status, games: catalog ? catalog.games.length : 0, generatedAt: catalog && catalog.generatedAt, liveAt: catalog && catalog.liveAt });
    if (p === '/api/catalog' || p === '/data/catalog.json') {
      if (!catalog) return send(res, 503, { error: status.state === 'error' ? `Could not build the game list: ${status.error}` : 'The game list is being built from Roblox for the first time. This takes a few minutes.', state: status.state, progress: status.progress });
      if (req.headers['if-none-match'] === catalogEtag) { res.writeHead(304, { ETag: catalogEtag }); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip', ETag: catalogEtag, 'Cache-Control': 'no-cache', ...SECURITY_HEADERS });
      return res.end(catalogGz);
    }
    if (p === '/api/add-game' && req.method === 'POST') {
      if (limited(ip, 10)) return send(res, 429, { error: 'Slow down a little and try again in a minute.' });
      if (!catalog) return send(res, 503, { error: 'The game list is still being built.' });
      const { link } = await readBody(req);
      const m = String(link || '').match(/(?:games\/|placeId=|^)(\d{3,15})/);
      if (!m) return send(res, 400, { error: 'Paste a Roblox game link like roblox.com/games/123456/Name or just the number.' });
      const r = await addGame(catalog, Number(m[1]));
      setCatalog(catalog);
      return send(res, 200, r);
    }
    if (p === '/api/rooms' && req.method === 'POST') {
      if (limited(ip, 20)) return send(res, 429, { error: 'Too many rooms created. Try again in a minute.' });
      return send(res, 200, rooms.create(await readBody(req)));
    }
    const m = p.match(/^\/api\/rooms\/([A-Za-z0-9]{4,8})(\/action)?$/);
    if (m) {
      if (req.method === 'GET') return send(res, 200, { room: rooms.get(m[1], url.searchParams.get('member')) });
      if (req.method === 'POST' && m[2]) {
        if (limited(ip)) return send(res, 429, { error: 'Slow down a little.' });
        return send(res, 200, rooms.act(m[1], await readBody(req), (u) => knownIds.has(u)));
      }
    }
    if (p.startsWith('/api/')) return send(res, 404, { error: 'Not found' });
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return serveStatic(req, res, p);
  } catch (e) {
    const code = e.status || 500;
    if (code === 500) console.error('[server]', e);
    return send(res, code, { error: code === 500 ? `Something went wrong: ${e.message}` : e.message });
  }
});

server.listen(PORT, () => console.log(`[server] Rewind 2020 running on http://localhost:${PORT} (${catalog ? catalog.games.length + ' games loaded' : 'building game list…'})`));
module.exports = server;
