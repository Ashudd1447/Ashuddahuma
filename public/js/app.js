/* Quran text is stored exactly as the Quran.com API gives it. The Mushaf font
   draws the sukoon on U+06E1 and the silent-letter circle on U+0652, so the
   two are swapped for display only, never in the stored text. Its digits
   already sit inside the ayah ornament, so the end-of-ayah sign U+06DD is
   dropped before them.
   The lam-alif is drawn crossed, as the Madinah Mushaf prints it, only when the
   letters come as the font's makers spell them (their QPC text): Quran.com
   writes a tatweel and a hamza between a lam and an alif (ٱلْـَٔاخِرَةِ, لَـَٔايَةً)
   where QPC writes the alif carrying the hamza and a madd (ٱلۡأٓخِرَةِ, لَأٓيَةٗ),
   and the font joins kaf, lam and alif into a shape of its own in كَلَّا unless
   a tatweel follows the kaf, as QPC writes it (كـَلَّا). The father saw both in
   26:62-67 (2026-12-19). `node tools/check-lam-alif.js` proves these rules on
   every ayah of the Quran against the QPC text. In the code points: a lam (U+0644)
   and its marks, a tatweel (U+0640), a hamza above (U+0654) with a fatha (U+064E)
   and an alif (U+0627) become an alif with a hamza above (U+0623) and a madd
   (U+0653); a kaf (U+0643) before a fatha, a lam, a shadda (U+0651) with a
   fatha and an alif gets a tatweel. And where a tanween meets a ب (iqlab) the Mushaf
   prints one vowel under its small meem, as QPC writes it (كُلَّۢا); Quran.com writes
   the tanween (كُلًّۢا), which the font draws doubled, and in 7:46 as its own joined
   kaf-lam-alif: a tanween (U+064B to U+064D) before a small meem (U+06E2, U+06ED),
   a shadda between or not, becomes its single vowel (U+064E to U+0650). */
function mushafText(text) {
  return text
    .replace(/۝(?=[٠-٩])/g, '')
    .replace(/[ْ۟]/g, (mark) => (mark === 'ْ' ? 'ۡ' : 'ْ'))
    .replace(/(ل\p{Mn}*)ـ(?:َٔ|َٔ)ا/gu, '$1أٓ')
    .replace(/ك(?=َل(?:َّ|َّ)[اآ])/g, 'كـ')
    .replace(/[ًٌٍ](?=ّ?[ۭۢ])/g, (t) => ({ 'ً': 'َ', 'ٌ': 'ُ', 'ٍ': 'ِ' })[t]);
}

/* Pure Quran is shown exactly as the Madinah Mushaf prints it (the father,
   2026-12-19): a piece's "mushaf" words, the font makers' own text of the
   Mushaf (QPC Hafs), written beside its Uthmani "words" by
   tools/make-mushaf-text.py, at the same places, so the timing, which reads
   "words", lights the right word. A piece without them falls back to its
   Uthmani words through mushafText(). Such text never goes through
   mushafText() itself, nor does a page's own `.quran.mushaf` text (18:82 and
   the basmala on the home page); surah titles, typed by hand, still do. */
function mushafWords(piece) {
  return Array.isArray(piece.mushaf) && piece.mushaf.length === piece.words.length ? piece.mushaf : piece.words.map(mushafText);
}

for (const element of document.querySelectorAll('.quran:not(.mushaf)')) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) node.data = mushafText(node.data);
}

/* Keep the screen on while the site is in use. After 5 minutes with no touch,
   click or key press, let go so the device sleeps on its own schedule.
   Browsers without the Wake Lock API, and installed iPhone/iPad apps before
   iOS 18.4, simply skip this. */
const IDLE_LIMIT = 5 * 60 * 1000;
let screenLock = null;
let asking = false;
let idleTimer = null;

async function keepScreenOn() {
  if (screenLock || asking || !('wakeLock' in navigator) || document.hidden) return;
  asking = true;
  try {
    screenLock = await navigator.wakeLock.request('screen');
    screenLock.addEventListener('release', () => { screenLock = null; });
  } catch {
    // Refused, for example in battery saver. The next touch tries again.
  }
  asking = false;
}

function letScreenSleep() {
  if (screenLock) screenLock.release();
}

function onActivity() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(letScreenSleep, IDLE_LIMIT);
  keepScreenOn();
}

addEventListener('pointerdown', onActivity, { capture: true, passive: true });
addEventListener('keydown', onActivity, { capture: true, passive: true });
/* The browser drops the lock when the page is hidden; coming back counts as activity. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) onActivity();
});
onActivity();

/* Offline copy, see sw.js. The browser is asked to keep it even when the
   device runs short of space (Android) or the site goes unused for a while:
   Chrome, Edge and Safari decide by themselves, without asking anyone;
   Firefox would show a question, so it is not asked there. */
