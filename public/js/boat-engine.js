/* حَمِّلِ الْمَرْكَبَ, load the boat (boat.html), the lab's third game and the
   last of the father's water and weight games: its engine, with no page in
   it, so that node can load it (node tools/test-boat.js checks every level).
   js/boat.js draws, listens and saves.

   His rules, from the balance and from the water wheel he scrapped:
   - Units are equal: every crate is the same crate of dates and weighs one.
     The double crate is two crates strapped side by side: it takes two
     places and weighs two.
   - One goal in every level: every crate on a boat, and every boat level,
     the same weight in its front half as in its back half. Then the boats
     sail.
   - The same moves in every level: a crate goes from anywhere to anywhere
     (the quay, the front or the back half of any boat).
   - Every effect has a cause he can see: each crate lowers its boat a
     little; more weight in one half tips the boat that way.
   His second look at it (2026-12-01): "It's not intuitive for a kid to know
   that you can have uneven loads front and back. Make it even as a rule",
   and "no way to know before hand that this boat can take 2 boxes max while
   this 4 max ... It just makes it a trial and error". So a boat's halves
   must weigh the same, and its deck shows its places, as many as it can
   carry, the same number in each half: what it can take is seen before
   anything is moved, and a boat can never be overloaded.

   A boat is [places in each half, front half, back half]; c is a crate, d a
   double crate. Within a half the crates stand from the mast outward, with
   no gaps, so a half holds whatever fits its places. */
