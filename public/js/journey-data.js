/* رِحْلَةُ سَلَمَةَ, the Arabic adventure: what it holds, as data, so that content
   is added here and not in code (docs/arabic-adventure-plan.md, sections 4
   to 6, 8 and 12). Loaded by journey.html, by drive.html for a ride of the
   journey, by the Record page for its cards, and by the tools.

   - JOURNEY_CARDS: the father's letter script, 28 cards of four lines (the
     opening; the letter with a fatha and its word; with a damma; with a
     kasra), set by tools/make-journey-cards.js exactly as he sent it. The
     page shows his «انْظُرْ» as «اُنْظُرْ», the site's way with an opening alif,
     and changes nothing else (journeyCard() below).
   - JOURNEY_LETTERS: each letter's id in the names of its recordings
     (name-<id>, the letter's name; letter-<id>-a, -u, -i, the letter spoken
     with each short vowel, brought over from the IQRA app; card-<id>-0, -a,
     -u, -i, the four lines of its card, to be recorded) and its shape
     family (the dot-neighbors of the look-alike game).
   - JOURNEY_WORDS: every word the journey shows or says, as it stands
     alone (its last letter bare, the reading path's rule): its recording
     and its picture under images/. draft marks a word new to the site: its
     picture is a draft for the father and its recording is not made yet.
   - JOURNEY_LINES: what each game says at its top, in words and in voice.
     Those with draft: true are drafts with a card each on the Record page;
     the others are recordings the site already has.
   - JOURNEY_PLACES: the places in order, each with its stops in order. A
     card stop teaches the cards of its letters; a reading stop takes the
     letters so far on to their joined shapes and to words he reads. Each
     stop is a thing in the place's picture (`thing`) and brings something
     that makes the place grow (`grows`).
   - JOURNEY_SONG: the names song, sung line by line as its letters are
     finished and whole at the garden's end; each letter's time is read from
     audio/song-names.timings.json. JOURNEY_SOUNDS_SONG: the sounds song
     (every letter with its fatha, damma and kasra), sung after it, with
     audio/song-sounds.timings.json.
   - A place's `ends` is what is sung when its last stop is finished, in
     order; a stop's `sings` what is sung when that stop is; `next` is the
     ride on to the next place.

   Fusha only, text and voice, as the reading door is: the page plays its
   recordings by name and never looks for an Egyptian one.

   Every Arabic line that is not the father's own is Claude's draft. */

/* cards:begin (written by tools/make-journey-cards.js from docs/sources/letter-cards.txt; never edit by hand) */
const JOURNEY_CARDS = [
  { n: 1, letter: 'ء', title: 'الهمزة', lines: ['هَذِهِ هَمْزَةٌ!', 'هُنَا فَوْقَهَا فَتْحَةٌ: أَ. أَسَدٌ!', 'وَالْآنَ فَوْقَهَا ضَمَّةٌ: أُ. أُمٌّ!', 'انْظُرْ! تَحْتَهَا كَسْرَةٌ: إِ. إِبْرَةٌ!'] },
  { n: 2, letter: 'ب', title: 'الباء', lines: ['هَذَا حَرْفُ الْبَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: بَ. بَطَّةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: بُ. بُومَةٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: بِ. بِطْرِيقٌ!'] },
  { n: 3, letter: 'ت', title: 'التاء', lines: ['هَذَا حَرْفُ التَّاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: تَ. تَاجٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: تُ. تُوتٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: تِ. تِينٌ!'] },
  { n: 4, letter: 'ث', title: 'الثاء', lines: ['هَذَا حَرْفُ الثَّاءِ!', 'انْظُرْ! فَوْقَهُ فَتْحَةٌ: ثَ. ثَعْلَبٌ!', 'الْآنَ فَوْقَهُ ضَمَّةٌ: ثُ. ثُعْبَانٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: ثِ. ثِيَابٌ!'] },
  { n: 5, letter: 'ج', title: 'الجيم', lines: ['هَذَا حَرْفُ الْجِيمِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: جَ. جَمَلٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: جُ. جُبْنٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: جِ. جِسْرٌ!'] },
  { n: 6, letter: 'ح', title: 'الحاء', lines: ['هَذَا حَرْفُ الْحَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: حَ. حَبْلٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: حُ. حُوتٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: حِ. حِبْرٌ!'] },
  { n: 7, letter: 'خ', title: 'الخاء', lines: ['هَذَا حَرْفُ الْخَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: خَ. خَرُوفٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: خُ. خُبْزٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: خِ. خِيَارٌ!'] },
  { n: 8, letter: 'د', title: 'الدال', lines: ['هَذَا حَرْفُ الدَّالِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: دَ. دَجَاجَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: دُ. دُبٌّ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: دِ. دِيكٌ!'] },
  { n: 9, letter: 'ذ', title: 'الذال', lines: ['هَذَا حَرْفُ الذَّالِ!', 'انْظُرْ! فَوْقَهُ فَتْحَةٌ: ذَ. ذَهَبٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: ذُ. ذُرَةٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: ذِ. ذِئْبٌ!'] },
  { n: 10, letter: 'ر', title: 'الراء', lines: ['هَذَا حَرْفُ الرَّاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: رَ. رَجُلٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: رُ. رُمَّانٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: رِ. رِيشَةٌ!'] },
  { n: 11, letter: 'ز', title: 'الزاي', lines: ['هَذَا حَرْفُ الزَّايِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: زَ. زَرَافَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: زُ. زُجَاجَةٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: زِ. زِرٌّ!'] },
  { n: 12, letter: 'س', title: 'السين', lines: ['هَذَا حَرْفُ السِّينِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: سَ. سَمَكَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: سُ. سُلَحْفَاةٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: سِ. سِنْجَابٌ!'] },
  { n: 13, letter: 'ش', title: 'الشين', lines: ['هَذَا حَرْفُ الشِّينِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: شَ. شَمْسٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: شُ. شُبَّاكٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: شِ. شِبْلٌ!'] },
  { n: 14, letter: 'ص', title: 'الصاد', lines: ['هَذَا حَرْفُ الصَّادِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: صَ. صَقْرٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: صُ. صُنْدُوقٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: صِ. صِفْرٌ!'] },
  { n: 15, letter: 'ض', title: 'الضاد', lines: ['هَذَا حَرْفُ الضَّادِ!', 'انْظُرْ! فَوْقَهُ فَتْحَةٌ: ضَ. ضَوْءٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: ضُ. ضُحًى!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: ضِ. ضِفْدَعٌ!'] },
  { n: 16, letter: 'ط', title: 'الطاء', lines: ['هَذَا حَرْفُ الطَّاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: طَ. طَائِرَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: طُ. طُيُورٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: طِ. طِفْلٌ!'] },
  { n: 17, letter: 'ظ', title: 'الظاء', lines: ['هَذَا حَرْفُ الظَّاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: ظَ. ظَرْفٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: ظُ. ظُفْرٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: ظِ. ظِلٌّ!'] },
  { n: 18, letter: 'ع', title: 'العين', lines: ['هَذَا حَرْفُ الْعَيْنِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: عَ. عَسَلٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: عُ. عُصْفُورٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: عِ. عِنَبٌ!'] },
  { n: 19, letter: 'غ', title: 'الغين', lines: ['هَذَا حَرْفُ الْغَيْنِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: غَ. غَزَالٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: غُ. غُرَابٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: غِ. غِطَاءٌ!'] },
  { n: 20, letter: 'ف', title: 'الفاء', lines: ['هَذَا حَرْفُ الْفَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: فَ. فَرَاشَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: فُ. فُسْتَانٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: فِ. فِيلٌ!'] },
  { n: 21, letter: 'ق', title: 'القاف', lines: ['هَذَا حَرْفُ الْقَافِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: قَ. قَمَرٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: قُ. قُطْنٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: قِ. قِطَّةٌ!'] },
  { n: 22, letter: 'ك', title: 'الكاف', lines: ['هَذَا حَرْفُ الْكَافِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: كَ. كَعْبَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: كُ. كُرَةٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: كِ. كِتَابٌ!'] },
  { n: 23, letter: 'ل', title: 'اللام', lines: ['هَذَا حَرْفُ اللَّامِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: لَ. لَبَنٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: لُ. لُعْبَةٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: لِ. لِسَانٌ!'] },
  { n: 24, letter: 'م', title: 'الميم', lines: ['هَذَا حَرْفُ الْمِيمِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: مَ. مَوْزٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: مُ. مُكَعَّبٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: مِ. مِفْتَاحٌ!'] },
  { n: 25, letter: 'ن', title: 'النون', lines: ['هَذَا حَرْفُ النُّونِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: نَ. نَجْمٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: نُ. نُورٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: نِ. نِصْفٌ!'] },
  { n: 26, letter: 'ه', title: 'الهاء', lines: ['هَذَا حَرْفُ الْهَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: هَ. هَدِيَّةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: هُ. هُدْهُدٌ!', 'انْظُرْ! تَحْتَهُ كَسْرَةٌ: هِ. هِلَالٌ!'] },
  { n: 27, letter: 'و', title: 'الواو', lines: ['هَذَا حَرْفُ الْوَاوِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: وَ. وَرْدَةٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: وُ. وُضُوءٌ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: وِ. وِسَادَةٌ!'] },
  { n: 28, letter: 'ي', title: 'الياء', lines: ['هَذَا حَرْفُ الْيَاءِ!', 'هُنَا فَوْقَهُ فَتْحَةٌ: يَ. يَدٌ!', 'وَالْآنَ فَوْقَهُ ضَمَّةٌ: يُ. يُشِيرُ!', 'وَهُنَا تَحْتَهُ كَسْرَةٌ: يِ. هَذِهِ تُحِبُّ أَنْ تَخْتَبِئَ فِي وَسَطِ الْكَلِمَةِ: صَغِيرٌ!'] },
];
/* cards:end */

