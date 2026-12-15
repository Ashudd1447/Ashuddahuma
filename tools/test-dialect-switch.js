/* Where the Fusha / Egyptian switch shows, page by page, against the father's
   rule of 2026-12-12: "This toggle appears in the master home page, and in
   activities where there are both Fusha AND Egyptian sounds RECORDED.
   Otherwise, no toggle. This should be a living function that turns on if,
   for example, Egyptian recordings are added later, and turn off if we take
   them down."

   Every page the child can open is loaded, given a moment to announce its
   prompts, and asked: is anything it says recorded in both dialects
   (sound.twoDialects(), which reads the recordings from sw.js)? Then

   - the home page has the switch in its ☰ menu;
   - a page with both dialects recorded has the switch on the page and in its
     menu;
   - any other page has neither, and no ☰ button at all unless the page has
     put something of its own in the menu;
   - the English numbers (match.html?d=en) have none, though their one Arabic
     line is recorded in both;
   - no page throws as it opens (app.js, which builds the menu, is on every
     one of them).

     node tools/test-dialect-switch.js [--base http://localhost:5000]

   The local site must be running. It prints the pages that show the switch,
   so the list can be read against where it belongs. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const at = args.indexOf('--base');
const base = at < 0 ? 'http://localhost:5000' : args[at + 1];

const PAGES = ['', 'arabic.html', 'read.html', 'reading.html', 'path.html', 'shake.html', 'shake.html?game=build', 'journey.html', 'where.html', 'fatihah.html',
  'sounds.html', 'listen.html', 'places.html', 'scene.html', 'time.html', 'order.html', 'stories.html', 'story.html?s=zamzam',
  'salah.html', 'wudu.html', 'prayers.html', 'qibla.html', 'pray.html',
  'numbers.html', 'match.html?d=ar', 'match.html?d=en', 'sheet.html?g=count', 'sheet.html?g=shadow',
  'think.html', 'circles.html', 'collect.html', 'lab.html', 'light.html', 'balance.html', 'boat.html', 'sports.html', 'archery.html',
  'games.html', 'blocks.html', 'clock.html', 'mazes.html', 'typing.html', 'drive.html', 'making.html', 'build.html', 'factory.html', 'credits.html', 'drafts.html', 'workshop.html', 'fold.html'];

const LOOK = `(async () => {
  const shown = (el) => Boolean(el) && !el.hidden && getComputedStyle(el).display !== 'none';
  const menu = document.querySelector('.menu');
  return JSON.stringify({
    two: typeof sound !== 'undefined' && typeof sound.twoDialects === 'function' ? await sound.twoDialects() : false,
    onPage: shown(document.getElementById('dialect-switch')),
    button: shown(document.querySelector('.menu-button')),
    inMenu: Boolean(menu) && !document.getElementById('menu-dialect').hidden,
    own: menu ? [...menu.children].filter((el) => el.id !== 'menu-dialect' && !el.classList.contains('menu-rule') && !el.hidden).length : 0,
  });
})()`;

(async () => {
  let bad = 0;
  const withSwitch = [], without = [];
  for (const name of PAGES) {
    const page = await open(`${base}/${name}`, { width: 1024, height: 768 });
    await page.wait(1600);
    const s = JSON.parse(await page.eval(LOOK));
    const errors = page.errors.filter((e) => !/favicon|manifest|404|Failed to load resource/.test(e));
    await page.close();
    if (errors.length) { bad++; console.log(`XX ${name || 'the home page'}: the page threw: ${errors[0].split('\n')[0]}`); }
    const home = name === '', english = name === 'match.html?d=en';
    const why = home ? (!s.inMenu || !s.button ? 'the home page has no switch in its menu' : '')
      : english && (s.onPage || s.inMenu) ? 'the English numbers show the switch'
        : s.two ? (!s.onPage ? 'both dialects are recorded but the page shows no switch' : !s.inMenu ? 'both dialects are recorded but the menu has no switch' : '')
          : s.onPage ? 'nothing is recorded in both dialects but the page shows the switch'
            : s.inMenu ? 'nothing is recorded in both dialects but the menu has the switch'
              : s.button !== (s.own > 0) ? (s.own ? 'the menu has something of the page but no ☰ button' : 'a ☰ button with nothing in its menu') : '';
    if (why) { bad++; console.log(`XX ${name || 'the home page'}: ${why}`); }
    (home || s.onPage ? withSwitch : without).push((name || 'home') + (home ? ' (in the menu)' : ''));
  }
  console.log(`the switch shows on ${withSwitch.length} of ${PAGES.length} pages:\n  ${withSwitch.join(', ')}`);
  console.log(`no switch:\n  ${without.join(', ')}`);
  console.log(`${PAGES.length} pages, ${bad} wrong`);
  if (bad) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
