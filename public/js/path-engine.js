/* The reading path's engine: what to play next, and when to move on. Like
   the typing game's engine it has no page in it; path.js draws and listens,
   and node runs this file (tools/test-path-engine.js).

   What is learned is the sound of a letter with its mark: an item is a
   clip (snd-ba-a is بَ), as word-pieces.js names it. A stage drills its new
   sounds against their look-alikes; every tap is kept per item (right or
   not, and how long it took), and an item is solid when it is mostly right
   and quick enough. A stage is passed when most of its drilled sounds are
   solid (SHARE; a sound met in an earlier stage brings its record along),
   or, so that nobody is stuck, after MAX_LESSONS lessons in it; at most
   DAILY stages are passed in a day.

   A lesson is a short run of rounds: the new sounds met (in the first
   lessons of a stage), sounds heard and tapped, a word slid and sounded
   out, a word built from its pieces, words read alone (always words he has
   never been shown, the test of reading), and a word written. Words come
   only from the stages reached, half or more from the newest. */
const pathEngine = (() => {
  const pieces = typeof wordPieces !== 'undefined' ? wordPieces : require('./word-pieces.js');
  const data = typeof PATH_STAGES !== 'undefined' ? { PATH_STAGES, pathPicture } : require('./path-words.js');

  const CONSTANTS = {
    KEEP: 6,           // answers kept per item
    MIN_SEEN: 3,       // answers before an item can be solid
    ACCURACY: 0.75,    // share right among the kept answers
    SLOW_MS: 4500,     // the middle time of the right answers, from the round's start
    MAX_LESSONS: 5,    // lessons in a stage before it opens the next anyway
    DAILY: 2,          // stages passed in a day at most
    MEET_LESSONS: 2,   // lessons of a stage that begin by meeting its sounds
    TAPS: 10,          // sounds heard and tapped in a lesson
    SHARE: 0.8,        // share of a stage's sounds solid to pass it
    WORD_TAPS: 2,      // words heard and tapped in a lesson
    READS: 2,          // words read alone in a lesson
  };

  /* The features a stage teaches, in the order of the stages. */
  const DIALECT = { 'ج': 'jim', 'ق': 'qaf', 'ث': 'th', 'ذ': 'th', 'ظ': 'th' };

  /* What a word needs to be read: its marks and its few hard letters. */
  function features(word) {
    const list = pieces.pieces(word);
    const out = new Set();
    list.forEach((p, i) => {
      if (DIALECT[p.letter]) out.add(DIALECT[p.letter]);
      if ('ءؤئآ'.includes(p.letter) || ((p.letter === 'أ' || p.letter === 'إ') && i > 0)) out.add('hamza');
      if (p.letter === 'آ') out.add('long');
      if (p.marks.includes('ّ')) out.add('shadda');
      if (/[ً-ٍ]/.test(p.marks)) out.add('tanween');
      if (p.letter === 'ة') out.add('tam');
      const tail = p.clip.split('-').pop().replace(/^sh/, '');
      if (tail === 'a') out.add('fatha');
      else if (tail === 'i') out.add('kasra');
      else if (tail === 'u') out.add('damma');
      else if (tail === 'aa' || tail === 'ii' || tail === 'uu') {
        out.add('long');
        out.add({ aa: 'fatha', ii: 'kasra', uu: 'damma' }[tail]);
      }
      else if (tail === 'ay' || tail === 'aw') { out.add('leen'); out.add('fatha'); }
      else if (tail === '0' && p.letter !== 'ة') out.add(i === list.length - 1 ? 'bare' : 'sukoon');
    });
    return out;
  }

  /* Every stage with its sounds and words, worked out once. */
  const stages = data.PATH_STAGES.map((s, index) => ({ ...s, index }));
  const known = [];
  for (const s of stages) {
    known.push(...s.adds);
    s.knows = new Set(known);
  }
  const allWords = [];
  for (const s of stages) {
    s.wordList = s.words.map(([clip, word]) => ({ clip, word, stage: s.index, pic: data.pathPicture(clip) }));
    allWords.push(...s.wordList);
  }
  const byClip = new Map(allWords.map((w) => [w.clip, w]));

  /* A sound written alone (بَ, بَا, ـةْ): its text and its clip, the clip of
     its last piece (بَا says snd-ba-aa). */
  function tile(text) {
    const list = pieces.pieces(text);
    return { text, clip: list[list.length - 1].clip };
  }
  for (const s of stages) {
    s.meetList = s.meet.map((m) => (byClip.has(m) ? { text: byClip.get(m).word, clip: m, word: true, pic: byClip.get(m).pic } : tile(m)));
    s.drillSets = s.drill.map((set) => set.map(tile));
    const items = new Map();
    for (const set of s.drillSets) for (const t of set) items.set(t.clip, t);
    s.items = [...items.keys()];
  }

  /* Words that need a feature their stage has not taught, for the test. */
  function check() {
    const problems = [];
    for (const s of stages) {
      for (const w of s.wordList) {
        const need = [...features(w.word)].filter((f) => !s.knows.has(f));
        if (need.length) problems.push(`${s.id} ${w.word}: needs ${need.join(', ')}`);
      }
      for (const set of s.drillSets) {
        const clips = set.map((t) => t.clip);
        if (new Set(clips).size !== clips.length) problems.push(`${s.id}: a drill set says the same sound twice (${set.map((t) => t.text).join(' ')})`);
      }
    }
    return problems;
  }

  function fresh() {
    return { v: 1, stage: 0, items: {}, seen: [], lessons: {}, read: {}, day: '', passedToday: 0 };
  }

  function stats(state, clip) {
    return state.items[clip] || [];
  }

  function solid(state, clip) {
    const kept = stats(state, clip);
    if (kept.length < CONSTANTS.MIN_SEEN) return false;
    const right = kept.filter((a) => a.ok);
    if (right.length / kept.length < CONSTANTS.ACCURACY) return false;
    const times = right.map((a) => a.ms).sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)] <= CONSTANTS.SLOW_MS;
  }

  /* How much an item needs practice: unseen and weak items more. */
  function need(state, clip) {
    const kept = stats(state, clip);
    if (!kept.length) return 3;
    const acc = kept.filter((a) => a.ok).length / kept.length;
    return solid(state, clip) ? 0.4 : 1 + (1 - acc) * 2;
  }

  function record(state, clip, ok, ms) {
    const kept = [...stats(state, clip), { ok, ms: Math.round(ms) }];
    state.items[clip] = kept.slice(-CONSTANTS.KEEP);
  }

  /* The stage's items solid, or enough lessons in it. */
  function passed(state, index) {
    const s = stages[index];
    const list = s.items.length ? s.items : s.wordList.map((w) => w.clip);
    const enough = s.items.length ? list.filter((c) => solid(state, c)).length >= Math.ceil(list.length * CONSTANTS.SHARE) : list.filter((c) => solid(state, c)).length >= Math.min(6, list.length);
    return enough || (state.lessons[s.id] || 0) >= CONSTANTS.MAX_LESSONS;
  }

  function pick(list, weight, rng) {
    const total = list.reduce((a, x) => a + weight(x), 0);
    let r = rng() * total;
    for (const x of list) {
      r -= weight(x);
      if (r <= 0) return x;
    }
    return list[list.length - 1];
  }

  function shuffle(list, rng) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* Words he can read at stage `index`: those of the stages up to it. */
  function readable(index) {
    return allWords.filter((w) => w.stage <= index);
  }

  /* A lesson of stage `index`: a list of rounds. `writable` says which words
     have tracing strokes. */
  function lesson(state, index, rng = Math.random, writable = () => false) {
    const s = stages[index];
    const rounds = [];
    const seen = new Set(state.seen);
    if ((state.lessons[s.id] || 0) < CONSTANTS.MEET_LESSONS) rounds.push({ kind: 'meet', tiles: s.meetList });

    /* sounds heard and tapped: this stage's sets mostly, earlier ones too */
    const sets = [];
    for (const t of stages.slice(0, index + 1)) for (const set of t.drillSets) sets.push({ set, own: t.index === index });
    const taps = [];
    /* spread over the sounds: one already planned weighs less, and none
       comes twice in a row */
    const planned = new Map();
    const weigh = (clip) => need(state, clip) / (1 + 1.5 * (planned.get(clip) || 0));
    let last = null;
    for (let n = 0; n < CONSTANTS.TAPS && sets.length; n++) {
      const own = sets.filter((x) => x.own);
      const from = own.length && (n < Math.ceil(CONSTANTS.TAPS * 0.7) || sets.length === own.length) ? own : sets.filter((x) => !x.own);
      const choice = pick(from, (x) => Math.max(...x.set.map((t) => (t.clip === last ? 0 : weigh(t.clip)))) + 1e-6, rng);
      const answer = pick(choice.set, (t) => (t.clip === last ? 0 : weigh(t.clip)) + 1e-6, rng);
      planned.set(answer.clip, (planned.get(answer.clip) || 0) + 1);
      last = answer.clip;
      taps.push({ kind: 'tap', answer, choices: shuffle(choice.set, rng) });
    }
    rounds.push(...taps);

    /* words heard and tapped among words of about the same length */
    const pool = readable(index);
    const ownWords = s.wordList;
    const wordTaps = s.items.length ? CONSTANTS.WORD_TAPS : CONSTANTS.TAPS;
    for (let n = 0; n < wordTaps && pool.length >= 3; n++) {
      const answer = pick(ownWords, (w) => need(state, w.clip), rng);
      const len = pieces.pieces(answer.word).length;
      const others = shuffle(pool.filter((w) => w !== answer && w.word !== answer.word), rng)
        .sort((a, b) => Math.abs(pieces.pieces(a.word).length - len) - Math.abs(pieces.pieces(b.word).length - len))
        .slice(0, 2);
      rounds.push({ kind: 'tapword', answer, choices: shuffle([answer, ...others], rng) });
    }

    /* a word slid and sounded out, and one built: this stage's, unseen first */
    const fresher = (list) => shuffle(list, rng).sort((a, b) => Number(seen.has(a.clip)) - Number(seen.has(b.clip)));
    const own = fresher(ownWords);
    const used = new Set();
    const take = (list, ok = () => true) => {
      const w = list.find((x) => !used.has(x.clip) && ok(x));
      if (w) used.add(w.clip);
      return w;
    };
    const blend = take(own);
    if (blend) rounds.push({ kind: 'blend', word: blend });
    const built = take(own, (w) => pieces.pieces(w.word).length <= 5);
    if (built) rounds.push({ kind: 'build', word: built });

    /* words read alone: never shown before, from this stage first */
    const unseen = (list) => list.filter((w) => !seen.has(w.clip) && !used.has(w.clip));
    for (let n = 0; n < CONSTANTS.READS; n++) {
      const w = take(unseen(own)) || take(unseen(fresher(pool))) || take(fresher(own));
      if (w) rounds.push({ kind: 'read', word: w });
    }

    /* a word written, when one has its strokes */
    const write = take(fresher(own), (w) => writable(w.word)) || take(fresher(pool), (w) => writable(w.word));
    if (write) rounds.push({ kind: 'write', word: write });
    return rounds;
  }

  /* After a lesson of stage `index`: count it, and open the next stage when
     this one is passed (one played below the furthest reached opens nothing). */
  function finish(state, index, today) {
    const s = stages[index];
    state.lessons[s.id] = (state.lessons[s.id] || 0) + 1;
    if (state.day !== today) {
      state.day = today;
      state.passedToday = 0;
    }
    const opens = index === state.stage && index < stages.length - 1 && state.passedToday < CONSTANTS.DAILY && passed(state, index);
    if (opens) {
      state.stage = index + 1;
      state.passedToday += 1;
    }
    return opens;
  }

  function saw(state, clip) {
    if (!state.seen.includes(clip)) state.seen.push(clip);
  }

  /* A parent's mark on a word read alone: 'ok' or 'help'. Kept for the
     parent, never a hard stop (the father, 2026-11-30). */
  function mark(state, clip, how) {
    state.read[clip] = how;
  }

  return { CONSTANTS, stages, allWords, byClip, features, tile, check, fresh, solid, need, record, passed, readable, lesson, finish, saw, mark };
})();
if (typeof module !== 'undefined') module.exports = pathEngine;
