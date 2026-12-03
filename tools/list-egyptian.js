/* Writes docs/egyptian-names.md: every Egyptian wording beside its Fusha
   twin, for the parents to review before they record; and public/egyptian.json,
   { clip: Egyptian text }, which the games read to show the Egyptian text when
   its recording plays (sound.caption). tools/prepare-deploy.py runs this, so
   what the child reads is always the card's wording.

       node tools/list-egyptian.js

   Nothing is typed here: the words are read out of the recording cards in
   public/js/record.js, which is where they live. A correction goes into the
   card there (the `-masri` entry, or COUNT_MASRI and HOURS_MASRI; for
   أَيْنَ؟, the `masri` words in public/js/where-words.js; for اِجْمَعْ وَعُدَّ, the
   `masri` words in public/js/collect-words.js), and this list is then
   written again. */
const fs = require('fs');
const path = require('path');

const here = path.join(__dirname, '..');
const text = fs.readFileSync(path.join(here, 'public', 'js', 'record.js'), 'utf8');

/* The cards are one array literal; everything it needs sits just above it. */
const from = text.indexOf('const COUNT_FUSHA');
const start = text.indexOf('const STATIC_SLOTS = [');
let depth = 0;
let end = -1;
for (let i = text.indexOf('[', start); i < text.length; i++) {
  if (text[i] === '[') depth += 1;
  if (text[i] === ']') {
    depth -= 1;
    if (depth === 0) {
      end = i + 1;
      break;
    }
  }
}
/* The sentences of أَيْنَ؟ live in where-words.js, and those of اِجْمَعْ وَعُدَّ in
   collect-words.js, which record.html loads before record.js: load them the
   same way here. */
global.window = global.window || {};
require(path.join(here, 'public', 'js', 'where-words.js'));
require(path.join(here, 'public', 'js', 'collect-words.js'));
global.READING_WORDS = require(path.join(here, 'public', 'js', 'reading-words.js'));
global.wordPieces = require(path.join(here, 'public', 'js', 'word-pieces.js'));
global.PATH_STAGES = require(path.join(here, 'public', 'js', 'path-words.js')).PATH_STAGES;
Object.assign(global, require(path.join(here, 'public', 'js', 'time-words.js')));
const slots = new Function(`${text.slice(from, end)}; return STATIC_SLOTS;`)();
const byFile = new Map(slots.map((slot) => [slot.file, slot]));

const groups = [];
for (const slot of slots) {
  if (!slot.file.endsWith('-masri')) continue;
  const twin = byFile.get(slot.file.replace(/-masri$/, ''));
  let group = groups.find((one) => one.name === slot.group);
  if (!group) {
    group = { name: slot.group, rows: [] };
    groups.push(group);
  }
  group.rows.push({ clip: slot.file, fusha: twin ? twin.text : '', masri: slot.text, said: twin ? twin.note.replace(/\s*\(Fusha\)\s*$/, '') : slot.note });
}

const count = groups.reduce((sum, group) => sum + group.rows.length, 0);
const lines = [
  '# The Egyptian wording, for review',
  '',
  `Every prompt the site can say in Egyptian: ${count} of them. When the switch is on Egyptian and a line's Egyptian recording exists, that recording plays and its Egyptian text, exactly as on the card, shows in place of the Fusha (the father, 2026-11-26): record each line as the card reads, or change the card first. The salah door is Fusha only. All of the Egyptian lines are Claude's drafts until a parent corrects them.`,
  '',
  'Where they live: the recording cards in `public/js/record.js` (each `-masri` card, and the lists `COUNT_MASRI` and `HOURS_MASRI` at its top), shown on the Record page (`/admin` → Record audio) beside their Fusha cards. Tell Claude what to change, or change the card; then `node tools/list-egyptian.js` writes this list again.',
  '',
  'A prompt with no Egyptian card is said the same way in both settings (one recording).',
];
for (const group of groups) {
  lines.push('', `## ${group.name}`, '', '| Said when | On screen (Fusha) | Egyptian, to say | Clip |', '|---|---|---|---|');
  for (const row of group.rows) lines.push(`| ${row.said} | ${row.fusha} | ${row.masri} | \`${row.clip}\` |`);
}
fs.writeFileSync(path.join(here, 'docs', 'egyptian-names.md'), `${lines.join('\n')}\n`);
const shown = {};
for (const group of groups) for (const row of group.rows) shown[row.clip.replace(/-masri$/, '')] = row.masri;
fs.writeFileSync(path.join(here, 'public', 'egyptian.json'), `${JSON.stringify(shown, null, 1)}\n`);
console.log(`${count} Egyptian lines in ${groups.length} groups`);