if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

/* A new version shows at once (the father, 2026-11-26: the tablet needed
   several refreshes, as IQRA did). sw.js gives the pages and the code from
   the network first, so opening or refreshing a page online shows what was
   deployed. An installed app is mostly resumed, not opened, so the page in
   memory stays as it was: when the app comes back after a minute or more
   away, it asks for the deployed version (CACHE in sw.js) and, if it is not
   the one this page was loaded with, loads the page again, once. It also
   asks the browser to look for the new offline copy then. */
const deployed = () => fetch('/sw.js', { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : '')).then((text) => (/CACHE = '([^']+)'/.exec(text) || [])[1] || '');
const loadedWith = deployed().catch(() => '');
let awaySince = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    awaySince = Date.now();
    return;
  }
  if (!awaySince || Date.now() - awaySince < 60000) return;
  awaySince = 0;
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {});
  Promise.all([loadedWith, deployed()]).then(([was, now]) => {
    if (was && now && was !== now) location.reload();
  }).catch(() => {});
});
if (navigator.storage && navigator.storage.persist && !/Firefox\//.test(navigator.userAgent)) {
  navigator.storage.persisted().then((kept) => kept || navigator.storage.persist()).catch(() => {});
}

/* The version this device runs, at the foot of the home page, so the family
   can tell which one they have: the time of the deploy (CACHE in sw.js,
   stamped by tools/prepare-deploy.py), shown as a date and an hour in the
   device's own time zone; the father asked for a date, not a number. It is
   read from sw.js as deployed when the device is online, and asked of the
   service worker that serves the page when it is not. An older copy still
   named by a number shows that number. */
const MONTHS = ['يَنَايِر', 'فِبْرَايِر', 'مَارِس', 'أَبْرِيل', 'مَايُو', 'يُونْيُو', 'يُولْيُو', 'أَغُسْطُس', 'سِبْتَمْبِر', 'أُكْتُوبَر', 'نُوفَمْبِر', 'دِيسَمْبِر'];
const arabicDigits = (text) => String(text).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const versionLine = document.getElementById('version');
if (versionLine) {
  let shown = false;
  const showVersion = (name) => {
    if (shown || !name) return;
    const at = /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})Z$/.exec(name);
    const n = /v(\d+)$/.exec(name);
    if (!at && !n) return;
    shown = true;
    if (!at) {
      versionLine.textContent = 'الْإِصْدَارُ ' + arabicDigits(n[1]);
      return;
    }
    const when = new Date(Date.UTC(+at[1], at[2] - 1, +at[3], +at[4], +at[5]));
    const hour = `${when.getHours()}:${String(when.getMinutes()).padStart(2, '0')}`;
    versionLine.textContent = `الْإِصْدَارُ: ${arabicDigits(when.getDate())} ${MONTHS[when.getMonth()]} ${arabicDigits(when.getFullYear())}، ${arabicDigits(hour)}`;
  };
  /* Online, the page is what was deployed (sw.js gives pages and code from
     the network first), so the version is read from sw.js as deployed;
     offline, the service worker that serves the page is asked. */
  const worker = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
  const askWorker = () => {
    if (!worker) return;
    navigator.serviceWorker.addEventListener('message', (event) => { if (event.data && event.data.version) showVersion(event.data.version); });
    worker.postMessage('version');
  };
  loadedWith.then((name) => (name ? showVersion(name) : askWorker()), askWorker);
}

/* Install button on the home page. Android, and Chrome or Edge on computers,
   offer installing; iPhone and iPad add the app from Safari's Share menu. */
const installButton = document.getElementById('install');
let installPrompt = null;

addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  if (installButton) installButton.hidden = false;
});

addEventListener('appinstalled', () => {
  installPrompt = null;
  if (installButton) installButton.hidden = true;
});

if (installButton) {
  installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    installButton.hidden = true;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
  });
}

/* The ☰ menu, top right: on the home page the dialect switch, the master
   switch for the whole app (the father, 2026-12-16: "The home page should
   still have the toggle as a master switch"), and on any page whatever it
   adds of its own (a new board, from the beginning, the way to steer). An
   activity's choice of dialect is its own switch on the page
   (buildDialectSwitch below), never also in the menu ("If it's a dedicated
   toggle, no need to duplicate inside the three dashes"). A menu with
   nothing in it is not shown at all. */