const JOURNEY_LETTERS = {
  'ء': { id: 'hamza', family: 'hamza', sounds: ['أَ', 'أُ', 'إِ'] },
  'ا': { id: 'alif', family: 'alif' },
  'ب': { id: 'ba', family: 'ba' }, 'ت': { id: 'ta', family: 'ba' }, 'ث': { id: 'tha', family: 'ba' },
  'ج': { id: 'jim', family: 'jim' }, 'ح': { id: 'hah', family: 'jim' }, 'خ': { id: 'khah', family: 'jim' },
  'د': { id: 'dal', family: 'dal' }, 'ذ': { id: 'dhal', family: 'dal' },
  'ر': { id: 'ra', family: 'ra' }, 'ز': { id: 'zay', family: 'ra' },
  'س': { id: 'sin', family: 'sin' }, 'ش': { id: 'shin', family: 'sin' },
  'ص': { id: 'sad', family: 'sad' }, 'ض': { id: 'dad', family: 'sad' },
  'ط': { id: 'tah', family: 'tah' }, 'ظ': { id: 'zah', family: 'tah' },
  'ع': { id: 'ayn', family: 'ayn' }, 'غ': { id: 'ghayn', family: 'ayn' },
  'ف': { id: 'fa', family: 'fa' }, 'ق': { id: 'qaf', family: 'fa' },
  'ك': { id: 'kaf', family: 'kaf' }, 'ل': { id: 'lam', family: 'lam' }, 'م': { id: 'mim', family: 'mim' }, 'ن': { id: 'nun', family: 'nun' },
  'ه': { id: 'heh', family: 'heh' }, 'و': { id: 'waw', family: 'waw' }, 'ي': { id: 'ya', family: 'ya' },
};

