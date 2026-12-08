/* Tries the father's rule of one voice at a time (2026-12-06) in the games,
   with real taps in quick succession: a tap that sets a recording playing
   takes no other tap until it has ended, and the lock is seen (what waits
   fades to grey, a speaker pulses beside what is said and bounces when a
   faded thing is tapped). For each game: the first tap is taken, the second,
   at once, is not (the speaker bounces, nothing else is said), and the
   second is taken once the voice has ended. A picture of each locked state
   goes to the folder given (default: the system's temp folder).

     node tools/test-voice-lock.js [game ...] [--out folder] [--base http://localhost:5000]

   The local site must be running (firebase serve --only hosting). */
const os = require('os');
const path = require('path');
const { open, sleep } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  if (i < 0) return fallback;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};
const OUT = flag('--out', path.join(os.tmpdir(), 'voice-lock'));
const BASE = flag('--base', 'http://localhost:5000');
const ONLY = args;

let failures = 0;
const check = (game, what, ok, detail = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${game}: ${what}${detail ? ` (${detail})` : ''}`);
};

/* What the lock looks like now. `faded` is a selector whose first match is
   asked for its opacity; `who` names the element with the speaker. */
const STATE = `(() => {
  const saying = document.querySelector('.saying');
  const name = (el) => el ? (el.id || el.dataset.n || el.dataset.id || el.dataset.hit || el.classList[0]) : null;
  return {
    locked: sound.locked(),
    shown: document.documentElement.classList.contains('voice-lock'),
    saying: name(saying),
    nudged: Boolean(document.querySelector('.saying.nudge, .voice-badge.nudge, .voice-float')),
  };
})()`;
const opacity = (selector) => `(() => { const e = document.querySelector(${JSON.stringify(selector)}); return e ? Number(getComputedStyle(e).opacity) : null; })()`;
const center = (selector) => `(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`;

/* The common pattern: tap a, tap b at once, look, wait, tap b again. */
async function pair(page, game, a, b, { fade, said = true, settle = 400, after = '' } = {}) {
  const at = async (target) => (Array.isArray(target) ? target : page.eval(center(target)));
  const pa = await at(a);
  const pb = await at(b);
  if (!pa || !pb) return check(game, 'its things are on the screen', false, `${a} / ${b}`);
  await page.tap(...pa);
  await sleep(120);
  const first = await page.eval(STATE);
  check(game, 'the first tap takes the voice', first.locked && first.shown, JSON.stringify(first));
  await page.tap(...pb);
  await sleep(settle);
  const second = await page.eval(STATE);
  check(game, 'a second tap at once is not taken, and the speaker bounces', second.locked && second.saying === first.saying && second.nudged, JSON.stringify(second));
  if (fade) {
    const o = await page.eval(opacity(fade));
    check(game, 'what waits is faded', o !== null && o < 0.6, `opacity ${o}`);
  }
  const shot = await page.shot(path.join(OUT, `${game}-locked.png`));
  await page.until('!sound.locked()', 25000).catch(() => {});
  await sleep(150);
  const free = await page.eval(STATE);
  check(game, 'the lock ends with the voice', !free.locked && !free.shown && free.saying !== first.saying, JSON.stringify(free));
  if (fade) {
    await sleep(350);
    const o = await page.eval(opacity(fade));
    check(game, 'what waited is back in full color', o !== null && o > 0.95, `opacity ${o}`);
  }
  if (said) {
    const pb2 = await at(b);
    await page.tap(...pb2);
    await sleep(150);
    const third = await page.eval(STATE);
    check(game, 'the second tap is taken once the voice has ended', third.locked, JSON.stringify(third));
    await page.until('!sound.locked()', 25000).catch(() => {});
  }
  if (after) await page.eval(after);
  return shot;
}

/* A game whose one speaking thing is its line: the line tapped, then tapped again at once. */
async function lineOnly(page, game, url, ready, open = '') {
  await page.goto(`${BASE}/${url}`);
  await page.until(`document.querySelector("#line") && ${ready}`, 10000);
  if (open) await page.eval(open);
  await sleep(400);
  await page.until('!sound.locked()', 20000);
  await page.until('getComputedStyle(document.getElementById("line")).visibility !== "hidden" && document.getElementById("line").getBoundingClientRect().width > 0', 8000);
  await page.tap(...(await page.eval(center('#line'))));
  await sleep(150);
  let s = await page.eval(STATE);
  check(`${game}-line`, 'the line tapped holds the voice, its speaker beside it', s.locked && s.saying === 'line', JSON.stringify(s));
  await page.tap(...(await page.eval(center('#line'))));
  await sleep(150);
  s = await page.eval(STATE);
  check(`${game}-line`, 'the line tapped again meanwhile waits, and the speaker bounces', s.locked && s.saying === 'line' && s.nudged, JSON.stringify(s));
  await page.shot(path.join(OUT, `${game}-line-locked.png`));
  await page.until('!sound.locked()', 20000);
  s = await page.eval(STATE);
  check(`${game}-line`, 'the lock ends with the voice', !s.locked && !s.shown && !s.saying, JSON.stringify(s));
}

const GAMES = {
  async match(page) {
    await page.goto(`${BASE}/match.html?d=ar`);
    await page.until('window.matchGame && matchGame.state.layout', 10000);
    await page.until('!sound.locked()', 25000);
    const tiles = await page.eval(`[...document.querySelectorAll('.mt-tile')].map((t) => t.dataset.n)`);
    await pair(page, 'match-numbers', `.mt-tile[data-n="${tiles[0]}"]`, `.mt-tile[data-n="${tiles[1]}"]`, { fade: `.mt-tile[data-n="${tiles[1]}"]` });
    /* A group counted aloud holds the voice to its last number. */
    await pair(page, 'match-count', '.mt-card[data-i="0"]', `.mt-tile[data-n="${tiles[0]}"]`, { fade: '.mt-card[data-i="1"]' });
    /* The line. */
    await pair(page, 'match-line', '#line', `.mt-tile[data-n="${tiles[0]}"]`, { fade: `.mt-tile[data-n="${tiles[0]}"]` });
  },
  async path(page) {
    await page.goto(`${BASE}/path.html`);
    await page.until('window.pathGame', 10000);
    await page.eval('pathGame.begin(0)');
    await page.until('!document.getElementById("view-meet").hidden', 8000);
    /* The instruction holds the voice from the round's start. */
    await sleep(300);
    let s = await page.eval(STATE);
    check('path-meet', 'the instruction holds the voice', s.locked && s.saying === 'meet-prompt', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#meet-tiles .sound-tile'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('path-meet', 'a sound tapped during the instruction waits, and its speaker bounces', s.locked && s.saying === 'meet-prompt' && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'path-instruction-locked.png'));
    await page.until('!sound.locked()', 20000);
    await pair(page, 'path-meet', '#meet-tiles .sound-tile:nth-child(1)', '#meet-tiles .sound-tile:nth-child(2)', { fade: '#meet-tiles .sound-tile:nth-child(2)' });
    /* A tap round: the question may be answered while it is asked. */
    const kind = await page.eval('(() => { let n = 0; while (pathGame.rounds[pathGame.at] && !/^tap/.test(pathGame.rounds[pathGame.at].kind) && n++ < 40) pathGame.skip(); const r = pathGame.rounds[pathGame.at]; return r && r.kind; })()');
    if (!kind) return check('path-tap', 'a tap round comes', false);
    await page.until('!sound.locked() && document.querySelector("#tap-listen.saying")', 20000);
    s = await page.eval(STATE);
    check('path-tap', 'the question is asked without the lock, its speaker on the listen button', !s.locked && s.saying === 'tap-listen', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#tap-listen'))));
    await sleep(120);
    s = await page.eval(STATE);
    check('path-tap', 'the listen button tapped while it asks bounces', s.nudged && s.saying === 'tap-listen', JSON.stringify(s));
    const right = await page.eval('(() => { const r = pathGame.rounds[pathGame.at]; const t = r.kind === "tapword" ? r.answer.word : r.answer.text; return [...document.querySelectorAll("#tap-tiles .sound-tile")].findIndex((b) => b.textContent === t) + 1; })()');
    await page.tap(...(await page.eval(center(`#tap-tiles .sound-tile:nth-child(${right})`))));
    await sleep(100);
    check('path-tap', 'a right choice is taken while the question is asked', await page.eval(`document.querySelector('#tap-tiles .sound-tile:nth-child(${right})').classList.contains('right')`));
    /* The blend: the word or its picture, and the knob, wait for each other. */
    const blend = await page.eval('(() => { let n = 0; while (pathGame.rounds[pathGame.at] && pathGame.rounds[pathGame.at].kind !== "blend" && n++ < 40) pathGame.skip(); return Boolean(pathGame.rounds[pathGame.at]); })()');
    if (blend) {
      await sleep(400);
      await page.until('!sound.locked()', 20000);
      const pic = await page.eval('!document.getElementById("blend-pic").hidden');
      await pair(page, 'path-blend', pic ? '#blend-pic' : '#blend-word', '#blend-knob', { fade: '#blend-knob', said: false });
    }
  },
  async listen(page) {
    await page.goto(`${BASE}/listen.html`);
    await page.until('window.listenGame', 10000);
    await page.eval('listenGame.begin(1)');
    /* The line at the first question holds the voice: the pictures wait. */
    await page.until('sound.locked() && document.querySelector("#line.saying")', 8000);
    await page.tap(...(await page.eval(center('#choices .sound-choice'))));
    await sleep(150);
    let s = await page.eval(STATE);
    check('listen-line', 'a picture tapped during the line waits, and the speaker bounces', s.locked && s.saying === 'line' && s.nudged, JSON.stringify(s));
    const o = await page.eval(opacity('#choices .sound-choice'));
    check('listen-line', 'the pictures are faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'listen-line-locked.png'));
    /* The sound to find may be answered while it plays. */
    await page.until('!sound.locked() && document.querySelector("#listen.saying")', 15000);
    await page.tap(...(await page.eval(center('#listen'))));
    await sleep(120);
    s = await page.eval(STATE);
    check('listen-sound', 'the listen button tapped while the sound plays bounces', !s.locked && s.saying === 'listen' && s.nudged, JSON.stringify(s));
    const id = await page.eval('listenGame.state().step.id');
    await page.tap(...(await page.eval(center(`#choices .sound-choice[data-id="${id}"]`))));
    await sleep(700);
    s = await page.eval(STATE);
    check('listen-sound', 'the right picture is taken while its sound plays, and its name holds the voice', s.locked && s.saying === 'line', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#listen'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('listen-sound', 'the listen button waits for the name', s.locked && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'listen-name-locked.png'));
    await page.until('!sound.locked()', 15000);
    /* The revision: a card's sound and name hold the voice. */
    await page.eval('listenGame.review()');
    await page.until('!document.getElementById("view-review").hidden && sound.locked()', 5000);
    await page.until('!sound.locked()', 20000);
    await pair(page, 'listen-review', '#review .sound-card:nth-child(1)', '#review .sound-card:nth-child(2)', { fade: '#review .sound-card:nth-child(2)', said: false });
  },
  async places(page) {
    await page.goto(`${BASE}/sounds.html`);
    await page.eval(`localStorage.setItem('listen', JSON.stringify({ v: 1, done: [1, 2] }))`);
    await page.goto(`${BASE}/places.html`);
    await page.until('window.placesGame', 10000);
    await page.until('sound.locked() && document.querySelector("#line.saying")', 8000);
    await page.until('document.querySelector("#places .place-card")', 8000).catch(() => {});
    await page.until('!sound.locked()', 15000);
    /* The picture's own sound may be answered: the right place takes it, and the place's name holds the voice. */
    await page.until('document.querySelector("#listen.saying")', 8000).catch(() => {});
    await page.eval('placesGame.answer()');
    await sleep(500);
    let s = await page.eval(STATE);
    check('places-name', 'the name of the place holds the voice', s.locked && s.saying === 'place-name', JSON.stringify(s));
    const other = await page.eval(`(() => { const c = [...document.querySelectorAll('#places .place-card')].find((c) => !c.querySelector('.saying')); const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; })()`);
    await page.tap(...other);
    await sleep(150);
    s = await page.eval(STATE);
    check('places-name', 'another place tapped meanwhile waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    const o = await page.eval(`(() => { const c = [...document.querySelectorAll('#places .place-card')].find((c) => !c.querySelector('.saying')); return Number(getComputedStyle(c).opacity); })()`);
    check('places-name', 'the other places are faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'places-name-locked.png'));
    await page.until('!sound.locked()', 15000);
    await pair(page, 'places-line', '#line', '#places .place-card', { fade: '#places .place-card', said: false });
  },
  async scene(page) {
    await page.goto(`${BASE}/scene.html`);
    await page.until('window.sceneGame', 10000);
    await page.until('sound.locked() && document.querySelector("#line.saying")', 8000);
    await page.tap(...(await page.eval(center('#box'))));
    await sleep(150);
    let s = await page.eval(STATE);
    check('scene-line', 'the picture tapped during the line waits, and the speaker bounces', s.locked && s.saying === 'line' && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'scene-line-locked.png'));
    await page.until('!sound.locked() && document.querySelector("#listen.saying")', 15000);
    await page.eval('sceneGame.answer()');
    await sleep(600);
    s = await page.eval(STATE);
    check('scene-name', 'the right thing found, its name holds the voice', s.locked && s.saying === 'line', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#box'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('scene-name', 'the picture tapped meanwhile waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    const o = await page.eval(opacity('#box'));
    check('scene-name', 'the picture is faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'scene-name-locked.png'));
    await page.until('!sound.locked()', 15000);
  },
  async clock(page) {
    await page.goto(`${BASE}/clock.html`);
    await page.until('document.getElementById("target-text").textContent', 10000);
    await sleep(500);
    /* The card's hour said: the clock and the round buttons wait. */
    await pair(page, 'clock-card', '#target', '#dial', { fade: '.clock-modes button.on' });
    /* The hands turned and let go: the clock's hour is said, the card waits. */
    const c = await page.eval(center('#dial'));
    const r = await page.eval('document.getElementById("dial").getBoundingClientRect().width / 2');
    await page.drag([[c[0], c[1] - r * 0.7], [c[0] + r * 0.5, c[1] - r * 0.5], [c[0] + r * 0.7, c[1]]], { steps: 8 });
    await sleep(700);
    let s = await page.eval(STATE);
    check('clock-hands', 'the hour of the hands let go holds the voice, its speaker by the clock', s.locked && s.saying === 'dial', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#target'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('clock-hands', 'the card tapped meanwhile waits, and the speaker bounces', s.locked && s.saying === 'dial' && s.nudged, JSON.stringify(s));
    const o = await page.eval(opacity('#target'));
    check('clock-hands', 'the card is faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'clock-hands-locked.png'));
    await page.until('!sound.locked()', 15000);
  },
  async collect(page) {
    await page.goto(`${BASE}/collect.html`);
    await page.until('window.collectGame && collectGame.state.round', 10000);
    const modes = {};
    for (let i = 0; i < 10; i++) {
      await page.eval(`collectGame.open(${i})`);
      await sleep(100);
      const mode = await page.eval('collectGame.state.round.mode');
      if (!(mode in modes)) modes[mode] = i;
    }
    for (const mode of ['train', 'count', 'catch']) {
      if (!(mode in modes)) { check(`collect-${mode}`, 'a round of it comes', false); continue; }
      await page.eval(`collectGame.open(${modes[mode]})`);
      await page.until('collectGame.state.round.ready !== false', 8000).catch(() => {});
      await sleep(mode === 'train' ? 2500 : 600);
      await page.until('!sound.locked()', 20000);
      if (mode === 'catch') {
        const live = 'collectGame.bubbles().filter((b) => b.at && b.fits.some(Boolean) && b.at[1] > 120 && b.at[1] < innerHeight - 80)';
        await page.until(`${live}.length >= 2`, 15000).catch(() => {});
        const bubbles = await page.eval(live);
        if (bubbles.length < 2) { check('collect-catch', 'two bubbles to pop', false, String(bubbles.length)); continue; }
        await page.tap(...bubbles[0].at);
        await sleep(300);
        const first = await page.eval(STATE);
        check('collect-catch', 'a bubble popped holds the voice for its number', first.locked, JSON.stringify(first));
        const now = await page.eval(`collectGame.bubbles().find((b) => b.i === ${bubbles[1].i})`);
        if (now && now.at) await page.tap(...now.at);
        await sleep(150);
        const second = await page.eval(STATE);
        check('collect-catch', 'another bubble tapped meanwhile waits, and the speaker bounces', second.locked && second.nudged && !(await page.eval(`collectGame.bubbles().find((b) => b.i === ${bubbles[1].i}).gone`)), JSON.stringify(second));
        await page.shot(path.join(OUT, 'collect-catch-locked.png'));
        await page.until('!sound.locked()', 10000).catch(() => {});
        continue;
      }
      const items = await page.eval('collectGame.items().filter((x) => x.fits.some(Boolean) && !x.in)');
      if (items.length < 2) { check(`collect-${mode}`, 'two shapes to tap', false); continue; }
      await pair(page, `collect-${mode}`, items[0].at, items[1].at, { fade: `.co-item[data-i="${items[1].i}"]`, said: false });
    }
  },
  circles: (page) => lineOnly(page, 'circles', 'circles.html', 'window.circlesGame'),
  balance: (page) => lineOnly(page, 'balance', 'balance.html', 'window.balanceGame', 'document.getElementById("begin").click()'),
  boat: (page) => lineOnly(page, 'boat', 'boat.html', 'window.boatGame', 'boatGame.open(0)'),
  async reading(page) {
    await page.goto(`${BASE}/reading.html`);
    await page.until('typeof goStep === "function" && document.querySelector("#grid .card")', 10000);
    await pair(page, 'reading-grid', '#grid .card:nth-child(1)', '#grid .card:nth-child(2)', { fade: '#grid .card:nth-child(3)' });
    /* Matching: a name dropped on its picture says the word; the rest wait. */
    await page.eval('goStep("match")');
    await page.until('!document.getElementById("view-match").hidden', 5000);
    await page.until('!sound.locked()', 15000);
    const id = await page.eval('document.querySelector("#board .item[data-kind=name]").dataset.id');
    const from = await page.eval(center(`#board .item[data-kind=name][data-id="${id}"]`));
    const to = await page.eval(center(`#board .item[data-kind=picture][data-id="${id}"]`));
    await page.drag([from, to], { steps: 10 });
    await sleep(400);
    let s = await page.eval(STATE);
    check('reading-match', 'a name matched to its picture holds the voice, its speaker beside the word', s.locked && s.saying === 'word', JSON.stringify(s));
    const other = await page.eval(center('#board .item:not(.done)'));
    await page.tap(...other);
    await sleep(150);
    s = await page.eval(STATE);
    check('reading-match', 'another card touched meanwhile waits, and the speaker bounces', s.locked && s.nudged && !(await page.eval('Boolean(document.querySelector(".ghost"))')), JSON.stringify(s));
    const o = await page.eval(opacity('#board .item:not(.done)'));
    check('reading-match', 'the cards still to match are faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'reading-match-locked.png'));
    await page.until('!sound.locked()', 15000);
    /* Build: the line and the word hold the voice, then each piece's sound. */
    await page.eval('goStep("build")');
    await page.until('document.querySelector("#build-prompt.saying")', 8000);
    await page.tap(...(await page.eval(center('#tray .letter-piece'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('reading-build', 'a piece touched while the line is said waits, and the speaker bounces', s.locked && s.saying === 'build-prompt' && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'reading-build-line-locked.png'));
    await page.until('!sound.locked()', 15000);
    const first = await page.eval('wordPieces.pieces(WORDS[0].word)[0].text');
    const right = `#tray .letter-piece[data-text="${first}"]`;
    const wrong = await page.eval(`(() => { const t = [...document.querySelectorAll('#tray .letter-piece')].find((x) => x.dataset.text !== ${JSON.stringify(first)}); const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await pair(page, 'reading-build', right, wrong, { fade: '#tray .letter-piece:not(.placed)', said: false });
  },
  async salah(page) {
    /* The quiz «مَاذَا بَعْدُ؟» (wudu's): its opening lines hold the voice; the pictures wait. */
    await page.goto(`${BASE}/wudu.html`);
    await page.until('window.wuduGame', 10000);
    await page.eval('wuduGame.page.startQuiz()');
    await page.until('sound.locked()', 8000);
    await page.tap(...(await page.eval(center('#q-choices .q-choice'))));
    await sleep(150);
    let s = await page.eval(STATE);
    check('salah-quiz', 'a picture tapped while the question is said waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    let o = await page.eval(opacity('#q-choices .q-choice'));
    check('salah-quiz', 'the pictures are faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'salah-quiz-locked.png'));
    await page.until('!sound.locked()', 20000);
    const right = await page.eval('wuduGame.state.quiz.right') + 1;
    await page.tap(...(await page.eval(center(`#q-choices .q-choice:nth-child(${right})`))));
    await sleep(700);
    s = await page.eval(STATE);
    check('salah-quiz', 'the right picture: its name holds the voice', s.locked && s.saying === 'q-ask', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#q-label'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-quiz', 'the name reached tapped meanwhile waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    await page.until('!sound.locked()', 20000);
    /* Wudu: a station's words, and the words tapped again. */
    await page.eval('wuduGame.page.startDo()');
    await page.until('document.querySelector("#label.saying")', 8000);
    await page.tap(...(await page.eval(center('#label'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-wudu', 'the words tapped while they are said wait, and the speaker bounces', s.locked && s.saying === 'label' && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'salah-wudu-locked.png'));
    await page.until('!sound.locked()', 20000);
    /* The five prayers: a page's lines, then «أَيُّ صَلَاةٍ؟». */
    await page.goto(`${BASE}/prayers.html`);
    await page.until('window.prayersGame', 10000);
    await page.eval('prayersGame.start("day")');
    await page.until('document.querySelector("#day-name.saying")', 8000);
    await page.tap(...(await page.eval(center('#day-time'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-prayers-day', 'the time tapped while the name is said waits, and the speaker bounces', s.locked && s.saying === 'day-name' && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'salah-prayers-day-locked.png'));
    await page.until('!sound.locked()', 20000);
    await page.eval('prayersGame.start("which")');
    await page.until('document.querySelector("#which-name.saying")', 8000);
    s = await page.eval(STATE);
    check('salah-prayers-which', 'the name to find is said without the lock', !s.locked && s.saying === 'which-name', JSON.stringify(s));
    await page.tap(...(await page.eval(center('#which-name'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-prayers-which', 'the name tapped while it is said bounces its speaker', s.nudged, JSON.stringify(s));
    await sleep(700);
    const which = await page.eval('prayersGame.state.which.right') + 1;
    const tiles = await page.eval(`[...document.querySelectorAll('#pr-view-which .pr-tile')].map((t) => { const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })`);
    await page.tap(...tiles[which - 1]);
    await sleep(700);
    s = await page.eval(STATE);
    check('salah-prayers-which', 'the right sky: its time holds the voice', s.locked, JSON.stringify(s));
    await page.shot(path.join(OUT, 'salah-prayers-which-locked.png'));
    await page.until('!sound.locked()', 20000);
    /* The prayer: what a station says, and its name tapped meanwhile. */
    await page.goto(`${BASE}/pray.html`);
    await page.until('window.prayGame', 10000);
    await page.eval('prayGame.page.startDo()');
    await page.until('sound.locked()', 8000);
    await page.tap(...(await page.eval(center('#label'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-pray', 'the name tapped while the station is said waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'salah-pray-locked.png'));
    await page.eval('sound.hush()');
    /* The qibla: the words tapped while they are said. */
    await page.goto(`${BASE}/qibla.html`);
    await page.until('window.qiblaGame', 10000);
    await page.until('sound.locked()', 8000);
    await page.tap(...(await page.eval(center('#bar'))));
    await sleep(150);
    s = await page.eval(STATE);
    check('salah-qibla', 'the words tapped while they are said wait, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'salah-qibla-locked.png'));
    await page.until('!sound.locked()', 20000);
  },
  async where(page) {
    await page.goto(`${BASE}/where.html`);
    await page.until('window.whereGame', 10000);
    await page.eval('whereGame.begin(0)');
    await sleep(300);
    const plan = await page.eval('whereGame.plan.map((step) => step.kind)');
    const go = async (kind) => {
      const i = plan.indexOf(kind);
      if (i < 0) return false;
      await page.eval(`whereGame.go(${i})`);
      return true;
    };
    /* Show: the thing moving to its place and its sentence hold the voice. */
    await go('show');
    await page.until('sound.locked()', 8000);
    await page.until('document.querySelector("#line.saying")', 8000);
    await page.tap(...(await page.eval(center('#again'))));
    await sleep(150);
    let s = await page.eval(STATE);
    check('where-show', 'the step played again while its sentence is said waits, and the speaker bounces', s.locked && s.saying === 'line' && s.nudged, JSON.stringify(s));
    let o = await page.eval(opacity('#again'));
    check('where-show', 'the button that plays it again is faded', o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'where-show-locked.png'));
    await page.until('!sound.locked()', 15000);
    /* Fill: the question may be answered while it is asked; a word chosen wrongly says itself and holds the voice. */
    if (await go('fill')) {
      await page.until('document.querySelector("#head.saying")', 8000);
      s = await page.eval(STATE);
      check('where-fill', 'the question is asked without the lock', !s.locked && s.saying === 'head', JSON.stringify(s));
      await page.tap(...(await page.eval(center('#again'))));
      await sleep(120);
      s = await page.eval(STATE);
      check('where-fill', 'asking it again while it is asked bounces its speaker', s.nudged, JSON.stringify(s));
      const word = await page.eval('whereGame.step.s[1]');
      await page.tap(...(await page.eval(center(`.w-choice:not([data-w="${word}"])`))));
      await sleep(200);
      s = await page.eval(STATE);
      check('where-fill', 'a word chosen wrongly says itself and holds the voice', s.locked && s.saying === 'w-choice', JSON.stringify(s));
      await page.tap(...(await page.eval(center(`.w-choice[data-w="${word}"]`))));
      await sleep(150);
      s = await page.eval(STATE);
      check('where-fill', 'the right word tapped meanwhile waits, and the speaker bounces', s.locked && s.nudged && !(await page.eval(`document.querySelector('.w-choice[data-w="${word}"]').classList.contains('right')`)), JSON.stringify(s));
      o = await page.eval(opacity(`.w-choice[data-w="${word}"]`));
      check('where-fill', 'the words to choose are faded', o < 0.6, `opacity ${o}`);
      await page.shot(path.join(OUT, 'where-fill-locked.png'));
      await page.until('!sound.locked()', 15000);
      await page.tap(...(await page.eval(center(`.w-choice[data-w="${word}"]`))));
      await sleep(300);
      s = await page.eval(STATE);
      check('where-fill', 'the right word, once the voice has ended, is taken and its sentence holds the voice', s.locked && (await page.eval(`document.querySelector('.w-choice[data-w="${word}"]').classList.contains('right')`)), JSON.stringify(s));
      await page.until('!sound.locked()', 15000);
    }
  },
  async sheets(page) {
    /* Counting: each thing tapped says its number. */
    await page.goto(`${BASE}/sheet.html?g=count`);
    await page.until('window.sheetGame && sheetGame.state.id === "count"', 10000);
    await page.until('!sound.locked()', 25000);
    let hits = await page.eval('sheetGame.hits()');
    await pair(page, 'sheets-count', hits['thing:0'], hits['thing:1'], { fade: '[data-hit="thing:2"]' });
    /* An answer says nothing, so it stays live while a number is said. */
    hits = await page.eval('sheetGame.hits()');
    await page.tap(...hits['thing:2']);
    await sleep(100);
    const answer = Object.keys(hits).find((k) => k.startsWith('pick:'));
    const before = await page.eval('sheetGame.state.play.picked');
    await page.tap(...hits[answer]);
    await sleep(100);
    check('sheets-count', 'an answer is taken while a number is said', (await page.eval('sheetGame.state.play.picked')) !== before || (await page.eval('document.querySelector(".sh-no") !== null || sheetGame.state.index > 0')));
    await page.until('!sound.locked()', 25000).catch(() => {});
    /* Coloring: a crayon says its color. */
    await page.goto(`${BASE}/sheet.html?g=shapes`);
    await page.until('window.sheetGame && sheetGame.state.id === "shapes"', 10000);
    await page.until('!sound.locked()', 25000);
    hits = await page.eval('sheetGame.hits()');
    await pair(page, 'sheets-crayon', hits['crayon:0'], hits['crayon:1'], { fade: '[data-hit="crayon:1"]' });
  },
};

(async () => {
  const names = ONLY.length ? ONLY : Object.keys(GAMES);
  for (const name of names) {
    if (!GAMES[name]) { console.log(`no game ${name}`); failures += 1; continue; }
    const page = await open('about:blank', { width: 1024, height: 768, touch: true });
    try {
      await GAMES[name](page);
    } catch (error) {
      check(name, 'ran to its end', false, error.message);
    }
    if (page.errors.length) check(name, 'no errors on the page', false, page.errors.join(' | '));
    await page.close();
  }
  console.log(failures ? `${failures} failed` : 'all passed');
  console.log(`pictures in ${OUT}`);
  process.exit(failures ? 1 : 0);
})();
