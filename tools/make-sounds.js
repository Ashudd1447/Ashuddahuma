/* The sounds door's own recordings, from the parents' choices.

     node tools/make-sounds.js [picks.json]

   The choices are saved from the admin page ("Choose the sounds") as
   public/sounds/picks.json, or downloaded there; give the path of a downloaded
   copy. For each sound kept:
   - a candidate (public/sounds/candidates/<id>-<n>.mp3, gathered from
     Freesound and Wikimedia Commons, never committed) is copied to
     public/audio/sounds/<id>.mp3;
   - a recording already on the site (audio/adhan-1.mp3, audio/fatihah-1) is
     pointed at, not copied.
   Then public/sounds/sounds.json is written (each sound's file and its credit,
   which the المصادر page lists), and FILES in public/sw.js gets the copied
   recordings. A sound marked "none", or not chosen yet, is left out and the
   game plays nothing for it on the live site. Prints what it did. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'public');
const picksFile = process.argv[2] || path.join(root, 'sounds', 'picks.json');
const picks = JSON.parse(fs.readFileSync(picksFile, 'utf8')).picks || {};
const offered = JSON.parse(fs.readFileSync(path.join(root, 'sounds', 'candidates.json'), 'utf8')).sounds || {};
const { SOUNDS } = require(path.join(root, 'js', 'sounds-words.js'));

const OWN = {
  'audio/adhan-1.mp3': { title: 'The opening of the KLCC adhan', author: 'KLCC masjid, Kuala Lumpur', source: 'Wikimedia Commons', license: 'CC0' },
  'audio/fatihah-1': { title: 'Al-Fatihah, ayah 1', author: 'the family', source: 'recorded for the site', license: 'own' },
  'audio/fatihah-2': { title: 'Al-Fatihah, ayah 2', author: 'the family', source: 'recorded for the site', license: 'own' },
};

/* Where the parents asked for a kept recording to start later (seconds into
   the candidate file), cut by tools/cut-mp3.py at the copy: the father,
   2026-12-01, of the monkey: "cut the first 2 seconds or so and start from
   the typical monkey sound" (a quiet dip at 2.0 s). */
const CUTS = { monkey: 2.0 };

fs.mkdirSync(path.join(root, 'audio', 'sounds'), { recursive: true });
const out = { v: 1, sounds: {} };
const copied = [];
const missing = [];
for (const s of SOUNDS) {
  const pick = picks[s.id];
  if (!pick || pick === 'none') { missing.push(`${s.id}${pick === 'none' ? ' (none of these)' : ''}`); continue; }
  if (pick.startsWith('audio/')) {
    out.sounds[s.id] = { file: pick.slice(6), ...(OWN[pick] || {}) };
    continue;
  }
  const meta = (offered[s.id] || []).find((c) => c.file === pick);
  if (!meta) { missing.push(`${s.id} (chosen file not among the candidates: ${pick})`); continue; }
  const from = path.join(root, pick);
  const to = path.join(root, 'audio', 'sounds', `${s.id}.mp3`);
  if (CUTS[s.id]) {
    require('child_process').execFileSync('python', [path.join(__dirname, 'cut-mp3.py'), from, to, String(CUTS[s.id]), '999'], { stdio: 'ignore' });
  } else {
    fs.copyFileSync(from, to);
  }
  copied.push(`/audio/sounds/${s.id}.mp3`);
  const { title, author, source, url, license, licenseUrl } = meta;
  out.sounds[s.id] = { file: `sounds/${s.id}.mp3`, title, author, source, url, license, licenseUrl };
}
fs.writeFileSync(path.join(root, 'sounds', 'sounds.json'), `${JSON.stringify(out, null, 2)}\n`);

/* The copied recordings into the offline copy, right after sounds.json; any
   audio/sounds file no longer chosen comes out. */
const swFile = path.join(root, 'sw.js');
let sw = fs.readFileSync(swFile, 'utf8');
sw = sw.replace(/^ {2}'\/audio\/sounds\/[^']+',\n/gm, '');
sw = sw.replace("  '/sounds/sounds.json',\n", `  '/sounds/sounds.json',\n${copied.map((f) => `  '${f}',\n`).join('')}`);
fs.writeFileSync(swFile, sw);

console.log(`${Object.keys(out.sounds).length} sounds kept (${copied.length} copied into audio/sounds), written to public/sounds/sounds.json and FILES in sw.js.`);
if (missing.length) console.log(`Not chosen: ${missing.join(', ')}`);
