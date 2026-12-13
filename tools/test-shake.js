/* Plays every word of الْحُرُوفُ تَتَصَافَحُ (shake.html) to its end, by a clock
   the script holds, at computer, tablet and phone sizes, and fails when

   - the page throws, or a word does not reach its end;
   - a last moving picture is not the plain joined word: when a handshake
     ends, the moving drawing gives way to the real glyphs, and what changes
     then (ink where there was paper, or paper where there was ink) is
     measured in hundredths of a letter square: it stays under 1, and a
     letter drawn in the wrong place, or a dot gone astray, is far more;
   - a joint is not clean (the father, 2026-12-10: "the joints between the
     letters are not clean. Missing spaces or duplicated shapes"): in every
     picture of a handshake, points along each arm, from where it leaves
     its letter to the hands, are read off the screen, and none may be
     paper (an arm standing apart from its letter, or a nick in it); and
     once the hands have let go, the two letters' colors may not lie over
     each other at the joint (only the thin line where they meet blends);
   - a word had to be worked out in the page, because shapes/rigs.json does
     not hold it (run tools/make-letter-rigs.js);
   - a round of a game does not reach its end: build the word (his turn,
     then the letters scattered and brought on in order, each handshake
     measured as above), who is this (the right letter tapped, then the
     word's handshakes), find the letter (every letter asked for is tapped
     where its ink is, after a tap on another letter, which must find
     nothing);
   - a word of find the letter does not lie whole inside its card (the
     father, 2026-12-11: "the cards for ثلاجة and ثعبان have the text cut
     off");
   - a rung of the ladder does not play through, round after round in its
     order, to the ladder with the rung counted, or the praise at the end of
     a step, a rung or a landing is not the one that belongs there (none for
     a step he only watched);
   - the page makes no sound (the father, 2026-12-11: "I hear no sound at
     all": the page had asked for window.sound, which this site does not
     have, and nothing listened): a round of find the letter is played with
     the site's sound module listened in on, and the letter's name, the
     buzzer for a wrong letter, the chime for each whole card and each
     card's word must all be asked for;
   - in build the word, of two letters that are the same letter alone (the
     two ب of بَاب), the one standing in the other's place is refused (the
     father, 2026-12-10: "only one of the two ب letters was deemed correct
     even though ... both are exactly the same"): a word with such a pair
     is played by the real clock with real taps, each time on the twin.

     node tools/test-shake.js [quick] [--size 390x780] [--base http://localhost:5000]

   quick: the computer size only; --size: one size of your choosing (two
   sizes run side by side in two terminals take half the time); sound: only
   the check that the page asks for its sounds. The local site must be running. Run it
   before a deploy that touches the activity. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const at = args.indexOf('--base');
const base = at < 0 ? 'http://localhost:5000' : args[at + 1];
const one = args.indexOf('--size');      // --size 390x780: that size alone (the ladder is then played at it too)
const sizes = args.includes('sound') ? [] : one >= 0 ? [args[one + 1].split('x').map(Number)] : args.includes('quick') ? [[1280, 800]] : [[1280, 800], [1024, 768], [390, 780]];
const trace = args.includes('trace');      // a line for each play, with how long it took
const MOST = 2;         // hundredths of a letter square
const GAP = 2, MIX = 1;  // points of paper along the arms; blended color at the joint, in squares of the stroke's half thickness

const PLAY = `async (f, i) => {
  shakeGame.fast = true; shakeGame.open(f); shakeGame.stage.manual(); shakeGame.show(i);
  const st = shakeGame.stage;
  for (let guard = 0; guard < 600 && !st.done && !st.error; guard++) await st.advance(200);
  return JSON.stringify({ done: st.done, error: st.error, jumps: st.jumps.map((j) => j.ofEmSquare), joints: st.joints, took: st.took, px: st.last && st.last.px });
}`;

/* a round of a game on the stage: nothing waits for a recording, the stage's own waits for a finger answer at once */
const GAME = `async (kind, i) => {
  const g = shakeGame, st = g.stage;
  g.fast = true; st.manual(); g.game(kind, i);
  if (kind === 'who') {
    const r = g.lists.who[i];
    for (let guard = 0; guard < 200 && !document.querySelector('.shake-choice'); guard++) await new Promise((f) => setTimeout(f, 10));
    const b = [...document.querySelectorAll('.shake-choice')].find((el) => el.textContent === r.letter);
    if (!b) return JSON.stringify({ finished: false, error: 'the right letter is not among the choices', checks: [] });
    b.click();
  }
  for (let guard = 0; guard < 3000 && !g.finished && !st.error; guard++) { await st.advance(200); await st.breath(); }
  return JSON.stringify({ finished: g.finished, error: st.error, checks: g.checks, word: (kind === 'who' ? g.lists.who[i].w : g.lists.build[i]).word });
}`;
const FIND = `async (i) => {
  const g = shakeGame, tap = (p) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true }));
  g.fast = true; g.game('find', i);
  for (let guard = 0; guard < 300 && !g.spots().length; guard++) await new Promise((f) => setTimeout(f, 10));
  await new Promise((f) => setTimeout(f, 30));
  const other = g.spots().find((p) => !p.want);
  if (other) tap(other);
  const stray = g.spots().filter((p) => p.found && !p.want).length;
  for (const p of g.spots()) if (p.want) tap(p);
  const left = g.spots().filter((p) => p.want && !p.found).length;
  await new Promise((f) => setTimeout(f, 40));
  return JSON.stringify({ letter: g.lists.find[i].letter, words: g.lists.find[i].words.length, asked: g.spots().filter((p) => p.want).length, left, stray, finished: g.finished, cut: g.cut() });
}`;
/* a rung of the ladder, every round in its order: watched, answered right, found, built; then the way on */
const RUNG = `async (n) => {
  const g = shakeGame, st = g.stage, lv = g.levels[n], bad = [], jumps = [], joints = [];
  const tick = (ms) => new Promise((f) => setTimeout(f, ms));
  const tap = (p) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true }));
  g.fast = true; st.manual(); g.climb(n, 0);
  for (let i = 0; i < lv.items.length; i++) {
    const it = lv.items[i];
    if (g.at !== i) { bad.push('round ' + (i + 1) + ' did not open'); break; }
    if (it.kind === 'who') {
      for (let guard = 0; guard < 200 && !document.querySelector('.shake-choice'); guard++) await tick(10);
      const b = [...document.querySelectorAll('.shake-choice')].find((el) => el.textContent === it.r.letter);
      if (!b) { bad.push('round ' + (i + 1) + ': the right letter is not among the choices'); break; }
      b.click();
    }
    if (it.kind === 'find') {
      for (let guard = 0; guard < 300 && !g.spots().length; guard++) await tick(10);
      await tick(30);
      for (const p of g.spots()) if (p.want) tap(p);
      if (g.cut().length) bad.push('round ' + (i + 1) + ': cut off in its card: ' + g.cut().join(' '));
    } else for (let guard = 0; guard < 3000 && !g.finished && !st.error; guard++) { await st.advance(200); await st.breath(); }
    await tick(40);
    if (st.error) { bad.push(st.error.split('\\n')[0]); break; }
    if (!g.finished) { bad.push('round ' + (i + 1) + ' (' + it.kind + ') did not reach its end'); break; }
    const last = i === lv.items.length - 1, ends = last || lv.items[i + 1].step !== it.step, want = !ends ? null : last ? (lv.landing ? 'landing' : 'rung') : it.kind === 'lesson' ? null : 'step';
    if (g.praised !== want) bad.push('round ' + (i + 1) + ': the praise is ' + g.praised + ', not ' + want);
    for (const c of g.checks) { jumps.push(...c.jumps); joints.push(...c.joints); }
    g.onward(1);
    await tick(30);
  }
  if (!bad.length && document.getElementById('view-track').hidden) bad.push('the ladder did not come back after the last round');
  if (!bad.length && !g.saved.track.did.includes(n)) bad.push('the rung was not counted');
  return JSON.stringify({ bad, rounds: lv.items.length, jumps, joints, letters: lv.show });
}`;

