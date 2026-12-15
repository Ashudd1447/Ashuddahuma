/* Plays رِحْلَةُ سَلَمَةَ (journey.html) from its first screen through the farm,
   the forest and the garden to the last song, at computer, tablet and phone
   sizes, and fails when something is not as the plan says
   (docs/arabic-adventure-plan.md).

   Before any page is opened, the data is read (js/journey-data.js):
   - the letter cards are the father's script, line for line
     (docs/sources/letter-cards.txt), and what the plan's own table holds;
     every card's word has a recording's name and, but the one line that
     shows none by his word, a picture that is there;
   - every word he is asked to read holds only letters and marks he has
     met: the words slid and sounded out, built, read aloud, and every sign
     of a reading stop's gates (a word shown for one letter's shape only,
     which he watches or names a letter of, is not counted);
   - every question of every game asks about a letter he has met, has its
     answer among its choices once, and no choice twice;
   - a stop's mission has five questions (five rows of gates, or three and
     two words read aloud), so that gold is four of five;
   - every recording a question plays is there, but a new word's and a
     card's own lines, which are still to be recorded, and every picture.

   Then, in a browser, by a clock the script holds (nothing waits for a
   recording or a pause; the handshakes are stepped):
   - the first screen shows the line for the parent; the car at home opens
     the driving game for the ride to the farm, with the seat belt first,
     and the ride comes back to the farm; when a place is finished the car
     waits at the way out, and the ride leads on to the next place;
   - each stop of each place is opened by its own thing in the
     picture, the stops ahead being closed, and played step by step: the
     line of instruction is on the screen for every step that has one; the
     green arrow cannot be tapped before a step is done; a letter's card
     shows the father's lines; every question is answered (sometimes
     wrongly first, which must cost nothing); the handshakes end clean; the
     mission opens the driving game's gates, where a wrong lane is refused
     and the right one lets the car through, and comes back; a reading
     stop's two words are read aloud;
   - praise is the one that belongs: none after a step he only watched,
     أحسنت for a mission, مَا شَاءَ اللَّهُ as the place grows, اللَّهُ أَكْبَرُ when
     a place is finished, after what is sung there (a line of the names
     song; at the garden's end its last line, the whole song and the
     sounds song);
   - a stop is gold when four of its mission's five questions were right
     at the first try, and plain otherwise; the next stop opens; the stories
     come to the shelf with the fourth and the seventh stops;
   - nothing on a stop's sheet lies outside the sheet or under the ✕ and
     the ☰, and no handshake had to be worked out in the page (run
     tools/make-letter-rigs.js --only journey).

   And once, by the real clock: the page asks the sound module for its
   sounds (the father, 2026-12-11: "I hear no sound at all"): a card's lines,
   a question, the buzzer for a wrong answer, the soft note for a right one
   and the chime at a game's end. They are asked for; nobody here hears them.

     node tools/test-journey.js [quick] [--size 390x780] [--upto farm] [--base http://localhost:5000] [data] [sound] [trace]

   quick: the computer size only; --size: one size of your choosing; --upto
   farm (or forest): the places as far as that one; data: the data alone;
   sound: the sound check alone. The local site must be running. Run it
   before a deploy that touches the journey, with no other browser test
   running meanwhile. */
const fs = require('fs');
const path = require('path');
const { open, sleep } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const base = flag('--base') || 'http://localhost:5000';
const one = flag('--size');
const trace = args.includes('trace');
const sizes = one ? [one.split('x').map(Number)] : args.includes('quick') ? [[1280, 800]] : [[1280, 800], [1024, 768], [390, 780]];
const upto = flag('--upto') || 'garden';
const root = path.join(__dirname, '..');
const J = require(path.join(root, 'public/js/journey-data.js'));
const L = require(path.join(root, 'public/js/letters.js'));
const engine = require(path.join(root, 'public/js/path-engine.js'));
const pieces = require(path.join(root, 'public/js/word-pieces.js'));

let bad = 0, checks = 0;
const fail = (text) => { bad++; console.log(`XX ${text}`); };
const ok = (cond, text) => { checks++; if (!cond) fail(text); return cond; };

/* ---------- the data ---------- */

const PLACES = J.JOURNEY_PLACES.filter((p) => p.stops.length);
const before = (place, i) => [...J.JOURNEY_PLACES.slice(0, J.JOURNEY_PLACES.indexOf(place)).flatMap((q) => q.stops), ...place.stops.slice(0, i)];

