/* An Arabic word as the reading lessons see it: its letters, each with its
   marks, the shape the letter takes in that place (alone, starting a join,
   in the middle of one, ending one), and the sound each piece makes.

   The font holds every shape of every letter; the browser picks the right
   one from the letters around it. A piece shown on its own gets a tatweel
   (ـ) on each side that joins, so it is drawn in the shape it has in the
   word and shows where it holds on to its neighbors: سَـ in أَسَد.

   The sounds are clips named by letter and mark, so one recording serves
   every word: snd-sin-a is سَ, snd-dal-0 a د with no vowel (as a word ends
   when it stands alone), snd-ba-aa the long بَا that the alif of بَاب
   makes, snd-ba-ay the بَيْ of بَيْت. A piece whose letter only stretches
   the vowel before it (a madd alif, waw or yaa, and the y of بَيْت) says
   the syllable it completes. Loaded by the reading game, the Record page
   and tools/make-word-strokes.js. */
const wordPieces = (() => {
  const TATWEEL = 'ـ';
  const FATHA = 'َ', DAMMA = 'ُ', KASRA = 'ِ', SHADDA = 'ّ', SUKOON = 'ْ';
  const FATHATAN = 'ً', DAMMATAN = 'ٌ', KASRATAN = 'ٍ';
  const isMark = (ch) => /[ً-ْٰ]/.test(ch);

  /* Letters that hold on to the letter after them (and so to both sides);
     the rest (ا د ذ ر ز و ة ى and the hamzas on alif and waw) hold only on
     to the letter before them, and ء to neither. */
  const BOTH = new Set([...'بتثجحخسشصضطظعغفقكلمنهيئ']);
  const NONE = new Set(['ء']);

  /* Each letter's name in the clips' file names. */
  const NAMES = {
    'ء': 'hamza', 'أ': 'hamza', 'إ': 'hamza', 'ؤ': 'hamza', 'ئ': 'hamza', 'ا': 'alif', 'آ': 'hamza',
    'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jim', 'ح': 'hha', 'خ': 'kha', 'د': 'dal', 'ذ': 'dhal',
    'ر': 'ra', 'ز': 'zay', 'س': 'sin', 'ش': 'shin', 'ص': 'sad', 'ض': 'dad', 'ط': 'tta', 'ظ': 'zza',
    'ع': 'ain', 'غ': 'ghain', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'mim', 'ن': 'nun',
    'ه': 'ha', 'و': 'waw', 'ي': 'ya', 'ى': 'alif', 'ة': 'tam',
  };

  /* The letters of a word, each with the marks written on it. */
  function letters(word) {
    const out = [];
    for (const ch of word.normalize('NFC')) {
      if (isMark(ch)) {
        if (out.length) out[out.length - 1].marks += ch;
      }
      else if (ch !== TATWEEL) out.push({ letter: ch, marks: '' });
    }
    return out;
  }

  /* The word without its marks: what is traced. */
  function bare(word) {
    return letters(word).map((u) => u.letter).join('');
  }

  function vowelOf(marks) {
    if (marks.includes(FATHATAN)) return 'an';
    if (marks.includes(DAMMATAN)) return 'un';
    if (marks.includes(KASRATAN)) return 'in';
    if (marks.includes(FATHA)) return 'a';
    if (marks.includes(DAMMA)) return 'u';
    if (marks.includes(KASRA)) return 'i';
    return '0';
  }

  /* The clip a piece says, and what is said in it (its card's text on the
     Record page). */
  function soundOf(units, i) {
    const { letter, marks } = units[i];
    const prev = units[i - 1];
    const before = prev ? vowelOf(prev.marks) : '';
    const stretches = !marks.replace(SUKOON, '') && prev && (
      (letter === 'ا' && before === 'a') || (letter === 'ى' && before === 'a')
      || (letter === 'و' && (before === 'u' || before === 'a'))
      || (letter === 'ي' && (before === 'i' || before === 'a')));
    if (stretches) {
      const tail = before === 'a' ? (letter === 'و' ? 'aw' : letter === 'ي' ? 'ay' : 'aa') : before === 'u' ? 'uu' : 'ii';
      const shown = prev.letter + prev.marks + letter + (tail === 'aw' || tail === 'ay' ? SUKOON : '');
      return { clip: `snd-${NAMES[prev.letter]}-${tail}`, said: shown };
    }
    /* آ is a hamza and a long a in one letter */
    if (letter === 'آ') return { clip: 'snd-hamza-aa', said: 'آ' };
    const vowel = vowelOf(marks);
    const doubled = marks.includes(SHADDA) ? 'sh' : '';
    const name = letter === 'ة' && vowel !== '0' ? 'ta' : NAMES[letter] || 'x';
    const said = letter + (vowel === '0' && !doubled ? SUKOON : marks);
    return { clip: `snd-${name}-${doubled}${vowel}`, said };
  }

  /* The pieces of a word, in reading order: each letter with its marks, the
     shape it takes there, the text to show it alone, and its sound. */
  function pieces(word) {
    const units = letters(word);
    return units.map((u, i) => {
      const prev = units[i - 1], next = units[i + 1];
      const right = Boolean(prev) && BOTH.has(prev.letter) && !NONE.has(u.letter);
      const left = Boolean(next) && BOTH.has(u.letter) && !NONE.has(next.letter);
      const form = right ? (left ? 'medi' : 'fina') : (left ? 'init' : 'isol');
      const text = (right ? TATWEEL : '') + u.letter + u.marks + (left ? TATWEEL : '');
      return { index: i, letter: u.letter, marks: u.marks, form, right, left, text, ...soundOf(units, i) };
    });
  }

  /* Every sound the words use, once each, for the Record page. */
  function sounds(words) {
    const seen = new Map();
    for (const word of words) for (const p of pieces(word)) if (!seen.has(p.clip)) seen.set(p.clip, { clip: p.clip, text: p.said, word });
    return [...seen.values()];
  }

  return { letters, bare, pieces, sounds, BOTH, NAMES };
})();
if (typeof module !== 'undefined') module.exports = wordPieces;
