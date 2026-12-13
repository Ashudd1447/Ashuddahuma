/* الْحُرُوفُ تَتَصَافَحُ: the families of letters and the words each is shown
   in. A word is [voweled word, recording, more]: its letters come on in
   reading order unless more.order says otherwise (the letters' places in
   the word, in the order they come), and more.then lists letters that go
   away again ('end' or 'start'), with more.final the voweled text left.

   The recording and the picture are the reading path's (images/path/<clip>,
   or the few in PIC). draft: true marks a word the app does not have yet: it
   has no picture and no recording, and is the parents' to accept or change
   (docs/letter-shapes-plan.md lists them).

   Between them the families show every letter in every shape it takes:
   alone, at the start of a word, in the middle and at the end. */
const SHAKE_PIC = {
  lion: 'reading/lion', door: 'reading/door', house: 'reading/house', mosque: 'reading/mosque', kaaba: 'reading/kaaba',
  'w-abi': 'path/father', 'w-wudu': 'salah/wudu-hands',
};
const SHAKE_FAMILIES = [
  { id: 'first', show: 'أسد', words: [
    ['أَسَد', 'lion', { order: [1, 2, 0] }],
    ['سَمَك', 'w-samak'],
  ] },
  { id: 'six', show: 'ادذرزو', words: [
    ['بَاب', 'door'],
    ['بَلَد', 'w-balad'],
    ['نَافِذَة', 'w-nafidha'],
    ['مَطَر', 'w-matar'],
    ['خُبْز', 'w-khubz'],
    ['نُور', 'w-nur'],
    ['دَار', 'w-dar'],
  ] },
  { id: 'ba', show: 'بتث', words: [
    ['بَيْت', 'house'],
    ['جَبَل', 'w-jabal'],
    ['كُتُب', 'w-kutub'],
    ['تَمْر', 'w-tamr'],
    ['مُثَلَّث', null, { draft: true }],
  ] },
  { id: 'nun', show: 'ني', words: [
    ['نَمِر', 'w-namir'],
    ['عِنَب', null, { draft: true }],
    ['سُفُن', 'w-sufun'],
    ['يَد', null, { draft: true }],
    ['أَبِي', 'w-abi'],
  ] },
  { id: 'jim', show: 'جحخ', words: [
    ['جَمَل', 'w-jamal'],
    ['نَجْمَة', 'w-najma'],
    ['ثَلْج', null, { draft: true }],
    ['حُوت', 'w-hut'],
    ['بَحْر', 'w-bahr'],
    ['مِلْح', null, { draft: true }],
    ['خَمْسَة', 'count-5'],
    ['نَخْلَة', null, { draft: true }],
    ['بَطِّيخ', null, { draft: true }],
  ] },
  { id: 'sin', show: 'سشصض', words: [
    ['شَمْس', 'w-shams'],
    ['مَسْجِد', 'mosque'],
    ['عَشَرَة', 'count-10'],
    ['عُشّ', null, { draft: true }],
    ['صُوَر', 'w-suwar'],
    ['عُصْفُور', 'w-usfur'],
    ['قَمِيص', null, { draft: true }],
    ['وُضُوء', 'w-wudu'],
    ['أَخْضَر', 'color-green'],
    ['أَبْيَض', 'w-abyad'],
  ] },
  { id: 'fa', show: 'فق', words: [
    ['فِيل', 'w-fil'],
    ['تُفَّاح', 'w-tuffah'],
    ['ضَعِيف', null, { draft: true }],
    ['قَلَم', 'w-qalam'],
    ['بَقَرَة', 'w-baqara'],
    ['طَبَق', null, { draft: true }],
  ] },
  { id: 'lam', show: 'لم', words: [
    ['لَحْم', 'w-lahm'],
    ['مَلِك', 'w-malik'],
    ['قَمَر', 'w-qamar'],
    ['طَوِيل', 'w-tawil'],
  ] },
  { id: 'ta', show: 'طظ', words: [
    ['طَيْر', 'w-tayr'],
    ['بَطَّة', 'w-batta'],
    ['خَيْط', null, { draft: true }],
    ['ظَلَام', 'w-zalam'],
    ['نَظِيف', null, { draft: true }],
    ['حَفِظَ', null, { draft: true }],
  ] },
  { id: 'ayn', show: 'عغ', words: [
    ['عَلَم', 'w-alam'],
    ['لَعِبَ', 'w-laiba'],
    ['سَمِعَ', 'w-samia'],
    ['غُرَاب', null, { draft: true }],
    ['صَغِير', 'w-saghir'],
    ['صَمْغ', null, { draft: true }],
  ] },
  { id: 'kaf', show: 'ك', words: [
    ['كَلْب', 'w-kalb'],
    ['سَمَكَة', 'w-samaka'],
    ['مَلِك', 'w-malik'],
  ] },
  { id: 'ha', show: 'هة', words: [
    ['لَهَا', null, { order: [1, 2, 0], then: ['end'], final: 'لَهُ', draft: true }],
    ['هِلَال', 'maze-crescent'],
    ['سَهْم', null, { draft: true }],
    ['فَوَاكِه', null, { draft: true }],
    ['مِيَاه', null, { draft: true }],
    ['كُرَة', 'w-kura'],
  ] },
].map((f) => ({
  id: f.id, show: f.show,
  words: f.words.map(([word, clip, more = {}]) => {
    const n = [...word].filter((ch) => !/[ً-ْٰ]/.test(ch)).length;
    return {
      word, clip, draft: Boolean(more.draft), final: more.final || null, then: more.then || [],
      order: more.order || null,
      pic: clip ? `images/${SHAKE_PIC[clip] || `path/${clip}`}.webp` : null,
      letters: n,
    };
  }),
}));
/* The letters' names, as the father recorded them for the IQRA kids alphabet (audio/name-<id>.wav, brought over
   on 2026-12-10). */
