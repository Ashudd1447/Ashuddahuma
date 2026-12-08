/* Tries the voice's rules with real taps in quick succession (CLAUDE.md,
   Content rules, one voice at a time):
   - where one tap sets a sequence of sounds playing (a group counted aloud
     in number matching, the train or the jar in اِجْمَعْ وَعُدَّ), the
     sequence runs to its end: a tap that would start another waits, the
     speaker bounces and what waits is faded; a single clip a tap sets
     playing (a number's name, another shape loaded) still cuts the count;
   - everywhere else a new tap cuts the voice of the one before and nothing
     queues: in the ordering game two pictures put in quickly are both taken,
     and the first one's name is not said after the second's.
   A picture of each locked state goes to the folder given (default: the
   system's temp folder). The game hooks it uses exist on localhost only.

     node tools/test-voice-lock.js [match collect order] [--out folder] [--base http://localhost:5000]

   The local site must be running (firebase serve --only hosting). The lock
   in every older game, with its own fuller test, is on the branch
   voice-lock-universal. */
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

/* What the lock looks like now. */
const STATE = `(() => {
  const saying = document.querySelector('.saying');
  return {
    locked: sound.locked(),
    shown: document.documentElement.classList.contains('voice-lock'),
    saying: saying ? (saying.id || saying.dataset.i || saying.classList[0]) : null,
    nudged: Boolean(document.querySelector('.saying.nudge, .voice-badge.nudge, .voice-float')),
    playing: sound.current() ? sound.current().name : null,
  };
})()`;
const center = (selector) => `(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`;
const opacity = (selector) => `(() => { const e = document.querySelector(${JSON.stringify(selector)}); return e ? Number(getComputedStyle(e).opacity) : null; })()`;
const tapOn = async (page, selector) => {
  const at = await page.eval(center(selector));
  if (!at) throw new Error(`nothing at ${selector}`);
  await page.tap(...at);
};

