// Learn pages for the non-coding interview rounds, read live from rounds/<track-id>.md.
//
// Each item in those files is:
//   <!-- item: sd-07 -->
//   ## Design a URL Shortener (TinyURL)
//   ### What the interviewer is scoring ... ### Practice it
// and runs until the next item marker (or the end of the file).
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../tools/csv');
const { TRACKS } = require('./interview_tracks');

const DIR = path.join(ROOT, 'rounds');
const MARK = /^<!-- item: ([a-z]{2,4}-\d{2}) -->[ \t]*$/m;

function parseFile(text) {
  const out = new Map();
  const parts = text.split(/^(?=<!-- item: [a-z]{2,4}-\d{2} -->)/m);
  for (const part of parts) {
    const m = part.match(MARK);
    if (!m || m.index !== 0) continue;
    out.set(m[1], part.slice(m[0].length).trim());
  }
  return out;
}

// id -> markdown of its Learn page, across every track file
function allPages() {
  const pages = new Map();
  for (const t of TRACKS) {
    let text = '';
    try { text = fs.readFileSync(path.join(DIR, `${t.id}.md`), 'utf8'); } catch { continue; }
    for (const [id, md] of parseFile(text)) pages.set(id, md);
  }
  return pages;
}

function learnPage(id) {
  return allPages().get(String(id)) || '';
}

function findItem(id) {
  for (const t of TRACKS) {
    for (const it of t.items) if (it.id === id) return { track: t, item: it };
  }
  return null;
}

// "General" topics for the Rounds agent: gen-<track id> is an open chat about that whole round, with no single item.
// They exist only for the agent (not on the Prep page, and they have no Learn page).
function generalItem(t) {
  return {
    id: `gen-${t.id}`, title: `General ${t.shortTitle}`, general: true, tier: '',
    summary: `No single item: an open conversation about the ${t.title} round. Bring any question, story or worry.`,
    checklist: [], companies: [],
  };
}
// an item, or a general topic -> { track, item } | null
function findTopic(id) {
  const m = String(id).match(/^gen-([a-z-]+)$/);
  if (m) {
    const t = TRACKS.find((x) => x.id === m[1]);
    return t ? { track: t, item: generalItem(t) } : null;
  }
  return findItem(id);
}
// what the coach knows about a whole track: its items, one line each
function trackOverview(track) {
  return track.items.map((it) => `- ${it.title}: ${it.summary}`).join('\n');
}

module.exports = { learnPage, allPages, findItem, findTopic, trackOverview };
