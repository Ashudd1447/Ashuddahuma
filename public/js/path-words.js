/* The reading path, خُطْوَةً خُطْوَةً: its stages in order (docs/reading-path.md,
   the father's go-ahead of 2026-12-01). Each stage adds what it teaches
   (`adds`, the features of path-engine.js), shows its new sounds first
   (`meet`: sounds, or the clips of its words), drills them in sets that
   differ in just that (`drill`: one is heard, he taps it among the others;
   a stage with none, the shadda, is drilled on its words, since a doubled
   letter cannot be heard on its own), and brings words that need nothing
   it has not taught (`node tools/test-path-engine.js` checks every word).
   On the map a stage shows its `name` (what it teaches) and one of its
   words, `show`, with its picture (the father, 2026-12-01: the map of bare
   signs "doesn't say anything about what's inside").

   A word is [clip, word]: the clip is its recording, an existing one where
   the site already has the word (the reading game's six, the unit 1 words,
   the counting, the colors, the mazes' pictures), otherwise w-<its sound>.
   A word that stands alone keeps its last letter bare (the father,
   2026-11-30). Every word and its voweling are Claude's drafts from the
   word bank of the curriculum outline, for the parents to review. Six
   words were changed on 2026-12-01 so that each can have a picture within
   the site's rules: رُسُل (prophets are never drawn) became رُطَب, عَيْن (an
   eye) طَيْر, أُذُن (an ear) ذُرَة, رَأْس (a head) كَأْس, and the abstract كَبُرَ
   and صَغُرَ became لُعَب and صُوَر, each needing what its stage teaches. Loaded by
   path.html, the Record page and the tools. */