const JOURNEY_WORDS = {
  /* the farm's cards */
  'أَسَد': { clip: 'lion', pic: 'reading/lion' },
  'أُمّ': { clip: 'mother', pic: 'path/mother' },
  'إِبْرَة': { clip: 'w-ibra', pic: 'journey/w-ibra', draft: true },
  'بَطَّة': { clip: 'w-batta', pic: 'path/w-batta' },
  'بُومَة': { clip: 'w-buma', pic: 'journey/w-buma', draft: true },
  'بِطْرِيق': { clip: 'w-bitriq', pic: 'journey/w-bitriq', draft: true },
  'تَاج': { clip: 'w-taj', pic: 'journey/w-taj', draft: true },
  'تُوت': { clip: 'w-tut', pic: 'path/w-tut' },
  'تِين': { clip: 'w-tin', pic: 'journey/w-tin', draft: true },
  'ثَعْلَب': { clip: 'w-thalab', pic: 'journey/w-thalab', draft: true },
  'ثُعْبَان': { clip: 'w-thuban', pic: 'path/w-thuban' },
  'ثِيَاب': { clip: 'w-thiyab', pic: 'journey/w-thiyab', draft: true },
  'جَمَل': { clip: 'w-jamal', pic: 'path/w-jamal' },
  'جُبْن': { clip: 'w-jubn', pic: 'journey/w-jubn', draft: true },
  'جِسْر': { clip: 'w-jisr', pic: 'journey/w-jisr', draft: true },
  'حَبْل': { clip: 'w-habl', pic: 'journey/w-habl', draft: true },
  'حُوت': { clip: 'w-hut', pic: 'path/w-hut' },
  'حِبْر': { clip: 'w-hibr', pic: 'journey/w-hibr', draft: true },
  /* the sheep is the sounds door's own picture; its word alone is not recorded yet */
  'خَرُوف': { clip: 'w-kharuf', pic: 'sounds/sheep', draft: true },
  'خُبْز': { clip: 'w-khubz', pic: 'path/w-khubz' },
  'خِيَار': { clip: 'w-khiyar', pic: 'journey/w-khiyar', draft: true },
  'دَجَاجَة': { clip: 'w-dajaja', pic: 'path/w-dajaja' },
  'دُبّ': { clip: 'w-dubb', pic: 'path/w-dubb' },
  'دِيك': { clip: 'w-dik', pic: 'journey/w-dik', draft: true },
  'ذَهَب': { clip: 'w-dhahab', pic: 'journey/w-dhahab', draft: true },
  'ذُرَة': { clip: 'w-dhura', pic: 'path/w-dhura' },
  'ذِئْب': { clip: 'w-dhib', pic: 'journey/w-dhib', draft: true },
  /* the words he reads at the farm (plan, section 4): three the site has, and two new ones */
  'أَب': { clip: 'father', pic: 'path/father' },
  'بَاب': { clip: 'door', pic: 'reading/door' },
  'أَخ': { clip: 'brother', pic: 'path/brother' },
  'دَجَاج': { clip: 'w-dajaj', pic: 'journey/w-dajaj', draft: true },
  /* words shown for one letter's shape only: he watches, or names the letter, and is not asked to read them */
  'كُتُب': { clip: 'w-kutub', pic: 'path/w-kutub' },
  'جَبَل': { clip: 'w-jabal', pic: 'path/w-jabal' },
  'مَسْجِد': { clip: 'mosque', pic: 'reading/mosque' },
  'بَحْر': { clip: 'w-bahr', pic: 'path/w-bahr' },
  'بَلَد': { clip: 'w-balad', pic: 'path/w-balad' },
  'نَافِذَة': { clip: 'w-nafidha', pic: 'path/w-nafidha' },
  /* what comes to the farm */
  'أَرْنَب': { clip: 'rabbit', pic: 'reading/rabbit' },
  'بَقَرَة': { clip: 'w-baqara', pic: 'path/w-baqara' },
  'فَرَس': { clip: 'w-faras', pic: 'path/w-faras' },

  /* the forest's cards (ر to غ): the words the site had, then the new ones, whose pictures are drafts */
  'زَرَافَة': { clip: 'w-zarafa', pic: 'path/w-zarafa' },
  'سَمَكَة': { clip: 'w-samaka', pic: 'path/w-samaka' },
  'شَمْس': { clip: 'w-shams', pic: 'path/w-shams' },
  'طَائِرَة': { clip: 'maze-plane', pic: 'path/maze-plane' },
  'عُصْفُور': { clip: 'w-usfur', pic: 'path/w-usfur' },
  'رَجُل': { clip: 'w-rajul', pic: 'journey/w-rajul', draft: true },
  'رُمَّان': { clip: 'w-rumman', pic: 'journey/w-rumman', draft: true },
  'رِيشَة': { clip: 'w-risha', pic: 'journey/w-risha', draft: true },
  'زُجَاجَة': { clip: 'w-zujaja', pic: 'journey/w-zujaja', draft: true },
  'زِرّ': { clip: 'w-zirr', pic: 'journey/w-zirr', draft: true },
  'سُلَحْفَاة': { clip: 'w-sulahfa', pic: 'journey/w-sulahfa', draft: true },
  'سِنْجَاب': { clip: 'w-sinjab', pic: 'journey/w-sinjab', draft: true },
  'شُبَّاك': { clip: 'w-shubbak', pic: 'journey/w-shubbak', draft: true },
  'شِبْل': { clip: 'w-shibl', pic: 'journey/w-shibl', draft: true },
  'صَقْر': { clip: 'w-saqr', pic: 'journey/w-saqr', draft: true },
  'صُنْدُوق': { clip: 'w-sunduq', pic: 'journey/w-sunduq', draft: true },
  /* zero: the numeral itself, set in the site's own face (tools/make-journey-zero.js), not a Recraft picture */
  'صِفْر': { clip: 'w-sifr', pic: 'journey/w-sifr', draft: true },
  'ضَوْء': { clip: 'w-daw', pic: 'journey/w-daw', draft: true },
  'ضُحَى': { clip: 'w-duha', pic: 'journey/w-duha', draft: true },
  'ضِفْدَع': { clip: 'w-difda', pic: 'journey/w-difda', draft: true },
  'طُيُور': { clip: 'w-tuyur', pic: 'journey/w-tuyur', draft: true },
  'طِفْل': { clip: 'w-tifl', pic: 'journey/w-tifl', draft: true },
  'ظَرْف': { clip: 'w-zarf', pic: 'journey/w-zarf', draft: true },
  'ظُفْر': { clip: 'w-zufr', pic: 'journey/w-zufr', draft: true },
  'ظِلّ': { clip: 'w-zill', pic: 'journey/w-zill', draft: true },
  'عَسَل': { clip: 'w-asal', pic: 'journey/w-asal', draft: true },
  'عِنَب': { clip: 'w-inab', pic: 'journey/w-inab', draft: true },
  'غَزَال': { clip: 'w-ghazal', pic: 'journey/w-ghazal', draft: true },
  'غُرَاب': { clip: 'w-ghurab', pic: 'journey/w-ghurab', draft: true },
  'غِطَاء': { clip: 'w-ghita', pic: 'journey/w-ghita', draft: true },
  /* the garden's cards (ف to ي) */
  'فِيل': { clip: 'w-fil', pic: 'path/w-fil' },
  'قَمَر': { clip: 'w-qamar', pic: 'path/w-qamar' },
  'قِطَّة': { clip: 'w-qitta', pic: 'path/w-qitta' },
  'كَعْبَة': { clip: 'kaaba', pic: 'reading/kaaba' },
  'كُرَة': { clip: 'w-kura', pic: 'path/w-kura' },
  'كِتَاب': { clip: 'w-kitab', pic: 'path/w-kitab' },
  'مَوْز': { clip: 'w-mawz', pic: 'path/w-mawz' },
  'مِفْتَاح': { clip: 'w-miftah', pic: 'path/w-miftah' },
  'نُور': { clip: 'w-nur', pic: 'path/w-nur' },
  'هِلَال': { clip: 'maze-crescent', pic: 'path/maze-crescent' },
  'وَرْدَة': { clip: 'w-warda', pic: 'path/w-warda' },
  'وُضُوء': { clip: 'w-wudu', pic: 'salah/wudu-hands' },
  'فَرَاشَة': { clip: 'w-farasha', pic: 'journey/w-farasha', draft: true },
  'فُسْتَان': { clip: 'w-fustan', pic: 'journey/w-fustan', draft: true },
  'قُطْن': { clip: 'w-qutn', pic: 'journey/w-qutn', draft: true },
  'لَبَن': { clip: 'w-laban', pic: 'journey/w-laban', draft: true },
  'لُعْبَة': { clip: 'w-luba', pic: 'journey/w-luba', draft: true },
  /* the tongue: a mouth and its tongue alone, by the father's ruling (2026-12-12) */
  'لِسَان': { clip: 'w-lisan', pic: 'journey/w-lisan', draft: true },
  'مُكَعَّب': { clip: 'w-mukaab', pic: 'journey/w-mukaab', draft: true },
  'نَجْم': { clip: 'w-najm', pic: 'journey/w-najm', draft: true },
  'نِصْف': { clip: 'w-nisf', pic: 'journey/w-nisf', draft: true },
  'هَدِيَّة': { clip: 'w-hadiyya', pic: 'journey/w-hadiyya', draft: true },
  'هُدْهُد': { clip: 'w-hudhud', pic: 'journey/w-hudhud', draft: true },
  'وِسَادَة': { clip: 'w-wisada', pic: 'journey/w-wisada', draft: true },
  /* the hand is the number game's own open hand, which the father approved; its word alone is not recorded yet */
  'يَد': { clip: 'w-yad', pic: 'hands/hand-5', draft: true },
  'يُشِير': { clip: 'w-yushir', pic: 'journey/w-yushir', draft: true },

  /* the words he reads in the forest (plan, section 4): four the site has, and six of the plan's candidates,
     which are drafts for the father (غُرَاب, his card's own word, is the seventh) */
  'دَار': { clip: 'w-dar', pic: 'path/w-dar' },
  'شَرِبَ': { clip: 'w-shariba', pic: 'path/w-shariba' },
  'رُطَب': { clip: 'w-rutab', pic: 'path/w-rutab' },
  'جَزَر': { clip: 'w-jazar', pic: 'journey/w-jazar', draft: true },
  'حَجَر': { clip: 'w-hajar', pic: 'journey/w-hajar', draft: true },
  'جَرَس': { clip: 'w-jaras', pic: 'journey/w-jaras', draft: true },
  'شَجَر': { clip: 'w-shajar', pic: 'journey/w-shajar', draft: true },
  'صَبَاح': { clip: 'w-sabah', pic: 'journey/w-sabah', draft: true },
  'شَارِع': { clip: 'w-shari', pic: 'journey/w-shari', draft: true },
  /* the words he reads in the garden: the site's own, and one new one for its first reading stop, where the
     site has only فَرَس (طَبَق is also one of the letters activity's words that wait for a picture) */
  'طَبَق': { clip: 'w-tabaq', pic: 'journey/w-tabaq', draft: true },
  'لُعَب': { clip: 'w-luab', pic: 'path/w-luab' },
  'مَطَر': { clip: 'w-matar', pic: 'path/w-matar' },
  'سَمَك': { clip: 'w-samak', pic: 'path/w-samak' },
  'قَلَم': { clip: 'w-qalam', pic: 'path/w-qalam' },
  'نَمِر': { clip: 'w-namir', pic: 'path/w-namir' },
  'سُفُن': { clip: 'w-sufun', pic: 'path/w-sufun' },
  'نَار': { clip: 'w-nar', pic: 'path/w-nar' },
  'عَلَم': { clip: 'w-alam', pic: 'path/w-alam' },
  'وَلَد': { clip: 'w-walad', pic: 'path/w-walad' },
  'كَبِير': { clip: 'w-kabir', pic: 'path/w-kabir' },
  'صَغِير': { clip: 'w-saghir', pic: 'path/w-saghir' },
  'طَوِيل': { clip: 'w-tawil', pic: 'path/w-tawil' },
  'سَرِير': { clip: 'w-sarir', pic: 'path/w-sarir' },
  'جَدِيد': { clip: 'w-jadid', pic: 'path/w-jadid' },
  'كُوب': { clip: 'maze-cup', pic: 'path/maze-cup' },
  /* shown for one letter's shape only, in the forest and the garden */
  'أَخْضَر': { clip: 'color-green', pic: 'path/color-green' },
  'أَصْفَر': { clip: 'color-yellow', pic: 'path/color-yellow' },
  'كَلْب': { clip: 'w-kalb', pic: 'path/w-kalb' },
  'صُوَر': { clip: 'w-suwar', pic: 'path/w-suwar' },
  'ظَلَام': { clip: 'w-zalam', pic: 'path/w-zalam' },
  'أَبِي': { clip: 'w-abi', pic: 'path/father' },
  /* what comes to the forest and to the garden: named when it comes, never read (those with no picture are only said) */
  'طَيْر': { clip: 'w-tayr', pic: 'path/w-tayr' },
  'نَحْلَة': { clip: 'w-nahla', draft: true },
  'يَمَامَة': { clip: 'w-yamama', draft: true },
  'بُلْبُل': { clip: 'w-bulbul', draft: true },
  'طَاوُوس': { clip: 'w-tawus', draft: true },
};

