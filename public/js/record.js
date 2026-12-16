/* The parents' recording tool. Ported from the IQRA app's intake page: the
   microphone is captured raw (no echo cancellation, noise suppression or
   automatic gain, which cannot be undone later), through an AudioWorklet, and
   written as 16-bit mono WAV. From IQRA's intake too: the meter with the
   loudest point held, a take player that pauses and stops, the keys R,
   Space, N and P, the level advice, the warning when the microphone changes,
   and the takes kept on the computer (IndexedDB) with the folder remembered.
   The room check is this site's own: three seconds of silence, measured and
   not saved (IQRA records its room tone as a file for later analysis, which
   this site has no use for). */
const $ = (id) => document.getElementById(id);

/* Every clip the site plays, by file name. Quran text comes from the surah
   file; the rest is the parents' own wording. A prompt the child hears in
   either dialect has two cards: <name> is Fusha and <name>-masri is
   Egyptian. Since 2026-11-26 the Egyptian text is shown to the child,
   exactly as written on its card, whenever its recording plays (the father's
   rule; tools/list-egyptian.js copies the cards to public/egyptian.json), so
   it is recorded as written, or the card is changed first. */
const COUNT_FUSHA = ['وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة'];
const COUNT_MASRI = ['واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة', 'عشرة'];
const HOURS_FUSHA = [
  'السَّاعَةُ الْوَاحِدَةُ', 'السَّاعَةُ الثَّانِيَةُ', 'السَّاعَةُ الثَّالِثَةُ', 'السَّاعَةُ الرَّابِعَةُ',
  'السَّاعَةُ الْخَامِسَةُ', 'السَّاعَةُ السَّادِسَةُ', 'السَّاعَةُ السَّابِعَةُ', 'السَّاعَةُ الثَّامِنَةُ',
  'السَّاعَةُ التَّاسِعَةُ', 'السَّاعَةُ الْعَاشِرَةُ', 'السَّاعَةُ الْحَادِيَةَ عَشْرَةَ', 'السَّاعَةُ الثَّانِيَةَ عَشْرَةَ',
];
const HOURS_MASRI = [
  'الساعة واحدة', 'الساعة اتنين', 'الساعة تلاتة', 'الساعة أربعة', 'الساعة خمسة', 'الساعة ستة',
  'الساعة سبعة', 'الساعة تمانية', 'الساعة تسعة', 'الساعة عشرة', 'الساعة حداشر', 'الساعة اتناشر',
];
/* أَيْنَ؟: every sentence, word and question of where-words.js, which
   record.html loads first, in Fusha and in Egyptian. */
function whereSlots() {
  const W = window.WHERE_WORDS;
  if (!W) return [];
  const group = 'Arabic: أَيْنَ؟';
  const pair = (file, text, masri, note) => [
    { group, file, text, note: `${note} (Fusha)` },
    { group, file: `${file}-masri`, text: masri, note: `${note} (Egyptian: shown and said exactly as written here)` },
  ];
  return [
    ...W.sentences.flatMap((s) => pair(W.clip.sentence(s), W.say(s, false), W.say(s, true), `Sentence: ${s.join(' ')}`)),
    ...Object.entries(W.words).flatMap(([key, w]) => pair(W.clip.word(key), w.text, w.masri, `The word alone, said when he taps it (${key})`)),
    ...Object.entries(W.things).flatMap(([key, t]) => pair(W.clip.ask(key), `${W.where.text} ${t.text}؟`, `${W.where.masri} ${t.masri}؟`, `Question: where is the ${key}?`)),
    ...pair(W.clip.which, W.asks.which.text, W.asks.which.masri, 'Question: which picture?'),
    ...pair(W.clip.put, W.asks.put.text, W.asks.put.masri, 'Question: listen and move it'),
  ];
}
/* اِجْمَعْ وَعُدَّ: every round's sentence in collect-words.js, which record.html
   loads first, in Fusha and in Egyptian. A sentence asked in two rounds has
   one card. */
function collectSlots() {
  const C = window.COLLECT_WORDS;
  if (!C) return [];
  const group = 'Thinking: اِجْمَعْ وَعُدَّ';
  const what = { train: 'Load the train', count: 'How many? (night sky)', catch: 'Catch the bubbles', build: 'Build the picture', compare: 'Which are more (or fewer)? (night sky)' };
  const seen = new Set();
  return C.rounds.filter((r) => !seen.has(r.clip) && seen.add(r.clip)).flatMap((r) => {
    const note = `Round ${r.index + 1} of ${C.rounds.length}. ${what[r.kind]}`;
    return [
      { group, file: r.clip, text: r.text, note: `${note} (Fusha)` },
      { group, file: `${r.clip}-masri`, text: r.masri, note: `${note} (Egyptian: shown and said exactly as written here)` },
    ];
  });
}
/* The reading game's build and trace steps: their two prompts, and every
   letter sound the six words' pieces say (word-pieces.js names them), which
   record.html loads first. Fusha only: the reading game has no Egyptian. */
/* How to say a letter sound (snd-*), for its card. */
function soundHow(clip, word) {
  const as = word ? ` (as in ${word})` : '';
  const tail = clip.split('-').pop();
  if (clip === 'snd-tam-0') return `ة at the end of a word that stands alone, said as a soft h${as}`;
  if (clip === 'snd-hamza-aa') return `آ: the hamza and a long a together${as}`;
  if (/^sh/.test(tail)) return `The letter doubled (shadda), with ${tail === 'sh0' ? 'no vowel after it' : 'its vowel'}${as}: the letter held a moment`;
  if (tail === '0') return `The letter with no vowel after it, as a word ends when it stands alone or as a sukoon reads${as}: just its sound, short`;
  if (tail === 'aa' || tail === 'ii' || tail === 'uu') return `The letter with its long vowel${as}: the two together, held`;
  if (tail === 'ay' || tail === 'aw') return `The letter with the ${tail === 'ay' ? 'y' : 'w'} that follows it${as}`;
  return `The letter with its vowel${as}: just this sound, short and clear`;
}

function readingSlots() {
  if (typeof wordPieces === 'undefined' || typeof READING_WORDS === 'undefined') return [];
  const group = 'Reading game: build and trace';
  const how = (s) => soundHow(s.clip, s.word);
  return [
    { group, file: 'build-word', text: 'رَكِّبِ الْكَلِمَةَ', note: 'Build step: put the word together from its pieces. Said with the first word (Fusha)' },
    { group, file: 'trace-word', text: 'اُكْتُبِ الْكَلِمَةَ', note: 'Write step: write the word (with a finger or a stylus). Said with the first word (Fusha)' },
    ...wordPieces.sounds(READING_WORDS.map((w) => w.word)).map((s) => ({ group, file: s.clip, text: s.text, note: `A letter sound, said as each piece lands and as each letter is written. ${how(s)}` })),
  ];
}
/* The reading path (path-words.js, which record.html loads first): its
   three prompts, then stage by stage the words not recorded for another
   game and every letter sound not on an earlier card. Fusha only. */
function pathSlots() {
  if (typeof wordPieces === 'undefined' || typeof PATH_STAGES === 'undefined') return [];
  const group = 'Reading path: prompts';
  const out = [
    { group, file: 'path-meet', text: 'اِسْمَعْ وَرَدِّدْ', note: 'The new sounds of a stage: listen and say them after me (Fusha)' },
    { group, file: 'path-tap', text: 'اِضْغَطْ عَلَى مَا تَسْمَعُ', note: 'A sound or a word is said: tap the one you hear (Fusha)' },
    { group, file: 'path-blend', text: 'اِسْحَبِ الدَّائِرَةَ تَحْتَ الْكَلِمَةِ', note: 'Draw the circle under the word, from right to left: each piece is said as it passes (Fusha)' },
  ];
  const seen = new Set(readingSlots().map((x) => x.file));
  const tile = (text) => { const list = wordPieces.pieces(text); const last = list[list.length - 1]; return { clip: last.clip, said: last.said }; };
  PATH_STAGES.forEach((stage, n) => {
    const g = `Reading path ${n + 1}: ${stage.sign}`;
    for (const [clip, word] of stage.words) {
      if (seen.has(clip) || !clip.startsWith('w-')) continue;
      seen.add(clip);
      out.push({ group: g, file: clip, text: word, note: 'A word of the reading path, said as a word that stands alone (its last letter with no vowel, except a long one)' });
    }
    const sounds = [];
    for (const [, word] of stage.words) for (const p of wordPieces.pieces(word)) sounds.push({ clip: p.clip, said: p.said, word });
    for (const t of [...stage.meet, ...stage.drill.flat()]) if (!stage.words.some(([c]) => c === t)) sounds.push({ ...tile(t), word: '' });
    for (const s of sounds) {
      if (seen.has(s.clip)) continue;
      seen.add(s.clip);
      out.push({ group: g, file: s.clip, text: s.said, note: `A letter sound. ${soundHow(s.clip, s.word)}` });
    }
  });
  return out;
}

/* The sounds door (sounds-words.js): each sound's name, the games' lines and
   the places of أَيْنَ نَسْمَعُهُ؟ that are not said already. Fusha only. */
function soundsSlots() {
  if (typeof SOUNDS === 'undefined') return [];
  const out = [];
  SOUND_LEVELS.forEach((list, i) => {
    for (const s of list) out.push({ group: `Sounds door: level ${i + 1}`, file: soundName(s.id), text: s.name, note: `The name of the sound (${s.id}), shown and said after the child picks its picture (Fusha)` });
  });
  const lines = {
    what: 'The question of the first part of a level: a sound plays, which picture is it? (Fusha)',
    pick: 'Before the second part of a level: listen to the name and choose the picture (Fusha)',
    review: 'The revision at the end of a level: go over the sounds (Fusha)',
    where: 'The game where each sound goes to its place: where do we hear it? (Fusha)',
    find: 'The scene game: find what makes the sound (Fusha)',
  };
  for (const [key, line] of Object.entries(SOUND_LINES)) out.push({ group: 'Sounds door: lines', file: line.clip, text: line.name, note: lines[key] });
  for (const place of Object.values(SOUND_PLACES)) {
    if (place.clip === 'place-masjid' || place.clip === 'place-home') continue; // said already by the driving game and the qibla
    out.push({ group: 'Sounds door: places', file: place.clip, text: place.name, note: 'A place in أَيْنَ نَسْمَعُهُ؟, said when a sound is put there (Fusha)' });
  }
  return out;
}

/* التَّرْتِيبُ, on the door الْوَقْتُ وَالزَّمَنُ (time-words.js): each step of each
   sequence that is not said already by another game, in Fusha and, unless the
   sequence is Fusha only, in Egyptian; and the game's line. Claude's wording,
   which the father let stand (docs/time-plan.md). */
