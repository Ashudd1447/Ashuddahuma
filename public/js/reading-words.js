/* The reading game's six words, each with its picture (images/reading/<id>.webp)
   and its recording (audio/<id>). Shared by the game (reading.js), the Record
   page, which makes a card for every letter sound they use, and
   tools/make-word-strokes.js, which works out their tracing strokes. */
const READING_WORDS = [
  { id: 'lion', word: 'أَسَد' },
  { id: 'rabbit', word: 'أَرْنَب' },
  { id: 'door', word: 'بَاب' },
  { id: 'house', word: 'بَيْت' },
  { id: 'mosque', word: 'مَسْجِد' },
  { id: 'kaaba', word: 'كَعْبَة' },
];
if (typeof module !== 'undefined') module.exports = READING_WORDS;