const SHAKE_NAMES = {
  'ا': 'alif', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jim', 'ح': 'hah', 'خ': 'khah', 'د': 'dal', 'ذ': 'dhal', 'ر': 'ra', 'ز': 'zay',
  'س': 'sin', 'ش': 'shin', 'ص': 'sad', 'ض': 'dad', 'ط': 'tah', 'ظ': 'zah', 'ع': 'ayn', 'غ': 'ghayn', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf',
  'ل': 'lam', 'م': 'mim', 'ن': 'nun', 'ه': 'heh', 'و': 'waw', 'ي': 'ya', 'ء': 'hamza',
};
/* For "who is this?": the letters a joined letter is most easily taken for (Claude's choice, for the parents to
   correct): the same tooth with other dots, the same loop, the same upright. */
const SHAKE_LOOK = {
  'ب': 'تنيث', 'ت': 'بنثي', 'ث': 'تبنش', 'ن': 'بتيز', 'ي': 'بتنث',
  'ج': 'حخع', 'ح': 'جخع', 'خ': 'جحغ',
  'د': 'ذرل', 'ذ': 'دزر', 'ر': 'زدو', 'ز': 'رذن', 'و': 'رفق',
  'س': 'شصث', 'ش': 'سضث', 'ص': 'ضسط', 'ض': 'صشظ', 'ط': 'ظصك', 'ظ': 'طضص',
  'ع': 'غحف', 'غ': 'عخق', 'ف': 'قغم', 'ق': 'فعو',
  'ك': 'لاد', 'ل': 'كاد', 'ا': 'لكد', 'م': 'هفق', 'ه': 'مفع',
};
/* The ladder (the father, 2026-12-11: "a progressive track ... Start with the easier letters then the more complex
   ones"): its rungs from the bottom up, each a small group of letters taken from one family. A rung is played in
   his order: watch, which letter is this, where is the letter, build the word; shake-page.js picks each rung's
   words from the families and the games' words, and mixes letters of the rungs below into its games. The order
   is by how much a letter changes when it joins (Claude's reading, the parents' to correct): the idea first, then
   the six that give one hand, the tooth letters, ل م, ف ق, the letters that only lose their tail, ج ح خ, and last the
   three with a movement of their own. `landing` ends a stretch of the climb: الله أكبر is said there. */
const SHAKE_TRACK = [
  { family: 'first', letters: 'سم', show: 'أسد', word: true },
  { family: 'six', letters: 'ادذ' },
  { family: 'six', letters: 'رزو', landing: true },
  { family: 'ba', letters: 'بتث' },
  { family: 'nun', letters: 'ني' },
  { family: 'lam', letters: 'لم' },
  { family: 'fa', letters: 'فق', landing: true },
  { family: 'sin', letters: 'سش' },
  { family: 'sin', letters: 'صض' },
  { family: 'ta', letters: 'طظ' },
  { family: 'jim', letters: 'جحخ', landing: true },
  { family: 'ayn', letters: 'عغ' },
  { family: 'kaf', letters: 'ك' },
  { family: 'ha', letters: 'هة', landing: true },
];
if (typeof module !== 'undefined') module.exports = { SHAKE_FAMILIES, SHAKE_PIC, SHAKE_NAMES, SHAKE_LOOK, SHAKE_TRACK };
