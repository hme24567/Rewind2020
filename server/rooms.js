// Game-night rooms: a short code, nicknames only (no Roblox accounts), a shared
// queue of games, votes, and a "pick" everyone sees. State lives in memory and
// is snapshotted to data/rooms.json so a restart doesn't wipe tonight's room.
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'rooms.json');
const TTL_MS = 48 * 3600 * 1000;
const MAX_ROOMS = 2000;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

let rooms = new Map();
try { rooms = new Map(Object.entries(JSON.parse(fs.readFileSync(FILE, 'utf8')))); } catch {}

let dirty = false;
setInterval(() => {
  const now = Date.now();
  for (const [code, r] of rooms) if (now - r.touched > TTL_MS) { rooms.delete(code); dirty = true; }
  if (dirty) {
    try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(rooms))); } catch {}
    dirty = false;
  }
}, 10000).unref();

const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
const err = (status, message) => Object.assign(new Error(message), { status });

function newCode() {
  for (;;) {
    let c = '';
    const b = crypto.randomBytes(5);
    for (let i = 0; i < 5; i++) c += CODE_CHARS[b[i] % CODE_CHARS.length];
    if (!rooms.has(c)) return c;
  }
}

function view(r, memberId) {
  const now = Date.now();
  return {
    code: r.code, name: r.name, version: r.version, year: r.year,
    members: Object.entries(r.members).map(([id, m]) => ({ id, nick: m.nick, online: now - m.seen < 20000, you: id === memberId })),
    queue: r.queue, votes: r.votes, pick: r.pick, history: r.history.slice(-20), log: r.log.slice(-30),
  };
}

function touch(r, msg) {
  r.version++; r.touched = Date.now(); dirty = true;
  if (msg) r.log.push({ at: Date.now(), msg: clean(msg, 140) });
}

function create({ name, nick, year }) {
  if (rooms.size >= MAX_ROOMS) throw err(503, 'Too many active rooms right now. Try again later.');
  const code = newCode();
  const memberId = crypto.randomUUID();
  const r = {
    code, name: clean(name, 40) || 'Game Night', year: Number(year) || 2020,
    members: { [memberId]: { nick: clean(nick, 20) || 'Player', seen: Date.now() } },
    queue: [], votes: {}, pick: null, history: [], log: [], version: 0, touched: Date.now(),
  };
  rooms.set(code, r);
  touch(r, `${r.members[memberId].nick} started the room`);
  return { memberId, room: view(r, memberId) };
}

function get(code, memberId) {
  const r = rooms.get(String(code || '').toUpperCase());
  if (!r) throw err(404, 'Room not found. Check the code — rooms close after 48 hours of no activity.');
  if (memberId && r.members[memberId]) r.members[memberId].seen = Date.now();
  return r;
}

// All mutations go through one function so validation is in one place.
function act(code, body, isKnownGame) {
  const r = get(code);
  const { action, memberId } = body || {};
  if (action === 'join') {
    const nick = clean(body.nick, 20) || 'Player';
    if (memberId && r.members[memberId]) { r.members[memberId].nick = nick; r.members[memberId].seen = Date.now(); touch(r); return { memberId, room: view(r, memberId) }; }
    if (Object.keys(r.members).length >= 30) throw err(403, 'This room is full (30 people).');
    const id = crypto.randomUUID();
    r.members[id] = { nick, seen: Date.now() };
    touch(r, `${nick} joined`);
    return { memberId: id, room: view(r, id) };
  }
  const me = r.members[memberId];
  if (!me) throw err(403, 'Join the room first.');
  me.seen = Date.now();
  const u = Number(body.u);
  switch (action) {
    case 'add': {
      if (!isKnownGame(u)) throw err(400, 'Unknown game.');
      if (r.queue.length >= 60) throw err(400, 'The queue is full (60 games).');
      if (!r.queue.includes(u)) { r.queue.push(u); touch(r, `${me.nick} added a game`); }
      break;
    }
    case 'addMany': {
      const list = (Array.isArray(body.list) ? body.list : []).map(Number).filter(isKnownGame);
      for (const id of list) if (!r.queue.includes(id) && r.queue.length < 60) r.queue.push(id);
      touch(r, `${me.nick} added a playlist`);
      break;
    }
    case 'remove': {
      r.queue = r.queue.filter((x) => x !== u); delete r.votes[u];
      touch(r, `${me.nick} removed a game`);
      break;
    }
    case 'vote': {
      if (!r.queue.includes(u)) throw err(400, 'That game is not in the queue.');
      const v = new Set(r.votes[u] || []);
      if (v.has(memberId)) v.delete(memberId); else v.add(memberId);
      r.votes[u] = [...v];
      touch(r);
      break;
    }
    case 'pickTop': {
      if (!r.queue.length) throw err(400, 'Add some games first.');
      const score = (id) => (r.votes[id] || []).length;
      const top = Math.max(...r.queue.map(score));
      const tied = r.queue.filter((id) => score(id) === top);
      const chosen = tied[crypto.randomInt(tied.length)];
      setPick(r, chosen, `${me.nick} locked in the top-voted game${tied.length > 1 ? ' (tie broken at random)' : ''}`);
      break;
    }
    case 'pickRandom': {
      const pool = Array.isArray(body.pool) && body.pool.length ? body.pool.map(Number).filter(isKnownGame) : r.queue;
      if (!pool.length) throw err(400, 'Nothing to pick from.');
      setPick(r, pool[crypto.randomInt(pool.length)], `${me.nick} rolled a random game`);
      break;
    }
    case 'pick': {
      if (!isKnownGame(u)) throw err(400, 'Unknown game.');
      setPick(r, u, `${me.nick} picked a game`);
      break;
    }
    case 'clearVotes': { r.votes = {}; touch(r, `${me.nick} reset the votes`); break; }
    case 'leave': { touch(r, `${me.nick} left`); delete r.members[memberId]; return { left: true }; }
    case 'ping': break;
    default: throw err(400, 'Unknown action.');
  }
  return { memberId, room: view(r, memberId) };
}

function setPick(r, u, msg) {
  r.pick = { u, at: Date.now() };
  r.history.push({ u, at: Date.now() });
  r.votes[u] = [];
  touch(r, msg);
}

module.exports = { create, get: (code, memberId) => view(get(code, memberId), memberId), act };
