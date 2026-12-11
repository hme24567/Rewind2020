// Builds data/catalog.json from Roblox's public APIs.
// Run directly:  node server/crawl.js   (or it runs automatically inside server.js)
'use strict';

const fs = require('fs');
const path = require('path');
const rbx = require('./roblox');
const cls = require('./classify');

const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const CATALOG = path.join(DATA, 'catalog.json');
const STATIC_COPY = process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'static-catalog.json') : path.join(__dirname, '..', 'public', 'data', 'catalog.json');
const ADDED = path.join(DATA, 'added.json');
const CUTOFF = Date.parse('2023-01-01T00:00:00Z'); // newest year in the time machine is 2022
const MIN_VISITS = Number(process.env.MIN_VISITS || 250000);
const KEYWORD_PAGES = Number(process.env.KEYWORD_PAGES || 3);

const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };

function writeAtomic(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, file);
}

function loadCatalog() {
  // Prefer the server's own copy; fall back to a snapshot committed by the GitHub Action.
  const a = readJSON(CATALOG, null), b = readJSON(STATIC_COPY, null);
  if (a && b) return Date.parse(a.generatedAt) >= Date.parse(b.generatedAt) ? a : b;
  return a || b;
}

function toItem(d, extra) {
  return {
    u: d.id,
    p: d.rootPlaceId,
    n: d.name,
    cn: cls.cleanName(d.name),
    d: (d.description || '').slice(0, 1200),
    c: d.creator ? d.creator.name : '',
    ct: d.creator ? d.creator.type : '',
    cv: !!(d.creator && d.creator.hasVerifiedBadge),
    cr: d.created,
    up: d.updated,
    pl: d.playing ?? null,
    v: d.visits ?? null,
    f: d.favoritedCount ?? null,
    mx: d.maxPlayers ?? null,
    g: d.genre_l1 || d.genre || '',
    g2: d.genre_l2 || '',
    ...extra,
  };
}

async function crawl({ log = console.log, onPartial = null, onProgress = () => {} } = {}) {
  const started = Date.now();
  const BUDGET_MS = Number(process.env.CRAWL_BUDGET_MIN || 8) * 60000; // stop searching after this, keep what we have
  const cur = readJSON(path.join(__dirname, '..', 'data', 'curation.json'), { collections: {}, keywords: [] });
  const prev = loadCatalog();
  const added = readJSON(ADDED, []); // universe IDs people added by link

  // Fail fast if Roblox can't be reached from this host (383310974 = Adopt Me!, used only as a ping).
  try { await rbx.getJSON(`${process.env.ROBLOX_API_OVERRIDE ? process.env.ROBLOX_API_OVERRIDE + '/games' : 'https://games.roblox.com'}/v1/games?universeIds=383310974`, { tries: 2 }); }
  catch (e) { throw new Error(`Roblox's API isn't reachable from this server (${e.message}). Check the host allows outbound HTTPS to *.roblox.com.`); }

  const candidates = new Map(); // universeId -> Set(collectionKey)
  const want = (id, tag) => { if (!id) return; if (!candidates.has(id)) candidates.set(id, new Set()); if (tag) candidates.get(id).add(tag); };
  const titleCandidates = []; // [collectionKey, title, [ids]]

  // 1) curated titles → search
  const totalTitles = Object.values(cur.collections || {}).reduce((n, c) => n + (c.titles || []).length, 0);
  let doneTitles = 0;
  for (const [key, col] of Object.entries(cur.collections || {})) {
    for (const title of col.titles || []) {
      onProgress(`Looking up classic games (${++doneTitles} of ${totalTitles})…`);
      const res = (await rbx.search(title, 1)).slice(0, 12);
      res.forEach((r) => want(r.universeId));
      titleCandidates.push([key, title, res.map((r) => r.universeId)]);
    }
    log(`[crawl] searched collection ${key}`);
  }
  if (prev) prev.games.forEach((g) => want(g.u));
  added.forEach((id) => want(Number(id)));
  // Publish what we have so far so the site opens quickly; the rest keeps loading.
  if (onPartial && candidates.size) {
    onProgress('Getting the first games ready…');
    try { const part = await assemble([...candidates.keys()], titleCandidates, cur, added, log, onProgress); if (part.games.length) onPartial(part); }
    catch (e) { log(`[crawl] partial publish failed: ${e.message}`); }
  }
  // 2) broad keyword searches (stop early if Roblox is slow, keep everything found so far)
  const kws = cur.keywords || [];
  for (let k = 0; k < kws.length; k++) {
    if (Date.now() - started > BUDGET_MS) { log(`[crawl] time budget reached after ${k} keyword searches — finishing with what we have`); break; }
    onProgress(`Finding more classic games (${k + 1} of ${kws.length})…`);
    (await rbx.search(kws[k], KEYWORD_PAGES)).forEach((r) => want(r.universeId));
  }
  log(`[crawl] keyword searches done (${candidates.size} candidates)`);
  // 3) front-page sorts, previous catalog, user-added games
  (await rbx.exploreSorts()).forEach((r) => want(r.universeId));
  onProgress('Almost done — fetching thumbnails…');
  const catalog = await assemble([...candidates.keys()], titleCandidates, cur, added, log, onProgress);
  writeAtomic(CATALOG, catalog);
  writeAtomic(STATIC_COPY, catalog);
  log(`[crawl] wrote ${catalog.games.length} games in ${Math.round((Date.now() - started) / 1000)}s`);
  return catalog;
}