const JOURNEY_LINES = {
  parent: { text: 'يَتَعَلَّمُ الطِّفْلُ أَكْثَرَ وَأَحَدُ وَالِدَيْهِ بِجَانِبِهِ', clip: 'journey-parent', draft: true, note: 'The first screen, for the parent: a child learns more with one of his parents beside him' },
  toFarm: { text: 'هَيَّا بِنَا إِلَى الْمَزْرَعَةِ', clip: 'journey-to-farm', draft: true, note: 'At home, before the ride: let us go to the farm' },
  warm: { text: 'اِضْغَطْ عَلَى مَا تَسْمَعُ', clip: 'path-tap' },
  name: { text: 'اِلْمِسِ الْحَرْفَ الَّذِي تَسْمَعُ اسْمَهُ', clip: 'journey-name', draft: true, note: 'Name it, and the look-alike game: touch the letter whose name you hear' },
  sound: { text: 'اِلْمِسِ الصَّوْتَ الَّذِي تَسْمَعُهُ', clip: 'journey-sound', draft: true, note: 'Which sound: touch the sound you hear (بَ among بَ بُ بِ)' },
  first: { text: 'بِأَيِّ حَرْفٍ تَبْدَأُ هَذِهِ الْكَلِمَةُ؟', clip: 'journey-first', draft: true, note: 'A picture and its word are given: which letter does this word begin with?' },
  gateLetter: { text: 'قُدِ السَّيَّارَةَ إِلَى الْحَرْفِ الَّذِي تَسْمَعُهُ', clip: 'journey-gate-letter', draft: true, note: 'The car\'s gates, a letter or a sound on each: drive the car to the letter you hear' },
  gateWord: { text: 'قُدِ السَّيَّارَةَ إِلَى الْكَلِمَةِ الَّتِي تَسْمَعُهَا', clip: 'journey-gate-word', draft: true, note: 'The car\'s gates, a word on each: drive the car to the word you hear' },
  aloud: { text: 'اِقْرَأِ الْكَلِمَةَ بِصَوْتٍ عَالٍ', clip: 'journey-aloud', draft: true, note: 'A word he reads to the grown-up beside him: read the word aloud' },
  sing: { text: 'أَنْشِدْ مَعِي', clip: 'journey-sing', draft: true, note: 'Before a line of the names song: sing with me' },
  turn: { text: 'دَوْرُكَ الْآنَ', clip: 'journey-turn', draft: true, note: 'After a letter\'s card: your turn now (he says its sounds back)' },
  repeat: { text: 'اِسْمَعْ وَرَدِّدْ', clip: 'path-meet' },
  watch: { text: 'اُنْظُرْ كَيْفَ تَتَصَافَحُ الْحُرُوفُ', clip: 'journey-watch', draft: true, note: 'Before he watches a word\'s letters shake hands: see how the letters shake hands' },
  /* these two are the letters activity's own lines, drafts too, with their cards under "Letters shake hands" on the Record page */
  who: { text: 'أَيُّ حَرْفٍ هَذَا؟', clip: 'shake-who', draft: true, elsewhere: true },
  find: { text: 'اِلْمِسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ', clip: 'shake-find', draft: true, elsewhere: true },
  slide: { text: 'اِسْحَبِ الدَّائِرَةَ تَحْتَ الْكَلِمَةِ', clip: 'path-blend' },
  build: { text: 'رَكِّبِ الْكَلِمَةَ', clip: 'build-word' },
  came: { text: 'مَنْ جَاءَ إِلَى الْمَزْرَعَةِ؟', clip: 'journey-came', draft: true, note: 'Back at the farm after a stop\'s mission, an animal waits to be let in: who has come to the farm?' },
  /* the forest and the garden */
  toForest: { text: 'هَيَّا بِنَا إِلَى الْغَابَةِ', clip: 'journey-to-forest', draft: true, note: 'At the farm\'s end, before the ride on: let us go to the forest' },
  cameForest: { text: 'مَنْ جَاءَ إِلَى الْغَابَةِ؟', clip: 'journey-came-forest', draft: true, note: 'Back in the forest after a stop\'s mission, a bird or an animal waits to be let in: who has come to the forest?' },
  toGarden: { text: 'هَيَّا بِنَا إِلَى الْحَدِيقَةِ', clip: 'journey-to-garden', draft: true, note: 'At the forest\'s end, before the ride on: let us go to the garden' },
  cameGarden: { text: 'مَنْ جَاءَ إِلَى الْحَدِيقَةِ؟', clip: 'journey-came-garden', draft: true, note: 'Back in the garden after a stop\'s mission, a visitor waits to be let in: who has come to the garden?' },
};

