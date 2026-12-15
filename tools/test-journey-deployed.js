/* رِحْلَةُ سَلَمَةَ (journey.html) on a deployed copy: a preview channel, or the live site once it is there.

   tools/test-journey.js cannot play a deployed copy, as it steps the driving game through window.driveGame,
   which exists on localhost only. This script plays a short way through by the real clock, with a real tap
   and real keys, as a hand at a keyboard would:
   - the first screen shows the line for the parent, and the journey begins at home;
   - the car opens the driving game for the ride, on its seat belt;
   - the first stop's mission, from its sheet to the gates: the car stops before each of the five rows and the
     question's line shows; the arrow keys steer to the right lane and the pedal's key is pressed anew; the
     gate lifts; at the ride's end the page comes back to the journey by itself;
   - an animal waits at the way in; let in, it walks home, the stop is finished and the next one opens;
   - a stop of the forest and one of the garden open by their addresses, each on a letter's card whose
     pictures are there (the places beyond the farm, their data and their pictures are on the copy too).
   Nothing is heard, and nothing here says the answers are right at the first try: the script reads the right
   lane from the ride the journey saved, and where it must find the middle lane it may try a wrong gate first
   (which costs nothing in the game, and only tells gold from plain).

     node tools/test-journey-deployed.js https://ashudd--some-channel-xxxx.web.app [--shots folder]

   About a minute. It fails, with exit code 1, when a step does not come within its wait or a page throws. */
const path = require('path');
const { open, sleep } = require('./browser.js');

const args = process.argv.slice(2);
const base = (args.find((a) => /^https?:/.test(a)) || '').replace(/\/$/, '');
const shots = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
if (!base) { console.error('Which site? node tools/test-journey-deployed.js https://…'); process.exit(1); }
const J = require(path.join(__dirname, '..', 'public/js/journey-data.js'));

let bad = 0;
const ok = (cond, text) => { console.log((cond ? 'ok  ' : 'XX  ') + text); if (!cond) bad++; return cond; };

