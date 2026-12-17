/* Where the Fusha / Egyptian switch shows, page by page and screen by screen,
   against the father's rules:

   - 2026-12-12: "This toggle appears in the master home page, and in
     activities where there are both Fusha AND Egyptian sounds RECORDED.
     Otherwise, no toggle. This should be a living function that turns on if,
     for example, Egyptian recordings are added later, and turn off if we take
     them down."
   - 2026-12-14: "The Fusha/Egyptian toggle ONLY when BOTH recordings exist.
     The duaa of riding has the toggle when only one recording exists": the
     switch shows only while something the screen shows is recorded in both.
   - 2026-12-16: the home page keeps the switch as the master switch, in its
     ☰ menu; a page's own switch changes the whole app, and every switch
     shows the choice; a dedicated switch on the page is never also in the ☰
     menu.

   Every page the child can open is loaded, given a moment, and asked whether
   anything on its first screen is recorded in both dialects
   (sound.bothOnScreen(), which reads the recordings from sw.js). Then

   - the home page has the switch in its ☰ menu, and no other page has it
     there;
   - a page shows its own switch exactly when its screen has both;
   - the English numbers (match.html?d=en) have none, though their one Arabic
     line is recorded in both;
   - a ☰ button shows only with something in its menu;
   - no page throws as it opens (app.js, which builds the menu, is on every
     one of them).

   And three walks: the driving game's seat belt (both recorded) shows the
   switch and its du'a (Fusha only) does not; the building game's بِسْمِ
   اللَّهِ (one recording) does not and its safety gear (both) does; and one
   choice for the app: a switch flipped on a page is the choice the home page
   shows afterwards, and the home page's choice is the one a page's switch
   shows.

     node tools/test-dialect-switch.js [--base http://localhost:5000]

   The local site must be running. It prints the pages whose first screen
   shows the switch, so the list can be read against where it belongs. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const at = args.indexOf('--base');
const base = at < 0 ? 'http://localhost:5000' : args[at + 1];

const PAGES = ['', 'arabic.html', 'read.html', 'reading.html', 'path.html', 'shake.html', 'shake.html?game=build', 'journey.html', 'where.html', 'fatihah.html',
  'sounds.html', 'listen.html', 'places.html', 'scene.html', 'time.html', 'order.html', 'stories.html', 'story.html?s=zamzam', 'story.html?s=adam',
  'salah.html', 'wudu.html', 'prayers.html', 'qibla.html', 'pray.html',
  'numbers.html', 'match.html?d=ar', 'match.html?d=en', 'sheet.html?g=count', 'sheet.html?g=shadow',
  'think.html', 'circles.html', 'collect.html', 'puzzle.html', 'lab.html', 'light.html', 'balance.html', 'boat.html', 'sports.html', 'archery.html',
  'games.html', 'blocks.html', 'clock.html', 'mazes.html', 'typing.html', 'drive.html', 'making.html', 'build.html', 'factory.html', 'credits.html', 'drafts.html', 'workshop.html', 'fold.html'];

const LOOK = `(async () => {
  const shown = (el) => Boolean(el) && !el.hidden && getComputedStyle(el).display !== 'none';
  const menu = document.querySelector('.menu');
  const inMenu = document.getElementById('menu-dialect');
  return JSON.stringify({
    two: typeof sound !== 'undefined' && typeof sound.bothOnScreen === 'function' ? await sound.bothOnScreen() : false,
    onPage: shown(document.getElementById('dialect-switch')),
    on: (document.getElementById('dialect-switch') || {}).dataset ? document.getElementById('dialect-switch').dataset.on : null,
    button: shown(document.querySelector('.menu-button')),
    inMenu: Boolean(inMenu) && !inMenu.hidden,
    own: menu ? [...menu.children].filter((el) => el.id !== 'menu-dialect' && !el.classList.contains('menu-rule') && !el.hidden).length : 0,
  });
})()`;

(async () => {
  let bad = 0;
  const fail = (what) => { bad++; console.log(`XX ${what}`); };
  const withSwitch = [], without = [];
  for (const name of PAGES) {
    const page = await open(`${base}/${name}`, { width: 1024, height: 768 });
    await page.wait(2200);
    const s = JSON.parse(await page.eval(LOOK));
    const errors = page.errors.filter((e) => !/favicon|manifest|404|Failed to load resource/.test(e));
    await page.close();
    const where = name || 'the home page';
    if (errors.length) fail(`${where}: the page threw: ${errors[0].split('\n')[0]}`);
    const home = name === '', english = name === 'match.html?d=en';
    const why = home ? (!s.inMenu || !s.button ? 'the home page has no switch in its menu' : s.onPage ? 'the home page has a second switch on the page' : '')
      : s.inMenu ? 'the switch is in the menu of a page that is not the home page'
        : english && s.onPage ? 'the English numbers show the switch'
          : !english && s.two && !s.onPage ? 'the screen has both dialects but the page shows no switch'
            : !s.two && s.onPage ? 'nothing on the screen is recorded in both dialects but the page shows the switch'
              : s.button !== (s.own > 0) ? (s.own ? 'the menu has something of the page but no ☰ button' : 'a ☰ button with nothing in its menu') : '';
    if (why) fail(`${where}: ${why}`);
    (home || s.onPage ? withSwitch : without).push((name || 'home') + (home ? ' (in the menu)' : ''));
  }

  /* The driving game: the seat belt's line is recorded in both, the du'a in Fusha only. */
  {
    const page = await open(`${base}/drive.html`, { width: 1024, height: 768 });
    await page.wait(1500);
    await page.eval("window.driveGame.show('belt')");
    await page.wait(1200);
    const belt = JSON.parse(await page.eval(LOOK));
    await page.eval("window.driveGame.show('dua')");
    await page.wait(1200);
    const dua = JSON.parse(await page.eval(LOOK));
    await page.close();
    if (!belt.onPage) fail('drive.html: the seat belt screen (recorded in both) shows no switch');
    if (dua.onPage) fail("drive.html: the du'a screen (Fusha only) shows the switch");
    console.log(`the driving game: belt ${belt.onPage ? 'switch' : 'none'}, du'a ${dua.onPage ? 'switch' : 'none'}`);
  }

  /* The building game: بِسْمِ اللَّهِ (one recording), then the safety gear (both),
     shown through a data- attribute: a first version missed it, as it watched
     only hidden, class and style. */
  {
    const page = await open(`${base}/build.html`, { width: 1024, height: 768 });
    await page.wait(1500);
    const bismillah = JSON.parse(await page.eval(LOOK));
    await page.eval("document.getElementById('gear-go').click()");
    await page.wait(4000);
    const gear = JSON.parse(await page.eval(LOOK));
    await page.close();
    if (bismillah.onPage) fail('build.html: the bismillah screen (one recording) shows the switch');
    if (!gear.onPage) fail('build.html: the safety gear (recorded in both) shows no switch');
    console.log(`the building game: bismillah ${bismillah.onPage ? 'switch' : 'none'}, gear ${gear.onPage ? 'switch' : 'none'}`);
  }

  /* One choice for the app: flipped on a page, seen on the home page; set on the home page, seen on a page. */
  {
    const page = await open(`${base}/circles.html`, { width: 1024, height: 768 });
    await page.wait(2200);
    const before = JSON.parse(await page.eval(LOOK));
    await page.eval("document.getElementById('dialect-switch').click()");
    await page.wait(300);
    const flipped = JSON.parse(await page.eval(LOOK));
    await page.eval("location.href = '/'");
    await page.wait(2000);
    await page.eval("document.querySelector('.menu-button').click()");
    await page.wait(300);
    const home = await page.eval("document.getElementById('dialect').getAttribute('aria-label')");
    await page.eval("document.getElementById('dialect').click()");
    await page.wait(300);
    await page.eval("location.href = '/clock.html'");
    await page.wait(2200);
    const after = JSON.parse(await page.eval(LOOK));
    await page.close();
    if (!before.onPage) fail('circles.html: no switch to flip');
    else {
      if (flipped.on !== 'masri') fail(`circles.html: the switch did not turn to Egyptian (${flipped.on})`);
      if (home !== 'مِصْرِي') fail(`the home page does not show the choice made on a page (${home})`);
      if (after.on !== 'fusha') fail(`clock.html does not show the choice made on the home page (${after.on})`);
    }
    console.log(`one choice: page set ${flipped.on}, home showed ${home}, home set fusha, clock showed ${after.on}`);
  }

  console.log(`the first screen shows the switch on ${withSwitch.length} of ${PAGES.length} pages:\n  ${withSwitch.join(', ')}`);
  console.log(`no switch:\n  ${without.join(', ')}`);
  console.log(`${PAGES.length} pages and 3 walks, ${bad} wrong`);
  if (bad) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