function data() {
  const farm = J.JOURNEY_PLACES.find((p) => p.id === 'farm');
  /* his script, line for line */
  const script = fs.readFileSync(path.join(root, 'docs/sources/letter-cards.txt'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const theirs = [];
  for (const line of script) { if (/^\d+\. /.test(line)) theirs.push([]); else theirs[theirs.length - 1].push(line); }
  ok(theirs.length === 28 && J.JOURNEY_CARDS.length === 28, `the script has ${theirs.length} cards and the data ${J.JOURNEY_CARDS.length}`);
  J.JOURNEY_CARDS.forEach((c, i) => ok(JSON.stringify(c.lines) === JSON.stringify(theirs[i]), `card ${c.n} (${c.letter}) is not the script's, line for line`));
  /* and the cards as the plan's table sets them */
  const plan = fs.readFileSync(path.join(root, 'docs/arabic-adventure-plan.md'), 'utf8');
  const aroundOf = (place) => [...new Set(place.stops.filter((s) => s.kind === 'card').flatMap((s) => s.letters))];
  const every = PLACES.flatMap(aroundOf);
  ok(every.length === 28 && new Set(every).size === 28, `the places hold ${every.length} letter cards, not each of the 28 once`);
  for (const letter of every) {
    const card = J.JOURNEY_CARDS.find((c) => c.letter === letter), shown = J.journeyCard(letter);
    for (const line of card.lines) ok(plan.includes(`| ${line} |`), `card ${letter}: the plan's table does not hold «${line}»`);
    ok(shown.open.line === card.lines[0], `card ${letter}: its opening is changed on the page`);
    shown.parts.forEach((p, i) => ok(p.line === card.lines[i + 1].replace(/^انْظُرْ/, 'اُنْظُرْ'), `card ${letter}: line ${i + 2} is changed on the page beyond the one spelling`));
    for (const p of shown.parts) {
      /* (a line that says something before its word shows no picture, by his word) */
      ok(p.wordClip && (p.plain ? p.pic : !p.pic), `card ${letter}: the word ${p.alone} has no recording name, or a picture where it should not (or none where it should)`);
      if (p.pic) ok(fs.existsSync(path.join(root, 'public/images', `${p.pic}.webp`)), `card ${letter}: the picture images/${p.pic}.webp is not there`);
    }
  }
  ok(J.JOURNEY_CARDS.flatMap((c) => J.journeyCard(c.letter).parts).filter((p) => !p.plain).length === 1, 'more than one card line shows no picture');
  /* only what he has met */
  const hamza = (ch) => ('أإآؤئء'.includes(ch) ? 'ء' : ch);
  for (const place of PLACES) place.stops.forEach((stop, i) => {
    ok(Boolean(J.JOURNEY_WORDS[stop.grows.word]), `${place.id}/${stop.id}: what comes to it, «${stop.grows.word}», is not among the journey's words`);
    if (stop.kind !== 'read') return;
    const met = J.journeyMet(place.id, i), letters = new Set(met.letters), marks = new Set(met.marks);
    for (const st of [].concat(stop.stretch || [])) { letters.add(st.letter); marks.add('long'); }
    const asked = new Set([...stop.slide, ...stop.build, ...stop.aloud, ...(stop.reads || []), ...stop.gates.flatMap((g) => [g.ask, ...g.signs])]);
    for (const word of asked) {
      const strange = pieces.letters(word).map((u) => hamza(u.letter)).filter((l) => !letters.has(l));
      const need = [...engine.features(word)].filter((f) => !['jim', 'qaf', 'th'].includes(f) && !marks.has(f));
      ok(!strange.length && !need.length, `${stop.id}: «${word}» is asked of him and holds ${[...strange, ...need].join(', ')}, not met yet`);
      if (J.JOURNEY_WORDS[word]) ok(fs.existsSync(path.join(root, 'public/images', `${J.JOURNEY_WORDS[word].pic}.webp`)), `${stop.id}: the picture of «${word}» is not there`);
    }
    for (const word of [...stop.watch, ...stop.who.map((q) => q.word)]) ok(Boolean(J.JOURNEY_WORDS[word]), `${stop.id}: «${word}» is not among the journey's words`);
    stop.who.forEach((q) => ok(pieces.letters(q.word)[q.at] && hamza(pieces.letters(q.word)[q.at].letter) === q.among[0] && [...q.among].every((l) => letters.has(l)), `${stop.id}: which letter is this, ${q.word}: the letter lit, or a choice, is not one he has met`));
    for (const g of stop.gates) ok(g.signs.includes(g.ask) && new Set(g.signs).size === 3, `${stop.id}: the gates of «${g.ask}» do not hold it once among three signs`);
    ok(stop.gates.length + stop.aloud.length === 5, `${stop.id}: its mission has ${stop.gates.length + stop.aloud.length} questions, not five`);
  });
  /* the questions of every game */
  const clipThere = (clip) => ['.wav', '.m4a', ''].some((ext) => fs.existsSync(path.join(root, 'public/audio', clip + ext)));
  const waits = new Set(Object.values(J.JOURNEY_WORDS).filter((w) => w.draft).map((w) => w.clip));
  /* a new word that is asked before its recording is made must be sayable by its pieces */
  const spelt = {};
  for (const [word, w] of Object.entries(J.JOURNEY_WORDS)) if (w.draft) spelt[w.clip] = J.journeySpell(word);
  /* (a piece may be played by its stand-in: the letter spoken with that vowel) */
  const anyThere = (clip) => [].concat(clip).some(clipThere);
  const sayable = (clip) => clipThere(clip) || Boolean(spelt[clip] && spelt[clip].every(anyThere));
  for (const place of PLACES) for (const stop of place.stops) {
    for (const word of [...(stop.reads || []), ...(stop.aloud || []), ...(stop.slide || []), ...(stop.build || []), ...(stop.gates || []).map((g) => g.ask)]) ok(Boolean(J.JOURNEY_WORDS[word]), `${place.id}/${stop.id}: «${word}», which he reads, is not among the journey's words`);
    /* what is asked for by voice can be said, and a word that is sounded out has a recording for every piece */
    for (const g of stop.gates || []) if (J.JOURNEY_WORDS[g.ask]) ok(sayable(J.JOURNEY_WORDS[g.ask].clip), `${place.id}/${stop.id}: the gates ask for «${g.ask}», which can be neither played nor said by its pieces`);
    for (const word of stop.slide || []) for (const pc of pieces.pieces(word)) ok(anyThere(J.journeyPiece(pc.clip)), `${place.id}/${stop.id}: «${word}» is sounded out, and its piece ${pc.clip} has no recording`);
  }
  let asked = 0;
  for (const place of PLACES) place.stops.forEach((stop, i) => {
    if (stop.kind !== 'card') return;
    const around = aroundOf(place);
    for (let play = 0; play < 4; play++) {
      const random = L.rng(1000 + i * 17 + play * 7919), met0 = [...J.journeyMet(place.id, i).letters], met = [...met0, ...stop.letters];
      const games = {
        names: L.questions.names({ fresh: stop.letters, met, around, random }),
        look: L.questions.look({ group: stop.letters, met, around, random }),
        sounds: L.questions.sounds({ fresh: stop.letters, random }),
        first: L.questions.first({ fresh: stop.letters, group: stop.letters, met, around, random, recorded: (c) => !waits.has(c) }),
        warm: met0.length ? L.questions.warm({ met: met0, heavy: J.journeyHeavy(place), words: before(place, i).flatMap((s) => s.reads || []), state: { miss: {}, asked: {} }, random, around, can: (word) => sayable(J.JOURNEY_WORDS[word].clip) }) : [],
      };
      for (const [name, list] of Object.entries(games)) for (const q of list) {
        asked++;
        const texts = q.choices.map((c) => c.text), key = q.key.split(':');
        ok(q.right >= 0 && q.right < texts.length && new Set(texts).size === texts.length && texts.length >= 2, `${stop.id}, ${name}: a question's choices are wrong (${texts.join(' ')})`);
        if (key[0] !== 'w') ok((name === 'warm' ? met0 : met).includes(key[1]), `${stop.id}, ${name}: asks about ${key[1]}, which he has not met`);
        for (const clip of q.hear) ok(sayable(clip), `${stop.id}, ${name}: the recording ${clip} is not there`);
        if (q.pic) ok(fs.existsSync(path.join(root, 'public', q.pic)), `${stop.id}, ${name}: the picture ${q.pic} is not there`);
      }
      const rows = L.questions.gates({ fresh: stop.letters, group: stop.letters, met, around, random });
      ok(rows.length === 5, `${stop.id}: its mission has ${rows.length} rows of gates, not five`);
      for (const r of rows) ok(r.signs.length === 3 && new Set(r.signs).size === 3 && r.right >= 0 && r.right < 3 && clipThere(r.ask), `${stop.id}: a row of gates is wrong (${r.signs.join(' ')}, ${r.ask})`);
      ok(games.names.length >= 3 && games.sounds.length >= 3, `${stop.id}: a game has fewer than three questions`);
    }
  });
  /* the lines the plan lists for the first place are the data's, word for word */
  const table = plan.slice(plan.indexOf('**Other lines the first place needs**'), plan.indexOf('## 7.')).split(/\r?\n/).filter((l) => /^\| /.test(l)).slice(2);
  const texts = Object.values(J.JOURNEY_LINES).map((l) => l.text);
  for (const row of table) { const said = row.split('|')[2].trim().split(',')[0]; if (said !== J.JOURNEY_PRAISE.place.text) ok(texts.includes(said), `the plan's line «${said}» is not among the journey's lines`); }
  ok(table.length >= 9, 'the plan\'s table of lines was not found');
  /* the lines: each has its words; those the site already has are there to be played */
  for (const [key, line] of Object.entries(J.JOURNEY_LINES)) ok(line.text && line.clip && (line.draft || clipThere(line.clip)), `the line ${key} has no words, or its recording ${line.clip} is not there`);
  for (const letter of every) for (const s of J.journeySounds(letter)) ok(clipThere(s.clip), `the sound ${s.text} (${s.clip}) is not there`);
  for (const letter of [...every, 'ا']) ok(clipThere(`name-${J.JOURNEY_LETTERS[letter].id}`), `the name of ${letter} is not there`);
  const song = JSON.parse(fs.readFileSync(path.join(root, 'public', J.JOURNEY_SONG.times), 'utf8'));
  ok(clipThere(J.JOURNEY_SONG.clip) && song.times.length === 29 && song.ends.length === 4 && song.times.every((t, k) => !k || t > song.times[k - 1]), 'the song, or its times, is not as expected');
  const sounds2 = JSON.parse(fs.readFileSync(path.join(root, 'public', J.JOURNEY_SOUNDS_SONG.times), 'utf8'));
  ok(clipThere(J.JOURNEY_SOUNDS_SONG.clip) && sounds2.times.length === 85 && sounds2.letters.join('') === J.JOURNEY_CARDS.map((c) => c.letter).join('') && sounds2.times.every((t, k) => !k || t > sounds2.times[k - 1]), 'the sounds song, or its times, is not as expected');
  /* what is sung, and where: each line of the names song once, in order, when its letters are finished; then the whole, then the sounds song */
  const sung = [];
  for (const place of PLACES) place.stops.forEach((stop, i) => {
    if (stop.sings) sung.push({ item: stop.sings, place, at: i + 1 });
    if (i === place.stops.length - 1) for (const item of place.ends || []) sung.push({ item, place, at: i + 1 });
  });
  ok(sung.filter((x) => x.item.song === 'names' && x.item.line !== undefined).map((x) => x.item.line).join() === '0,1,2,3', 'the lines of the names song are not sung once each, in order');
  for (const x of sung) {
    if (x.item.song !== 'names' || x.item.line === undefined) continue;
    const met = new Set([...J.journeyMet(x.place.id, x.at).letters]);
    ok(J.JOURNEY_SONG.lines[x.item.line].every((l) => met.has(l) || l === 'ا'), `line ${x.item.line + 1} of the song is sung in the ${x.place.id} before all its letters are met`);
  }
  ok(sung.slice(-2).map((x) => x.item.song + (x.item.line === undefined ? '' : x.item.line)).join() === 'names,sounds', 'the journey of the letters does not end on the whole names song and then the sounds song');
  for (const place of PLACES.slice(0, -1)) ok(place.next && J.JOURNEY_PLACES.some((q) => q.id === place.next.to) && J.JOURNEY_LINES[place.next.line], `${place.id}: no road leads on from it`);
  console.log(`data: 28 letter cards as the script has them, in ${PLACES.length} places of ${PLACES.map((q) => q.stops.length).join(', ')} stops; ${asked} questions made for their card stops; every word to be read holds only what he has met`);
}

/* ---------- in the browser ---------- */

/* an expression's value, through a page that may be moving to another page meanwhile */
async function until(page, expr, ms = 15000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await page.eval(`!!(${expr})`)) return true; } catch (e) { /* the page is on its way to another */ }
    await sleep(80);
  }
  throw new Error(`not true within ${ms} ms: ${expr}`);
}
const J_READY = 'window.journeyGame && journeyGame.ready';
/* on every page of the journey: nothing waits, and the stage of the handshakes takes its time from the script (set once, before any play begins) */
const HELD = 'journeyGame.fast = true; if (!window.heldClock) { window.heldClock = true; journeyGame.games.stage.manual(); } true';
const state = async (page) => JSON.parse(await page.eval('JSON.stringify(journeyGame.state())'));