const MENU_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const FLAG = '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#CE1126"/><rect y="13.33" width="60" height="13.34" fill="#FFFFFF"/><rect y="26.67" width="60" height="13.33" fill="#000000"/><g fill="#C09300" transform="translate(30 19.6)"><path d="M-2.2 -1.2 C-5 -4.4 -8.4 -3.6 -8.6 -1.4 C-7.6 0.6 -5 1.9 -2.6 2.2 Z"/><path d="M2.2 -1.2 C5 -4.4 8.4 -3.6 8.6 -1.4 C7.6 0.6 5 1.9 2.6 2.2 Z"/><ellipse cx="0" cy="0.6" rx="2.3" ry="3.6"/><circle cx="0" cy="-3.8" r="1.35"/><path d="M-1.1 -4.1 L-2.9 -3.5 L-1.2 -2.9 Z"/><path d="M-1.6 4 H1.6 L2.3 5.8 H-2.3 Z"/><rect x="-3.4" y="5.9" width="6.8" height="1.1" rx="0.4"/><rect x="-1.1" y="-0.6" width="2.2" height="3" rx="0.4" fill="#FFFFFF"/></g></svg>';

function buildMenu() {
  if (document.documentElement.lang !== 'ar') return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'menu-button';
  button.setAttribute('aria-label', 'الْقَائِمَةُ');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = MENU_ICON;
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.hidden = true;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const home = !page || page === 'index';
  if (home) {
    menu.innerHTML = `<div class="menu-dialect" id="menu-dialect"><p class="menu-label" id="dialect-label">لَهْجَةُ التَّعْلِيمَاتِ</p>
    <button class="dialect" id="dialect" type="button" aria-describedby="dialect-label"></button></div>`;
  }
  document.body.append(button, menu);
  /* the button is there while the menu holds something, and a dividing line only under something */
  const tidy = () => {
    let any = false;
    for (const el of menu.children) {
      const rule = el.classList.contains('menu-rule'), hide = rule ? !any : el.hidden;
      if (rule && el.hidden !== hide) el.hidden = hide;
      if (!rule && !hide) any = true;
    }
    if (button.hidden === any) button.hidden = !any;
    if (!any && !menu.hidden) menu.hidden = true;
  };
  new MutationObserver(tidy).observe(menu, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  tidy();
  const dialectButton = menu.querySelector('#dialect');
  const renderDialect = () => {
    if (!dialectButton) return;
    const masri = typeof sound !== 'undefined' && sound.dialect() === 'masri';
    dialectButton.innerHTML = masri ? FLAG : '<span>فُصْحَى</span>';
    dialectButton.setAttribute('aria-label', masri ? 'مِصْرِي' : 'فُصْحَى');
  };
  const open = (on) => {
    menu.hidden = !on;
    button.setAttribute('aria-expanded', String(on));
    if (on) renderDialect();
  };
  button.addEventListener('click', () => open(menu.hidden));
  if (dialectButton) {
    dialectButton.addEventListener('click', () => {
      if (typeof sound === 'undefined') return;
      const next = sound.dialect() === 'masri' ? 'fusha' : 'masri';
      sound.setDialect(next);
      renderDialect();
      sound.play(next);
    });
    addEventListener('dialectchange', renderDialect);
  }
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) open(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') open(false);
  });
}

buildMenu();

/* The ✕ at the top of every page but the home page leaves it: a game for the
   games hub (the building game and the car factory for their own door, and
   that door for the hub), a game behind one of the home page's own doors
   (Arabic, prayer, numbers, the lab, sports) for that door, a story for the shelf of
   stories, anything else, those doors too, for the home page. A page may take
   the click first: the driving games leave a drive before they leave the page. */
function buildExit() {
  if (document.documentElement.lang !== 'ar') return;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!page || page === 'index') return;
  const link = document.createElement('a');
  link.className = 'exit-button';
  link.id = 'exit';
  const hub = 'games.html';
  link.href = {
    blocks: hub, clock: hub, drive: hub, making: hub, mazes: hub, typing: hub, think: hub,
    circles: 'think.html', collect: 'think.html',
    build: 'making.html', factory: 'making.html', light: 'lab.html', balance: 'lab.html', boat: 'lab.html', archery: 'sports.html', qibla: 'salah.html', wudu: 'salah.html', pray: 'salah.html', prayers: 'salah.html',
    /* A worksheet game belongs to one of two doors; sheets.js points this at the right one once it knows the game. */
    sheet: 'numbers.html', match: 'numbers.html',
    read: 'arabic.html', reading: 'read.html', path: 'read.html', shake: 'read.html', where: 'arabic.html',
    listen: 'sounds.html', places: 'sounds.html', scene: 'sounds.html',
    order: 'time.html',
    puzzle: 'think.html',
    fold: 'drafts.html', journey: 'drafts.html', workshop: 'drafts.html', world: 'drafts.html',
    story: 'stories.html',
  }[page] || '/';
  link.setAttribute('aria-label', 'خُرُوجٌ');
  link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';
  document.body.append(link);
}

