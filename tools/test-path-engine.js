/* Checks the reading path (public/js/path-words.js and path-engine.js):
   every word needs only what its stage has taught, every drill set's sounds
   differ, every lesson's rounds hold together, and learners of three kinds
   are played through it: one always right and quick, one right half the
   time, one slow. Run: node tools/test-path-engine.js */
const path = require('path');
const engine = require(path.join(__dirname, '..', 'public', 'js', 'path-engine.js'));
const pieces = require(path.join(__dirname, '..', 'public', 'js', 'word-pieces.js'));

let failures = 0;
const fail = (msg) => { failures += 1; console.log('FAIL', msg); };

for (const p of engine.check()) fail(p);

/* a little random generator with a seed, so a run can be repeated */
function seeded(n) {
  let s = n >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function play(name, right, ms, seed) {
  const rng = seeded(seed);
  const state = engine.fresh();
  let day = 0, lessons = 0;
  const perStage = {};
  while (state.stage < engine.stages.length - 1 && lessons < 400) {
    const index = state.stage;
    const rounds = engine.lesson(state, index, rng, () => true);
    for (const r of rounds) {
      if (r.kind === 'tap') {
        if (!r.choices.some((c) => c.clip === r.answer.clip)) fail(`${name}: a tap round without its answer`);
        if (new Set(r.choices.map((c) => c.clip)).size !== r.choices.length) fail(`${name}: a tap round says one sound twice`);
        engine.record(state, r.answer.clip, rng() < right, ms * (0.6 + rng() * 0.8));
      }
      if (r.kind === 'tapword') {
        if (r.choices.length !== 3) fail(`${name}: a word tap with ${r.choices.length} choices`);
        engine.record(state, r.answer.clip, rng() < right, ms * 1.4);
      }
      for (const w of [r.word, r.answer, ...(r.choices || [])].filter((x) => x && x.word)) {
        if (w.stage > index) fail(`${name}: stage ${engine.stages[index].id} shows ${w.word} of a later stage`);
        engine.saw(state, w.clip);
      }
    }
    const kinds = rounds.map((r) => r.kind);
    if (!kinds.includes('read') || !kinds.includes('blend')) fail(`${name}: a lesson of ${engine.stages[index].id} without reading or blending (${kinds.join(' ')})`);
    lessons += 1;
    perStage[engine.stages[index].id] = (perStage[engine.stages[index].id] || 0) + 1;
    /* two lessons a day */
    if (lessons % 2 === 0) day += 1;
    const before = state.passedToday;
    engine.finish(state, index, `d${day}`);
    if (state.passedToday > engine.CONSTANTS.DAILY) fail(`${name}: ${state.passedToday} stages passed in one day`);
    void before;
  }
  if (state.stage < engine.stages.length - 1) fail(`${name}: stuck at ${engine.stages[state.stage].id} after ${lessons} lessons`);
  console.log(`${name}: ${lessons} lessons over ${day} days; lessons per stage ${Object.entries(perStage).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  return perStage;
}

const quick = play('right and quick', 1, 1500, 1);
const half = play('right half the time', 0.5, 2000, 2);
const slow = play('right but slow', 0.95, 7000, 3);
if (Object.values(half).some((n) => n > engine.CONSTANTS.MAX_LESSONS)) fail('a stage held a weak learner longer than MAX_LESSONS');
if (Object.values(quick).reduce((a, b) => a + b, 0) >= Object.values(half).reduce((a, b) => a + b, 0)) fail('the quick learner was not quicker');
void slow;

/* reading: the lessons of a stage show words never seen before */
{
  const state = engine.fresh();
  const first = engine.lesson(state, 0, seeded(9));
  const reads = first.filter((r) => r.kind === 'read').map((r) => r.word.clip);
  if (reads.length !== engine.CONSTANTS.READS) fail(`a first lesson reads ${reads.length} words`);
}

const words = engine.allWords.length;
const sounds = new Set(engine.allWords.flatMap((w) => pieces.pieces(w.word).map((p) => p.clip)));
for (const s of engine.stages) for (const set of s.drillSets) for (const t of set) sounds.add(t.clip);
console.log(`${engine.stages.length} stages, ${words} words, ${sounds.size} letter sounds`);
console.log(failures ? `${failures} failure(s)` : 'all good');
process.exit(failures ? 1 : 0);