// Turn candidate universe IDs into finished catalog entries (all facts from Roblox).
async function assemble(ids, titleCandidates, cur, added, log, onProgress) {
  if (!ids.length) throw new Error('No games found — is roblox.com reachable from this server?');
  const details = await rbx.gameDetails(ids);
  const byId = new Map(details.map((d) => [d.id, d]));
  log(`[crawl] details for ${details.length} games`);

  // match curated titles to the best real game (exact clean-name match, created before 2023, most visits)
  const tags = new Map();
  for (const [key, title, cids] of titleCandidates) {
    const target = cls.normalize(title);
    // look in this title's search results first, then in every game we know about
    const inResults = cids.map((id) => byId.get(id)).filter((d) => d && Date.parse(d.created) < CUTOFF);
    const pool = inResults.some((d) => cls.normalize(d.name) === target) ? inResults : details.filter((d) => Date.parse(d.created) < CUTOFF);
    const exact = pool.filter((d) => cls.normalize(d.name) === target);
    const loose = pool.filter((d) => { const n = cls.normalize(d.name); return n.startsWith(target) || n.endsWith(target); });
    const best = (exact.length ? exact : loose).sort((a, b) => (b.visits || 0) - (a.visits || 0))[0];
    if (best) { if (!tags.has(best.id)) tags.set(best.id, new Set()); tags.get(best.id).add(key); }
    else log(`[crawl] no confident match for "${title}" (${key}) — skipped`);
  }

  const addedSet = new Set(added.map(Number));
  const kept = details.filter((d) => {
    if (!d.rootPlaceId || Date.parse(d.created) >= CUTOFF) return false;
    return tags.has(d.id) || addedSet.has(d.id) || (d.visits || 0) >= MIN_VISITS;
  });
  const keptIds = kept.map((d) => d.id);
  const [votes, icons, thumbs] = [await rbx.votes(keptIds), await rbx.icons(keptIds), await rbx.thumbnails(keptIds, 3)];
  const copies = cls.markCopies(kept);

  const games = kept.map((d) => {
    const v = votes[d.id];
    return toItem(d, {
      vu: v ? v.up : null,
      vd: v ? v.down : null,
      i: icons[d.id] || null,
      t: thumbs[d.id] || [],
      tags: [...(tags.get(d.id) || [])],
      added: addedSet.has(d.id) || undefined,
      fl: {
        cb: cls.clickbaitScore(d.name),
        sim: cls.isSimulator(d),
        ai: cls.aiRisk(d),
        chg: cls.changedEstimate(d),
        copy: copies[d.id] || null,
      },
    });
  }).filter((g) => g.i); // no placeholder thumbnails: drop games Roblox has no icon for

  const catalog = {
    version: 1,
    generatedAt: new Date().toISOString(),
    liveAt: new Date().toISOString(),
    source: 'Roblox public web APIs (games, thumbnails, search). Player counts are current, not historical.',
    collections: Object.fromEntries(Object.entries(cur.collections || {}).map(([k, c]) => [k, { title: c.title, note: c.note || '' }])),
    games,
  };
  return catalog;
}

// Cheap refresh of current player counts / names for everything already in the catalog.
async function refreshLive(catalog) {
  const details = await rbx.gameDetails(catalog.games.map((g) => g.u));
  const byId = new Map(details.map((d) => [d.id, d]));
  for (const g of catalog.games) {
    const d = byId.get(g.u);
    if (!d) continue;
    g.pl = d.playing ?? g.pl; g.v = d.visits ?? g.v; g.f = d.favoritedCount ?? g.f;
    g.up = d.updated || g.up; g.n = d.name || g.n; g.cn = cls.cleanName(g.n);
    g.fl.cb = cls.clickbaitScore(g.n); g.fl.chg = cls.changedEstimate(d);
  }
  catalog.liveAt = new Date().toISOString();
  writeAtomic(CATALOG, catalog);
  writeAtomic(STATIC_COPY, catalog);
  return catalog;
}

// Add one game from a link / place ID the user pastes in.
async function addGame(catalog, placeId) {
  const universeId = await rbx.universeForPlace(placeId);
  if (!universeId) throw new Error('Roblox did not recognise that place ID.');
  const existing = catalog.games.find((g) => g.u === universeId);
  if (existing) return { game: existing, existed: true };
  const [d] = await rbx.gameDetails([universeId]);
  if (!d) throw new Error('Roblox returned no details for that game.');
  if (Date.parse(d.created) >= CUTOFF) throw new Error(`That game was created in ${new Date(d.created).getUTCFullYear()}, after the newest time-machine year (2022).`);
  const [v, ic, th] = [await rbx.votes([d.id]), await rbx.icons([d.id]), await rbx.thumbnails([d.id], 3)];
  if (!ic[d.id]) throw new Error('Roblox has no thumbnail for that game, so it was not added.');
  const game = toItem(d, {
    vu: v[d.id] ? v[d.id].up : null, vd: v[d.id] ? v[d.id].down : null,
    i: ic[d.id], t: th[d.id] || [], tags: [], added: true,
    fl: { cb: cls.clickbaitScore(d.name), sim: cls.isSimulator(d), ai: cls.aiRisk(d), chg: cls.changedEstimate(d), copy: null },
  });
  catalog.games.push(game);
  const added = readJSON(ADDED, []); added.push(d.id); writeAtomic(ADDED, [...new Set(added)]);
  writeAtomic(CATALOG, catalog); writeAtomic(STATIC_COPY, catalog);
  return { game, existed: false };
}

module.exports = { crawl, refreshLive, addGame, loadCatalog };

if (require.main === module) {
  crawl().catch((e) => { console.error('[crawl] failed:', e.message); process.exit(1); });
}