const GAMES = {
  async match(page) {
    await page.goto(`${BASE}/match.html?d=ar`);
    await page.until('window.matchGame && matchGame.state.layout', 10000);
    await sleep(3000); // the line said as the game opens
    /* A group counted aloud; another group tapped at once waits. */
    await tapOn(page, '.mt-card[data-i="0"]');
    await sleep(150);
    let s = await page.eval(STATE);
    check('match', 'a group counted aloud holds the voice, its speaker on its corner', s.locked && s.shown && s.saying === '0', JSON.stringify(s));
    await tapOn(page, '.mt-card[data-i="1"]');
    await sleep(300);
    s = await page.eval(STATE);
    check('match', 'another group tapped meanwhile waits, and the speaker bounces', s.locked && s.saying === '0' && s.nudged, JSON.stringify(s));
    const o = await page.eval(opacity('.mt-card[data-i="1"]'));
    check('match', 'the other groups are faded', o !== null && o < 0.6, `opacity ${o}`);
    await page.shot(path.join(OUT, 'match-count-locked.png'));
    await page.until('!sound.locked()', 15000).catch(() => {});
    await sleep(400);
    s = await page.eval(STATE);
    check('match', 'the lock ends with the count', !s.locked && !s.shown, JSON.stringify(s));
    /* A number tapped during a count cuts it and says its name. */
    await tapOn(page, '.mt-card[data-i="1"]');
    await sleep(700);
    const n = await page.eval('document.querySelector(".mt-tile:not(.mt-placed)").dataset.n');
    await tapOn(page, `.mt-tile[data-n="${n}"]`);
    await sleep(250);
    s = await page.eval(STATE);
    check('match', 'a number tapped during a count cuts it and says its name', !s.locked && (s.playing || '').endsWith(`count-${n}`), JSON.stringify(s));
    /* Numbers tapped quickly cut each other: nothing queues, nothing waits. */
    const tiles = await page.eval('[...document.querySelectorAll(".mt-tile:not(.mt-placed)")].map((t) => t.dataset.n)');
    await tapOn(page, `.mt-tile[data-n="${tiles[0]}"]`);
    await sleep(80);
    await tapOn(page, `.mt-tile[data-n="${tiles[1]}"]`);
    await sleep(250);
    s = await page.eval(STATE);
    check('match', 'numbers tapped quickly cut each other (no lock)', !s.locked && (s.playing || '').endsWith(`count-${tiles[1]}`), JSON.stringify(s));
  },

  async collect(page) {
    await page.goto(`${BASE}/collect.html`);
    await page.until('window.collectGame && collectGame.state.round', 10000);
    let i = 0;
    for (; i < 10; i++) {
      await page.eval(`collectGame.open(${i})`);
      await sleep(100);
      if ((await page.eval('collectGame.state.round.mode')) === 'train') break;
    }
    await sleep(2800); // the train rolls in, the line is said
    const shapes = await page.eval('collectGame.items().filter((x) => x.fits.some(Boolean) && !x.in)');
    if (shapes.length < 3) return check('collect', 'three shapes to load', false, String(shapes.length));
    await page.tap(...shapes[0].at);
    await sleep(900);
    await page.tap(...shapes[1].at);
    await sleep(1200);
    /* The train counted aloud; tapped again at once, it waits. */
    await page.tap(...(await page.eval('collectGame.train()')));
    await sleep(150);
    let s = await page.eval(STATE);
    check('collect', 'the train counted aloud holds the voice', s.locked && s.shown, JSON.stringify(s));
    await page.tap(...(await page.eval('collectGame.train()')));
    await sleep(200);
    s = await page.eval(STATE);
    check('collect', 'the train tapped again meanwhile waits, and the speaker bounces', s.locked && s.nudged, JSON.stringify(s));
    await page.shot(path.join(OUT, 'collect-count-locked.png'));
    /* Another shape loaded cuts the count. */
    const more = await page.eval('collectGame.items().filter((x) => x.fits.some(Boolean) && !x.in)');
    await page.tap(...more[0].at);
    await sleep(250);
    s = await page.eval(STATE);
    check('collect', 'another shape loaded cuts the count', !s.locked && /count-/.test(s.playing || ''), JSON.stringify(s));
  },

  async order(page) {
    await page.goto(`${BASE}/order.html`);
    await page.until('window.orderGame', 10000);
    await page.eval('orderGame.begin(orderGame.LEVELS[0])');
    await page.until('orderGame.state().tray && orderGame.state().tray.length', 8000);
    await sleep(4500); // the title and the line
    const st = await page.eval('orderGame.state()');
    const k0 = st.tray.indexOf(st.places[0].step);
    const k1 = st.tray.indexOf(st.places[1].step);
    /* Its names are not recorded yet: the test stands in for them with clips
       of 1.2 s, and writes down when each one starts. */
    await page.eval(`(() => {
      window.__said = [];
      sound.buffer = () => Promise.resolve({});
      sound.play = (name) => { window.__said.push([name, performance.now()]); return new Promise((done) => setTimeout(done, 1200)); };
      return 1;
    })()`);
    const at = (k) => page.eval(`(() => { const r = orderGame.card(${k}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    /* Two pictures put in quickly: both taken, and the second's name said at once, not after the first's. */
    await page.tap(...(await at(k0)));
    await sleep(450);
    const second = await page.eval('performance.now()');
    await page.tap(...(await at(k1)));
    await sleep(2600);
    const shown = await page.eval('orderGame.state().places.map((p) => p.shown)');
    check('order', 'a second picture put in at once is taken', shown[0] && shown[1], JSON.stringify(shown));
    const s = await page.eval(STATE);
    check('order', 'nothing is locked or faded', !s.locked && !s.shown && !s.saying, JSON.stringify(s));
    const said = await page.eval('window.__said');
    const names = said.map(([name]) => name);
    const of = (k) => said.find(([name]) => name.startsWith(st.places[k].step));
    const b = of(1);
    check('order', 'the second name starts at once, cutting the first', Boolean(of(0)) && Boolean(b) && b[1] - second < 700, `${names.join(' > ')}; the second after ${b ? Math.round(b[1] - second) : '-'} ms`);
    check('order', 'nothing is said twice or queued after it', names.length === 2, names.join(' > '));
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
    const errors = page.errors.filter((e) => !/candidates\.json/.test(e));
    if (errors.length) check(name, 'no errors on the page', false, errors.join(' | '));
    await page.close();
  }
  console.log(failures ? `${failures} failed` : 'all passed');
  console.log(`pictures in ${OUT}`);
  process.exit(failures ? 1 : 0);
})();