/* build the word by the real clock, with taps on the canvas: wherever two waiting letters are the same letter,
   the one that stands for the other place is tapped, and must be taken */
const TWINS = `async () => {
  const g = shakeGame, st = g.stage, canvas = document.getElementById('stage');
  const twins = (w) => { const us = shakeInk.units(w.word); return us.some((u, a) => us.some((v, b) => a !== b && u.base === v.base)); };
  const i = g.lists.build.findIndex(twins);
  if (i < 0) return JSON.stringify({ none: true });
  const tap = (p) => { for (const type of ['pointerdown', 'pointerup']) canvas.dispatchEvent(new PointerEvent(type, { clientX: p.x, clientY: p.y, pointerId: 7, bubbles: true })); };
  const next = async (ms) => { const end = performance.now() + ms; while (performance.now() < end && !g.finished && !st.error) { const w = st.waiting(); if (w) return w; await new Promise((f) => setTimeout(f, 30)); } return null; };
  g.fast = true; g.game('build', i);
  let took = 0, refused = 0;
  for (let guard = 0; guard < 24; guard++) {
    const w = await next(30000);
    if (!w) break;
    const twin = w.letters.find((p) => p.same && p.i !== w.want);
    tap(twin || w.letters.find((p) => p.i === w.want));
    await new Promise((f) => setTimeout(f, 80));
    const now = st.waiting();
    if (now && now.want === w.want && now.letters.length === w.letters.length) { refused++; break; }
    if (twin) took++;
  }
  const end = performance.now() + 30000;
  while (performance.now() < end && !g.finished && !st.error && !refused) await new Promise((f) => setTimeout(f, 50));
  return JSON.stringify({ word: g.lists.build[i].word, took, refused, finished: g.finished, error: st.error });
}`;