function timeSlots() {
  if (typeof TIME_SEQUENCES === 'undefined') return [];
  const out = [];
  for (const s of TIME_SEQUENCES) {
    const group = `Ordering (التَّرْتِيبُ): level ${s.level}`;
    s.steps.forEach((step, i) => {
      if (!step.clip.startsWith('order-')) return; // said already, by the salah door or a game
      const where = `${s.title}, picture ${i + 1} of ${s.steps.length}, said as the child puts it in its place`;
      out.push({ group, file: step.clip, text: step.text, note: `${where} (Fusha)` });
      if (step.masri && !s.fusha) out.push({ group, file: `${step.clip}-masri`, text: step.masri, note: `${where} (Egyptian: shown and said exactly as written here)` });
    });
  }
  // The titles over the rounds, each once (the three prayer sequences share theirs).
  const topics = new Map();
  for (const s of TIME_SEQUENCES) {
    const t = topics.get(s.topic.clip) || { topic: s.topic, titles: [], egyptian: false };
    t.titles.push(s.title);
    if (!s.fusha && s.topic.masri) t.egyptian = true;
    topics.set(s.topic.clip, t);
  }
  for (const { topic, titles, egyptian } of topics.values()) {
    const where = `The title over the round, said as it opens: ${titles.join('; ')}`;
    out.push({ group: 'Ordering (التَّرْتِيبُ): titles', file: topic.clip, text: topic.text, note: `${where} (Fusha)` });
    if (egyptian) out.push({ group: 'Ordering (التَّرْتِيبُ): titles', file: `${topic.clip}-masri`, text: topic.masri, note: `${where} (Egyptian: shown and said exactly as written here)` });
  }
  const lines = {
    order: 'Said after the title at the first round of a level, and when the line is tapped: put the pictures in order',
  };
  for (const [key, line] of Object.entries(TIME_LINES)) {
    out.push({ group: 'Ordering (التَّرْتِيبُ): line', file: line.clip, text: line.text, note: `${lines[key]} (Fusha)` });
    out.push({ group: 'Ordering (التَّرْتِيبُ): line', file: `${line.clip}-masri`, text: line.masri, note: `${lines[key]} (Egyptian: shown and said exactly as written here)` });
  }
  return out;
}

/* طَيُّ الْوَرَقِ, the paper crafts on الْوَرْشَةُ (fold-models.js, with
   fold-engine.js): the line of the list, each craft's name, and every step's
   line, in Fusha and in Egyptian (the dialect rule). All Claude's drafts.
   PARKED (the father, 2026-12-13: "I don't like the paper craft activity.
   Park it for now"): record.html does not load the two files and the cards
   are not in the list; put both back when the activity returns. */
function foldSlots() {
  if (typeof foldModels === 'undefined') return [];
  const out = [];
  const group = 'Workshop: paper folding (طَيُّ الْوَرَقِ)';
  out.push({ group, file: 'fold-choose', text: 'اِخْتَرْ مَا تَصْنَعُ', note: 'The list of crafts: choose what you will make. Said when the list opens and when the line is tapped. A draft (Fusha)' });
  out.push({ group, file: 'fold-choose-masri', text: 'اختار هتعمل إيه', note: 'Choose what you will make (Egyptian: shown and said exactly as written here)' });
  const NAMES_MASRI = { card: 'كارت', house: 'بيت', fan: 'مروحة', tulip: 'توليب', sailboat: 'مركب بشراع', cat: 'قطة', cup: 'كوباية', whale: 'حوت', envelope: 'ظرف', hat: 'طاقية', plane: 'طيارة' };
  const seen = new Set();
  for (const craft of foldModels.CRAFTS) {
    out.push({ group, file: `fold-name-${craft.id}`, text: craft.name, note: `The craft's name, said when it opens and when it is finished. A draft (Fusha)` });
    out.push({ group, file: `fold-name-${craft.id}-masri`, text: NAMES_MASRI[craft.id], note: `The craft's name (Egyptian: shown and said exactly as written here)` });
    foldModels.build(craft).steps.forEach((st) => {
      if (seen.has(st.line)) return;
      seen.add(st.line);
      const what = st.adult ? 'The grown-up makes the square from letter paper' : `${craft.id}, a step`;
      out.push({ group, file: st.line, text: st.text, note: `${what}: said when the step opens and when the line is tapped. A draft (Fusha)` });
      out.push({ group, file: `${st.line}-masri`, text: st.masri, note: `${what} (Egyptian: shown and said exactly as written here)` });
    });
  }
  return out;
}

/* رِحْلَةُ سَلَمَةَ, the Arabic adventure (journey-data.js, which record.html loads
   first): its own lines; the letter cards of the places that are built, four
   lines a letter, the father's own words exactly as the page shows them; the
   words new to the site; and the letters spoken with each short vowel, which
   were brought over from the IQRA app. Fusha only. */
function journeySlots() {
  if (typeof JOURNEY_PLACES === 'undefined') return [];
  const out = [];
  for (const line of Object.values(JOURNEY_LINES)) {
    if (line.draft && !line.elsewhere) out.push({ group: 'Journey (رِحْلَةُ سَلَمَةَ): lines', file: line.clip, text: line.text, note: `${line.note}. A draft (Fusha only)` });
  }
  const vowel = { a: 'fatha', u: 'damma', i: 'kasra' };
  for (const place of JOURNEY_PLACES) {
    for (const stop of place.stops) {
      if (stop.kind !== 'card') continue;
      for (const letter of stop.letters) {
        const card = journeyCard(letter);
        const group = `Journey: letter cards, the ${place.id}`;
        out.push({ group, file: card.open.clip, text: card.open.line, note: `Card ${card.n}, ${card.title}: its opening line, your own words; the letter glows while it is said. Until it is recorded the page says the letter's name (Fusha only)` });
        for (const part of card.parts) {
          out.push({ group, file: part.clip, text: part.line, note: `Card ${card.n}, ${card.title}: the line of the ${vowel[part.vowel]}, your own words; its panel lights while it is said, and a tap on the panel says it again. Until it is recorded the page says ${part.sound} and then the word (Fusha only)` });
        }
      }
    }
  }
  for (const [word, w] of Object.entries(JOURNEY_WORDS)) {
    if (w.draft) out.push({ group: 'Journey: new words', file: w.clip, text: word, note: `A word new to the site, said as a word that stands alone (its last letter with no vowel). ${w.pic ? 'Its picture is a draft' : 'It names what comes to a place when a stop is finished, and has no picture card'}. Until it is recorded, a word he is asked to read is said by its letters' sounds, one after another, where those are recorded, and any other is shown and not said (Fusha only)` });
  }
  for (const place of JOURNEY_PLACES) {
    for (const stop of place.stops) {
      if (stop.kind !== 'card') continue;
      for (const letter of stop.letters) {
        for (const s of journeySounds(letter)) out.push({ group: 'Journey: letter sounds', file: s.clip, text: s.text, note: `The letter with its ${vowel[s.vowel]}, short and clear. Brought over from the IQRA app (lesson 21) on 2026-12-12 and made as loud as the letter names; a take recorded here replaces it` });
      }
    }
  }
  return out;
}
/* The sounds a word of the journey is sounded out by (a word slid, or a new word said by its pieces): the
   reading path's cards hold most of them already, and only those with no card anywhere get one here. */
function journeySoundSlots(taken) {
  if (typeof JOURNEY_PLACES === 'undefined' || typeof wordPieces === 'undefined') return [];
  const words = new Set();
  for (const place of JOURNEY_PLACES) for (const stop of place.stops) {
    for (const word of stop.slide || []) words.add(word);
    for (const word of [...(stop.reads || []), ...(stop.aloud || []), ...(stop.gates || []).map((g) => g.ask)]) if (JOURNEY_WORDS[word] && JOURNEY_WORDS[word].draft) words.add(word);
  }
  return wordPieces.sounds([...words]).filter((snd) => !taken.has(snd.clip)).map((snd) => ({
    group: 'Journey: letter sounds', file: snd.clip, text: snd.text,
    note: `A sound of the word ${snd.word}, said as the reading path's sounds are: short and clear, a long vowel held (as it sounds inside the word). He hears it as he slides under the word (Fusha only)`,
  }));
}

