/* Proposes levels for حَمِّلِ الْمَرْكَبَ, load the boat (public/js/boat-engine.js),
   in which the crates fill every place of every boat exactly:

     node tools/find-boat-levels.js <places a half, by boat> <doubles> <fewest from> <fewest to> <how many> [seed] [aboard]

   e.g. node tools/find-boat-levels.js 1,2,3 3 4 6 6 7 2 proposes six levels
   with boats of 1, 2 and 3 places a half, three double crates, four to six
   moves, of which at least two move crates already aboard. It fills the
   boats (each half tiled with crates and doubles), scrambles them with
   random legal moves (the quay included), and keeps a start that is not
   done, has crates on the quay, and needs the moves asked for (by the
   engine's breadth-first search). Each line is ready for RAW, with its
   fewest moves and (+n) how many of them are crates already aboard. The
   levels of 2026-12-01 from level 8 on were picked from its proposals. */
const E = require('../public/js/boat-engine.js');
const [sizesArg, dArg, lo, hi, want, seedArg, minExtraArg] = process.argv.slice(2);
const minExtra = +(minExtraArg || 0);
const sizes = sizesArg.split(',').map(Number);
const doubles = +dArg;
let seed = +seedArg || 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const TILES = { 1: [['c']], 2: [['d'], ['c', 'c']], 3: [['d', 'c'], ['c', 'c', 'c']] };
const out = new Set();
for (let n = 0; n < 20000 && out.size < +want; n++) {
  // A full target: each half tiled.
  const halves = [];
  for (const P of sizes) for (let h = 0; h < 2; h++) halves.push({ P, items: TILES[P][Math.floor(rnd() * TILES[P].length)].slice() });
  const ds = halves.reduce((s, h) => s + h.items.filter((k) => k === 'd').length, 0);
  if (ds !== doubles) continue;
  // Scramble: random legal moves, the quay included.
  const places = halves.concat([{ P: 12, items: [], quay: true }]);
  const used = (p) => E.weight(p.items);
  const steps = 3 + Math.floor(rnd() * 8);
  for (let s = 0; s < steps; s++) {
    const from = places[Math.floor(rnd() * places.length)];
    if (!from.items.length) continue;
    const i = Math.floor(rnd() * from.items.length);
    const kind = from.items[i];
    const to = places[Math.floor(rnd() * places.length)];
    if (to === from || used(to) + E.CRATES[kind].weight > to.P) continue;
    from.items.splice(i, 1);
    to.items.push(kind);
  }
  const quay = places[places.length - 1].items;
  // Order each half: doubles first or as they came; normalize for display.
  const boats = sizes.map((P, b) => ({ places: P, front: halves[2 * b].items, back: halves[2 * b + 1].items }));
  if (E.done(boats, quay) || !quay.length) continue;
  const f = E.fewest({ boats, quay });
  if (f < +lo || f > +hi || f - quay.length < minExtra) continue;
  const raw = `{ boats: [${boats.map((b) => `[${b.places}, '${b.front.join(' ')}', '${b.back.join(' ')}']`).join(', ')}], quay: '${quay.join(' ')}' }, // ${f} (+${f - quay.length})`;
  out.add(raw);
}
console.log([...out].join('\n'));