/* a ride in the driving game, stepped by hand: `wrongs` is, for each row of gates, how many wrong lanes are tried first */
const DRIVE = `async (wrongs) => {
  const g = driveGame, t = g.trip, LANES = [-1, 0, 1], seen = { refused: 0, passedShut: false, asked: 0 };
  g.hold();
  let phase = 'drive', hold = 0, target = 1, row = -1, tried = [];
  for (let frame = 0; frame < 60000 && !t.done; frame++) {
    const gates = t.stops.filter((s) => s.kind === 'gate');
    const gate = gates.find((s) => s.state === 'ask' && s.asked);
    if (!gate) { phase = 'drive'; g.keys.left = g.keys.right = false; g.pedals.add(1); }
    else {
      const k = gates.indexOf(gate);
      if (k !== row) { row = k; tried = []; phase = 'pick'; seen.asked++; }
      if (phase === 'pick') {
        const left = (wrongs[k] || 0) - tried.length;
        target = left > 0 ? [0, 1, 2].find((i) => i !== gate.right && !tried.includes(i)) : gate.right;
        phase = 'steer'; g.pedals.clear();
      }
      if (phase === 'steer') {
        const dx = LANES[target] - t.x;
        g.keys.left = dx < -0.08; g.keys.right = dx > 0.08;
        if (Math.abs(dx) <= 0.08) { g.keys.left = g.keys.right = false; phase = 'up'; hold = 3; }
      } else if (phase === 'up') { g.pedals.clear(); if (--hold <= 0) { phase = 'down'; hold = 2; } }
      else if (phase === 'down') {
        g.pedals.add(1);
        if (--hold <= 0) {
          if (target !== gate.right) { tried.push(target); if (gate.state === 'ask' && gate.wrong[target] !== undefined) seen.refused++; phase = 'pick'; }
          else phase = 'drive';
        }
      }
    }
    for (const s of gates) if (s.state !== 'done' && t.y - t.l / 2 > s.y + 0.4) seen.passedShut = true;
    g.update(1 / 60);
    if (frame % 240 === 0) await new Promise((f) => setTimeout(f, 0));
  }
  g.keys.left = g.keys.right = false; g.pedals.clear();
  g.render();
  return JSON.stringify({ done: t.done, gates: t.gates, seen, y: Math.round(t.y), length: t.road.length });
}`;