const PATH_STAGES = [
  {
    id: 'a1', sign: 'بَ', name: 'الْفَتْحَةُ', show: 'lion', adds: ['fatha', 'bare'],
    meet: ['أَ', 'بَ', 'مَ', 'لَ', 'سَ'],
    drill: [['بَ', 'مَ', 'لَ'], ['سَ', 'دَ', 'رَ'], ['كَ', 'تَ', 'نَ']],
    words: [
      ['father', 'أَب'], ['brother', 'أَخ'], ['lion', 'أَسَد'], ['w-matar', 'مَطَر'], ['w-balad', 'بَلَد'], ['w-walad', 'وَلَد'],
      ['w-alam', 'عَلَم'], ['w-faras', 'فَرَس'], ['w-samak', 'سَمَك'], ['w-kataba', 'كَتَبَ'], ['w-rasama', 'رَسَمَ'], ['w-akala', 'أَكَلَ'],
    ],
  },
  {
    id: 'a2', sign: 'بِ', name: 'الْكَسْرَةُ', show: 'w-namir', adds: ['kasra'],
    meet: ['بِ', 'مِ', 'لِ', 'سِ'],
    drill: [['بَ', 'بِ'], ['مَ', 'مِ'], ['لَ', 'لِ'], ['سَ', 'سِ']],
    words: [
      ['w-namir', 'نَمِر'], ['w-malik', 'مَلِك'], ['w-laiba', 'لَعِبَ'], ['w-shariba', 'شَرِبَ'], ['w-rakiba', 'رَكِبَ'], ['w-labisa', 'لَبِسَ'], ['w-samia', 'سَمِعَ'],
    ],
  },
  {
    id: 'a3', sign: 'بُ', name: 'الضَّمَّةُ', show: 'w-kutub', adds: ['damma'],
    meet: ['بُ', 'مُ', 'لُ', 'سُ'],
    drill: [['بَ', 'بِ', 'بُ'], ['مَ', 'مِ', 'مُ'], ['لَ', 'لِ', 'لُ'], ['سَ', 'سِ', 'سُ']],
    words: [
      ['w-kutub', 'كُتُب'], ['w-mudun', 'مُدُن'], ['w-sufun', 'سُفُن'], ['w-rutab', 'رُطَب'], ['w-luab', 'لُعَب'], ['w-suwar', 'صُوَر'],
    ],
  },
  {
    id: 'b', sign: 'بَا', name: 'حُرُوفُ الْمَدِّ', show: 'w-kitab', adds: ['long'],
    meet: ['بَا', 'بِي', 'بُو', 'مَا', 'مِي', 'مُو'],
    drill: [['بَ', 'بَا'], ['بِ', 'بِي'], ['بُ', 'بُو'], ['مَا', 'مِي', 'مُو']],
    words: [
      ['w-abi', 'أَبِي'], ['door', 'بَاب'], ['w-kitab', 'كِتَاب'], ['w-fil', 'فِيل'], ['w-hut', 'حُوت'], ['w-kabir', 'كَبِير'],
      ['w-saghir', 'صَغِير'], ['w-tawil', 'طَوِيل'], ['w-sarir', 'سَرِير'], ['maze-crescent', 'هِلَال'], ['maze-cup', 'كُوب'],
      ['w-nar', 'نَار'], ['w-dar', 'دَار'], ['w-mal', 'مَال'], ['w-nur', 'نُور'], ['w-tut', 'تُوت'],
    ],
  },
  {
    id: 'j', sign: 'جَ', name: 'الْجِيمُ', show: 'w-jamal', adds: ['jim'],
    meet: ['جَ', 'جِ', 'جُ', 'جَا'],
    drill: [['جَ', 'جِ', 'جُ'], ['جَ', 'جَا'], ['جَ', 'حَ', 'خَ']],
    words: [['w-jamal', 'جَمَل'], ['w-jabal', 'جَبَل'], ['w-jadid', 'جَدِيد']],
  },
  {
    id: 'c', sign: 'بْ', name: 'السُّكُونُ', show: 'w-shams', adds: ['sukoon', 'leen'],
    meet: ['بْ', 'مْ', 'سْ', 'لْ', 'بَيْ', 'مَوْ'],
    drill: [['بَ', 'بْ'], ['مَ', 'مْ'], ['سَ', 'سْ'], ['بَيْ', 'بِي'], ['مَوْ', 'مُو']],
    words: [
      ['rabbit', 'أَرْنَب'], ['w-kalb', 'كَلْب'], ['w-lahm', 'لَحْم'], ['w-shams', 'شَمْس'], ['w-bahr', 'بَحْر'], ['w-ard', 'أَرْض'],
      ['w-ukht', 'أُخْت'], ['mosque', 'مَسْجِد'], ['house', 'بَيْت'], ['w-mawz', 'مَوْز'], ['w-tayr', 'طَيْر'], ['w-khubz', 'خُبْز'],
      ['w-tamr', 'تَمْر'], ['w-usfur', 'عُصْفُور'], ['w-miftah', 'مِفْتَاح'], ['w-furn', 'فُرْن'], ['color-red', 'أَحْمَر'],
      ['color-green', 'أَخْضَر'], ['color-yellow', 'أَصْفَر'], ['w-aswad', 'أَسْوَد'], ['w-abyad', 'أَبْيَض'],
    ],
  },
  {
    id: 'q', sign: 'قَ', name: 'الْقَافُ', show: 'w-qamar', adds: ['qaf'],
    meet: ['قَ', 'قِ', 'قُ', 'قَا'],
    drill: [['قَ', 'كَ'], ['قَ', 'أَ'], ['قَ', 'قِ', 'قُ']],
    words: [['w-qirsh', 'قِرْش'], ['w-mawqid', 'مَوْقِد'], ['color-blue', 'أَزْرَق'], ['w-qamar', 'قَمَر'], ['w-qalam', 'قَلَم']],
  },
  {
    id: 'd', sign: 'ـة', name: 'التَّاءُ الْمَرْبُوطَةُ', show: 'w-samaka', adds: ['tam'],
    meet: ['ـةْ', 'w-samaka', 'maze-tree'],
    drill: [['ـةْ', 'ـتْ']],
    words: [
      ['w-samaka', 'سَمَكَة'], ['maze-tree', 'شَجَرَة'], ['w-zarafa', 'زَرَافَة'], ['w-naama', 'نَعَامَة'], ['w-tawila', 'طَاوِلَة'],
      ['w-dajaja', 'دَجَاجَة'], ['w-najma', 'نَجْمَة'], ['w-warda', 'وَرْدَة'], ['w-namla', 'نَمْلَة'], ['kaaba', 'كَعْبَة'],
      ['w-waraqa', 'وَرَقَة'], ['w-baqara', 'بَقَرَة'], ['w-haqiba', 'حَقِيبَة'], ['w-arika', 'أَرِيكَة'], ['count-5', 'خَمْسَة'],
      ['count-7', 'سَبْعَة'], ['count-9', 'تِسْعَة'], ['count-10', 'عَشَرَة'], ['count-4', 'أَرْبَعَة'], ['w-kura', 'كُرَة'],
    ],
  },
  {
    id: 'th', sign: 'ثَ', name: 'ثَ ذَ ظَ', show: 'w-thuban', adds: ['th'],
    meet: ['ثَ', 'ذَ', 'ظَ'],
    drill: [['ثَ', 'تَ', 'سَ'], ['ذَ', 'دَ', 'زَ'], ['ظَ', 'ضَ', 'زَ']],
    words: [['w-thuban', 'ثُعْبَان'], ['w-dhura', 'ذُرَة'], ['w-nafidha', 'نَافِذَة'], ['w-zalam', 'ظَلَام']],
  },
  {
    id: 'e', sign: 'بّ', name: 'الشَّدَّةُ', show: 'w-qitta', adds: ['shadda'],
    meet: ['mother', 'w-ummi', 'w-dubb'],
    drill: [],
    words: [
      ['mother', 'أُمّ'], ['w-ummi', 'أُمِّي'], ['w-dubb', 'دُبّ'], ['w-jadd', 'جَدّ'], ['w-jadda', 'جَدَّة'], ['w-qitta', 'قِطَّة'],
      ['w-batta', 'بَطَّة'], ['w-sullam', 'سُلَّم'], ['w-aruzz', 'أَرُزّ'], ['w-tuffah', 'تُفَّاح'], ['w-thallaja', 'ثَلَّاجَة'],
      ['maze-car', 'سَيَّارَة'], ['w-darraja', 'دَرَّاجَة'], ['w-sajjada', 'سَجَّادَة'], ['w-kursi', 'كُرْسِيّ'], ['w-qawi', 'قَوِيّ'], ['count-6', 'سِتَّة'],
    ],
  },
  {
    id: 'h', sign: 'ءَ', name: 'الْهَمْزَةُ', show: 'maze-plane', adds: ['hamza'],
    meet: ['أَ', 'ئِ', 'ؤُ', 'w-maa', 'w-samaa'],
    drill: [['أَ', 'إِ', 'أُ'], ['ئِ', 'ؤُ', 'أَ']],
    words: [['w-samaa', 'سَمَاء'], ['w-maa', 'مَاء'], ['w-kas', 'كَأْس'], ['w-quran', 'قُرْآن'], ['w-wudu', 'وُضُوء'], ['maze-plane', 'طَائِرَة']],
  },
];
/* Every word has a picture card (the father, 2026-12-01: "picture cards
   next to every word, everywhere"), images/<this>.webp: the six of صُوَرٌ
   وَكَلِمَاتٌ their own, the counting words the number game's hands, wudu
   the salah door's, my father and my mother the pictures of father and
   mother, and every other word its own Recraft picture in images/path/. */
const PATH_PICTURES = {
  lion: 'reading/lion', rabbit: 'reading/rabbit', door: 'reading/door', house: 'reading/house', mosque: 'reading/mosque', kaaba: 'reading/kaaba',
  'w-abi': 'path/father', 'w-ummi': 'path/mother', 'w-wudu': 'salah/wudu-hands',
};
function pathPicture(clip) {
  return PATH_PICTURES[clip] || `path/${clip}`;
}
if (typeof module !== 'undefined') module.exports = { PATH_STAGES, PATH_PICTURES, pathPicture };