/* Praise, in the father's order (plan, section 8); the words on the screen are the recording's. */
const JOURNEY_PRAISE = {
  mission: { text: 'أحسنت', clip: 'well-done' },
  stop: { text: 'مَا شَاءَ اللَّهُ', clip: 'mashaallah' },
  place: { text: 'اللَّهُ أَكْبَرُ', clip: ['takbeer', 'allahu-akbar'] },
};

/* The names song (the father's own voice, from the IQRA app): its four lines of seven letters. */
const JOURNEY_SONG = {
  clip: 'song-names.wav', times: 'audio/song-names.timings.json',
  lines: [['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ'], ['د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص'], ['ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق'], ['ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي']],
};
/* The sounds song (his voice too, from the IQRA app): every letter with its fatha, its damma and its kasra,
   a letter at a time, in the cards' order. */
const JOURNEY_SOUNDS_SONG = { clip: 'song-sounds.wav', times: 'audio/song-sounds.timings.json' };

const JOURNEY_PLACES = [
  /* home: the belt, the du'a of riding, and off he goes (the driving game, one ride) */
  { id: 'home', name: 'الْبَيْتُ', clip: 'place-home', line: 'toFarm', next: { road: 'farm', to: 'farm', line: 'toFarm' }, stops: [] },
  {
    id: 'farm', name: 'الْمَزْرَعَةُ', clip: 'place-farm', line: 'came', road: 'farm',
    /* when its last stop is finished: the song's first line (ا to خ); then the way on to the forest opens */
    ends: [{ song: 'names', line: 0 }], next: { road: 'forest', to: 'forest', line: 'toForest' },
    /* the first story comes with the fourth stop and the second with the seventh (plan, section 5) */
    stops: [
      { id: 'gate', thing: 'hutch', kind: 'card', letters: ['ء'], grows: { animal: 'rabbit', word: 'أَرْنَب' } },
      { id: 'pond', thing: 'pond', kind: 'card', letters: ['ب', 'ت', 'ث'], grows: { animal: 'duck', word: 'بَطَّة' } },
      {
        id: 'barn', thing: 'barn', kind: 'read', group: ['ب', 'ت', 'ث'],
        /* the alif that stretches the fatha, met here with its name from the song */
        stretch: { letter: 'ا', pairs: [['بَ', 'بَا'], ['تَ', 'تَا']] },
        watch: ['بَاب', 'أَب'],
        who: [{ word: 'بَاب', at: 0, among: 'بتث' }, { word: 'كُتُب', at: 1, among: 'تبث' }, { word: 'ثُعْبَان', at: 0, among: 'ثتب' }],
        find: ['ب', 'ت'],
        slide: ['أَب', 'بَاب'], build: ['بَاب'],
        gates: [{ ask: 'بَاب', signs: ['بَاب', 'بَا', 'بَ'] }, { ask: 'أَب', signs: ['أَب', 'بَاب', 'بَا'] }, { ask: 'بَاب', signs: ['بَاب', 'أَب', 'تَا'] }],
        aloud: ['أَب', 'بَاب'], reads: ['أَب', 'بَاب'],
        grows: { animal: 'cow', word: 'بَقَرَة' },
      },
      { id: 'field', thing: 'pasture', kind: 'card', letters: ['ج', 'ح', 'خ'], grows: { animal: 'sheep', word: 'خَرُوف' }, story: 'zamzam' },
      {
        id: 'stable', thing: 'stable', kind: 'read', group: ['ج', 'ح', 'خ'],
        watch: ['تَاج', 'جَبَل'],
        who: [{ word: 'مَسْجِد', at: 2, among: 'جحخ' }, { word: 'خُبْز', at: 0, among: 'خجح' }, { word: 'بَحْر', at: 1, among: 'حجخ' }],
        find: ['ج', 'خ'],
        slide: ['أَخ', 'تَاج'], build: ['تَاج'],
        gates: [{ ask: 'أَخ', signs: ['أَخ', 'أَب', 'تَاج'] }, { ask: 'تَاج', signs: ['تَاج', 'بَاب', 'أَخ'] }, { ask: 'بَاب', signs: ['بَاب', 'تَاج', 'أَب'] }],
        aloud: ['أَخ', 'تَاج'], reads: ['أَخ', 'تَاج'],
        grows: { animal: 'horse', word: 'فَرَس' },
      },
      { id: 'coop', thing: 'coop', kind: 'card', letters: ['د', 'ذ'], grows: { animal: 'rooster', word: 'دِيك' } },
      {
        id: 'yard', thing: 'yard', kind: 'read', group: ['د', 'ذ'],
        watch: ['دَجَاج', 'بَلَد'],
        who: [{ word: 'بَلَد', at: 2, among: 'دذب' }, { word: 'نَافِذَة', at: 3, among: 'ذدت' }, { word: 'جَبَل', at: 1, among: 'بتث' }],
        find: ['د', 'ذ'],
        slide: ['دَجَاج'], build: ['دَجَاج'],
        gates: [{ ask: 'دَجَاج', signs: ['دَجَاج', 'تَاج', 'بَاب'] }, { ask: 'تَاج', signs: ['تَاج', 'دَجَاج', 'أَخ'] }, { ask: 'أَخ', signs: ['أَخ', 'أَب', 'دَجَاج'] }],
        aloud: ['دَجَاج', 'بَاب'], reads: ['دَجَاج'],
        grows: { animal: 'hens', word: 'دَجَاج' }, story: 'ibrahim',
      },
    ],
  },
  {
    /* the forest (plan, section 4): the cards ر to غ; a bird or an animal of the woods comes with each stop.
       Its reading words: دَار، أَسَد، شَرِبَ، رُطَب, which the site has, and the plan's candidates, drafts all. */
    id: 'forest', name: 'الْغَابَةُ', clip: 'place-forest', line: 'cameForest', road: 'forest',
    ends: [{ song: 'names', line: 1 }], next: { road: 'garden', to: 'garden', line: 'toGarden' },
    stops: [
      { id: 'oak', thing: 'oak', kind: 'card', letters: ['ر', 'ز'], grows: { animal: 'sparrow', word: 'عُصْفُور' } },
      {
        id: 'brook', thing: 'brook', kind: 'read', group: ['ر', 'ز'],
        watch: ['دَار', 'جَزَر'],
        who: [{ word: 'دَار', at: 2, among: 'رزد' }, { word: 'خُبْز', at: 2, among: 'زرذ' }, { word: 'بَحْر', at: 2, among: 'رذز' }],
        find: ['ر', 'ز'],
        slide: ['دَار', 'جَزَر'], build: ['حَجَر'],
        gates: [{ ask: 'دَار', signs: ['دَار', 'دَجَاج', 'جَزَر'] }, { ask: 'جَزَر', signs: ['جَزَر', 'حَجَر', 'تَاج'] }, { ask: 'حَجَر', signs: ['حَجَر', 'جَزَر', 'دَار'] }],
        aloud: ['دَار', 'حَجَر'], reads: ['دَار', 'جَزَر', 'حَجَر'],
        grows: { animal: 'fox', word: 'ثَعْلَب' },
      },
      { id: 'log', thing: 'log', kind: 'card', letters: ['س', 'ش'], grows: { animal: 'squirrel', word: 'سِنْجَاب' } },
      {
        id: 'stump', thing: 'stump', kind: 'read', group: ['س', 'ش'],
        watch: ['أَسَد', 'شَجَر'],
        who: [{ word: 'أَسَد', at: 1, among: 'سشث' }, { word: 'شَمْس', at: 0, among: 'شسث' }, { word: 'فَرَس', at: 2, among: 'سشث' }],
        find: ['س', 'ش'],
        slide: ['شَرِبَ', 'جَرَس'], build: ['شَجَر'],
        gates: [{ ask: 'أَسَد', signs: ['أَسَد', 'جَرَس', 'دَار'] }, { ask: 'شَجَر', signs: ['شَجَر', 'حَجَر', 'جَرَس'] }, { ask: 'جَرَس', signs: ['جَرَس', 'جَزَر', 'شَجَر'] }],
        aloud: ['أَسَد', 'شَرِبَ'], reads: ['أَسَد', 'شَرِبَ', 'جَرَس', 'شَجَر'],
        /* the third story comes with the forest's fourth stop (plan, section 5) */
        grows: { animal: 'owl', word: 'بُومَة' }, story: 'adam',
      },
      { id: 'rocks', thing: 'rocks', kind: 'card', letters: ['ص', 'ض'], grows: { animal: 'falcon', word: 'صَقْر' } },
      { id: 'pines', thing: 'pines', kind: 'card', letters: ['ط', 'ظ'], grows: { animal: 'birds', word: 'طُيُور' } },
      {
        id: 'pool', thing: 'pool', kind: 'read', group: ['ص', 'ض', 'ط', 'ظ'],
        watch: ['رُطَب', 'صَبَاح'],
        who: [{ word: 'صُوَر', at: 0, among: 'صضس' }, { word: 'أَخْضَر', at: 2, among: 'ضصط' }, { word: 'مَطَر', at: 1, among: 'طظص' }, { word: 'ظَلَام', at: 0, among: 'ظطض' }],
        find: ['ص', 'ط'],
        slide: ['رُطَب', 'صَبَاح'], build: ['رُطَب'],
        gates: [{ ask: 'رُطَب', signs: ['رُطَب', 'صَبَاح', 'شَجَر'] }, { ask: 'صَبَاح', signs: ['صَبَاح', 'رُطَب', 'جَرَس'] }, { ask: 'شَجَر', signs: ['شَجَر', 'صَبَاح', 'دَار'] }],
        aloud: ['رُطَب', 'صَبَاح'], reads: ['رُطَب', 'صَبَاح'],
        grows: { animal: 'frog', word: 'ضِفْدَع' },
      },
      { id: 'bush', thing: 'bush', kind: 'card', letters: ['ع', 'غ'], grows: { animal: 'deer', word: 'غَزَال' } },
      {
        id: 'hut', thing: 'hut', kind: 'read', group: ['ع', 'غ'],
        watch: ['شَارِع', 'غُرَاب'],
        who: [{ word: 'عُصْفُور', at: 0, among: 'عغح' }, { word: 'صَغِير', at: 1, among: 'غعخ' }, { word: 'كَعْبَة', at: 1, among: 'عغح' }],
        find: ['ع', 'غ'],
        /* (شَارِع is watched, built and read aloud, but not slid or asked for by voice: its شَا has no recording
           yet, so it cannot be sounded out until it has one or the word itself is recorded) */
        slide: ['غُرَاب'], build: ['شَارِع'],
        gates: [{ ask: 'غُرَاب', signs: ['غُرَاب', 'شَارِع', 'جَرَس'] }, { ask: 'صَبَاح', signs: ['صَبَاح', 'شَارِع', 'غُرَاب'] }, { ask: 'شَجَر', signs: ['شَجَر', 'شَارِع', 'رُطَب'] }],
        aloud: ['شَارِع', 'غُرَاب'], reads: ['شَارِع', 'غُرَاب'],
        grows: { animal: 'crow', word: 'غُرَاب' },
      },
    ],
  },
  {
    /* the garden: the cards ف to ي, and most of the site's own words; a visitor comes with each stop, its
       flowers open, and its fountain runs when it is finished. The song's third line (ض to ق) is sung when its
       letters are done, at the second stop; at the garden's end the fourth, then the whole song, then the
       sounds song. */
    id: 'garden', name: 'الْحَدِيقَةُ', clip: 'place-garden', line: 'cameGarden', road: 'garden',
    ends: [{ song: 'names', line: 3 }, { song: 'names' }, { song: 'sounds' }],
    stops: [
      { id: 'arch', thing: 'arch', kind: 'card', letters: ['ف', 'ق'], grows: { animal: 'butterfly', word: 'فَرَاشَة' } },
      {
        id: 'bench', thing: 'bench', kind: 'read', group: ['ف', 'ق'],
        watch: ['فَرَس', 'قَمَر'],
        who: [{ word: 'فِيل', at: 0, among: 'فقغ' }, { word: 'بَقَرَة', at: 1, among: 'قفغ' }, { word: 'أَصْفَر', at: 2, among: 'فقع' }],
        find: ['ف', 'ق'],
        slide: ['فَرَس', 'طَبَق'], build: ['طَبَق'],
        gates: [{ ask: 'فَرَس', signs: ['فَرَس', 'جَرَس', 'شَجَر'] }, { ask: 'طَبَق', signs: ['طَبَق', 'رُطَب', 'غُرَاب'] }, { ask: 'غُرَاب', signs: ['غُرَاب', 'شَارِع', 'صَبَاح'] }],
        aloud: ['فَرَس', 'طَبَق'], reads: ['فَرَس', 'طَبَق'],
        grows: { animal: 'cat', word: 'قِطَّة' }, sings: { song: 'names', line: 2 },
      },
      { id: 'roses', thing: 'roses', kind: 'card', letters: ['ك', 'ل'], grows: { animal: 'bird', word: 'طَيْر' } },
      {
        id: 'lily', thing: 'lily', kind: 'read', group: ['ك', 'ل'],
        watch: ['كِتَاب', 'جَبَل'],
        who: [{ word: 'كَلْب', at: 0, among: 'كلق' }, { word: 'بَلَد', at: 1, among: 'لكا' }, { word: 'سَمَك', at: 2, among: 'كلف' }],
        find: ['ك', 'ل'],
        slide: ['كِتَاب', 'جَبَل'], build: ['بَلَد'],
        gates: [{ ask: 'كِتَاب', signs: ['كِتَاب', 'كُتُب', 'لُعَب'] }, { ask: 'جَبَل', signs: ['جَبَل', 'بَلَد', 'طَبَق'] }, { ask: 'بَلَد', signs: ['بَلَد', 'جَبَل', 'كِتَاب'] }],
        aloud: ['كُتُب', 'بَلَد'], reads: ['كِتَاب', 'جَبَل', 'بَلَد', 'كُتُب', 'لُعَب'],
        grows: { animal: 'tortoise', word: 'سُلَحْفَاة' },
      },
      { id: 'tulips', thing: 'tulips', kind: 'card', letters: ['م', 'ن'], grows: { animal: 'bee', word: 'نَحْلَة' } },
      {
        id: 'glass', thing: 'glass', kind: 'read', group: ['م', 'ن'],
        watch: ['جَمَل', 'سُفُن'],
        who: [{ word: 'جَمَل', at: 1, among: 'مفق' }, { word: 'قَلَم', at: 2, among: 'مفق' }, { word: 'نَار', at: 0, among: 'نبت' }],
        find: ['م', 'ن'],
        slide: ['مَطَر', 'سَمَك'], build: ['قَمَر'],
        gates: [{ ask: 'قَمَر', signs: ['قَمَر', 'قَلَم', 'نَمِر'] }, { ask: 'سَمَك', signs: ['سَمَك', 'سُفُن', 'جَمَل'] }, { ask: 'مَطَر', signs: ['مَطَر', 'نَار', 'عَلَم'] }],
        aloud: ['قَلَم', 'جَمَل'], reads: ['مَطَر', 'سَمَك', 'قَمَر', 'قَلَم', 'جَمَل', 'نَمِر', 'سُفُن', 'نَار', 'عَلَم'],
        grows: { animal: 'dove', word: 'يَمَامَة' },
      },
      { id: 'trellis', thing: 'trellis', kind: 'card', letters: ['ه', 'و', 'ي'], grows: { animal: 'hoopoe', word: 'هُدْهُد' } },
      {
        id: 'bath', thing: 'bath', kind: 'read', group: ['ه', 'و', 'ي'],
        /* the waw and the ya that stretch the damma and the kasra, as the alif stretched the fatha at the farm */
        stretch: [{ letter: 'و', pairs: [['بُ', 'بُو'], ['نُ', 'نُو']] }, { letter: 'ي', pairs: [['بِ', 'بِي'], ['فِ', 'فِي']] }],
        watch: ['نُور', 'فِيل'],
        who: [{ word: 'وَلَد', at: 0, among: 'ورز' }, { word: 'أَبِي', at: 2, among: 'يبن' }, { word: 'كُوب', at: 1, among: 'ورد' }],
        find: ['و', 'ي'],
        slide: ['نُور', 'فِيل'], build: ['حُوت'],
        gates: [{ ask: 'نُور', signs: ['نُور', 'نَار', 'نَمِر'] }, { ask: 'فِيل', signs: ['فِيل', 'فَرَس', 'سُفُن'] }, { ask: 'حُوت', signs: ['حُوت', 'تُوت', 'كُتُب'] }],
        aloud: ['تُوت', 'فِيل'], reads: ['نُور', 'فِيل', 'حُوت', 'تُوت'],
        grows: { animal: 'bulbul', word: 'بُلْبُل' },
      },
      {
        id: 'fountain', thing: 'fountain', kind: 'read', group: ['ه', 'و', 'ي'],
        watch: ['هِلَال', 'كَبِير'],
        who: [{ word: 'صَغِير', at: 2, among: 'يبن' }, { word: 'طَوِيل', at: 1, among: 'ورز' }, { word: 'هِلَال', at: 0, among: 'همف' }],
        find: ['ه', 'ن'],
        slide: ['وَلَد', 'كَبِير'], build: ['هِلَال'],
        gates: [{ ask: 'وَلَد', signs: ['وَلَد', 'بَلَد', 'جَمَل'] }, { ask: 'صَغِير', signs: ['صَغِير', 'كَبِير', 'سَرِير'] }, { ask: 'هِلَال', signs: ['هِلَال', 'طَوِيل', 'جَدِيد'] }],
        aloud: ['كَبِير', 'صَغِير'], reads: ['وَلَد', 'كَبِير', 'صَغِير', 'هِلَال', 'طَوِيل', 'سَرِير', 'جَدِيد', 'كُوب'],
        grows: { animal: 'peacock', word: 'طَاوُوس' },
      },
    ],
  },
];

