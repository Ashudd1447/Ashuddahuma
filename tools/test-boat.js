/* Checks the levels of حَمِّلِ الْمَرْكَبَ, load the boat
   (public/js/boat-engine.js), in node:

     node tools/test-boat.js

   For every level: it can be done (the fewest moves are found), it is not
   done before the child moves anything, every half of every boat holds no
   more than its places, the quay holds what is put on it, and the crates
   fill every place of every boat exactly (the father: "all boats 100%
   loaded"). Prints each level, its fewest moves and how many of them move
   crates already aboard (+n), and how many levels a child who does each at
   once plays. Exits with 1 on the first failure. */
const E = require('../public/js/boat-engine.js');

const fail = (message) => {
  console.error(`FAIL ${message}`);
  process.exit(1);
};

for (const level of E.LEVELS) {
  const n = level.index + 1;
  if (!Number.isFinite(level.fewest)) fail(`level ${n} cannot be done`);
  if (level.fewest < 1 || E.done(level.boats, level.quay)) fail(`level ${n} is done before anything is moved`);
  if (E.weight(level.quay) > E.PIER) fail(`level ${n}: too many crates on the quay`);
  for (const boat of level.boats) {
    if (E.weight(boat.front) > boat.places || E.weight(boat.back) > boat.places) fail(`level ${n}: a half of the boat of ${boat.places} places holds too many crates`);
  }
  const load = level.boats.reduce((sum, boat) => sum + E.weight(boat.front) + E.weight(boat.back), 0) + E.weight(level.quay);
  const room = level.boats.reduce((sum, boat) => sum + 2 * boat.places, 0);
  if (load !== room) fail(`level ${n}: ${load} crates for ${room} places: the boats are not loaded full`);
  const show = level.boats.map((boat) => `${boat.places}:${boat.front.join('')}/${boat.back.join('')}${E.even(boat.front, boat.back) ? '' : '~'}`).join('  ');
  console.log(String(n).padStart(2), `fewest ${level.fewest} (+${level.fewest - level.quay.length})`.padEnd(15), show, level.quay.length ? `quay ${level.quay.join('')}` : '');
}

let i = 0;
const played = [1];
while (i < E.LEVELS.length - 1) {
  i = E.nextAfter(i, true);
  played.push(i + 1);
}
console.log(`ok: ${E.LEVELS.length} levels; a child who does each at once plays ${played.length} (${played.join(' ')})`);