buildExit();

/* No zoom on the child's pages (the father, 2026-12-02). iPhone and iPad
   ignore user-scalable=no in the viewport tag, so their pinch is stopped
   here; so is a second finger's pinch on other glass, a trackpad's pinch
   (sent as a wheel with Ctrl) and Ctrl with + or - on a computer. A finger
   that drags, taps or steers is untouched. style.css stops double-tap zoom
   and text selection. */
function stopZoom() {
  if (document.documentElement.lang !== 'ar') return;
  const no = (event) => event.preventDefault();
  for (const name of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(name, no, { passive: false });
  document.addEventListener('touchmove', (event) => { if (event.touches && event.touches.length > 1) event.preventDefault(); }, { passive: false });
  addEventListener('wheel', (event) => { if (event.ctrlKey) event.preventDefault(); }, { passive: false });
  addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && ['+', '=', '-', '_', '0'].includes(event.key)) event.preventDefault();
  });
}

stopZoom();

/* The dialect switch on the page itself, beside the ✕, in an activity: the
   father, 2026-11-25: "there should be something to signal that you should
   toggle". Two sides, the word for Fusha and the flag, the chosen one filled.
   It is there only while something the screen shows is recorded in both
   dialects (sound.bothOnScreen(), which reads what is recorded from sw.js;
   the father, 2026-12-14: "The Fusha/Egyptian toggle ONLY when BOTH
   recordings exist. The duaa of riding has the toggle when only one recording
   exists"), so it comes and goes from screen to screen, and with the
   recordings as they are added or taken down. It breathes twice the first
   time it comes on a visit, and then rests ("the user already knows"). A tap
   switches the whole app, as the home page's switch does, and says the
   dialect's name; every switch and every text follows through
   'dialectchange'. It comes at once and goes only after a moment, so a screen
   that is being redrawn does not make it blink. On a phone it takes the top
   left corner, as the row has no room beside the two round buttons. */
function buildDialectSwitch() {
  if (document.documentElement.lang !== 'ar' || typeof sound === 'undefined' || typeof sound.bothOnScreen !== 'function') return;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!page || page === 'index') return; // the home page's switch is in its menu
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'dialect-switch';
  toggle.id = 'dialect-switch';
  toggle.hidden = true;
  toggle.setAttribute('aria-label', 'لَهْجَةُ التَّعْلِيمَاتِ');
  toggle.innerHTML = `<span class="side" data-d="fusha">فُصْحَى</span><span class="side" data-d="masri">${FLAG}</span>`;
  document.body.append(toggle);
  const render = () => {
    toggle.dataset.on = sound.dialect();
  };
  toggle.addEventListener('click', () => {
    const next = sound.dialect() === 'masri' ? 'fusha' : 'masri';
    sound.setDialect(next);
    render();
    sound.play(next);
  });
  addEventListener('dialectchange', render);
  let showing = false, greeted = false, going = 0, asked = 0;
  const set = (on) => {
    if (on) {
      clearTimeout(going);
      going = 0;
      if (showing) return;
      showing = true;
      render();
      toggle.classList.toggle('alone', !document.getElementById('exit'));
      toggle.hidden = false;
      if (!greeted) {
        greeted = true;
        toggle.classList.add('hello');
        toggle.addEventListener('animationend', () => toggle.classList.remove('hello'), { once: true });
      }
    } else if (showing && !going) {
      going = setTimeout(() => {
        going = 0;
        showing = false;
        toggle.hidden = true;
      }, 400);
    }
  };
  const look = () => {
    const mine = ++asked;
    sound.bothOnScreen().then((yes) => { if (mine === asked) set(yes); }, () => {});
  };
  /* At most one look every 150 ms: a game that changes the page every frame
     would starve a timer that waited for the page to be quiet. */
  let soon = 0;
  const later = () => {
    if (soon) return;
    soon = setTimeout(() => { soon = 0; look(); }, 150);
  };
  /* The screen changes in many ways (a view shown, a card drawn, a text
     written, a data- attribute a stylesheet reads, as the building game's
     scenes do): any change of the page but the switch's own is a reason to
     look again. */
  new MutationObserver((records) => {
    if (records.every((r) => toggle.contains(r.target))) return;
    later();
  }).observe(document.body, { subtree: true, childList: true, attributes: true });
  for (const name of ['promptsannounced', 'screenchange', 'resize', 'pageshow']) addEventListener(name, later);
  look();
}

/* sound.js loads after this file: wait for the page's scripts. */
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', buildDialectSwitch);
else buildDialectSwitch();