(async () => {
  const page = await open(`${base}/journey.html`, { width: 1280, height: 800 });
  const shot = (name) => (shots ? page.shot(path.join(shots, `${name}.png`)) : null);
  /* a page may be between two documents when it is asked: no answer then, and the question is asked again */
  const ask = async (js) => { try { return await page.eval(js); } catch (e) { return undefined; } };
  const until = async (js, ms, what) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (await ask(`!!(${js})`)) return true; await sleep(100); }
    console.log(`    (not within ${ms} ms: ${what || js})`);
    return false;
  };
  const key = (type, k) => page.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39 }[k] });
  const hold = async (k, ms) => { await key('keyDown', k); await sleep(ms); await key('keyUp', k); };

  ok(await until('window.journeyGame && journeyGame.ready', 30000), `the journey opens at ${base}`);
  ok((await ask(`document.getElementById('jr-parent-text').textContent`)) === J.JOURNEY_LINES.parent.text, 'the first screen shows the line for the parent');
  await page.tapOn('#jr-begin');
  ok(await until(`journeyGame.state().view === 'place' && journeyGame.state().place === 'home'`, 10000), 'it begins at home');
  const car = JSON.parse(await ask(`JSON.stringify(journeyGame.spotOf(0))`));
  await page.tap(car.x, car.y);
  ok(await until(`location.pathname.endsWith('drive.html') && document.getElementById('view-belt') && !document.getElementById('view-belt').hidden`, 20000), 'the car opens the driving game on the seat belt');

  /* a stop's mission: the first stop of the farm, its sheet at the mission (the child's place is set by hand) */
  const save = { v: 1, place: 'farm', stop: 0, done: {}, at: {}, ride: null, miss: {}, asked: {}, tick: 0, plays: {}, shelf: [], sung: [], open: false };
  await ask(`localStorage.setItem('journey', ${JSON.stringify(JSON.stringify(save))}); sessionStorage.setItem('journey-on', '1'); 1`);
  await page.goto(`${base}/journey.html`);
  ok(await until('window.journeyGame && journeyGame.ready', 30000), 'the farm opens');
  const steps = (await ask(`journeyGame.stepsOf(0).then((list) => list.map((s) => s.kind))`)) || [];
  const at = steps.indexOf('mission');
  await ask(`journeyGame.open(0, ${at}); 1`);
  ok(await until(`document.querySelector('.jr-mission .jr-go')`, 10000), `the first stop's sheet stands at its mission (step ${at + 1} of ${steps.length})`);
  await shot('mission');
  await page.tapOn('.jr-mission .jr-go');
  ok(await until(`location.pathname.endsWith('drive.html') && document.getElementById('go') && !document.getElementById('go').hidden && document.querySelector('#dua .prompt')`, 20000), 'the gates ride opens with its line and the button to set off');
  const ride = JSON.parse((await ask(`JSON.stringify(JSON.parse(localStorage.getItem('journey')).ride)`)) || 'null');
  if (!ok(ride && ride.kind === 'gates' && ride.rows.length === 5 && (await ask(`document.querySelector('#dua .prompt').textContent`)) === ride.line.text, 'the ride holds five rows and shows its line')) throw new Error('no ride to drive');
  await page.tapOn('#go');
  ok(await until(`!document.getElementById('view-trip').hidden`, 10000), 'the drive begins');

  const lineUp = `document.getElementById('gate-line') && !document.getElementById('gate-line').hidden`;
  await key('keyDown', 'ArrowUp');
  for (let i = 0; i < ride.rows.length; i++) {
    if (!ok(await until(lineUp, 25000), `row ${i + 1}: the car stops and the question's line shows`)) break;
    if (i === 0) await shot('gate');
    await key('keyUp', 'ArrowUp');
    await sleep(200);
    const right = ride.rows[i].right;
    /* to the lane: an edge of the road for the outer lanes; the middle one from the left edge */
    if (right === 0) await hold('ArrowLeft', 1300);
    else if (right === 2) await hold('ArrowRight', 1300);
    else { await hold('ArrowLeft', 1300); await hold('ArrowRight', 370); }
    await key('keyDown', 'ArrowUp');
    let lifted = await until(`!(${lineUp})`, 1500, 'the gate lifting');
    /* not yet: small steps across, a new press after each (a gate that has shaken stays down, and costs nothing) */
    for (let n = 0; n < 12 && !lifted; n++) {
      await key('keyUp', 'ArrowUp');
      await hold(n < 6 ? 'ArrowRight' : 'ArrowLeft', 140);
      await key('keyDown', 'ArrowUp');
      lifted = await until(`!(${lineUp})`, 900, 'the gate lifting');
    }
    if (!ok(lifted, `row ${i + 1}: the right gate (lane ${right + 1} of 3) lifts and the car drives on`)) break;
  }
  ok(await until(`location.pathname.endsWith('journey.html') && window.journeyGame && journeyGame.ready`, 60000), 'the ride ends and comes back to the journey by itself');
  await key('keyUp', 'ArrowUp');
  ok(await until(`journeyGame.state().guest`, 15000), 'an animal waits at the way in');
  const saved = JSON.parse((await ask(`JSON.stringify(journeyGame.saved)`)) || '{}');
  const first = ((saved.at || {})['farm/gate'] || {}).first || [];
  ok(saved.ride === null && first.length === 5, `the mission's five answers came back (${JSON.stringify(first)})`);
  const guest = JSON.parse((await ask(`JSON.stringify(journeyGame.spotOf(0))`)) || 'null');
  if (guest) await page.tap(guest.x, guest.y);
  ok(await until(`journeyGame.saved.done['farm/gate']`, 20000), 'let in, it walks home and the stop is finished');
  ok(await until(`journeyGame.saved.stop === 1 && !journeyGame.state().busy`, 20000), 'the next stop opens and the car drives to it');
  await sleep(600);
  await shot('farm-after');
  console.log(`    the stop is ${await ask(`journeyGame.saved.done['farm/gate']`)} (${first.filter(Boolean).length} of 5 right at the first try)`);
  /* the places beyond the farm: a card stop of each, opened for a look by its address */
  for (const place of J.JOURNEY_PLACES.filter((q) => q.stops.length).slice(1)) {
    const i = place.stops.findIndex((st) => st.kind === 'card'), letter = place.stops[i].letters[0];
    await page.goto(`${base}/journey.html?place=${place.id}&stop=${i + 1}&beat=meet`);
    const there = await until(`window.journeyGame && journeyGame.ready && journeyGame.state().kind === 'card' && document.querySelectorAll('.jr-panel img').length > 0 && [...document.querySelectorAll('.jr-panel img')].every((e) => e.complete && e.naturalWidth > 0)`, 30000, `the card of ${letter}`);
    const shown = there ? await ask(`document.querySelector('.jr-big').textContent + ' ' + document.querySelectorAll('.jr-panel img').length`) : '';
    ok(there && shown === `${letter} ${J.journeyCard(letter).parts.filter((part) => part.pic).length}`, `the ${place.id} opens on the card of ${letter} with its pictures (${shown})`);
    ok((await ask(`document.querySelector('#jr-place-line span').textContent`)) !== undefined, `the ${place.id}'s page answers`);
  }
  const errors = page.errors.filter((e) => !/favicon/.test(e));
  ok(errors.length === 0, `no errors on the pages (${JSON.stringify(errors.slice(0, 4))})`);
  console.log(`    recordings asked for that are not made yet: ${[...new Set(page.missing)].length}`);
  await page.close();
  console.log(bad ? `XX ${bad} wrong` : 'the journey works on the deployed copy');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