/* a round of find the letter by the real clock, with the sound module's own doors listened at */
const SOUNDS = `async () => {
  const g = shakeGame, heard = { play: [], chime: 0, wrong: 0 }, was = { play: sound.play, chime: sound.chime, wrong: sound.wrong };
  sound.play = (name, how) => { heard.play.push([].concat(name)[0]); return was.play(name, how); };
  sound.chime = () => { heard.chime++; };
  sound.wrong = () => { heard.wrong++; };
  const tick = (ms) => new Promise((f) => setTimeout(f, ms));
  const tap = (p) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true }));
  g.fast = false; g.game('find', 1);
  for (let guard = 0; guard < 300 && !g.spots().length; guard++) await tick(10);
  await tick(700);
  const r = g.lists.find[1], other = g.spots().find((p) => !p.want);
  if (other) tap(other);
  for (const p of g.spots()) if (p.want) tap(p);
  await tick(1600);
  Object.assign(sound, was);
  return JSON.stringify({ letter: r.letter, name: heard.play.some((n) => /^name-/.test(n)), said: r.words.filter((w) => heard.play.includes(w.clip)).length, cards: r.words.length, chime: heard.chime, wrong: heard.wrong, other: Boolean(other) });
}`;

(async () => {
  let bad = 0, words = 0, slowest = 0;
  for (const [W, H] of sizes) {
    const page = await open(`${base}/shake.html`, { width: W, height: H });
    await page.until('window.shakeGame && shakeGame.ready');
    const fams = JSON.parse(await page.eval('JSON.stringify(shakeGame.families.map((f) => ({ id: f.id, words: f.words.map((w) => w.word) })))'));
    let worst = 0, gaps = 0, mixes = 0, shakes = 0;
    for (let f = 0; f < fams.length; f++) {
      for (let i = 0; i < fams[f].words.length; i++) {
        const began = Date.now();
        const out = JSON.parse(await page.eval(`(${PLAY})(${f}, ${i})`));
        if (trace) console.log(`   ${fams[f].id} ${fams[f].words[i]}: ${Date.now() - began} ms`);
        const top = Math.max(0, ...out.jumps), gap = Math.max(0, ...out.joints.map((j) => j.gap)), mix = Math.max(0, ...out.joints.map((j) => j.mix));
        words++; worst = Math.max(worst, top); gaps = Math.max(gaps, gap); mixes = Math.max(mixes, mix); shakes += out.joints.length; slowest = Math.max(slowest, ...out.took);
        if (out.error || !out.done || top > MOST) {
          bad++;
          console.log(`XX ${W}x${H} ${fams[f].id} ${fams[f].words[i]}: ${out.error ? out.error.split('\n').slice(0, 2).join(' | ') : !out.done ? 'did not reach its end' : `the last picture of a handshake differs by ${top}`}`);
        }
        for (const j of out.joints) if (j.gap > GAP || j.mix > MIX) {
          bad++;
          console.log(`XX ${W}x${H} ${fams[f].id} ${fams[f].words[i]}, handshake ${j.move}: ${j.gap > GAP ? `${j.gap} points of paper along an arm (picture ${j.gapAt})` : `the two colors lie over each other at the joint, ${j.mix} (picture ${j.mixAt})`}`);
        }
      }
    }
    /* the games */
    const counts = JSON.parse(await page.eval('JSON.stringify({ build: shakeGame.lists.build.length, who: shakeGame.lists.who.length, find: shakeGame.lists.find.length })'));
    for (const kind of ['build', 'who']) for (let i = 0; i < counts[kind]; i++) {
      const began = Date.now();
      const out = JSON.parse(await page.eval(`(${GAME})('${kind}', ${i})`));
      if (trace) console.log(`   ${kind} ${i + 1} ${out.word || ''}: ${Date.now() - began} ms`);
      const jumps = out.checks.flatMap((c) => c.jumps), joints = out.checks.flatMap((c) => c.joints), plays = kind === 'build' ? 2 : 1;
      const top = Math.max(0, ...jumps), gap = Math.max(0, ...joints.map((j) => j.gap)), mix = Math.max(0, ...joints.map((j) => j.mix));
      words++; worst = Math.max(worst, top); gaps = Math.max(gaps, gap); mixes = Math.max(mixes, mix); shakes += joints.length;
      const why = out.error ? out.error.split('\n').slice(0, 2).join(' | ') : !out.finished || out.checks.length !== plays ? 'did not reach its end' : top > MOST ? `the last picture of a handshake differs by ${top}` : gap > GAP ? `${gap} points of paper along an arm` : mix > MIX ? `the two colors lie over each other at a joint, ${mix}` : '';
      if (why) { bad++; console.log(`XX ${W}x${H} ${kind} ${i + 1} ${out.word || ''}: ${why}`); }
    }
    for (let i = 0; i < counts.find; i++) {
      const out = JSON.parse(await page.eval(`(${FIND})(${i})`));
      words++;
      const why = !out.asked ? 'no letter to find' : out.cut.length ? `cut off in its card: ${out.cut.join(' ')}` : out.stray ? 'a tap on another letter found it' : out.left ? `${out.left} of its letters did not answer a tap` : !out.finished ? 'did not reach its end' : '';
      if (why) { bad++; console.log(`XX ${W}x${H} find ${i + 1} ${out.letter}: ${why}`); }
    }
    /* the ladder, rung by rung (at the first size: its rounds are the ones played above at every size) */
    let rungs = 0;
    if (W === sizes[0][0]) {
      rungs = await page.eval('shakeGame.levels.length');
      for (let n = 0; n < rungs; n++) {
        const out = JSON.parse(await page.eval(`(${RUNG})(${n})`));
        words += out.rounds; shakes += out.joints.length;
        worst = Math.max(worst, ...out.jumps, 0); gaps = Math.max(gaps, ...out.joints.map((j) => j.gap), 0); mixes = Math.max(mixes, ...out.joints.map((j) => j.mix), 0);
        const why = out.bad[0] || (Math.max(0, ...out.jumps) > MOST ? 'the last picture of a handshake differs too much' : out.joints.some((j) => j.gap > GAP || j.mix > MIX) ? 'a joint is not clean' : '');
        if (why) { bad++; console.log(`XX ${W}x${H} rung ${n + 1} (${out.letters}): ${why}`); }
      }
    }
    await page.eval('shakeGame.close(); shakeGame.close(); true');
    const derived = await page.eval('shakeGame.derived');
    const errs = [...new Set(page.errors.filter((e) => !/favicon|manifest/.test(e)))];
    if (derived) { bad++; console.log(`XX ${W}x${H}: ${derived} words were worked out in the page: run tools/make-letter-rigs.js`); }
    if (errs.length) { bad++; console.log(`XX ${W}x${H}: errors in the page:`, errs.slice(0, 5)); }
    console.log(`${W}x${H}: ${counts.build} + ${counts.who} + ${counts.find} rounds of the games${rungs ? `, the ladder's ${rungs} rungs` : ''}; ${shakes} handshakes; the largest change at the end of one is ${worst} hundredths of a letter square; joints: at most ${gaps} points of paper along an arm, blend ${mixes}`);
    await page.close();
  }
  /* the twin letters, on a page of its own (the clock is not held) */
  if (sizes.length) {
    const page = await open(`${base}/shake.html`, { width: 1280, height: 800 });
    await page.until('window.shakeGame && shakeGame.ready');
    const out = JSON.parse(await page.eval(`(${TWINS})()`));
    await page.close();
    words++;
    const why = out.none ? 'no word of the build game has two letters alike' : out.error ? out.error.split('\n')[0] : out.refused ? 'a letter the same as the one wanted was refused' : !out.took ? 'no twin letter was ever waiting' : !out.finished ? 'did not reach its end' : '';
    if (why) { bad++; console.log(`XX twin letters, ${out.word || ''}: ${why}`); }
    else console.log(`twin letters: in ${out.word} the letter standing for the other place was taken ${out.took} times`);
  }
  /* that the page speaks at all */
  {
    const page = await open(`${base}/shake.html`, { width: 1280, height: 800 });
    await page.until('window.shakeGame && shakeGame.ready');
    const out = JSON.parse(await page.eval(`(${SOUNDS})()`));
    await page.close();
    words++;
    const why = !out.name ? 'the letter\'s name was not asked for' : out.other && !out.wrong ? 'no buzzer for a wrong letter' : out.chime !== out.cards ? `${out.chime} chimes for ${out.cards} whole cards` : out.said !== out.cards ? `${out.said} of ${out.cards} words were said` : '';
    if (why) { bad++; console.log(`XX sound, find the letter ${out.letter}: ${why}`); }
    else console.log(`sound: in find the letter ${out.letter}, the name, the buzzer, ${out.chime} chimes and ${out.said} words were asked for`);
  }
  console.log(`${words} plays, ${bad} wrong; the longest a handshake took to make ready was ${slowest} ms`);
  if (bad) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
