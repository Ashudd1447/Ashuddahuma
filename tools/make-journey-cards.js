/* Sets the father's letter script into public/js/journey-data.js, between
   the two marks there, so that none of his words is ever typed again.

   The source is docs/sources/letter-cards.txt: his 28 letter cards as he
   sent them on 2026-12-12 (a number and the card's name, then four lines:
   the opening, the letter with a fatha and its word, with a damma, with a
   kasra), with his two rulings of the same night, as the plan's table
   holds them (docs/arabic-adventure-plan.md, section 6): عُصْفُورٌ for عُقْدٌ on
   the ع's card, and the ي's kasra line, which hides its sound inside a word
   and shows no picture. Every line is copied as it stands. What the page
   works out from a line (the sound, the word) it reads from the line
   itself, so nothing here is retyped either.

     node tools/make-journey-cards.js          writes the block
     node tools/make-journey-cards.js check    fails if the block is not the source's

   Change a card by changing the source, then run this. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = path.join(root, 'docs/sources/letter-cards.txt');
const target = path.join(root, 'public/js/journey-data.js');
const BEGIN = '/* cards:begin (written by tools/make-journey-cards.js from docs/sources/letter-cards.txt; never edit by hand) */';
const END = '/* cards:end */';

function cards() {
  const out = [];
  for (const raw of fs.readFileSync(source, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const head = /^(\d+)\. (.+)$/.exec(line);
    if (head) out.push({ n: Number(head[1]), title: head[2], lines: [] });
    else if (out.length) out[out.length - 1].lines.push(line);
  }
  for (const card of out) {
    /* the letter is the one that carries the fatha in the second line; the hamza sits on an alif there */
    const said = /: (\S+)\. \S+!$/.exec(card.lines[1] || '');
    if (!said) throw new Error(`card ${card.n}: no sound in its second line`);
    card.letter = said[1][0] === 'أ' ? 'ء' : said[1][0];
    if (card.lines.length < 3 || card.lines.length > 4) throw new Error(`card ${card.n}: ${card.lines.length} lines`);
  }
  return out;
}

function block() {
  const q = (text) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const rows = cards().map((c) => `  { n: ${c.n}, letter: ${q(c.letter)}, title: ${q(c.title)}, lines: [${c.lines.map(q).join(', ')}] },`);
  return `${BEGIN}\nconst JOURNEY_CARDS = [\n${rows.join('\n')}\n];\n${END}`;
}

const text = fs.readFileSync(target, 'utf8');
const from = text.indexOf(BEGIN), to = text.indexOf(END);
if (from < 0 || to < from) { console.error('journey-data.js has no cards block'); process.exit(1); }
const now = text.slice(from, to + END.length), want = block();
if (process.argv[2] === 'check') {
  if (now !== want) { console.error('The letter cards in journey-data.js are not the source\'s: run node tools/make-journey-cards.js'); process.exit(1); }
  console.log(`the letter cards are the source's (${cards().length} cards)`);
} else {
  fs.writeFileSync(target, text.slice(0, from) + want + text.slice(to + END.length));
  console.log(`written: ${cards().length} letter cards into public/js/journey-data.js`);
}
if (typeof module !== 'undefined') module.exports = { cards };