const STATIC_SLOTS = [
  { group: 'Reciter prompts', file: 'read-it', text: 'الْآنَ اقْرَأْهَا أَنْتَ', note: 'After an ayah: now you read it (Fusha)' },
  { group: 'Reciter prompts', file: 'read-it-masri', text: 'دلوقتي اقراها أنت', note: 'After an ayah: now you read it (Egyptian: shown and said exactly as written here)' },
  { group: 'Dialect switch', file: 'fusha', text: 'فُصْحَى', note: 'Said when the switch in the menu is set to Fusha' },
  { group: 'Dialect switch', file: 'masri', text: 'مِصْرِي', note: 'Said when the switch in the menu is set to Egyptian' },
  { group: 'Movement activity', file: 'jump', text: 'اقْفِزْ سَبْعَ مَرَّاتٍ!', note: 'Jump seven times (Fusha)' },
  { group: 'Movement activity', file: 'jump-masri', text: 'نط سبع مرات!', note: 'Jump seven times (Egyptian: shown and said exactly as written here)' },
  ...COUNT_FUSHA.flatMap((word, i) => [
    { group: 'Movement activity', file: `count-${i + 1}`, text: word, note: `Counting ${i + 1} (Fusha); the number games say it too, when a picture or a dot is counted` },
    { group: 'Movement activity', file: `count-${i + 1}-masri`, text: COUNT_MASRI[i], note: `Counting ${i + 1} (Egyptian: shown and said exactly as written here)` },
  ]),
  { group: 'Reading cards, unit 1', file: 'father', text: 'أَبْ', note: 'Unit 1 word' },
  { group: 'Reading cards, unit 1', file: 'mother', text: 'أُمّ', note: 'Unit 1 word' },
  { group: 'Reading cards, unit 1', file: 'brother', text: 'أَخْ', note: 'Unit 1 word' },
  { group: 'Reading cards, unit 1', file: 'alif-name', text: 'أَلِف', note: 'The letter name, as in "its name is alif"' },
  { group: 'Reading cards, unit 1', file: 'alif-sound', text: 'أَ', note: 'The letter sound, as in "and its sound is a"' },
  { group: 'Letter names', file: 'name-ba', text: 'بَاء', note: 'The name of ب. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-ta', text: 'تَاء', note: 'The name of ت. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-tha', text: 'ثَاء', note: 'The name of ث. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-jim', text: 'جِيم', note: 'The name of ج. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-hah', text: 'حَاء', note: 'The name of ح. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-khah', text: 'خَاء', note: 'The name of خ. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-dal', text: 'دَال', note: 'The name of د. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-dhal', text: 'ذَال', note: 'The name of ذ. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-ra', text: 'رَاء', note: 'The name of ر. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-zay', text: 'زَاي', note: 'The name of ز. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-sin', text: 'سِين', note: 'The name of س. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-shin', text: 'شِين', note: 'The name of ش. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-sad', text: 'صَاد', note: 'The name of ص. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-dad', text: 'ضَاد', note: 'The name of ض. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-tah', text: 'طَاء', note: 'The name of ط. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-zah', text: 'ظَاء', note: 'The name of ظ. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-ayn', text: 'عَيۡن', note: 'The name of ع. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-ghayn', text: 'غَيۡن', note: 'The name of غ. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-fa', text: 'فَاء', note: 'The name of ف. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-qaf', text: 'قَاف', note: 'The name of ق. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-kaf', text: 'كَاف', note: 'The name of ك. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-lam', text: 'لَام', note: 'The name of ل. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-mim', text: 'مِيم', note: 'The name of م. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-nun', text: 'نُون', note: 'The name of ن. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-heh', text: 'هَاء', note: 'The name of ه. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-waw', text: 'وَاو', note: 'The name of و. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-ya', text: 'يَاء', note: 'The name of ي. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letters shake hands', file: 'shake-who', text: 'أَيُّ حَرْفٍ هَذَا؟', note: 'Which letter is this: said once as the game begins, and when its line at the top is tapped. A draft (Fusha only)' },
  { group: 'Letters shake hands', file: 'shake-find', text: 'اِلْمِسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ', note: 'Where is the letter: said once as the game begins, before the letter\'s name, and when its line at the top is tapped. A draft (Fusha only)' },
  { group: 'Letter names', file: 'name-alif', text: 'أَلِف', note: 'The name of ا. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Letter names', file: 'name-hamza', text: 'هَمْزَة', note: 'The name of ء. Brought over from the IQRA kids alphabet on 2026-12-10 and made quieter to match; a take recorded here replaces it' },
  { group: 'Reading game', file: 'lion', text: 'أَسَد', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'rabbit', text: 'أَرْنَب', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'door', text: 'بَاب', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'house', text: 'بَيْت', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'mosque', text: 'مَسْجِد', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'kaaba', text: 'كَعْبَة', note: 'Reading game (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'read', text: 'اقرأ', note: 'Reading game prompt (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'match', text: 'اسحب كل صورة إلى كلمتها', note: 'Matching prompt (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Reading game', file: 'well-done', text: 'أحسنت', note: 'Praise, said with a sukoon on the ت; the games use it too (a phone recording, cut to WAV on 2026-11-26)' },
  { group: 'Block puzzle', file: 'mashaallah', text: 'مَا شَاءَ اللَّهُ', note: 'Praise for two lines or more at once, and for a cleared board (one line plays well-done)' },
  ...HOURS_FUSHA.flatMap((text, i) => [
    { group: 'Clock', file: `hour-${i + 1}`, text, note: `${i + 1} o'clock (Fusha)` },
    { group: 'Clock', file: `hour-${i + 1}-masri`, text: HOURS_MASRI[i], note: `${i + 1} o'clock (Egyptian: shown and said exactly as written here)` },
  ]),
  { group: 'Driving game', file: 'belt', text: 'اِرْبِطْ حِزَامَ الْأَمَانِ', note: 'Before every drive: fasten the seat belt (Fusha)' },
  { group: 'Driving game', file: 'belt-masri', text: 'اربط حزام الأمان', note: 'Fasten the seat belt (Egyptian: shown and said exactly as written here)' },
  { group: 'Driving game', file: 'place-masjid', text: 'الْمَسْجِدُ', note: 'Said on arriving at the masjid (Fusha)' },
  { group: 'Driving game', file: 'place-masjid-masri', text: 'المسجد', note: 'The masjid (Egyptian: shown and said exactly as written here)' },
  { group: 'Driving game', file: 'place-grandma', text: 'بَيْتُ جَدَّتِي', note: "Said on arriving at the grandmother's house (Fusha)" },
  { group: 'Driving game', file: 'place-grandma-masri', text: 'بيت أنَّه', note: "Grandmother's house (Egyptian: shown and said exactly as written here)" },
  { group: 'Driving game', file: 'place-oasis', text: 'الْوَاحَةُ', note: 'Said on arriving at the oasis, at the end of the ride that carries its name (Fusha)' },
  { group: 'Driving game', file: 'place-oasis-masri', text: 'الواحة', note: 'The oasis (Egyptian: shown and said exactly as written here)' },
  { group: 'Driving game', file: 'allahu-akbar', text: 'اللَّهُ أَكْبَرُ', note: 'Said going up a mountain on the ride to the oasis, and when the masjid is finished in the building game. One recording for both dialect settings' },
  { group: 'Takbeer!', file: 'takbeer', text: 'اللَّهُ أَكْبَرُ', note: 'Takbeer! An enthusiastic one, for the big moments on the letters ladder: the end of each stretch of the climb, and the top. Until it is recorded the ladder says allahu-akbar, the driving game\'s (Fusha only)' },
  { group: 'Driving game', file: 'subhanallah', text: 'سُبْحَانَ اللَّهِ', note: 'Said coming down a mountain on the ride to the oasis. One recording for both dialect settings' },
  { group: 'Driving game', file: 'alhamdulillah', text: 'الْحَمْدُ لِلَّهِ', note: 'Said on arriving, and when the car is finished in the car factory. One recording for both dialect settings' },
  { group: 'Building game', file: 'bismillah', text: 'بِسْمِ اللَّهِ', note: 'Said before the safety gear, in the building game and the car factory. One recording for both dialect settings' },
  { group: 'Building game', file: 'gear', text: 'اِلْبَسْ مُعَدَّاتِ السَّلَامَةِ', note: 'Before building: put on the safety gear (Fusha); the car factory uses it too' },
  { group: 'Building game', file: 'gear-masri', text: 'البس لبس الأمان', note: 'Put on the safety gear (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'start-right', text: 'اِبْدَأْ بِالْيَمِينِ', note: 'The gloves: start with the right hand (Fusha)' },
  { group: 'Building game', file: 'start-right-masri', text: 'ابدأ باليمين', note: 'Start with the right hand (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'dozer', text: 'الْجَرَّافَةُ', note: 'Said when the bulldozer drives in (Fusha)' },
  { group: 'Building game', file: 'dozer-masri', text: 'البلدوزر', note: 'The bulldozer (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'part-steel', text: 'حَدِيدُ التَّسْلِيحِ', note: 'Said when the workers carry the steel mesh into the pit (Fusha)' },
  { group: 'Building game', file: 'part-steel-masri', text: 'حديد التسليح', note: 'The reinforcing steel (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'pump', text: 'مِضَخَّةُ الْخَرَسَانَةِ', note: 'Said when the concrete pump drives in (Fusha)' },
  { group: 'Building game', file: 'pump-masri', text: 'مضخة الخرسانة', note: 'The concrete pump (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'mixer', text: 'خَلَّاطَةُ الْخَرَسَانَةِ', note: 'Said when the concrete mixer comes (Fusha)' },
  { group: 'Building game', file: 'mixer-masri', text: 'خلاطة الخرسانة', note: 'The concrete mixer (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'truck', text: 'الشَّاحِنَةُ', note: 'Said when the truck drives in with the stone (Fusha)' },
  { group: 'Building game', file: 'truck-masri', text: 'عربية النقل', note: 'The truck (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'forklift', text: 'الرَّافِعَةُ الشَّوْكِيَّةُ', note: 'Said when the forklift drives in (Fusha)' },
  { group: 'Building game', file: 'forklift-masri', text: 'الكلارك', note: 'The forklift (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'crane', text: 'الرَّافِعَةُ', note: 'Said when the crane starts work (Fusha)' },
  { group: 'Building game', file: 'crane-masri', text: 'الونش', note: 'The crane (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'tool-hammer', text: 'الْمِطْرَقَةُ', note: 'Said when the hammer is picked up (Fusha)' },
  { group: 'Building game', file: 'tool-hammer-masri', text: 'الشاكوش', note: 'The hammer (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'tool-screwdriver', text: 'الْمِفَكُّ', note: 'Said when the screwdriver is picked up. One recording for both dialect settings' },
  { group: 'Building game', file: 'tool-drill', text: 'الْمِثْقَابُ', note: 'Said when the drill is picked up (Fusha)' },
  { group: 'Building game', file: 'tool-drill-masri', text: 'الشنيور', note: 'The drill (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'part-foundation', text: 'الْأَسَاسُ', note: 'Said when the poured concrete has set and the foundation is laid. One recording for both dialect settings' },
  { group: 'Building game', file: 'part-walls', text: 'الْجُدْرَانُ', note: 'Said when the walls are up (Fusha)' },
  { group: 'Building game', file: 'part-walls-masri', text: 'الحيطان', note: 'The walls (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'part-door', text: 'الْبَابُ', note: 'Said when the door is fixed in place. One recording for both dialect settings' },
  { group: 'Building game', file: 'part-minaret', text: 'الْمِئْذَنَةُ', note: 'Said when the minaret is finished (Fusha)' },
  { group: 'Building game', file: 'part-minaret-masri', text: 'المدنة', note: 'The minaret (Egyptian: shown and said exactly as written here)' },
  { group: 'Building game', file: 'part-dome', text: 'الْقُبَّةُ', note: 'Said when the dome is set on the masjid. One recording for both dialect settings' },
  { group: 'Car factory', file: 'car-chassis', text: 'الْهَيْكَلُ', note: 'Said when the chassis rides in (Fusha)' },
  { group: 'Car factory', file: 'car-chassis-masri', text: 'الشاسيه', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-engine', text: 'الْمُحَرِّكُ', note: 'Said when the engine comes on its dolly (Fusha)' },
  { group: 'Car factory', file: 'car-engine-masri', text: 'الموتور', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-seats', text: 'الْمَقَاعِدُ', note: 'Said when the seats come on their cart (Fusha)' },
  { group: 'Car factory', file: 'car-seats-masri', text: 'الكراسي', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-paint', text: 'الطِّلَاءُ', note: 'Said when the paint booth opens (Fusha)' },
  { group: 'Car factory', file: 'car-paint-masri', text: 'الدهان', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-body', text: 'جِسْمُ السَّيَّارَةِ', note: 'Said when the painted body comes in on the hoist (Fusha)' },
  { group: 'Car factory', file: 'car-body-masri', text: 'جسم العربية', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-doors', text: 'الْأَبْوَابُ', note: 'Said when the doors come on their rack (Fusha)' },
  { group: 'Car factory', file: 'car-doors-masri', text: 'البيبان', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-wheels', text: 'الْعَجَلَاتُ', note: 'Said when the wheels come on their cart (Fusha)' },
  { group: 'Car factory', file: 'car-wheels-masri', text: 'العجل', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'tool-wrench', text: 'مِفْتَاحُ الْعَجَلَاتِ', note: 'Said when the wheel wrench is picked up (Fusha)' },
  { group: 'Car factory', file: 'tool-wrench-masri', text: 'مفتاح العجل', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Car factory', file: 'car-lights', text: 'الْمَصَابِيحُ', note: 'Said when the headlights come on their cart (Fusha)' },
  { group: 'Car factory', file: 'car-lights-masri', text: 'الفوانيس', note: 'The same, Egyptian: shown and said exactly as written here' },
  { group: 'Mazes', file: 'maze-draw', text: 'اِرْسُمْ خَطًّا مِنَ الْبِدَايَةِ إِلَى النِّهَايَةِ', note: 'Said when a maze without a picture opens (Fusha)' },
  { group: 'Mazes', file: 'maze-draw-masri', text: 'ارسم خط من البداية للنهاية', note: 'Draw a line from the start to the end (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-find', text: 'اِتَّبِعِ الطَّرِيقَ وَاكْتَشِفِ الرَّسْمَ الْمَخْفِيَّ', note: 'Said when a maze with a hidden picture opens (Fusha)' },
  { group: 'Mazes', file: 'maze-find-masri', text: 'امشي مع الطريق واكتشف الرسمة المستخبية', note: 'Follow the way and find the hidden picture (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-what', text: 'مَاذَا رَسَمْتَ؟', note: 'Asked at the end of a picture maze, before its picture comes clear (Fusha)' },
  { group: 'Mazes', file: 'maze-what-masri', text: 'رسمت إيه؟', note: 'What did you draw? (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-icecream', text: 'مُثَلَّجَات', note: 'The hidden picture of maze 3 (Fusha)' },
  { group: 'Mazes', file: 'maze-icecream-masri', text: 'آيس كريم', note: 'Ice cream (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-apple', text: 'تُفَّاحَة', note: 'The hidden picture of maze 4. One recording for both dialect settings' },
  { group: 'Mazes', file: 'maze-lantern', text: 'فَانُوس', note: 'The hidden picture of maze 5. One recording for both dialect settings' },
  { group: 'Mazes', file: 'maze-crescent', text: 'هِلَال', note: 'The hidden picture of maze 6. One recording for both dialect settings. Maze 7 says the reading game\'s mosque' },
  { group: 'Obstacle course', file: 'masjid-dua', text: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', note: "The du'a for entering the masjid (Sahih Muslim 713), at the end of the walk to the masjid. One recording for both dialect settings" },
  { group: 'Mazes', file: 'maze-help-car', text: 'سَاعِدِ السَّيَّارَةَ لِتَصِلَ إِلَى الْبَيْتِ', note: 'Said when the maze with the car and the house opens (Fusha)' },
  { group: 'Mazes', file: 'maze-help-car-masri', text: 'ساعد العربية توصل البيت', note: 'Help the car reach the house (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-help-plane', text: 'سَاعِدِ الطَّائِرَةَ لِتَصِلَ إِلَى السَّحَابَةِ', note: 'Said when the maze with the airplane and the cloud opens (Fusha)' },
  { group: 'Mazes', file: 'maze-help-plane-masri', text: 'ساعد الطيارة توصل للسحابة', note: 'Help the airplane reach the cloud (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-help-bus', text: 'سَاعِدِ الْحَافِلَةَ لِتَصِلَ إِلَى الْمَسْجِدِ', note: 'Said when the maze with the bus and the masjid opens (Fusha)' },
  { group: 'Mazes', file: 'maze-help-bus-masri', text: 'ساعد الأتوبيس يوصل المسجد', note: 'Help the bus reach the masjid (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-help-bike', text: 'سَاعِدِ الدَّرَّاجَةَ لِتَصِلَ إِلَى الشَّجَرَةِ', note: 'Said when the maze with the bicycle and the tree opens (Fusha)' },
  { group: 'Mazes', file: 'maze-help-bike-masri', text: 'ساعد العجلة توصل للشجرة', note: 'Help the bicycle reach the tree (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-help-balloon', text: 'سَاعِدِ الْبَالُونَ لِيَصِلَ إِلَى الشَّمْسِ', note: 'Said when the maze with the balloon and the sun opens (Fusha)' },
  { group: 'Mazes', file: 'maze-help-balloon-masri', text: 'ساعد البالونة توصل للشمس', note: 'Help the balloon reach the sun (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-tree', text: 'شَجَرَة', note: 'A hidden picture from the books: a tree. One recording for both dialect settings. (The hidden house says the reading game\'s house)' },
  { group: 'Mazes', file: 'maze-plane', text: 'طَائِرَة', note: 'A hidden picture from the books: an airplane seen from above (Fusha)' },
  { group: 'Mazes', file: 'maze-plane-masri', text: 'طيارة', note: 'Airplane (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-boat', text: 'قَارِب', note: 'A hidden picture from the books: a sailboat (Fusha)' },
  { group: 'Mazes', file: 'maze-boat-masri', text: 'مركب', note: 'Boat (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-car', text: 'سَيَّارَة', note: 'A hidden picture from the books: a car seen from the side, its roof on top and its two wheels below. Confirm the reading before recording (Fusha)' },
  { group: 'Mazes', file: 'maze-car-masri', text: 'عربية', note: 'Car (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-umbrella', text: 'مِظَلَّة', note: 'A hidden picture from the books: an umbrella (Fusha)' },
  { group: 'Mazes', file: 'maze-umbrella-masri', text: 'شمسية', note: 'Umbrella (Egyptian: shown and said exactly as written here)' },
  { group: 'Mazes', file: 'maze-cup', text: 'كُوب', note: 'A hidden picture from the books: a mug with a handle (Fusha)' },
  { group: 'Mazes', file: 'maze-cup-masri', text: 'كوباية', note: 'Cup (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-count', text: 'عُدَّ، ثُمَّ اضْغَطْ عَلَى الْعَدَدِ', note: 'Counting game: count, then press the number (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-count-masri', text: 'عِد، وبعدين دوس على العدد', note: 'Count, then press the number (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-color-count', text: 'لَوِّنْ بِعَدَدِ الرَّقْمِ', note: 'Color as many shapes as the number says (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-color-count-masri', text: 'لوِّن على قد الرقم', note: 'Color as many as the number (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-match-number', text: 'صِلْ كُلَّ مَجْمُوعَةٍ بِعَدَدِهَا', note: 'Join each group to its number (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-match-number-masri', text: 'وصَّل كل مجموعة بعددها', note: 'Join each group to its number (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-dots', text: 'صِلِ النِّقَاطَ بِالتَّرْتِيبِ', note: 'Join the dots in order (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-dots-masri', text: 'وصَّل النقط بالترتيب', note: 'Join the dots in order (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-more', text: 'اِضْغَطْ عَلَى الْأَكْثَرِ', note: 'Press the box that holds more (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-more-masri', text: 'دوس على الأكتر', note: 'Press the one with more (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-bigger', text: 'اِضْغَطْ عَلَى الْأَكْبَرِ', note: 'Press the biggest (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-bigger-masri', text: 'دوس على الأكبر', note: 'Press the biggest (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-smaller', text: 'اِضْغَطْ عَلَى الْأَصْغَرِ', note: 'Press the smallest (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-smaller-masri', text: 'دوس على الأصغر', note: 'Press the smallest (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-missing', text: 'مَا الْعَدَدُ النَّاقِصُ؟', note: 'Which number is missing? (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-missing-masri', text: 'إيه العدد الناقص؟', note: 'Which number is missing? (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-shapes', text: 'لَوِّنِ الْأَشْكَالَ كَمَا فِي الْمِثَالِ', note: 'Color the shapes as in the example (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-shapes-masri', text: 'لوِّن الأشكال زي المثال', note: 'Color the shapes like the example (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-add', text: 'عُدَّ الْكُلَّ، ثُمَّ اضْغَطْ عَلَى الْجَوَابِ', note: 'Adding with pictures: count them all, then press the answer (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-add-masri', text: 'عِد الكل، وبعدين دوس على الإجابة', note: 'Count them all, then press the answer (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-color-number', text: 'لَوِّنْ كُلَّ رَقْمٍ بِلَوْنِهِ', note: 'Color each number with its color (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-color-number-masri', text: 'لوِّن كل رقم بلونه', note: 'Color each number with its color (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'color-red', text: 'أَحْمَر', note: 'Said when the red crayon is taken. One recording for both dialect settings' },
  { group: 'Numbers and thinking games', file: 'color-yellow', text: 'أَصْفَر', note: 'Said when the yellow crayon is taken. One recording for both dialect settings' },
  { group: 'Numbers and thinking games', file: 'color-blue', text: 'أَزْرَق', note: 'Said when the blue crayon is taken. One recording for both dialect settings' },
  { group: 'Numbers and thinking games', file: 'color-green', text: 'أَخْضَر', note: 'Said when the green crayon is taken. One recording for both dialect settings' },
  { group: 'Numbers and thinking games', file: 'sheet-shadow', text: 'صِلْ كُلَّ صُورَةٍ بِظِلِّهَا', note: 'Join each picture to its shadow (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-shadow-masri', text: 'وصَّل كل صورة بضلها', note: 'Join each picture to its shadow (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-different', text: 'اِضْغَطْ عَلَى الْمُخْتَلِفِ', note: 'Press the one that does not belong (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-different-masri', text: 'دوس على المختلف', note: 'Press the different one (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-similar', text: 'اِضْغَطْ عَلَى الصُّورَتَيْنِ الْمُتَشَابِهَتَيْنِ', note: 'Press the two pictures that are the same (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-similar-masri', text: 'دوس على الصورتين اللي زي بعض', note: 'Press the two that are the same (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-next', text: 'مَاذَا يَأْتِي بَعْدُ؟', note: 'What comes next in the row? (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-next-masri', text: 'إيه اللي ييجي بعد كده؟', note: 'What comes next? (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-letter', text: 'لَوِّنْ كُلَّ حَرْفٍ مِثْلَ هَذَا', note: 'Color every letter like this one (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-letter-masri', text: 'لوِّن كل حرف زي ده', note: 'Color every letter like this one (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-differences', text: 'اِبْحَثْ عَنْ ثَلَاثَةِ اخْتِلَافَاتٍ', note: 'Find three differences; the screen shows the number as a digit (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-differences-masri', text: 'دوَّر على تلات اختلافات', note: 'Find three differences (Egyptian: shown and said exactly as written here)' },
  { group: 'Numbers and thinking games', file: 'sheet-complete', text: 'أَكْمِلِ الرَّسْمَ', note: 'Finish the drawing (Fusha)' },
  { group: 'Numbers and thinking games', file: 'sheet-complete-masri', text: 'كمِّل الرسمة', note: 'Finish the drawing (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-turn', text: 'أَدِرِ الْمِرْآةَ لِيَصِلَ الضَّوْءُ إِلَى الْفَانُوسِ', note: 'Turn the mirror so the light reaches the lantern (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-turn-masri', text: 'لِف المراية عشان النور يوصل للفانوس', note: 'Turn the mirror so the light reaches the lantern (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-flower', text: 'أَوْصِلِ الضَّوْءَ إِلَى الزَّهْرَةِ', note: 'Bring the light to the flower (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-flower-masri', text: 'وصَّل النور للوردة', note: 'Bring the light to the flower (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-panel', text: 'أَوْصِلِ الضَّوْءَ إِلَى اللَّوْحِ الشَّمْسِيِّ', note: 'Bring the light to the solar panel (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-panel-masri', text: 'وصَّل النور للوح الشمسي', note: 'Bring the light to the solar panel (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-crystal', text: 'أَوْصِلِ الضَّوْءَ إِلَى الْبِلَّوْرَةِ', note: 'Bring the light to the crystal (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-crystal-masri', text: 'وصَّل النور للبلورة', note: 'Bring the light to the crystal (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-mirrors', text: 'الضَّوْءُ يَنْعَكِسُ مِنْ مِرْآةٍ إِلَى مِرْآةٍ', note: 'Light bounces from mirror to mirror (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-mirrors-masri', text: 'النور بينعكس من مراية لمراية', note: 'Light bounces from mirror to mirror (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-slide', text: 'حَرِّكِ الْمِرْآةَ وَأَدِرْهَا', note: 'Move the mirror and turn it (Fusha)' },
  { group: 'Lab: light and mirrors', file: 'light-slide-masri', text: 'حرَّك المراية ولِفَّها', note: 'Move the mirror and turn it (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: light and mirrors', file: 'light-reflection', text: 'اِنْعِكَاسٌ', note: 'The word "reflection", said once when the first target lights. One recording for both dialect settings' },
  { group: 'Lab: the balance', file: 'balance-line', text: 'اِجْعَلِ الْكِفَّتَيْنِ مُتَسَاوِيَتَيْنِ', note: 'The balance: make the two pans equal. The one instruction of every level, said when the game opens and when the line is tapped (Fusha)' },
  { group: 'Lab: the balance', file: 'balance-line-masri', text: 'خلّي الكفتين متساويين', note: 'Make the two pans equal (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: the balance', file: 'balance-equal', text: 'تَسَاوَتِ الْكِفَّتَانِ', note: 'The two pans are equal: said when the beam comes level (Fusha)' },
  { group: 'Lab: the balance', file: 'balance-equal-masri', text: 'الكفتين اتساووا', note: 'The two pans are equal (Egyptian: shown and said exactly as written here)' },
  { group: 'Lab: load the boat', file: 'boat-line', text: 'حَمِّلِ الصَّنَادِيقَ كُلَّهَا', note: 'Load the boat: load all the crates. The one instruction of every level, said when the game opens and when the line is tapped (Fusha)' },
  { group: 'Lab: load the boat', file: 'boat-line-masri', text: 'حمّل كل الصناديق', note: 'Load all the crates (Egyptian: shown and said exactly as written here)' },
  { group: 'Archery', file: 'archery-pull', text: 'اِسْحَبِ السَّهْمَ ثُمَّ أَطْلِقْهُ', note: 'Pull the arrow, then let it go (Fusha)' },
  { group: 'Archery', file: 'archery-pull-masri', text: 'اسحب السهم بعدين سيبه', note: 'Pull the arrow and let it go (Egyptian: shown and said exactly as written here)' },
  { group: 'Archery', file: 'archery-aim', text: 'صَوِّبْ نَحْوَ الْهَدَفِ', note: 'Aim at the target (Fusha)' },
  { group: 'Archery', file: 'archery-aim-masri', text: 'نشِّن على الهدف', note: 'Aim at the target (Egyptian: shown and said exactly as written here)' },
  { group: 'Archery', file: 'archery-wait', text: 'اِنْتَظِرِ اللَّحْظَةَ الْمُنَاسِبَةَ', note: 'The swinging sandbag: wait for the right moment (Fusha)' },
  { group: 'Archery', file: 'archery-wait-masri', text: 'استنى اللحظة المناسبة', note: 'Wait for the right moment (Egyptian: shown and said exactly as written here)' },
  { group: 'Archery', file: 'archery-pots', text: 'أَصِبِ الْجِرَارَ الثَّلَاثَ', note: 'Hit the three clay pots (Fusha)' },
  { group: 'Archery', file: 'archery-pots-masri', text: 'اضرب التلات قلل', note: 'Hit the three pots (Egyptian: shown and said exactly as written here)' },
  { group: 'Archery', file: 'archery-place', text: 'اِخْتَرْ مَكَانَ الْوُقُوفِ', note: 'Choose where to stand (Fusha)' },
  { group: 'Archery', file: 'archery-place-masri', text: 'اختار مكان الوقوف', note: 'Choose where to stand (Egyptian: shown and said exactly as written here)' },
  { group: 'Salah: wudu', file: 'wudu-hands', text: 'أَغْسِلُ كَفَّيَّ', note: 'Wudu, station 2 (three times). One recording for both dialect settings. Station 1 says bismillah, whose card is under Building game' },
  { group: 'Salah: wudu', file: 'wudu-mouth', text: 'أَتَمَضْمَضُ', note: 'Wudu, station 3 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-nose', text: 'أَسْتَنْشِقُ', note: 'Wudu, station 4 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-face', text: 'أَغْسِلُ وَجْهِي', note: 'Wudu, station 5 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-arm-right', text: 'أَغْسِلُ يَدِيَ الْيُمْنَى إِلَى الْمِرْفَقِ', note: 'Wudu, station 6 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-arm-left', text: 'أَغْسِلُ يَدِيَ الْيُسْرَى إِلَى الْمِرْفَقِ', note: 'Wudu, station 7 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-head', text: 'أَمْسَحُ رَأْسِي', note: 'Wudu, station 8 (once). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-ears', text: 'أَمْسَحُ أُذُنَيَّ', note: 'Wudu, station 9 (once). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-foot-right', text: 'أَغْسِلُ رِجْلِيَ الْيُمْنَى إِلَى الْكَعْبَيْنِ', note: 'Wudu, station 10 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'wudu-foot-left', text: 'أَغْسِلُ رِجْلِيَ الْيُسْرَى إِلَى الْكَعْبَيْنِ', note: 'Wudu, station 11 (three times). One recording for both dialect settings' },
  { group: 'Salah: wudu', file: 'whats-next', text: 'مَاذَا بَعْدُ؟', note: 'The question of the "what comes next" quiz in wudu, the prayer and the five prayers. The salah door is Fusha only' },
  { group: 'Salah: the prayer', file: 'station-takbir', text: 'تَكْبِيرَةُ الْإِحْرَامِ', note: 'A station\'s name, said when its label is tapped and in the quiz. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-qiyam', text: 'الْقِيَامُ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-ruku', text: 'الرُّكُوعُ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-itidal', text: 'الرَّفْعُ مِنَ الرُّكُوعِ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-sujud', text: 'السُّجُودُ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-julus', text: 'الْجُلُوسُ بَيْنَ السَّجْدَتَيْنِ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-tashahhud', text: 'التَّشَهُّدُ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'station-salam', text: 'التَّسْلِيمُ', note: 'A station\'s name. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'rakah-1', text: 'الرَّكْعَةُ الْأُولَى', note: 'The first rakah: said when it begins, in the prayer and in its quiz. One recording for both dialect settings' },
  { group: 'Salah: the prayer', file: 'rakah-2', text: 'الرَّكْعَةُ الثَّانِيَةُ', note: 'The second rakah: said when it begins. One recording for both dialect settings' },
  { group: 'Salah: the qibla', file: 'qibla-kaaba', text: 'اِتَّجِهْ نَحْوَ الْكَعْبَةِ', note: 'In Makkah: face the Kaaba (Fusha)' },
  { group: 'Salah: the qibla', file: 'qibla-mihrab', text: 'اِتَّجِهْ نَحْوَ الْمِحْرَابِ', note: 'In the masjid: face the mihrab (Fusha)' },
  { group: 'Salah: the qibla', file: 'qibla-sign', text: 'اِتَّجِهْ نَحْوَ الْقِبْلَةِ', note: 'At home: face the way the qibla arrow points (Fusha)' },
  { group: 'Salah: the qibla', file: 'place-makkah', text: 'مَكَّةُ الْمُكَرَّمَةُ', note: 'Said when the first place opens. One recording for both dialect settings. (The masjid says the driving game\'s place-masjid)' },
  { group: 'Salah: the qibla', file: 'place-home', text: 'الْبَيْتُ', note: 'Said when the third place opens. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'prayer-fajr', text: 'صَلَاةُ الْفَجْرِ', note: 'A prayer\'s name. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'prayer-dhuhr', text: 'صَلَاةُ الظُّهْرِ', note: 'A prayer\'s name. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'prayer-asr', text: 'صَلَاةُ الْعَصْرِ', note: 'A prayer\'s name. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'prayer-maghrib', text: 'صَلَاةُ الْمَغْرِبِ', note: 'A prayer\'s name. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'prayer-isha', text: 'صَلَاةُ الْعِشَاءِ', note: 'A prayer\'s name. One recording for both dialect settings' },
  { group: 'Salah: the five prayers', file: 'time-fajr', text: 'قَبْلَ شُرُوقِ الشَّمْسِ', note: 'When Fajr is prayed: before sunrise (Fusha)' },
  { group: 'Salah: the five prayers', file: 'time-dhuhr', text: 'فِي وَسَطِ النَّهَارِ', note: 'When Dhuhr is prayed: in the middle of the day (Fusha)' },
  { group: 'Salah: the five prayers', file: 'time-asr', text: 'بَعْدَ الظُّهْرِ', note: 'When Asr is prayed: in the afternoon (Fusha)' },
  { group: 'Salah: the five prayers', file: 'time-maghrib', text: 'عِنْدَ غُرُوبِ الشَّمْسِ', note: 'When Maghrib is prayed: at sunset (Fusha)' },
  { group: 'Salah: the five prayers', file: 'time-isha', text: 'فِي اللَّيْلِ', note: 'When Isha is prayed: at night (Fusha)' },
  { group: 'Numbers: صِلْ كُلَّ رَقْمٍ', file: 'numbers-match', text: 'صِلْ كُلَّ رَقْمٍ بِالصُّورَةِ الْمُنَاسِبَةِ لَهُ', note: 'The name of the game, said at the start: join each number to its picture (Fusha)' },
  { group: 'Numbers: صِلْ كُلَّ رَقْمٍ', file: 'numbers-match-masri', text: 'وصّل كل رقم بالصورة المناسبة ليه', note: 'The name of the game: join each number to its picture (Egyptian: shown and said exactly as written here)' },
  ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((word, i) => (
    { group: 'Numbers: صِلْ كُلَّ رَقْمٍ', file: `en-${i + 1}`, text: word, note: `The 1 2 3 batch: the number ${i + 1} said in English (spoken only, never shown)` }
  )),
  ...readingSlots(),
  ...pathSlots(),
  ...whereSlots(),
  { group: 'Thinking: رَتِّبِ الدَّوَائِرَ', file: 'circles-line', text: 'رَتِّبِ الدَّوَائِرَ كَمَا فِي الصُّورَةِ', note: 'The color board, said when it opens and when the line is tapped: arrange the circles as in the picture (Fusha; the words the father gave)' },
  { group: 'Thinking: رَتِّبِ الدَّوَائِرَ', file: 'circles-line-masri', text: 'رتب الدوائر زي الصورة', note: 'Arrange the circles like the picture (Egyptian, the words the father gave: shown and said exactly as written here)' },
  ...collectSlots(),
  ...soundsSlots(),
  ...timeSlots(),
  /* The journey's 197 cards (journeySlots()) are off the page since 2026-12-14, when the father set the journey
     aside: the page is not to ask him to record for a draft. His letter script's cards come back with the game
     that uses them. */
  /* The game world's demo (world.html, behind the drafts door): what the river crossing says that the site has
     no recording for. All drafts, Fusha only, in the order they are heard. The texts are js/world-data.js's. */
  ...[
    ['world-drive', 'اِخْتَرْ أَيْنَ تَذْهَبُ السَّيَّارَةُ', 'The first instruction, when the car has rolled out of the gate: choose where the car goes'],
    ['world-story-1', 'فِي اللَّيْلِ هَبَّتْ عَاصِفَةٌ شَدِيدَةٌ.', 'The story, over the picture of the storm: narration, told as a story is told'],
    ['world-story-2', 'وَفِي الصَّبَاحِ كَانَ الْجِسْرُ مَكْسُورًا.', 'The story, over the broken bridge'],
    ['world-story-3', 'شَاحِنَةُ الْفَلَّاحِ لَا تَسْتَطِيعُ الْعُبُورَ.', 'The story, as the farmer\'s truck is seen waiting on the far bank'],
    ['world-story-4', 'هَيَّا نُصْلِحِ الْجِسْرَ!', 'The story\'s last line, back at the car; بِسْمِ اللَّهِ follows it (already recorded)'],
    ['world-seek', 'اِبْحَثْ عَنِ الطَّرِيقِ إِلَى النَّجَّارِ', 'The instruction for the way through the palm grove; the maze shows and says it too'],
    ['world-lead', 'قُدِ الشَّاحِنَةَ إِلَى الْجِسْرِ', 'The instruction when the carpenter\'s truck is to follow his car'],
    ['world-build', 'ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا', 'The instruction for laying the five sections of the bridge\'s deck'],
    ['w-jisr', 'جِسْر', 'The word he builds on the bridge\'s sign, said when it is whole'],
    ['world-end-1', 'عَبَرَتِ الشَّاحِنَةُ الْجِسْرَ.', 'The ending, as the farmer\'s truck has crossed; الْحَمْدُ لِلَّهِ follows it (already recorded)'],
    ['world-cross', 'اُعْبُرِ الْجِسْرَ', 'The last instruction: the bridge is open to his own car'],
    ['world-duck', 'اِخْتَرِ الْبَطَّةَ لِتَسْمَعَ صَوْتَهَا', 'Shown and said once a visit while the duck is pointed out (a ring and an arrow), until he has touched it once: choose the duck to hear its sound'],
    ['world-frog', 'اِخْتَرِ الضِّفْدَعَ لِتَسْمَعَ صَوْتَهُ', 'The same for the frog on its rock: choose the frog to hear its sound'],
  ].map(([file, text, note]) => ({ group: 'Game world: the river crossing (draft)', file, text, note: `${note}. A draft (Fusha)` })),
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-line', text: 'رَكِّبِ الصُّورَةَ', note: 'The jigsaw puzzles: put the picture together. Said when a puzzle opens and when the line is tapped. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-line-masri', text: 'ركّب الصورة', note: 'Put the picture together (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-corners', text: 'اِبْدَأْ بِالزَّوَايَا', note: 'The hint of a 9, 12 or 16 piece puzzle and of the lessons, first step: start with the corners (said when the puzzle opens). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-corners-masri', text: 'ابدأ بالأركان', note: 'The hint of a 9, 12 or 16 piece puzzle and of the lessons, first step: start with the corners (said when the puzzle opens) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-edges', text: 'ضَعْ قِطَعَ الْحَافَّةِ', note: 'The hint, second step: put the edge pieces (said when the corners are in). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-edges-masri', text: 'حط حتت الطرف', note: 'The hint, second step: put the edge pieces (said when the corners are in) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-middle', text: 'أَكْمِلِ الْوَسَطَ', note: 'The hint, last step: finish the middle (said when the edge is in). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-middle-masri', text: 'كمّل النص', note: 'The hint, last step: finish the middle (said when the edge is in) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-bump', text: 'لَا يَدْخُلُ نُتُوءٌ فِي نُتُوءٍ', note: 'A bump does not go into a bump: said in the third lesson, and the first time a piece is let go where two bumps meet. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-bump-masri', text: 'الطالعة ما تدخلش في الطالعة', note: 'A bump does not go into a bump: said in the third lesson, and the first time a piece is let go where two bumps meet (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-fit', text: 'النُّتُوءُ يَدْخُلُ فِي الْفَجْوَةِ', note: 'A bump goes into a gap: said in the third lesson, and the first time a piece is let go where two gaps meet. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-fit-masri', text: 'الطالعة تدخل في الداخلة', note: 'A bump goes into a gap: said in the third lesson, and the first time a piece is let go where two gaps meet (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-flat', text: 'الْجَانِبُ الْمُسْتَقِيمُ عَلَى الْحَافَّةِ', note: 'The straight side goes on the edge: said the first time a straight side is let go in the middle, or a bump or gap at the frame. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-flat-masri', text: 'الجنب المستقيم على الطرف', note: 'The straight side goes on the edge: said the first time a straight side is let go in the middle, or a bump or gap at the frame (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-knob', text: 'هَذَا نُتُوءٌ', note: 'The first lesson: this is a bump (a piece held up, its bump in orange). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-knob-masri', text: 'دي طالعة', note: 'The first lesson: this is a bump (a piece held up, its bump in orange) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-gap', text: 'وَهَذِهِ فَجْوَةٌ', note: 'The first lesson: and this is a gap (its gap in blue). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-gap-masri', text: 'ودي داخلة', note: 'The first lesson: and this is a gap (its gap in blue) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-straight', text: 'وَهَذَا جَانِبٌ مُسْتَقِيمٌ', note: 'The first lesson: and this is a straight side (in gold). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-straight-masri', text: 'وده جنب مستقيم', note: 'The first lesson: and this is a straight side (in gold) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-shape', text: 'ضَعْ كُلَّ قِطْعَةٍ فِي شَكْلِهَا', note: 'The first lesson: put every piece in its shape (the outlines printed on the board). A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-shape-masri', text: 'حط كل حتة في شكلها', note: 'The first lesson: put every piece in its shape (the outlines printed on the board) (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-corner-two', text: 'الزَّاوِيَةُ لَهَا جَانِبَانِ مُسْتَقِيمَانِ', note: 'The second lesson: a corner has two straight sides. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-corner-two-masri', text: 'الركن ليه جنبين مستقيمين', note: 'The second lesson: a corner has two straight sides (Egyptian: shown and said exactly as written here)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-edge-one', text: 'قِطْعَةُ الْحَافَّةِ لَهَا جَانِبٌ مُسْتَقِيمٌ وَاحِدٌ', note: 'The second lesson: an edge piece has one straight side. A draft (Fusha)' },
  { group: 'Thinking: رَكِّبِ الصُّورَةَ', file: 'puzzle-edge-one-masri', text: 'حتة الطرف ليها جنب مستقيم واحد', note: 'The second lesson: an edge piece has one straight side (Egyptian: shown and said exactly as written here)' },
];
STATIC_SLOTS.push(...journeySoundSlots(new Set(STATIC_SLOTS.map((slot) => slot.file))));

const WORKLET_SOURCE = `
class Capture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buf = new Float32Array(4096);
    this.n = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.buf[this.n++] = ch[i];
      if (this.n === this.buf.length) {
        this.port.postMessage(this.buf.slice(0));
        this.n = 0;
      }
    }
    return true;
  }
}
registerProcessor('capture', Capture);
`;
// The processor also answers a 'flush' message with what its buffer holds, so
// the last few milliseconds of a take are not lost at stop.
const FLUSHING_WORKLET = WORKLET_SOURCE.replace(
  '    this.n = 0;\n  }\n  process',
  "    this.n = 0;\n    this.port.onmessage = () => { this.port.postMessage(this.buf.slice(0, this.n)); this.n = 0; };\n  }\n  process",
);

let slots = [];
let selected = null;
let recorder = null;
let recordingSlot = null;
let starting = false;
let workletUrl = null;
let lastMic = ''; // the microphone of the take before, to warn when it changes
const takes = new Map(); // file: [take], every take of this computer's sittings
const kept = new Map(); // file: the number of the take to write
const chosen = new Map(); // file: when that take was chosen (recorded, or picked with "Keep this"), as an ISO time

/* Kept on this computer between visits, as IQRA's intake keeps its session:
   every take (its WAV and its check), which take is kept for each card, and
   the folder last written to. A reload or a crash loses nothing; "Discard
   saved takes" empties it. */
const store = (() => {
  let opened = null;
  const open = () => opened || (opened = new Promise((resolve, reject) => {
    const request = indexedDB.open('ashudd-record', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('takes');
      request.result.createObjectStore('meta');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
  const run = async (name, mode, work) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(name, mode);
      const request = work(tx.objectStore(name));
      tx.oncomplete = () => resolve(request ? request.result : undefined);
      tx.onerror = () => reject(tx.error);
    });
  };
  return {
    putTake: (file, take) => run('takes', 'readwrite', (s) => s.put({ ...take, file }, `${file}:${take.no}`)),
    allTakes: () => run('takes', 'readonly', (s) => s.getAll()),
    get: (key) => run('meta', 'readonly', (s) => s.get(key)),
    put: (key, value) => run('meta', 'readwrite', (s) => s.put(value, key)),
    clear: async () => { await run('takes', 'readwrite', (s) => s.clear()); await run('meta', 'readwrite', (s) => s.delete('kept')); await run('meta', 'readwrite', (s) => s.delete('chosen')); },
  };
})();
const saveKept = () => Promise.all([store.put('kept', [...kept]), store.put('chosen', [...chosen])]).catch(() => {});
const keep = (file, no, at = new Date().toISOString()) => {
  kept.set(file, no);
  chosen.set(file, at);
  saveKept();
};

/* Capture */
async function startRecording(deviceId) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1,
      ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
    },
  });
  const ctx = new AudioContext();
  if (!workletUrl) workletUrl = URL.createObjectURL(new Blob([FLUSHING_WORKLET], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(workletUrl);
  const source = ctx.createMediaStreamSource(stream);
  const node = new AudioWorkletNode(ctx, 'capture');
  const mute = ctx.createGain();
  mute.gain.value = 0;
  const chunks = [];
  let peak = 0;
  node.port.onmessage = (event) => {
    const chunk = event.data;
    chunks.push(chunk);
    let p = 0;
    for (let i = 0; i < chunk.length; i++) p = Math.max(p, Math.abs(chunk[i]));
    peak = p;
  };
  source.connect(node).connect(mute).connect(ctx.destination);
  const release = () => {
    node.port.onmessage = null;
    for (const track of stream.getTracks()) track.stop();
    ctx.close();
  };
  return {
    level: () => peak,
    stop: async () => {
      const sampleRate = ctx.sampleRate;
      const device = (stream.getAudioTracks()[0] || {}).label || '';
      // Ask for the partial buffer, waiting a moment at most.
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 200);
        const previous = node.port.onmessage;
        node.port.onmessage = (event) => { previous(event); clearTimeout(timer); resolve(); };
        node.port.postMessage('flush');
      });
      release();
      const total = chunks.reduce((n, c) => n + c.length, 0);
      const samples = new Float32Array(total);
      let at = 0;
      for (const c of chunks) { samples.set(c, at); at += c.length; }
      return { samples, sampleRate, device };
    },
    cancel: release,
  };
}

/* Measuring a take (profile) and cutting it (cut) are in js/trim.js, shared
   with tools/trim-audio.js. */
const profile = takeTrim.profile;

async function resample(samples, from, to) {
  if (from === to) return samples;
  const ctx = new OfflineAudioContext(1, Math.ceil((samples.length * to) / from), to);
  const buffer = ctx.createBuffer(1, samples.length, from);
  buffer.copyToChannel(samples, 0);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  const rendered = await ctx.startRendering();
  return rendered.getChannelData(0);
}

function encodeWav(samples, sampleRate) {
  const bytes = samples.length * 2;
  const out = new ArrayBuffer(44 + bytes);
  const view = new DataView(out);
  const ascii = (offset, text) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + bytes, true);
  ascii(8, 'WAVE');
  ascii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, bytes, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, Math.round(s * 32767), true);
  }
  return new Blob([out], { type: 'audio/wav' });
}

const dbfs = (peak) => 20 * Math.log10(peak || 1e-9);

function verdict(p, duration) {
  const notes = [];
  let level = 'good';
  if (p.clipped) { notes.push('too loud, clipped'); level = 'bad'; }
  else if (p.peakSample < 0.012) { notes.push('very quiet'); level = 'warn'; }
  const snr = 20 * Math.log10((p.peakRms || 1e-9) / (p.noiseFloor || 1e-9));
  if (snr < 30) { notes.push(`only ${snr.toFixed(0)} dB above the room`); if (level === 'good') level = 'warn'; }
  if (duration < 0.3) { notes.push('nothing recorded'); level = 'bad'; }
  return { level, notes, snr };
}

/* A microphone's name without what Windows adds around it, as IQRA's micName. */
const micName = (label) => (label || '').replace(/^(Default|Communications) - /, '').replace(/^\d+- /, '').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, '').trim();

/* IQRA's level advice: from the loudest point of every kept take, once there
   are two, whether the input level suits the voice. */
function levelAdvice() {
  const peaks = slots.map((slot) => (takes.get(slot.file) || []).find((t) => t.no === kept.get(slot.file))).filter(Boolean).map((t) => t.peak).sort((a, b) => a - b);
  const box = $('advice');
  if (peaks.length < 2) { box.hidden = true; return; }
  const median = peaks[Math.floor(peaks.length / 2)];
  let text = '';
  let level = 'good';
  if (median > -1) { text = `Too loud: the kept takes peak around ${median.toFixed(0)} dBFS and may be clipped. Move back from the microphone or lower the Windows input level.`; level = 'bad'; }
  else if (median < -30) { text = `Very quiet: the kept takes peak around ${median.toFixed(0)} dBFS. Raise the Windows input level by about ${Math.round(-12 - median)} dB, or come closer.`; level = 'bad'; }
  else if (median < -18) { text = `Usable but quiet: the kept takes peak around ${median.toFixed(0)} dBFS. Raise the Windows input level by about ${Math.round(-12 - median)} dB for the next ones.`; level = 'warn'; }
  box.hidden = !text;
  box.className = `note ${level}`;
  box.textContent = text;
}

/* The room check: three seconds of silence, before a sitting, to hear how
   noisy the room is. Nothing is saved. The click of the button and of the
   end are left out (half a second at each end). */
const ROOM_SECONDS = 3;
async function roomCheck() {
  if (recorder || starting) return;
  stopPlayback();
  const button = $('room');
  let handle;
  starting = true;
  try {
    handle = await startRecording($('mic').value);
  } catch (error) {
    setStatus(`Microphone not available: ${error.message}`);
    return;
  } finally {
    starting = false;
  }
  recorder = handle;
  button.disabled = true;
  $('room-result').textContent = '';
  setStatus('Room check: stay quiet for three seconds…');
  watchMeter();
  await new Promise((resolve) => setTimeout(resolve, ROOM_SECONDS * 1000 + 300));
  recorder = null;
  const { samples, sampleRate } = await handle.stop();
  button.disabled = false;
  const edge = Math.round(sampleRate * 0.5);
  const quiet = samples.length > 4 * edge ? samples.slice(edge, samples.length - edge) : samples;
  const p = profile(quiet, sampleRate);
  const sorted = Float64Array.from(p.rms).sort();
  const room = dbfs(sorted[Math.floor(sorted.length / 2)] || 0);
  let text;
  let level = 'good';
  if (p.peakSample > 0.05) { text = `Something loud was heard (peak ${dbfs(p.peakSample).toFixed(0)} dBFS): a voice, a door? Try again when it is quiet.`; level = 'bad'; }
  else if (room > -50) { text = `The room is noisy (${room.toFixed(0)} dBFS). The noise will be under every take: wait for a quieter moment or close the door.`; level = 'warn'; }
  else if (room > -60) text = `The room is fine (${room.toFixed(0)} dBFS).`;
  else text = `The room is quiet (${room.toFixed(0)} dBFS). Good.`;
  $('room-result').className = `note ${level}`;
  $('room-result').textContent = text;
  setStatus(text);
}

/* Takes */
async function stopRecording(slot) {
  const handle = recorder;
  recorder = null;
  recordingSlot = null;
  const { samples, sampleRate, device } = await handle.stop();
  $('meter-fill').style.width = '0';
  if (samples.length < sampleRate * 0.1) {
    setStatus('Nothing recorded. Press Record, wait a beat, say it, then Stop.');
    return;
  }
  const p = profile(samples, sampleRate);
  /* Trimmed or not, the Stop click at the end is never kept (js/trim.js). */
  const trimmed = takeTrim.cut(samples, sampleRate, { trim: $('trim').checked, raw: true, profile: p });
  const cut = trimmed.samples;
  const target = Number($('rate').value);
  const final = await resample(cut, sampleRate, target);
  const duration = final.length / target;
  const list = takes.get(slot.file) || [];
  const take = {
    no: list.length + 1,
    blob: encodeWav(final, target),
    duration,
    peak: dbfs(p.peakSample),
    device,
    check: verdict(p, duration),
    recordedAt: new Date().toISOString(),
  };
  /* IQRA's wrong-microphone warning: a take from another microphone than the
     one before sounds different beside the others. */
  const mic = micName(device);
  if (lastMic && mic && mic !== lastMic) {
    take.check.notes.push(`recorded with ${mic}, not ${lastMic} as the take before`);
    if (take.check.level === 'good') take.check.level = 'warn';
  }
  if (mic) lastMic = mic;
  /* The voice ran up to the Stop click, which is cut: its last sound may
     have gone with it (a final t, a breath of a vowel). */
  if (trimmed.tight) {
    take.check.notes.push('Stop came right after the voice: its last sound may be cut. Record again and wait a beat before Stop');
    if (take.check.level === 'good') take.check.level = 'warn';
  }
  list.push(take);
  takes.set(slot.file, list);
  store.putTake(slot.file, take).catch(() => setStatus('This take could not be kept on the computer: write it to the folder before closing the page.'));
  keep(slot.file, take.no, take.recordedAt);
  render();
  levelAdvice();
  setStatus(`Take ${take.no} of ${slot.file}: ${duration.toFixed(2)} s, peak ${take.peak.toFixed(1)} dBFS${take.check.notes.length ? ', ' + take.check.notes.join(', ') : ''}.`);
}

/* IQRA's meter: the loudest sample of the latest chunk, on a scale of −60 to
   0 dBFS, with the loudest point of the take held as a mark. The shaded band
   (−18 to −6) is where the voice should peak; above −1 the bar turns red. */
const meterAt = (db) => `${Math.max(0, Math.min(100, ((db + 60) / 60) * 100))}%`;
function watchMeter() {
  const meter = $('meter');
  const fill = $('meter-fill');
  const hold = $('meter-hold');
  let held = -Infinity;
  meter.classList.remove('hot');
  hold.hidden = true;
  $('meter-text').textContent = 'Listening…';
  const loop = () => {
    if (!recorder) {
      fill.style.width = '0';
      if (held > -Infinity) $('meter-text').textContent = `The loudest point was ${held.toFixed(1)} dBFS.`;
      return;
    }
    const db = dbfs(recorder.level());
    fill.style.width = meterAt(db);
    if (db > held) {
      held = db;
      hold.hidden = false;
      hold.style.left = meterAt(held);
      meter.classList.toggle('hot', held > -1);
      $('meter-text').textContent = `Loudest so far ${held.toFixed(1)} dBFS`;
    }
    requestAnimationFrame(loop);
  };
  loop();
}

async function toggleRecording(slot) {
  if (starting) return;
  if (recorder && !recordingSlot) return; // the room check is listening
  if (recorder) {
    // Whatever card was clicked, the take belongs to the card being recorded.
    const recording = recordingSlot;
    const button = document.querySelector(`[data-rec="${recording.file}"]`);
    if (button) { button.textContent = 'Record'; button.classList.remove('rec'); }
    await stopRecording(recording);
    return;
  }
  select(slot);
  stopPlayback();
  starting = true;
  try {
    recorder = await startRecording($('mic').value);
    recordingSlot = slot;
  } catch (error) {
    setStatus(`Microphone not available: ${error.message}`);
    return;
  } finally {
    starting = false;
  }
  const button = document.querySelector(`[data-rec="${slot.file}"]`);
  if (button) { button.textContent = 'Stop'; button.classList.add('rec'); }
  if ($('mic').length === 1) listMicrophones(); // the names show once the microphone is allowed
  watchMeter();
  setStatus(`Recording ${slot.file}. Wait a beat, say it, then Stop (R).`);
}

/* Listening back, as IQRA's take player: one take at a time, which can be
   paused and resumed, or stopped, so a long passage need not play to the
   end. Recording, or moving to another card, stops it. */
let player = null;
let playing = null; // {file, no, url}
function showPlayback() {
  for (const button of document.querySelectorAll('[data-play]')) {
    const card = button.closest('.slot');
    const on = playing && card && card.dataset.file === playing.file && Number(button.dataset.play) === playing.no;
    button.textContent = on && !player.paused ? 'Pause' : on ? 'Resume' : 'Play';
    const stop = button.nextElementSibling;
    if (stop && stop.dataset.stop) stop.hidden = !on;
  }
}
function stopPlayback() {
  if (!player || !playing) return;
  player.pause();
  URL.revokeObjectURL(playing.url);
  playing = null;
  showPlayback();
}
function togglePlay(slot, take) {
  if (!take) return;
  if (!player) {
    player = new Audio();
    player.addEventListener('ended', stopPlayback);
    player.addEventListener('play', showPlayback);
    player.addEventListener('pause', showPlayback);
  }
  if (playing && playing.file === slot.file && playing.no === take.no) {
    if (player.paused) player.play().catch(() => {});
    else player.pause();
    return;
  }
  stopPlayback();
  playing = { file: slot.file, no: take.no, url: URL.createObjectURL(take.blob) };
  player.src = playing.url;
  player.play().catch(() => {});
  showPlayback();
}
const keptTake = (slot) => (takes.get(slot.file) || []).find((t) => t.no === kept.get(slot.file));

function downloadTake(slot, take) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(take.blob);
  link.download = `${slot.file}.wav`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

/* Writing into public/audio with the File System Access API (Chrome, Edge).
   Only what is new goes in. The takes stay on the computer after they are
   written, so on 2026-11-27 a second sitting's Write wrote the first
   sitting's takes again, cards hidden as recorded included, over the files
   that had been cut since (tools/trim-audio.js). Now a kept take is written
   only when its file is missing, or when the take was chosen (recorded, or
   picked with "Keep this") after the file in the folder was last changed: a
   file that is the same as the take, or newer than it (written before, cut
   by a tool, put back from git), is left as it is. A card recorded again
   replaces its file only after a yes. */
async function writeAll() {
  if (typeof window.showDirectoryPicker !== 'function') {
    setStatus('This browser cannot write into a folder. Use Chrome or Edge on a computer, or download each take.');
    return;
  }
  const dir = await folder(false);
  if (!dir) return;
  setStatus('Comparing the kept takes with the folder…');
  const fresh = [];
  const again = [];
  let same = 0;
  let newer = 0;
  for (const slot of slots) {
    const take = keptTake(slot);
    if (!take) continue;
    const name = `${slot.file}.wav`;
    const there = await dir.getFileHandle(name).then((handle) => handle.getFile(), () => null);
    if (!there) fresh.push({ name, take });
    else if (await sameBytes(there, take.blob)) same++;
    else if (there.lastModified >= (Date.parse(chosen.get(slot.file) || take.recordedAt || '') || 0)) newer++;
    else again.push({ name, take });
  }
  const replace = again.length && confirm(`${again.length} card(s) were recorded again, or given another kept take, after their file was written:\n\n${again.map((w) => w.name).join(', ')}\n\nReplace these files with the new takes? (Cancel writes only the files that are not in the folder yet.)`) ? again : [];
  const written = [];
  for (const { name, take } of [...fresh, ...replace]) {
    const handle = await dir.getFileHandle(name, { create: true });
    const stream = await handle.createWritable();
    await stream.write(take.blob);
    await stream.close();
    written.push(name);
  }
  const lines = [];
  if (fresh.length) lines.push(`New: ${fresh.map((w) => w.name).join(', ')}.`);
  if (replace.length) lines.push(`Replaced (recorded again): ${replace.map((w) => w.name).join(', ')}.`);
  if (again.length && !replace.length) lines.push(`Not replaced (you chose Cancel): ${again.map((w) => w.name).join(', ')}.`);
  if (same + newer) lines.push(`Left as they are: ${same + newer} file(s) already in the folder${newer ? `, ${newer} of them newer than the kept take (cut or put back since it was written)` : ''}.`);
  $('written').textContent = lines.join(' ') || 'Nothing to write yet.';
  setStatus(written.length ? `Wrote ${written.length} file(s) into ${dir.name}: ${fresh.length} new${replace.length ? `, ${replace.length} replacing a file` : ''}.`
    : same + newer + again.length ? `Nothing new to write into ${dir.name}.` : 'No kept takes to write.');
}

/* Whether a file in the folder holds exactly a take's bytes. */
async function sameBytes(file, blob) {
  if (file.size !== blob.size) return false;
  const [a, b] = (await Promise.all([file.arrayBuffer(), blob.arrayBuffer()])).map((buffer) => new Uint8Array(buffer));
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/* The folder to write into: the one used last time, asked for again only
   when the browser has forgotten the permission, or a new one when asked.
   The site plays recordings from public/audio, so a folder with another name
   is questioned. */
async function folder(choose) {
  let dir = choose ? null : await store.get('dir').catch(() => null);
  if (dir) {
    const mode = { mode: 'readwrite' };
    const allowed = (await dir.queryPermission(mode)) === 'granted' || (await dir.requestPermission(mode).catch(() => 'denied')) === 'granted';
    if (!allowed) dir = null;
  }
  if (!dir) {
    try {
      dir = await window.showDirectoryPicker({ id: 'ashudd-audio', mode: 'readwrite' });
    } catch {
      return null;
    }
    if (dir.name !== 'audio' && !confirm(`This folder is called "${dir.name}". The site's recordings go in public\\audio inside the project. Use "${dir.name}" anyway?`)) return null;
    await store.put('dir', dir).catch(() => {});
  }
  $('folder').textContent = `Folder: ${dir.name}`;
  return dir;
}

/* Page */
function select(slot) {
  if (selected !== slot) stopPlayback();
  selected = slot;
  for (const card of document.querySelectorAll('.slot')) card.classList.toggle('selected', card.dataset.file === slot.file);
}

/* N and P, as IQRA: the next or the previous card on the page (with the
   filter on, the next one still to record), brought to the middle. */
function move(step) {
  const shown = [...document.querySelectorAll('.slot')].filter((card) => card.offsetParent !== null);
  if (!shown.length) return;
  const at = selected ? shown.findIndex((card) => card.dataset.file === selected.file) : -1;
  const next = shown[at < 0 ? 0 : Math.max(0, Math.min(shown.length - 1, at + step))];
  select(slots.find((slot) => slot.file === next.dataset.file));
  next.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function setStatus(text) {
  $('status').textContent = text;
}

function render() {
  const root = $('slots');
  root.innerHTML = '';
  let group = '';
  for (const slot of slots) {
    if (slot.group !== group) {
      group = slot.group;
      const h = document.createElement('h2');
      h.textContent = group;
      if (slots.filter((other) => other.group === group).every((other) => other.have)) h.className = 'have';
      root.append(h);
    }
    const card = document.createElement('section');
    card.className = `slot${selected && selected.file === slot.file ? ' selected' : ''}${slot.have ? ' have' : ''}`;
    card.dataset.file = slot.file;
    const list = takes.get(slot.file) || [];
    card.innerHTML = `
      <p class="text${slot.quran ? ' quran' : ''}" lang="ar">${slot.quran ? mushafText(slot.text) : slot.text}</p>
      <p class="note">${slot.note} · audio/${slot.file}.wav</p>
      <div class="row"><button type="button" data-rec="${slot.file}">Record</button></div>
      <ul class="takes">${list.map((take) => `
        <li data-take="${take.no}">
          <b class="badge ${take.check.level}" title="${take.check.level}">${{ good: '✓', warn: '!', bad: '✗' }[take.check.level] || '·'}</b>
          <span class="${take.no === kept.get(slot.file) ? 'kept' : ''}">Take ${take.no}${take.no === kept.get(slot.file) ? ' (kept)' : ''}</span>
          <span>${take.duration.toFixed(2)} s · peak ${take.peak.toFixed(1)} dBFS</span>
          <span class="${take.check.level}">${take.check.notes.join(', ') || 'clean'}</span>
          <button type="button" class="quiet" data-play="${take.no}">Play</button><button type="button" class="quiet" data-stop="${take.no}" hidden>Stop</button>
          <button type="button" class="quiet" data-keep="${take.no}">Keep this</button>
          <button type="button" class="quiet" data-download="${take.no}">Download</button>
        </li>`).join('')}</ul>`;
    card.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      select(slot);
      if (!button) return;
      button.blur(); // so Space and R stay with the page, not with the button
      const take = (n) => list.find((t) => t.no === Number(n));
      if (button.dataset.rec) toggleRecording(slot);
      else if (button.dataset.play) togglePlay(slot, take(button.dataset.play));
      else if (button.dataset.stop) stopPlayback();
      else if (button.dataset.keep) { keep(slot.file, Number(button.dataset.keep)); render(); levelAdvice(); }
      else if (button.dataset.download) downloadTake(slot, take(button.dataset.download));
    });
    root.append(card);
  }
  showPlayback();
}

async function listMicrophones() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const mics = devices.filter((d) => d.kind === 'audioinput' && d.label);
    const picker = $('mic');
    const chosen = picker.value;
    picker.length = 1; // keeps "Default"
    for (const mic of mics) {
      const option = document.createElement('option');
      option.value = mic.deviceId;
      option.textContent = micName(mic.label) || mic.label;
      picker.append(option);
    }
    if (mics.some((mic) => mic.deviceId === chosen)) picker.value = chosen;
  } catch {
    // Names show after the first recording grants permission.
  }
}

/* Which clips already have a recording on the site, so the page can show
   only what is still to be recorded. Asked once, when the page opens. */
async function markRecorded() {
  /* In batches: 771 cards asked at once left some unanswered on the local
     server, and the page counted 67 recorded clips as still to record
     (2026-12-02). */
  const ask = async (slot) => {
    const found = await Promise.all(['m4a', 'wav'].map((ext) => fetch(`audio/${slot.file}.${ext}`, { method: 'HEAD' })
      .then((response) => response.ok && (response.headers.get('content-type') || '').startsWith('audio/'))
      .catch(() => false)));
    slot.have = found.some(Boolean);
  };
  for (let i = 0; i < slots.length; i += 24) await Promise.all(slots.slice(i, i + 24).map(ask));
  const left = slots.filter((slot) => !slot.have).length;
  $('todo-count').textContent = `${left} of ${slots.length} clips are still to record`;
  render();
}

async function init() {
  const surah = await fetch('quran/fatihah.json').then((response) => response.json());
  slots = [
    ...surah.ayat.map((ayah) => ({ file: `fatihah-${ayah.number}`, text: ayah.text, note: `Al-Fatihah, ayah ${ayah.number}`, quran: true, group: 'Al-Fatihah' })),
    ...STATIC_SLOTS,
  ];
  // The du'a of riding is read from its own file, like the Quran text: never typed here.
  const riding = await fetch('dua/riding.json').then((response) => response.json()).catch(() => null);
  if (riding) {
    const text = riding.parts.map((part) => {
      const words = part.words.join(' ');
      return (part.quran ? `<span class="quran">${mushafText(words)}</span>` : words) + (part.times > 1 ? ` <small dir="ltr">×${part.times}</small>` : '');
    }).join('<br>');
    const at = slots.findIndex((slot) => slot.file === 'alhamdulillah');
    slots.splice(at, 0, {
      group: 'Driving game', file: 'riding-dua', text,
      note: "The du'a of riding in one recording: the bismillah, then the verses (from Sunan Abi Dawud 2602). Pause briefly between the two lines so the words light up in step. One recording for both dialect settings",
    });
  }
  // A story's text is read from its own file too, so the card says exactly the words on screen.
  // A page that is an ayah is recited by a reciter, not recorded here, so it has no card.
  for (const [id, group] of [['zamzam', 'Story: Ismail and Zamzam'], ['ibrahim', 'Story: Ibrahim and the fire'], ['adam', 'Story: Adam and the tree']]) {
    const story = await fetch(`stories/${id}.json`).then((response) => response.json()).catch(() => null);
    if (!story) continue;
    const note = 'Fusha only: the words on screen light up as they are spoken, so read exactly these words, slowly and warmly, with a short breath at each comma and full stop';
    const pages = story.pages.filter((page) => !page.quran);
    slots.push(
      { group, file: story.clip, text: story.title, note: `The title page. ${note}` },
      ...pages.map((page, i) => ({ group, file: page.clip, text: page.text, note: `Page ${i + 1} of ${pages.length}. ${note}` })),
    );
  }
  // What is said in the prayer comes from its own file (written from sunnah.com by tools/make-salah.py): never typed here.
  const salah = await fetch('salah/azkar.json').then((response) => response.json()).catch(() => null);
  if (salah) {
    const said = (id) => salah.azkar[id].lines.join('<br>');
    const from = (id) => `From ${salah.azkar[id].hadith}. One recording for both dialect settings`;
    const azkar = [
      ['salah-ruku', 'ruku', 'Said in the bowing'],
      ['salah-sami', 'sami', 'Said while rising from the bowing'],
      ['salah-rabbana', 'rabbana', 'Said standing, after rising from the bowing'],
      ['salah-sujud', 'sujud', 'Said in the prostration'],
      ['salah-julus', 'julus', 'Said sitting between the two prostrations'],
      ['salah-tashahhud', 'tashahhud', 'The tashahhud, in one recording; a short breath between its two lines'],
      ['salah-ibrahimiyya', 'ibrahimiyya', 'The prayer on the Prophet, peace and blessings be upon him, after the tashahhud'],
      ['salah-salam', 'salam', 'The salam, said once; the game plays it to the right, then to the left'],
    ].filter(([, id]) => salah.azkar[id]).map(([file, id, when]) => ({ group: 'Salah: the prayer', file, text: said(id), note: `${when}. ${from(id)}` }));
    const at = slots.findIndex((slot) => slot.file === 'station-takbir');
    slots.splice(at < 0 ? slots.length : at, 0, ...azkar);
  }
  // The hadith that opens the archery game, from its own file too (tools/make-archery-hadith.py).
  const archery = await fetch('dua/archery.json').then((response) => response.json()).catch(() => null);
  if (archery) {
    const at = slots.findIndex((slot) => slot.file === 'archery-pull');
    slots.splice(at < 0 ? slots.length : at, 0, {
      group: 'Archery', file: 'archery-hadith', text: archery.parts.map((part) => part.words.join(' ')).join('<br>'),
      note: 'The hadith that opens the archery game (Sahih al-Bukhari 2899), read by a parent. One recording for both dialect settings',
    });
  }
  await restore();
  render();
  levelAdvice();
  markRecorded();
  $('todo').addEventListener('change', () => $('slots').classList.toggle('only-todo', $('todo').checked));
  listMicrophones();
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', listMicrophones);
  $('write').addEventListener('click', writeAll);
  $('choose').addEventListener('click', () => folder(true));
  $('room').addEventListener('click', roomCheck);
  $('discard').addEventListener('click', discard);
  store.get('dir').then((dir) => { if (dir) $('folder').textContent = `Folder: ${dir.name}`; }).catch(() => {});
  /* IQRA's keys: R records or stops; Space plays or pauses the card's kept
     take; N and P go to the next and the previous card; Escape stops playing. */
  addEventListener('keydown', (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    if (/input|select|textarea/i.test(event.target.tagName)) return;
    if (event.code === 'KeyR') {
      event.preventDefault();
      if (recorder && recordingSlot) toggleRecording(recordingSlot);
      else if (selected) toggleRecording(selected);
    } else if (event.code === 'Space') {
      event.preventDefault();
      if (selected) togglePlay(selected, keptTake(selected));
    } else if (event.code === 'KeyN') {
      event.preventDefault();
      move(1);
    } else if (event.code === 'KeyP') {
      event.preventDefault();
      move(-1);
    } else if (event.code === 'Escape') stopPlayback();
  });
}

/* The takes kept on this computer, back on their cards. */
async function restore() {
  try {
    const saved = await store.allTakes();
    const known = new Set(slots.map((slot) => slot.file));
    for (const take of saved.sort((a, b) => a.no - b.no)) {
      if (!known.has(take.file)) continue;
      const list = takes.get(take.file) || [];
      list.push(take);
      takes.set(take.file, list);
    }
    for (const [file, no] of (await store.get('kept')) || []) if (takes.has(file)) kept.set(file, no);
    for (const [file, at] of (await store.get('chosen')) || []) if (kept.has(file)) chosen.set(file, at);
    const count = [...takes.values()].reduce((n, list) => n + list.length, 0);
    if (count) setStatus(`${count} take(s) from earlier sittings are back on their cards. Write the kept ones to the folder, or discard them.`);
  } catch {
    setStatus('Takes cannot be kept on this computer in this browser: write them to the folder before closing the page.');
  }
}

async function discard() {
  const count = [...takes.values()].reduce((n, list) => n + list.length, 0);
  if (!count) { setStatus('There are no saved takes.'); return; }
  if (!confirm(`Discard all ${count} take(s) kept on this computer? Files already written to the folder stay.`)) return;
  stopPlayback();
  await store.clear().catch(() => {});
  takes.clear();
  kept.clear();
  chosen.clear();
  render();
  levelAdvice();
  setStatus('Saved takes discarded.');
}

init();