/* A card as the page shows it: the father's lines with the one spelling the
   plan names («انْظُرْ» shown as «اُنْظُرْ»), and what each line holds, read from
   the line itself: the sound after the colon and the word before the mark. */
function journeyCard(letter) {
  const card = JOURNEY_CARDS.find((c) => c.letter === letter);
  if (!card) return null;
  const info = JOURNEY_LETTERS[letter];
  const lines = card.lines.map((line) => line.replace(/^انْظُرْ/, 'اُنْظُرْ'));
  const parts = lines.slice(1).map((line, i) => {
    /* (the ي's kasra line holds a sentence before its word: the word is what follows the last colon; such a
       line shows no picture, by the father's word of 2026-12-12: a picture there would say its word begins
       with the letter) */
    const m = /: (\S+)\. (.+)!$/.exec(line), tail = m ? m[2] : '', said = tail.split(': ').pop(), plain = !tail.includes(': ');
    /* as the word stands alone: no tanween (before ى or ا the fathatan leaves its fatha: ضُحًى is ضُحَى), and a
       verb without its last damma (يُشِيرُ is يُشِير) */
    const alone = said.replace(/ً(?=[ىا]$)/, 'َ').replace(/[ًٌٍ]/g, '').replace(/ُ$/, '');
    const known = JOURNEY_WORDS[alone] || {};
    /* clip: the line's own recording, to be made; said: the letter spoken with this vowel; wordClip and pic: the word's own */
    return {
      vowel: 'aui'[i], line, clip: `card-${info.id}-${'aui'[i]}`,
      sound: m ? m[1] : '', said: `letter-${info.id}-${'aui'[i]}`,
      word: said, alone, wordClip: known.clip || null, pic: plain ? known.pic || null : null, draft: Boolean(known.draft), plain,
    };
  });
  return { n: card.n, letter, title: card.title, id: info.id, name: `name-${info.id}`, open: { line: lines[0], clip: `card-${info.id}-0` }, parts };
}