const boatEngine = (() => {
  const CRATES = {
    c: { weight: 1 },
    d: { weight: 2 },
  };
  const PIER = 12; // the quay's room, in places
  const weight = (list) => list.reduce((sum, kind) => sum + CRATES[kind].weight, 0);
  const even = (front, back) => weight(front) === weight(back);

  /* The levels: thirty, in five stages. In every one the crates fill every
     place of every boat exactly (the father, 2026-12-01: "it would be better
     if all boats were 100% loaded"), so the thinking is in where the double
     crates can sit: a half of one place cannot take one, and singles that
     stand where a double must go have to move to another half or boat.
     1. One boat (1 to 2).
     2. Two boats (3 to 4).
     3. The double crate, one boat (5 to 10).
     4. The double crate, two boats (11 to 20).
     5. Three boats (21 to 30).
     Any way that leaves the quay empty and every boat level is right; the
     fewest moves (worked out below) only decide how far a solve skips ahead.
     Levels 8 on were picked from starts made by scrambling full boats
     (tools/find-boat-levels.js), for
     needing crates already aboard to move (one or two more moves than the
     crates on the quay). */
  const RAW = [
    // 1. One boat
    { boats: [[1, '', '']], quay: 'c c' },
    { boats: [[2, 'c', '']], quay: 'c c c' },
    // 2. Two boats
    { boats: [[1, 'c', ''], [2, '', 'c']], quay: 'c c c c' },
    { boats: [[2, 'c c', 'c'], [3, 'c', 'c c']], quay: 'c c c c' },
    // 3. The double crate, one boat
    { boats: [[2, '', '']], quay: 'd d' },
    { boats: [[2, 'c', '']], quay: 'd c' },
    { boats: [[3, 'c', 'c c']], quay: 'c d' },
    { boats: [[2, 'c', 'c']], quay: 'd' },
    { boats: [[3, 'c c', 'c c']], quay: 'd' },
    { boats: [[3, 'c c', '']], quay: 'd d' },
    // 4. The double crate, two boats
    { boats: [[1, '', 'c'], [2, 'c', 'c']], quay: 'd c' },
    { boats: [[1, '', ''], [2, 'c c', 'c c']], quay: 'd' },
    { boats: [[2, 'c', 'c c'], [2, 'c', '']], quay: 'd d' },
    { boats: [[2, 'c', 'd'], [2, 'c', 'c']], quay: 'd c' },
    { boats: [[1, '', 'c'], [3, 'd', 'c c c']], quay: 'd' },
    { boats: [[1, '', ''], [3, '', 'c c c']], quay: 'c d d' },
    { boats: [[2, 'c', 'c'], [3, 'c c', 'c c']], quay: 'd d' },
    { boats: [[2, 'c c', 'c c'], [3, 'd', '']], quay: 'd d' },
    { boats: [[2, 'c', 'c'], [3, 'c c', 'd']], quay: 'd d' },
    { boats: [[2, '', 'c'], [2, 'c', 'c']], quay: 'd d c' },
    // 5. Three boats
    { boats: [[1, '', 'c'], [2, '', 'c'], [3, 'c c c', 'd c']], quay: 'c c d' },
    { boats: [[1, 'c', ''], [2, 'c c', 'd'], [3, 'c c c', '']], quay: 'd d' },
    { boats: [[1, '', ''], [2, 'c c', ''], [3, 'd c', 'c c c']], quay: 'd d' },
    { boats: [[1, 'c', ''], [2, 'c', 'c'], [3, 'c c', 'd c']], quay: 'd d' },
    { boats: [[1, '', 'c'], [2, 'c c', 'c'], [3, 'd', 'c c']], quay: 'd d' },
    { boats: [[1, '', ''], [2, '', 'c c'], [3, 'c c c', 'd']], quay: 'd d c' },
    { boats: [[2, 'c', 'c'], [2, 'c c', 'c'], [3, 'c c', 'd']], quay: 'c d d' },
    { boats: [[2, 'c c', 'd'], [3, '', 'd'], [3, 'c c', 'c c']], quay: 'd c d c' },
    { boats: [[2, 'c', 'c'], [2, 'c', 'c'], [3, 'd', 'c c c']], quay: 'd d c' },
    { boats: [[2, 'c', ''], [3, 'c c', 'c c'], [3, 'd c', 'c c']], quay: 'd d d' },
  ];
  const STAGES = [0, 2, 4, 10, 20];
  const list = (text) => (text ? text.split(/\s+/).filter(Boolean) : []);
  const LEVELS = RAW.map((raw, index) => ({
    index,
    boats: raw.boats.map(([places, front, back]) => ({ places, front: list(front), back: list(back) })),
    quay: list(raw.quay),
  }));

  /* Is a level done: the quay empty and every boat level. */
  function done(boats, quay) {
    return quay.length === 0 && boats.every((boat) => even(boat.front, boat.back));
  }

  /* The fewest moves: a breadth-first search over how many crates and double
     crates stand in each place (each half of each boat, and the quay). */
  function fewest(lv) {
    const places = [];
    for (const boat of lv.boats) places.push({ room: boat.places, items: boat.front }, { room: boat.places, items: boat.back });
    places.push({ room: PIER, items: lv.quay });
    const count = (items, kind) => items.filter((item) => item === kind).length;
    const start = [];
    for (const place of places) start.push(count(place.items, 'c'), count(place.items, 'd'));
    const used = (s, i) => s[2 * i] + 2 * s[2 * i + 1];
    const quay = places.length - 1;
    const isDone = (s) => {
      if (used(s, quay)) return false;
      for (let i = 0; i < lv.boats.length; i++) if (used(s, 2 * i) !== used(s, 2 * i + 1)) return false;
      return true;
    };
    const seen = new Set([start.join()]);
    let frontier = [start];
    for (let moves = 0; frontier.length; moves++) {
      if (frontier.some(isDone)) return moves;
      const next = [];
      for (const s of frontier) {
        for (let from = 0; from < places.length; from++) {
          for (const kind of [0, 1]) {
            if (!s[2 * from + kind]) continue;
            for (let to = 0; to < places.length; to++) {
              if (to === from || used(s, to) + kind + 1 > places[to].room) continue;
              const t = s.slice();
              t[2 * from + kind] -= 1;
              t[2 * to + kind] += 1;
              const key = t.join();
              if (seen.has(key)) continue;
              seen.add(key);
              next.push(t);
            }
          }
        }
      }
      frontier = next;
    }
    return Infinity;
  }
  for (const lv of LEVELS) lv.fewest = fewest(lv);

  /* Skipping ahead, as in the balance: a level done in at most one move more
     than the fewest moves three levels on among the first ten, two among the
     next ten, one after that; any other, one. */
  const JUMP = [3, 2, 1];
  const tierOf = (i) => (i < 10 ? 0 : i < 20 ? 1 : 2);
  const clean = (lv, moves) => moves <= lv.fewest + 1;
  const nextAfter = (i, wasClean) => Math.min(LEVELS.length - 1, i + (wasClean ? JUMP[tierOf(i)] : 1));

  return { CRATES, PIER, weight, even, done, LEVELS, STAGES, fewest, clean, nextAfter, JUMP, tierOf };
})();

if (typeof module !== 'undefined') module.exports = boatEngine;
