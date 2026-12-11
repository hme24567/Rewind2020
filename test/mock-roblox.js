// TEST ONLY. A fake stand-in for Roblox's public APIs so the crawler, server and
// UI can be exercised without network access. Every game here is a made-up
// fixture ("TEST FIXTURE" in its description) and is never shipped.
'use strict';
const http = require('http');
const zlib = require('zlib');

const PORT = Number(process.env.MOCK_PORT || 9911);
const SUBJECTS = ['Obby', 'Tycoon', 'Story', 'Survival', 'Roleplay', 'Racing', 'Horror', 'Sword Fight', 'Pizza', 'Island', 'Castle', 'Space'];
const CURATED = ['Tower of Hell', 'Camping', 'Natural Disaster Survival', 'Lumber Tycoon 2', 'MeepCity', 'Speed Run 4', 'Break In', 'Piggy'];
const games = [];
let id = 1000;
const rnd = (() => { let s = 42; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })();
for (let i = 0; i < 320; i++) {
  const subj = SUBJECTS[i % SUBJECTS.length];
  let name = `Test ${subj} ${i}`;
  if (i < CURATED.length) name = CURATED[i];
  if (i % 37 === 5) name = `🔥🔥 [UPD x2] FREE ROBUX ${subj} Simulator!!! 🔥`;
  if (i % 41 === 7) name = `${subj} Clicker Simulator ${i}`;
  if (i === 300) name = 'Tower of Hell'; // a later low-visit copy of fixture 0
  const year = i === 300 ? 2022 : 2008 + Math.floor(rnd() * 17); // 2008–2024
  const visits = i === 300 ? 30000 : Math.floor(Math.pow(10, 5 + rnd() * 4.5));
  games.push({
    id: ++id, rootPlaceId: id * 10 + 7, name,
    description: `TEST FIXTURE ${i}. Not a real game.\nLine two of the description.`,
    creator: { id: 1, name: `Fixture Studio ${i % 9}`, type: 'Group', hasVerifiedBadge: i % 4 === 0 },
    playing: Math.floor(rnd() * (i % 5 === 0 ? 50 : 30000)), visits, maxPlayers: 6 + (i % 30),
    created: new Date(Date.UTC(year, Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27))).toISOString(),
    updated: new Date(Date.now() - (i % 3 === 0 ? 5 : 400) * 86400000).toISOString(),
    favoritedCount: Math.floor(visits / 40), genre: 'All', genre_l1: subj === 'Horror' ? 'Survival' : subj === 'Roleplay' ? 'Roleplay & Avatar Sim' : subj === 'Racing' ? 'Sports & Racing' : subj === 'Obby' ? 'Obby & Platformer' : 'Adventure',
  });
}
const byId = new Map(games.map((g) => [g.id, g]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

// 64x64 solid PNG per game so thumbnails really load
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunkPng = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(seed, w, h) {
  const hue = (seed * 47) % 360, f = (n) => { const k = (n + hue / 30) % 12; return Math.round(255 * (0.55 - 0.35 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  const [r, g, b] = [f(0), f(8), f(4)];
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3, s = ((x >> 3) + (y >> 3)) & 1 ? 1 : 0.85; raw[o] = r * s; raw[o + 1] = g * s; raw[o + 2] = b * s; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunkPng('IHDR', ih), chunkPng('IDAT', zlib.deflateSync(raw)), chunkPng('IEND', Buffer.alloc(0))]);
}

http.createServer(async (req, res) => {
  if (process.env.MOCK_SEARCH_DELAY && req.url.includes('omni-search')) await new Promise((r) => setTimeout(r, Number(process.env.MOCK_SEARCH_DELAY)));
  const u = new URL(req.url, 'http://x');
  const json = (o) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(o)); };
  const ids = (u.searchParams.get('universeIds') || '').split(',').map(Number).filter(Boolean);
  const base = `http://localhost:${PORT}`;
  let m;
  if (u.pathname === '/games/v1/games') return json({ data: ids.map((i) => byId.get(i)).filter(Boolean) });
  if (u.pathname === '/games/v1/games/votes') return json({ data: ids.map((i) => ({ id: i, upVotes: 1000 + (i * 7919) % 90000, downVotes: 100 + (i * 104729) % 20000 })) });
  if (u.pathname === '/thumbnails/v1/games/icons') return json({ data: ids.map((i) => ({ targetId: i, state: i % 53 === 0 ? 'Blocked' : 'Completed', imageUrl: i % 53 === 0 ? null : `${base}/img/${i}/icon.png` })) });
  if (u.pathname === '/thumbnails/v1/games/multiget/thumbnails') return json({ data: ids.map((i) => ({ universeId: i, thumbnails: [1, 2, 3].map((k) => ({ state: 'Completed', imageUrl: `${base}/img/${i * 10 + k}/wide.png` })) })) });
  if ((m = u.pathname.match(/^\/apis\/universes\/v1\/places\/(\d+)\/universe$/))) { const g = games.find((x) => x.rootPlaceId === Number(m[1])); return json({ universeId: g ? g.id : null }); }
  if (u.pathname === '/apis/search-api/omni-search') {
    const q = norm(u.searchParams.get('searchQuery') || ''); const page = Number(u.searchParams.get('pageToken') || 0);
    const hits = games.filter((g) => q.split(' ').filter(Boolean).every((t) => norm(g.name).includes(t)));
    const slice = hits.slice(page * 20, page * 20 + 20);
    return json({ searchResults: [{ contentGroupType: 'Game', contents: slice.map((g) => ({ universeId: g.id, name: g.name, rootPlaceId: g.rootPlaceId, contentType: 'Game' })) }], nextPageToken: hits.length > (page + 1) * 20 ? String(page + 1) : '' });
  }
  if (u.pathname === '/apis/explore-api/v1/get-sorts') return json({ sorts: [{ sortId: 'top', games: games.slice(100, 140).map((g) => ({ universeId: g.id, name: g.name, rootPlaceId: g.rootPlaceId })) }] });
  if ((m = u.pathname.match(/^\/img\/(\d+)\/(icon|wide)\.png$/))) { res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=3600' }); return res.end(m[2] === 'icon' ? png(Number(m[1]), 64, 64) : png(Number(m[1]), 96, 54)); }
  res.writeHead(404); res.end('{}');
}).listen(PORT, () => console.log(`[mock] fake Roblox API on :${PORT} (${games.length} fixture games)`));