/* A letter with each short vowel, as it is shown and said: بَ بُ بِ (the hamza on its seat: أَ أُ إِ). */
function journeySounds(letter) {
  const info = JOURNEY_LETTERS[letter];
  const shown = info.sounds || ['َ', 'ُ', 'ِ'].map((mark) => letter + mark);
  return shown.map((text, i) => ({ text, letter, vowel: 'aui'[i], clip: `letter-${info.id}-${'aui'[i]}` }));
}

/* A word whose own recording is not made yet can still be said: by its
   pieces, one after another, as the slide sounds a word out (تَا then ج).
   The recordings of the pieces, in order; a piece that only begins a long
   vowel is left to the piece that completes it. */
function journeySpell(word) {
  const pieces = (typeof wordPieces !== 'undefined' ? wordPieces : require('./word-pieces.js')).pieces(word);
  return pieces.filter((p, i) => !(pieces[i + 1] && /-(aa|ii|uu|ay|aw)$/.test(pieces[i + 1].clip))).map((p) => journeyPiece(p.clip));
}

/* A piece's recording as the journey plays it: the reading path's own
   (snd-<letter>-<mark>), or, where that one is not made and the piece is a
   letter with a short vowel, the same letter spoken with that vowel, which
   came from the IQRA app (letter-<id>-a, -u, -i). Given as the list the
   sound module tries in order; a piece with no stand-in is its own name. */
