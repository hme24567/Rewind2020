// Heuristic labels for the "remove modern low-effort content" filters.
// Every label here is an ESTIMATE from public metadata, never a verdict.
'use strict';

const EMOJI = /\p{Extended_Pictographic}/gu;

// Remove update tags like "[DAY 10 🎁]", "(UPD)", "🎄 NEW!" so the title reads
// the way it did on the 2020 front page.
function cleanName(name = '') {
  let s = name
    .replace(/[\[\(【][^\]\)】]{0,40}[\]\)】]/g, ' ')
    .replace(EMOJI, ' ')
    .replace(/[\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\b(FREE ROBUX|UPD(ATE)?|NEW|EVENT|FREE|SALE|x\d+|\d+x|OP)\b!*/gi, ' ')
    .replace(/[!]{2,}/g, '!')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .replace(/^[-–|:•\s]+|[-–|:•\s]+$/g, '');
  return s || name.trim();
}

function normalize(name = '') {
  return cleanName(name).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

const CLICKBAIT_WORDS = /\b(free robux|robux|admin|op|secret|insane|crazy|giveaway|codes?|x\d{2,}|\d{2,}x|1000x|infinite|unlimited|hacks?|glitch|99% (fail|impossible)|impossible|you won'?t believe|must see|\bv\d)\b/i;

function clickbaitScore(name = '') {
  let score = 0;
  const emojis = (name.match(EMOJI) || []).length;
  if (emojis >= 2) score += 1;
  if (emojis >= 4) score += 1;
  const letters = name.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 8 && letters === letters.toUpperCase()) score += 1;
  if (/!{2,}|\?{2,}/.test(name)) score += 1;
  if (CLICKBAIT_WORDS.test(name)) score += 2;
  if (/\[[^\]]*(upd|update|new|event|x\d|\d+x|release|day \d+)[^\]]*\]/i.test(name)) score += 1;
  return score;
}

const SIM_RE = /\b(simulator|sim|clicker|tapping|idle|incremental|legends)\b/i;
function isSimulator(g) {
  return SIM_RE.test(g.name || '') || /incremental|idle/i.test(`${g.genre_l1 || ''} ${g.genre_l2 || ''}`);
}

// "Possible AI-style thumbnail" — we cannot inspect pixels reliably, so this is
// a metadata-only risk estimate: generative-AI thumbnails became widespread on
// Roblox from 2023, so newer games carry more risk, as do clickbait-styled titles.
function aiRisk(g) {
  const year = new Date(g.created).getUTCFullYear();
  let r = 0;
  if (year >= 2024) r += 2; else if (year >= 2023) r += 1;
  if (clickbaitScore(g.name) >= 2) r += 1;
  return r >= 2 ? 'likely' : r === 1 ? 'possible' : 'low';
}

// "Changed a lot since release" — estimate: an old game that is still pushed
// with update tags, or whose genre is now an incremental/sim genre.
function changedEstimate(g) {
  const createdYear = new Date(g.created).getUTCFullYear();
  const updatedDays = (Date.now() - new Date(g.updated).getTime()) / 86400000;
  const tagged = /\[[^\]]*\]|\([^)]*(upd|update|new)[^)]*\)/i.test(g.name || '') || (g.name.match(EMOJI) || []).length > 0;
  return createdYear <= 2020 && updatedDays < 45 && tagged;
}

// Mark likely copies: same normalized title as an older, more-visited game,
// or titles like "Tower of Hell 2 (copy)" / "<Hit> but ...".
function markCopies(games) {
  const byNorm = new Map();
  for (const g of games) {
    const k = normalize(g.name).replace(/\b(2|ii|remake|copy|uncopylocked|but.*|edition|remastered)\b/g, '').trim();
    if (!k || k.length < 4) continue;
    if (!byNorm.has(k)) byNorm.set(k, []);
    byNorm.get(k).push(g);
  }
  const copies = {};
  for (const group of byNorm.values()) {
    if (group.length < 2) continue;
    group.sort((a, b) => (b.visits || 0) - (a.visits || 0));
    const original = group[0];
    for (const g of group.slice(1)) {
      if (new Date(g.created) > new Date(original.created) && (g.visits || 0) < (original.visits || 0) / 20) {
        copies[g.id] = original.id;
      }
    }
  }
  return copies;
}

module.exports = { cleanName, normalize, clickbaitScore, isSimulator, aiRisk, changedEstimate, markCopies };