/* everything on the sheet lies inside it, and nothing to tap lies under the page's own two buttons */
const LAYOUT = `(() => {
  const sheet = document.getElementById('jr-sheet').getBoundingClientRect(), out = [];
  const fixed = ['.exit-button', '.menu-button'].map((s) => document.querySelector(s)).filter((e) => e && !e.hidden).map((e) => e.getBoundingClientRect());
  for (const e of document.querySelectorAll('#jr-sheet button, #jr-sheet canvas, #jr-sheet img, #jr-sheet .jr-caption, #jr-sheet .jr-songletter, #jr-sheet .jr-readword')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || e.closest('[hidden]') || getComputedStyle(e).visibility === 'hidden') continue;
    const name = e.id || e.className || e.tagName;
    if (r.left < sheet.left - 1 || r.right > sheet.right + 1 || r.top < sheet.top - 1 || r.bottom > sheet.bottom + 1) out.push(name + ' is outside the sheet');
    if (e.tagName === 'BUTTON') for (const f of fixed) if (r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top) out.push(name + ' lies under a button of the page');
  }
  return JSON.stringify([...new Set(out)]);
})()`;

async function playStop(page, place, i, plan, tag) {
  const stop = place.stops[i], where = `${tag} ${place.id} stop ${i + 1} (${stop.id})`;
  await page.eval(HELD);
  /* the stops ahead are closed: only as many things can be tapped as he has reached */
  const open = await page.eval(`document.querySelectorAll('#jr-spots .jr-spot').length`);
  ok(open === i + 1, `${where}: ${open} stops can be tapped, not ${i + 1}`);
  const now = await page.eval(`[...document.querySelectorAll('#jr-spots .jr-spot')].findIndex((b) => b.classList.contains('jr-now'))`);
  ok(now === i, `${where}: the stop that breathes is ${now + 1}`);
  const at = JSON.parse(await page.eval(`JSON.stringify(journeyGame.spotOf(${i}))`));
  await page.tap(at.x, at.y);
  await until(page, `journeyGame.state().view === 'stop'`, 20000);
  const steps = JSON.parse(await page.eval('JSON.stringify(journeyGame.steps())'));
  if (trace) console.log(`   ${where}: ${steps.map((s) => s.kind + (s.game ? ':' + s.game : '')).join(' ')}`);
  const first1 = place.id === 'farm' && i === 0;
  ok(steps.some((s) => s.beat === 'warm') === !first1, `${where}: a warm-up is ${first1 ? 'there at the very first stop' : 'missing'}`);
  ok(steps[steps.length - 1].kind === 'grow' && steps.filter((s) => s.kind === 'mission').length === 1, `${where}: its steps do not end on a mission and the place growing`);
  let first = [], rode = false;
  for (let n = 0; n < steps.length; n++) {
    const step = steps[n];
    if (step.kind === 'grow') break;
    await until(page, `journeyGame.state().step === ${n} && journeyGame.state().view === 'stop'`, 20000).catch(() => {});
    let st = await state(page);
    if (!ok(st.step === n && st.kind === step.kind, `${where}: step ${n + 1} (${step.kind}) did not open; the page is at step ${st.step + 1} (${st.kind}), view ${st.view}`)) return null;
    /* the line of instruction, in words */
    const line = await page.eval(`(() => { const b = document.getElementById('jr-line'); return b.hidden ? '' : b.textContent.trim(); })()`);
    if (step.line) ok(line === J.JOURNEY_LINES[step.line].text, `${where}, step ${n + 1} (${step.kind}): its line is «${line}», not «${J.JOURNEY_LINES[step.line].text}»`);
    else ok(step.kind === 'card' && !line, `${where}, step ${n + 1} (${step.kind}) has no line of instruction`);
    const praised = () => page.eval('journeyGame.praised || null');
    await page.eval('journeyGame.praised = null; true');
    if (step.kind === 'quiz') {
      /* the green arrow is not to be tapped yet */
      ok(await page.eval(`document.getElementById('jr-next').disabled`), `${where}, step ${n + 1}: the way on is open before anything was done`);
      for (let q = 0; q < step.n; q++) {
        await until(page, `journeyGame.current() && journeyGame.current().at() === ${q} && journeyGame.answer()`, 20000);
        if (q === 0) { const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, step ${n + 1} (${step.game}): ${lay.join('; ')}`); }
        if (plan.wrongQuiz && q === 1) {
          /* a wrong tile first: it fades, nothing else changes, and the right one still answers */
          const w = await page.eval(`(() => { const right = journeyGame.answer(), b = [...document.querySelectorAll('.jr-choices .jr-tile')].find((t) => t !== right); b.click(); return b.disabled && b.classList.contains('jr-wrong'); })()`);
          ok(w, `${where}, step ${n + 1}: a wrong tile did not fade`);
        }
        await page.eval('journeyGame.answer().click(); true');
      }
      await until(page, `journeyGame.state().step > ${n} || journeyGame.state().done`, 20000);
    } else if (step.kind === 'card') {
      await until(page, `document.querySelectorAll('.jr-panel').length === 3`, 20000);
      const card = J.journeyCard(stop.letters[steps.slice(0, n + 1).filter((s) => s.kind === 'card').length - 1]);
      await until(page, 'journeyGame.state().done', 20000);
      await until(page, `[...document.querySelectorAll('.jr-panel img')].every((e) => e.complete)`, 20000).catch(() => {});
      const shown = JSON.parse(await page.eval(`JSON.stringify({ big: document.querySelector('.jr-big').textContent, sounds: [...document.querySelectorAll('.jr-panel .jr-sound')].map((e) => e.textContent), words: [...document.querySelectorAll('.jr-panel .jr-word')].map((e) => e.textContent), pics: [...document.querySelectorAll('.jr-panel img')].map((e) => e.complete && e.naturalWidth > 0), turn: !document.querySelector('.jr-turn').hidden })`));
      ok(shown.big === card.letter && shown.sounds.join() === card.parts.map((p) => p.sound).join() && shown.words.join() === card.parts.map((p) => p.word).join(), `${where}: the card of ${card.letter} does not show his sounds and words`);
      ok(shown.pics.length === card.parts.filter((p) => p.pic).length && shown.pics.every(Boolean), `${where}: the card of ${card.letter} shows ${shown.pics.length} pictures, or one that did not load`);
      ok(shown.turn, `${where}: the card of ${card.letter} does not come to his turn`);
      /* a tap on a panel shows its line again, his own words */
      const said = await page.eval(`(() => { document.querySelectorAll('.jr-panel')[1].click(); return document.querySelector('.jr-caption').textContent; })()`);
      ok(said === card.parts[1].line, `${where}: a tap on the second panel of ${card.letter} shows «${said}»`);
      const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, the card of ${card.letter}: ${lay.join('; ')}`);
      ok(!(await praised()), `${where}: praise after a card he only watched`);
      await page.eval(`document.getElementById('jr-next').click(); true`);
    } else if (step.kind === 'stretch') {
      await until(page, 'journeyGame.state().done', 20000);
      ok(await page.eval(`document.querySelectorAll('.jr-pair .jr-tile.jr-open').length === document.querySelectorAll('.jr-pair .jr-tile').length`), `${where}: the letter that stretches did not show all its sounds`);
      ok(!(await praised()), `${where}: praise after what he only watched`);
      await page.eval(`document.getElementById('jr-next').click(); true`);
    } else if (step.kind === 'watch' || step.kind === 'who' || step.kind === 'build') {
      if (step.kind === 'who') {
        await until(page, `document.querySelectorAll('#jr-choices .shake-choice').length === 3 && journeyGame.state().step === ${n}`, 20000);
        const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, which letter is this: ${lay.join('; ')}`);
        const q = stop.who[steps.slice(0, n + 1).filter((s) => s.kind === 'who').length - 1];
        const hit = await page.eval(`(() => { const b = [...document.querySelectorAll('#jr-choices .shake-choice')].find((e) => e.textContent === ${JSON.stringify(q.among[0])}); if (b) b.click(); return Boolean(b); })()`);
        ok(hit, `${where}: the right letter of ${q.word} is not among the choices`);
      }
      const out = JSON.parse(await page.eval(`(async () => { const g = journeyGame, st = g.games.stage; for (let guard = 0; guard < 4000 && !g.state().done && g.state().step === ${n} && !st.error; guard++) { await st.advance(200); await st.breath(); } return JSON.stringify({ done: g.state().done || g.state().step > ${n}, error: st.error, checks: g.games.checks }); })()`));
      const jumps = out.checks.flatMap((c) => c.jumps), joints = out.checks.flatMap((c) => c.joints);
      ok(out.done && !out.error, `${where}, step ${n + 1} (${step.kind}): ${out.error ? out.error.split('\n')[0] : 'did not reach its end'}`);
      ok(Math.max(0, ...jumps) <= 2 && !joints.some((j) => j.gap > 2 || j.mix > 1), `${where}, step ${n + 1} (${step.kind}): a handshake does not end clean`);
      if (step.kind === 'watch') { ok(!(await praised()), `${where}: praise after a word he only watched`); await page.eval(`document.getElementById('jr-next').click(); true`); }
    } else if (step.kind === 'find') {
      await until(page, 'journeyGame.games.spots().length > 0', 20000);
      await sleep(60);
      const out = JSON.parse(await page.eval(`(() => { const g = journeyGame.games, tap = (p) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true })); for (const p of g.spots()) if (p.want) tap(p); return JSON.stringify({ left: g.spots().filter((p) => p.want && !p.found).length, cut: g.cut(), asked: g.spots().filter((p) => p.want).length }); })()`));
      ok(out.asked > 0 && !out.left && !out.cut.length, `${where}, where is the letter: ${out.cut.length ? `cut off in its card: ${out.cut.join(' ')}` : `${out.left} of its ${out.asked} letters did not answer`}`);
      await until(page, `journeyGame.state().step > ${n} || journeyGame.state().done`, 20000);
    } else if (step.kind === 'slide') {
      await until(page, 'journeyGame.current() && journeyGame.current().drag', 20000);
      const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, slide: ${lay.join('; ')}`);
      /* the circle drawn from right to left, in three reaches */
      await page.eval('(async () => { const c = journeyGame.current(); for (const share of [0.3, 0.7, 1]) { c.drag(share); await new Promise((f) => setTimeout(f, 30)); } })()');
      await until(page, `journeyGame.state().step > ${n} || journeyGame.state().done`, 20000);
    } else if (step.kind === 'mission') {
      ok(await page.eval(`document.getElementById('jr-next').disabled`), `${where}: the mission can be passed over`);
      const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, before the mission: ${lay.join('; ')}`);
      const go = await page.center('.jr-mission .jr-go');
      await page.tap(go[0], go[1]);
      await until(page, 'window.driveGame && driveGame.journey && driveGame.view', 15000);
      const ride = JSON.parse(await page.eval(`JSON.stringify({ kind: driveGame.journey.kind, view: driveGame.view, rows: driveGame.journey.rows.length, line: document.querySelector('#dua .prompt') ? document.querySelector('#dua .prompt').textContent : '', listed: document.querySelectorAll('.road-card').length })`));
      ok(ride.kind === 'gates' && ride.view === 'dua' && ride.rows === step.n && ride.line === J.JOURNEY_LINES[step.line].text, `${where}: the gates did not open as the stop asked (${JSON.stringify(ride)})`);
      await page.eval(`document.getElementById('go').click(); true`);
      await until(page, 'driveGame.trip', 20000);
      const wrongs = Array.from({ length: step.n }, (_, k) => (plan.wrongGates.includes(k) ? 1 : 0));
      const out = JSON.parse(await page.eval(`(${DRIVE})(${JSON.stringify(wrongs)})`));
      ok(out.done && !out.seen.passedShut && out.seen.asked === step.n, `${where}: the ride of the gates went wrong (${JSON.stringify(out)})`);
      ok(out.seen.refused === wrongs.filter(Boolean).length, `${where}: ${out.seen.refused} wrong lanes were refused, of ${wrongs.filter(Boolean).length} tried`);
      ok(JSON.stringify(out.gates) === JSON.stringify(wrongs.map((w) => !w)), `${where}: the rows right at the first try came out as ${JSON.stringify(out.gates)}`);
      first = first.concat(wrongs.map((w) => !w));
      rode = true;
      /* the car arrives, أحسنت where the mission ends there, and the journey takes the ride back */
      const words = await page.eval(`(() => { const e = document.getElementById('arrived-name'); return e.hidden ? '' : e.textContent; })()`).catch(() => null);
      if (words !== null) ok(words === (stop.kind === 'card' ? 'أحسنت' : ''), `${where}: at the gates' end the praise shown is «${words}»`);
      await until(page, J_READY, 20000);
      await page.eval(HELD);
      await until(page, `journeyGame.state().view === 'stop' || journeyGame.state().guest`, 20000);
    } else if (step.kind === 'aloud') {
      await until(page, `document.querySelector('.jr-mark.jr-alone')`, 20000);
      const word = stop.aloud[steps.slice(0, n + 1).filter((s) => s.kind === 'aloud').length - 1];
      ok((await page.eval(`document.querySelector('.jr-readword').textContent`)) === word, `${where}: the word to read aloud is not «${word}»`);
      const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${where}, read aloud: ${lay.join('; ')}`);
      const alone = !plan.helped.includes(word);
      await page.eval(`document.querySelector('.jr-mark.${alone ? 'jr-alone' : 'jr-helped'}').click(); true`);
      first.push(alone);
      const last = !(steps[n + 1] && steps[n + 1].kind === 'aloud');
      await until(page, `journeyGame.state().step > ${n} || journeyGame.state().guest || journeyGame.state().view === 'place'`, 20000);
      if (last) ok((await praised()) === 'mission' || (await praised()) === 'stop', `${where}: no أحسنت when the mission ended with the words read aloud`);
    }
  }
  if (!rode) return null;
  /* the place grows: who has come waits to be let in */
  await until(page, 'journeyGame.state().guest', 20000);
  let st = await state(page);
  ok(st.view === 'place' && st.busy, `${where}: the place is not waiting for its guest`);
  const lineNow = await page.eval(`document.querySelector('#jr-place-line span').textContent`);
  ok(lineNow === J.JOURNEY_LINES[place.line].text, `${where}: while the guest waits the line is «${lineNow}»`);
  await page.eval('journeyGame.praised = null; true');
  const guest = JSON.parse(await page.eval(`JSON.stringify(journeyGame.spotOf(0))`));
  await page.tap(guest.x, guest.y);
  await until(page, `!journeyGame.state().busy || journeyGame.state().view !== 'place'`, 20000);
  const saved = JSON.parse(await page.eval('JSON.stringify(journeyGame.saved)'));
  const gold = first.length >= 5 && first.filter(Boolean).length >= 4;
  ok(first.length === 5, `${where}: its mission counted ${first.length} questions`);
  ok(saved.done[`${place.id}/${stop.id}`] === (gold ? 'gold' : 'plain'), `${where}: with ${first.filter(Boolean).length} of ${first.length} right at the first try it is ${saved.done[`${place.id}/${stop.id}`]}`);
  ok(saved.stop === i + 1 && !saved.at[`${place.id}/${stop.id}`], `${where}: the next stop did not open (he stands at ${saved.stop + 1})`);
  ok((await page.eval('journeyGame.S.animals.length')) === i + 1 || (await page.eval(`journeyGame.state().view`)) !== 'place', `${where}: the ${place.id} did not grow`);
  if (stop.story) ok(saved.shelf.includes(stop.story), `${where}: its story did not come to the shelf`);
  return { first, gold, saved };
}

async function playSize(W, H) {
  const tag = `${W}x${H}`, began = Date.now();
  const page = await open(`${base}/journey.html`, { width: W, height: H });
  await until(page, J_READY);
  await page.eval(HELD);
  /* the first screen: its line for the parent */
  const start = JSON.parse(await page.eval(`JSON.stringify({ view: journeyGame.state().view, parent: document.getElementById('jr-parent-text').textContent, title: document.querySelector('.jr-title').textContent, door: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')) })`));
  ok(start.view === 'start' && start.parent === J.JOURNEY_LINES.parent.text && start.title === 'رِحْلَةُ سَلَمَةَ', `${tag}: the first screen does not show the journey's name and its line for the parent`);
  await page.tapOn('#jr-begin');
  await until(page, `journeyGame.state().view === 'place'`, 20000);
  ok((await page.eval(`journeyGame.saved.place`)) === 'home' && (await page.eval(`document.querySelector('#jr-place-line span').textContent`)) === J.JOURNEY_LINES.toFarm.text, `${tag}: the journey does not begin at home with its line`);
  /* the car opens the driving game for one ride: the seat belt first */
  const car = JSON.parse(await page.eval(`JSON.stringify(journeyGame.spotOf(0))`));
  await page.tap(car.x, car.y);
  await until(page, 'window.driveGame && driveGame.journey && driveGame.view', 15000);
  const ride = JSON.parse(await page.eval(`JSON.stringify({ kind: driveGame.journey.kind, view: driveGame.view, road: driveGame.road.id, listed: [...document.querySelectorAll('.road-name')].map((e) => e.textContent) })`));
  ok(ride.kind === 'trip' && ride.view === 'belt' && ride.road === 'farm', `${tag}: the ride from home did not open on the seat belt of the farm's road (${JSON.stringify(ride)})`);
  ok(!ride.listed.includes('الْمَزْرَعَةُ'), `${tag}: the journey's road is in the driving game's own list of roads`);
  await page.eval('driveGame.startTrip(3); true');
  const drove = JSON.parse(await page.eval(`(${DRIVE})([])`));
  ok(drove.done, `${tag}: the ride to the farm did not arrive (${JSON.stringify(drove)})`);
  await until(page, J_READY, 25000);
  await page.eval(HELD);
  await until(page, `journeyGame.state().view === 'place' && !journeyGame.state().busy`, 20000);
  ok((await page.eval('journeyGame.saved.place')) === 'farm' && (await page.eval(`document.querySelector('#jr-place-line span').textContent`)) === 'الْمَزْرَعَةُ', `${tag}: the ride did not bring him to the farm`);
  /* the stops; in the farm some are answered wrongly first, to see gold and plain */
  const PLANS = {
    farm: [
      { wrongQuiz: true, wrongGates: [], helped: [] },          // five of five: gold
      { wrongQuiz: false, wrongGates: [1], helped: [] },         // four of five: gold
      { wrongQuiz: true, wrongGates: [0], helped: ['بَاب'] },     // three of five: plain
      { wrongQuiz: false, wrongGates: [0, 3], helped: [] },      // three of five: plain
      { wrongQuiz: false, wrongGates: [], helped: ['تَاج'] },      // four of five: gold
      { wrongQuiz: true, wrongGates: [], helped: [] },
      { wrongQuiz: false, wrongGates: [], helped: [] },
    ],
    forest: [{ wrongGates: [2] }, { helped: ['حَجَر'], wrongGates: [0] }, {}, {}, { wrongQuiz: true }, {}, {}, {}, { helped: ['غُرَاب'] }],
    garden: [{}, { wrongGates: [1] }, {}, {}, {}, { wrongQuiz: true }, {}, { helped: ['تُوت', 'فِيل'] }, {}],
  };
  const lettersOf = (item) => (item.song === 'sounds' ? null : item.line === undefined ? J.JOURNEY_SONG.lines.flat() : J.JOURNEY_SONG.lines[item.line]);
  /* a song's sheet: its line of instruction, its letters, and nothing outside the sheet; then the green arrow */
  const songSheet = async (item, what) => {
    await until(page, `journeyGame.state().view === 'stop' && journeyGame.state().kind === 'song' && journeyGame.state().done`, 25000).catch(() => fail(`${tag}: no song came ${what}`));
    const song = JSON.parse(await page.eval(`JSON.stringify({ line: document.querySelector('#jr-line span').textContent, letters: [...document.querySelectorAll('.jr-songrow .jr-songletter')].map((e) => e.textContent).join(' '), strip: [...document.querySelectorAll('.jr-soundstrip span')].map((e) => e.textContent).join(''), three: document.querySelectorAll('.jr-soundrow .jr-songletter').length })`));
    if (item.song === 'sounds') ok(song.line === J.JOURNEY_LINES.sing.text && song.strip === J.JOURNEY_CARDS.map((c) => c.letter).join('') && song.three === 3, `${tag}: the sounds song's sheet shows «${song.line}», ${song.strip.length} letters and ${song.three} sounds`);
    else ok(song.line === J.JOURNEY_LINES.sing.text && song.letters === lettersOf(item).join(' '), `${tag}: the song's sheet ${what} shows «${song.line}» and ${song.letters}`);
    const lay = JSON.parse(await page.eval(LAYOUT)); ok(!lay.length, `${tag}, the song ${what}: ${lay.join('; ')}`);
    await page.eval('journeyGame.praised = null; true');
    await page.eval(`document.getElementById('jr-next').click(); true`);
    /* (the sheet closes before whatever comes next: another song's sheet, the shelf, or the place) */
    await until(page, `journeyGame.state().view !== 'stop'`, 10000).catch(() => {});
  };
  let stories = 0, golds = 0, stopsDone = 0;
  for (const place of PLACES) {
    const n = place.stops.length;
    for (let i = 0; i < n; i++) {
      const plan = Object.assign({ wrongQuiz: false, wrongGates: [], helped: [] }, (PLANS[place.id] || [])[i] || {});
      const out = await playStop(page, place, i, plan, tag);
      if (!out) { fail(`${tag}: ${place.id} stop ${i + 1} was not played to its end; the rest is not tried`); await page.close(); return; }
      stopsDone++; if (out.gold) golds++;
      if (trace) console.log(`   ${tag} ${place.id} stop ${i + 1}: ${out.first.map((f) => (f ? '1' : '0')).join('')} ${out.gold ? 'gold' : 'plain'}  (${Math.round((Date.now() - began) / 1000)} s)`);
      if (place.stops[i].story) stories++;
      ok(out.saved.shelf.length === stories, `${tag}: after ${place.id} stop ${i + 1} the shelf holds ${out.saved.shelf.length} stories, not ${stories}`);
      /* a line of the song comes with some stops */
      if (place.stops[i].sings) await songSheet(place.stops[i].sings, `at ${place.id} stop ${i + 1}`);
      if (i < n - 1) {
        /* the shelf is offered once a story has come */
        if (out.saved.shelf.length) {
          await until(page, `journeyGame.state().view === 'shelf'`, 20000).catch(() => fail(`${tag}: ${place.id} stop ${i + 1}: the shelf was not offered`));
          ok((await page.eval(`document.querySelectorAll('.jr-book').length`)) === out.saved.shelf.length, `${tag}: the shelf does not hold its ${out.saved.shelf.length} stories`);
          await page.eval(`document.getElementById('jr-shelf-on').click(); true`);
        }
        await until(page, `journeyGame.state().view === 'place' && !journeyGame.state().busy`, 20000);
      }
    }
    /* the place is finished: what is sung at its end, then اللَّهُ أَكْبَرُ */
    for (const item of place.ends || []) await songSheet(item, `at the ${place.id}'s end`);
    await until(page, `journeyGame.saved.sung.includes('${place.id}') && !journeyGame.state().busy`, 25000).catch(() => fail(`${tag}: the ${place.id} was not finished after its song`));
    ok((await page.eval('journeyGame.praised')) === 'place', `${tag}: no اللَّهُ أَكْبَرُ when the ${place.id} was finished`);
    const end = JSON.parse(await page.eval('JSON.stringify(journeyGame.saved)'));
    ok(Object.keys(end.done).length === stopsDone && end.shelf.length === stories, `${tag}: at the ${place.id}'s end ${Object.keys(end.done).length} stops are done and the shelf holds ${end.shelf.join()}`);
    ok(Object.values(end.done).filter((v) => v === 'gold').length === golds, `${tag}: ${Object.values(end.done).filter((v) => v === 'gold').length} stops are gold, not the ${golds} that earned it`);
    if (place.id === 'farm') ok(golds === 5 && end.shelf.join() === 'zamzam,ibrahim' && Object.keys(end.miss).length > 0, `${tag}: the farm ended with ${golds} gold stops, the shelf ${end.shelf.join()} and ${Object.keys(end.miss).length} things missed`);
    const derived = await page.eval('journeyGame.games.derived');
    ok(!derived, `${tag}: ${derived} handshakes were worked out in the page: run tools/make-letter-rigs.js --only journey`);
    /* the shelf is offered at the place's end too; then a stop behind him can be played again, and the parents' corner lists this place */
    if (stories) {
      await until(page, `journeyGame.state().view === 'shelf'`, 20000).catch(() => fail(`${tag}: the shelf was not offered at the ${place.id}'s end`));
      ok((await page.eval(`document.querySelectorAll('.jr-book').length`)) === stories, `${tag}: at the ${place.id}'s end the shelf does not hold its ${stories} stories`);
      await page.eval(`document.getElementById('jr-shelf-on').click(); true`);
    }
    await until(page, `journeyGame.state().view === 'place' && !journeyGame.state().busy`, 20000).catch(() => {});
    const on = place.next && J.JOURNEY_PLACES.find((q) => q.id === place.next.to && q.stops.length);
    ok((await page.eval(`document.querySelectorAll('#jr-spots .jr-spot').length`)) === n + (on ? 1 : 0), `${tag}: the finished ${place.id} does not offer its ${n} stops again${on ? ', and the car at the way out' : ''}`);
    await page.eval('journeyGame.corner(); true');
    ok((await page.eval(`document.querySelectorAll('#jr-corner-body .jr-cstop').length`)) === n && (await page.eval(`document.querySelectorAll('#jr-corner-body .jr-missed span').length`)) > 0, `${tag}: the parents' corner does not list the ${place.id}'s stops and what he misses`);
    await page.eval(`document.getElementById('jr-corner-close').click(); true`);
    await until(page, `journeyGame.state().view === 'place' && !journeyGame.state().busy`, 20000).catch(() => {});
    if (!on || place.id === upto) break;
    /* the way on: the line says where to, the car waits at the way out, and a tap on it is the ride */
    ok((await page.eval(`document.querySelector('#jr-place-line span').textContent`)) === J.JOURNEY_LINES[place.next.line].text, `${tag}: the finished ${place.id} does not say where the road leads on`);
    const out2 = JSON.parse(await page.eval(`JSON.stringify(journeyGame.spotOf(${n}))`));
    await page.tap(out2.x, out2.y);
    await until(page, 'window.driveGame && driveGame.journey && driveGame.view', 15000);
    const ride2 = JSON.parse(await page.eval(`JSON.stringify({ kind: driveGame.journey.kind, view: driveGame.view, road: driveGame.road.id })`));
    ok(ride2.kind === 'trip' && ride2.view === 'belt' && ride2.road === place.next.road, `${tag}: the ride on from the ${place.id} did not open on the seat belt of the road to the ${place.next.to} (${JSON.stringify(ride2)})`);
    await page.eval('driveGame.startTrip(3); true');
    const drove2 = JSON.parse(await page.eval(`(${DRIVE})([])`));
    ok(drove2.done, `${tag}: the ride to the ${place.next.to} did not arrive (${JSON.stringify(drove2)})`);
    await until(page, J_READY, 25000);
    await page.eval(HELD);
    await until(page, `journeyGame.state().view === 'place' && !journeyGame.state().busy`, 20000);
    ok((await page.eval('journeyGame.saved.place')) === on.id && (await page.eval(`document.querySelector('#jr-place-line span').textContent`)) === on.name, `${tag}: the ride did not bring him to the ${on.id}`);
    /* the signpost at the way in leads back, and every stop there is still his; then forward again without a ride lost */
    ok(await page.eval(`!document.getElementById('jr-back').hidden && document.querySelector('#jr-back span').textContent === ${JSON.stringify(place.name)}`), `${tag}: the ${on.id} has no signpost back to the ${place.id}`);
    await page.eval(`document.getElementById('jr-back').click(); true`);
    await until(page, `journeyGame.saved.place === '${place.id}' && !journeyGame.state().busy`, 10000).catch(() => fail(`${tag}: the signpost did not lead back to the ${place.id}`));
    ok((await page.eval('journeyGame.saved.stop')) === n && (await page.eval('journeyGame.S.animals.length')) === n, `${tag}: back at the ${place.id}, what he did there is not all there`);
    await page.eval(`journeyGame.goPlace('${on.id}'); true`);
    await until(page, `journeyGame.saved.place === '${on.id}' && journeyGame.saved.stop === 0`, 10000);
  }
  const errs = [...new Set(page.errors.filter((e) => !/favicon|manifest|404/.test(e)))];
  ok(!errs.length, `${tag}: errors in the page: ${errs.slice(0, 4).join(' | ')}`);
  await page.close();
  console.log(`${tag}: the first screen, the ride from home, ${stopsDone} stops in ${upto === 'farm' ? 'the farm' : upto === 'forest' ? 'the farm and the forest' : 'the farm, the forest and the garden'}, the rides between, the songs and the end: ${Math.round((Date.now() - began) / 1000)} s`);
}

/* the page asks for its sounds: by the real clock, with the sound module's own doors listened at */
async function sounds() {
  const page = await open(`${base}/journey.html?stop=1&beat=meet`, { width: 1280, height: 800 });
  await until(page, J_READY);
  await page.eval(`window.heard = { play: [], chime: 0, wrong: 0, tone: 0 }; (() => { const was = { play: sound.play, chime: sound.chime, wrong: sound.wrong, tone: sound.tone };
    sound.play = (name, how) => { heard.play.push([].concat(name)[0]); return was.play(name, how); }; sound.chime = () => { heard.chime++; }; sound.wrong = () => { heard.wrong++; }; sound.tone = () => { heard.tone++; }; })(); true`);
  /* the hamza's card, to its end */
  await until(page, `journeyGame.state().kind === 'card' && journeyGame.state().done`, 40000).catch(() => fail('sound: the card did not come to its end by the real clock'));
  const card = JSON.parse(await page.eval('JSON.stringify(heard.play)'));
  ok(card.includes('name-hamza') && ['letter-hamza-a', 'letter-hamza-u', 'letter-hamza-i'].every((c) => card.includes(c)) && card.includes('lion'), `sound: the card asked for ${card.join(', ')}`);
  ok(card.indexOf('letter-hamza-a') < card.indexOf('letter-hamza-u') && card.indexOf('letter-hamza-u') < card.indexOf('letter-hamza-i'), 'sound: the card does not go fatha, damma, kasra');
  /* then name it: a wrong tile, then every right one */
  await page.eval(`heard.play.length = 0; document.getElementById('jr-next').click(); true`);
  const n = (JSON.parse(await page.eval('JSON.stringify(journeyGame.steps())')).find((s) => s.game === 'names') || {}).n || 0;
  for (let q = 0; q < n; q++) {
    await until(page, `journeyGame.current() && journeyGame.current().at && journeyGame.current().at() === ${q} && journeyGame.answer() && heard.play.filter((c) => c === 'name-hamza').length > ${q}`, 15000).catch(() => fail(`sound: question ${q + 1} was not asked aloud`));
    if (q === 0) await page.eval(`[...document.querySelectorAll('.jr-choices .jr-tile')].find((t) => t !== journeyGame.answer()).click(); true`);
    await page.eval('journeyGame.answer().click(); true');
  }
  await until(page, `heard.chime > 0`, 20000).catch(() => {});
  const game = JSON.parse(await page.eval('JSON.stringify(heard)'));
  ok(game.play[0] === 'journey-name', `sound: the game's line was not asked for first (${game.play.slice(0, 3).join(', ')})`);
  ok(game.wrong === 1 && game.tone === n && game.chime === 1, `sound: for ${n} questions with one wrong tap: ${game.wrong} buzzers, ${game.tone} soft notes, ${game.chime} chimes`);
  await page.close();
  console.log(`sound: the card asked for the letter's name, its three sounds and its word; the game for its line, ${n} questions, the buzzer, ${game.tone} soft notes and the chime (asked for, not heard)`);
}

(async () => {
  if (!args.includes('sound')) data();
  if (!args.includes('data') && !args.includes('sound')) for (const [W, H] of sizes) await playSize(W, H);
  if (!args.includes('data') && (args.includes('sound') || !one)) await sounds();
  console.log(`${checks} checks, ${bad} wrong`);
  if (bad) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