function journeyPiece(clip) {
  const m = /^snd-([a-z]+)-([aui])$/.exec(clip);
  if (!m) return clip;
  const names = (typeof wordPieces !== 'undefined' ? wordPieces : require('./word-pieces.js')).NAMES;
  const letter = Object.keys(JOURNEY_LETTERS).find((l) => names[l] === m[1]);
  return letter && letter !== 'ا' ? [clip, `letter-${JOURNEY_LETTERS[letter].id}-${m[2]}`] : clip;
}

/* What he has met when he comes to a stop: the letters of the cards before
   it, a letter that stretches once a reading stop has shown it stretching
   (the alif at the farm; the waw and the ya in the garden), and the marks
   (the three short vowels come with the first card; the long vowels with
   the letters that stretch; a word that stands alone ends on a bare letter). */
function journeyMet(placeId, stopIndex) {
  const letters = new Set(), marks = new Set();
  for (const place of JOURNEY_PLACES) {
    for (let i = 0; i < place.stops.length; i++) {
      if (place.id === placeId && i >= stopIndex) return { letters, marks };
      const stop = place.stops[i];
      if (stop.kind === 'card') { stop.letters.forEach((l) => letters.add(l)); ['fatha', 'damma', 'kasra', 'bare'].forEach((m) => marks.add(m)); }
      for (const st of [].concat(stop.stretch || [])) { letters.add(st.letter); marks.add('long'); }
    }
    if (place.id === placeId) break;
  }
  return { letters, marks };
}

/* The letters that carry a place's reading: those of the words he reads there. They get more of the turns. */
function journeyHeavy(place) {
  const heavy = new Set();
  for (const stop of place.stops) for (const word of stop.reads || []) for (const ch of word) {
    if (/[ً-ْٰ]/.test(ch) || ch === 'ا') continue;
    heavy.add('أإآؤئ'.includes(ch) ? 'ء' : ch);
  }
  return heavy;
}

if (typeof module !== 'undefined') module.exports = { JOURNEY_CARDS, JOURNEY_LETTERS, JOURNEY_WORDS, JOURNEY_LINES, JOURNEY_PRAISE, JOURNEY_SONG, JOURNEY_SOUNDS_SONG, JOURNEY_PLACES, journeyCard, journeySounds, journeySpell, journeyPiece, journeyMet, journeyHeavy };
