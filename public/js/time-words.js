/* التَّرْتِيبُ, ordering events in time, the first activity of the door
   الْوَقْتُ وَالزَّمَنُ (the father's request of 2026-12-02: "teaching the
   sequence of events in time"; the plan is docs/time-plan.md). Of the 33
   sequences drafted (his six and Claude's 27) he kept 28: he dropped the wudu
   of the mouth and nose ("the faceless pictures are hard to tell apart"),
   Ramadan ("he doesn't know it yet"), the masjid's five parts, Eid and Zamzam.
   Loaded by the activity's games (order.html), the Record page and
   tools/list-egyptian.js.

   A sequence: its id, its level (five levels, the easiest first), a title for
   the parents (never shown to the child), and its steps in the order they
   happen. A step: its picture (under images/), its text in Fusha, shown and
   said, and in Egyptian (`masri`), shown and said when the Egyptian
   recording is the one that plays. Its clip is order-<sequence>-<n>, with
   -masri for the Egyptian, unless `clip` names a recording the site already
   has (the salah door's stations, the building game's parts): then the text
   is that recording's, exactly.

   `fusha: true`: the sequence is Fusha only, text and voice, as the salah
   door is (the father, 2026-11-26). `father: true`: one of the six the
   father gave. `pending`: its pictures are not made yet, so the games leave
   it out.

   The wording is Claude's; the father let it stand when he had the activity
   built (2026-12-02). */
const TIME_SEQUENCES = [
  /* Level 1: the father's six. */
  {
    id: 'day', level: 1, father: true, title: 'Waking up, breakfast, sleeping',
    steps: [
      { picture: 'time/day-1', text: 'يَسْتَيْقِظُ', masri: 'بيصحى' },
      { picture: 'time/day-2', text: 'يُفْطِرُ', masri: 'بيفطر' },
      { picture: 'time/day-3', text: 'يَنَامُ', masri: 'بينام' },
    ],
  },
  {
    id: 'plant', level: 1, father: true, title: 'Planting a seed, watering it, the plant grows',
    steps: [
      { picture: 'time/plant-1', text: 'يَزْرَعُ الْبِذْرَةَ', masri: 'بيزرع البدرة' },
      { picture: 'time/plant-2', text: 'يَسْقِيهَا', masri: 'بيسقيها' },
      { picture: 'time/plant-3', text: 'تَكْبُرُ النَّبْتَةُ', masri: 'الزرعة بتكبر' },
    ],
  },
  {
    id: 'sun', level: 1, father: true, title: 'Sunrise, noon, sunset, night',
    steps: [
      { picture: 'time/sun-1', text: 'شُرُوقُ الشَّمْسِ', masri: 'الشمس بتطلع' },
      { picture: 'time/sun-2', text: 'الظُّهْرُ', masri: 'الضهر' },
      { picture: 'time/sun-3', text: 'غُرُوبُ الشَّمْسِ', masri: 'الشمس بتغرب' },
      { picture: 'time/sun-4', text: 'اللَّيْلُ', masri: 'الليل' },
    ],
  },
  {
    id: 'cake', level: 1, father: true, title: 'Uncooked food, the oven, cooked food',
    steps: [
      { picture: 'time/cake-1', text: 'يَخْلِطُ', masri: 'بيخلط' },
      { picture: 'time/cake-2', text: 'فِي الْفُرْنِ', masri: 'في الفرن' },
      { picture: 'time/cake-3', text: 'نَضِجَتِ الْكَعْكَةُ', masri: 'الكيكة استوت' },
    ],
  },
  {
    id: 'study', level: 1, father: true, title: 'Study, test, prize',
    steps: [
      { picture: 'time/study-1', text: 'يُذَاكِرُ', masri: 'بيذاكر' },
      { picture: 'time/study-2', text: 'الِامْتِحَانُ', masri: 'الامتحان' },
      { picture: 'time/study-3', text: 'الْجَائِزَةُ', masri: 'الجايزة' },
    ],
  },
  {
    id: 'race', level: 1, father: true, title: 'Training, the race, the winner',
    steps: [
      { picture: 'time/race-1', text: 'يَتَدَرَّبُ', masri: 'بيتمرن' },
      { picture: 'time/race-2', text: 'السِّبَاقُ', masri: 'السباق' },
      { picture: 'time/race-3', text: 'يَفُوزُ', masri: 'بيكسب' },
    ],
  },

  /* Level 2: three steps; the prayer and wudu as the salah door shows them. */
  {
    id: 'salah-a', level: 2, fusha: true, title: 'The prayer: takbir, bowing, prostration',
    steps: [
      { picture: 'salah/takbir', text: 'تَكْبِيرَةُ الْإِحْرَامِ', clip: 'station-takbir' },
      { picture: 'salah/ruku', text: 'الرُّكُوعُ', clip: 'station-ruku' },
      { picture: 'salah/sujud', text: 'السُّجُودُ', clip: 'station-sujud' },
    ],
  },
  {
    id: 'wudu-a', level: 2, fusha: true, title: 'Wudu: the hands, the face, the feet',
    steps: [
      { picture: 'salah/wudu-hands', text: 'أَغْسِلُ كَفَّيَّ', clip: 'wudu-hands' },
      { picture: 'salah/wudu-face', text: 'أَغْسِلُ وَجْهِي', clip: 'wudu-face' },
      { picture: 'salah/wudu-foot-right', text: 'أَغْسِلُ رِجْلِيَ الْيُمْنَى إِلَى الْكَعْبَيْنِ', clip: 'wudu-foot-right' },
    ],
  },
  {
    id: 'masjid-a', level: 2, title: 'Building the masjid: foundation, walls, dome',
    steps: [
      { picture: 'time/masjid-1', text: 'الْأَسَاسُ', clip: 'part-foundation' },
      { picture: 'time/masjid-2', text: 'الْجُدْرَانُ', clip: 'part-walls' },
      { picture: 'time/masjid-3', text: 'الْقُبَّةُ', clip: 'part-dome' },
    ],
  },
  {
    id: 'bedtime', level: 2, title: 'Bedtime: teeth, du\'a, sleep on the right side',
    steps: [
      { picture: 'day/teeth', text: 'يُنَظِّفُ أَسْنَانَهُ', masri: 'بيغسل سنانه' },
      { picture: 'day/bed', text: 'يَدْعُو قَبْلَ النَّوْمِ', masri: 'بيدعي قبل ما ينام' },
      { picture: 'day/nap', text: 'يَنَامُ عَلَى جَنْبِهِ الْأَيْمَنِ', masri: 'بينام على جنبه اليمين' },
    ],
  },
  {
    id: 'butterfly', level: 2, title: 'Caterpillar, chrysalis, butterfly',
    steps: [
      { picture: 'time/butterfly-1', text: 'الْيَرَقَةُ', masri: 'الدودة' },
      { picture: 'time/butterfly-2', text: 'الشَّرْنَقَةُ', masri: 'الشرنقة' },
      { picture: 'time/butterfly-3', text: 'الْفَرَاشَةُ', masri: 'الفراشة' },
    ],
  },
  {
    id: 'ice', level: 2, title: 'Ice melts into water',
    steps: [
      { picture: 'time/ice-1', text: 'مُكَعَّبُ الثَّلْجِ', masri: 'مكعب التلج' },
      { picture: 'time/ice-2', text: 'يَذُوبُ', masri: 'بيدوب' },
      { picture: 'time/ice-3', text: 'صَارَ مَاءً', masri: 'بقى مية' },
    ],
  },

  /* Level 3: three steps from everyday life. */
  {
    id: 'shoes', level: 3, title: 'Socks, shoes, out to play',
    steps: [
      { picture: 'time/shoes-1', text: 'يَلْبَسُ الْجَوْرَبَ', masri: 'بيلبس الشراب' },
      { picture: 'time/shoes-2', text: 'يَلْبَسُ الْحِذَاءَ', masri: 'بيلبس الجزمة' },
      { picture: 'time/shoes-3', text: 'يَخْرُجُ لِيَلْعَبَ', masri: 'بيخرج يلعب' },
    ],
  },
  {
    id: 'rain', level: 3, title: 'Dry land, rain, the land turns green',
    steps: [
      { picture: 'time/rain-1', text: 'أَرْضٌ جَافَّةٌ', masri: 'أرض ناشفة' },
      { picture: 'time/rain-2', text: 'الْمَطَرُ', masri: 'المطر' },
      { picture: 'time/rain-3', text: 'تَخْضَرُّ الْأَرْضُ', masri: 'الأرض بتخضر' },
    ],
  },
  {
    id: 'laundry', level: 3, title: 'Dirty clothes, the washing machine running, clean clothes',
    steps: [
      { picture: 'time/laundry-1', text: 'مَلَابِسُ مُتَّسِخَةٌ', masri: 'هدوم وسخة' },
      { picture: 'time/laundry-2', text: 'فِي الْغَسَّالَةِ', masri: 'في الغسالة' },
      { picture: 'time/laundry-3', text: 'مَلَابِسُ نَظِيفَةٌ', masri: 'هدوم نضيفة' },
    ],
  },
  {
    id: 'moon', level: 3, title: 'The moon grows: crescent, gibbous, full',
    steps: [
      { picture: 'time/moon-1', text: 'الْهِلَالُ', masri: 'الهلال' },
      { picture: 'time/moon-2', text: 'الْقَمَرُ الْأَحْدَبُ', masri: 'القمر قرّب يبقى بدر' },
      { picture: 'time/moon-3', text: 'الْبَدْرُ', masri: 'البدر' },
    ],
  },
  {
    id: 'meal', level: 3, title: 'Wash the hands, eat with the right hand, take the plate away',
    steps: [
      { picture: 'time/meal-1', text: 'يَغْسِلُ يَدَيْهِ', masri: 'بيغسل إيديه' },
      { picture: 'time/meal-2', text: 'يَأْكُلُ بِيَمِينِهِ', masri: 'بياكل بإيده اليمين' },
      { picture: 'time/meal-3', text: 'يَحْمِلُ طَبَقَهُ إِلَى الْمَطْبَخِ', masri: 'بيودّي طبقه المطبخ' },
    ],
  },
  {
    id: 'archery', level: 3, title: 'Archery: draw, shoot, hit',
    steps: [
      { picture: 'time/archery-1', text: 'يَشُدُّ الْقَوْسَ', masri: 'بيشد القوس' },
      { picture: 'time/archery-2', text: 'يَرْمِي السَّهْمَ', masri: 'بيرمي السهم' },
      { picture: 'time/archery-3', text: 'يُصِيبُ الْهَدَفَ', masri: 'بيصيب الهدف' },
    ],
  },

  /* Level 4: four steps. */
  {
    id: 'masjid-go', level: 4, fusha: true, title: 'The adhan, wudu, walking to the masjid, the prayer in congregation (the father, the imam)',
    steps: [
      { picture: 'time/masjid-go-1', text: 'الْأَذَانُ', clip: 'sound-name-adhan' },
      { picture: 'time/masjid-go-2', text: 'يَتَوَضَّأُ' },
      { picture: 'time/masjid-go-3', text: 'يَمْشِي إِلَى الْمَسْجِدِ' },
      { picture: 'time/masjid-go-4', text: 'صَلَاةُ الْجَمَاعَةِ' },
    ],
  },
  {
    id: 'egg', level: 4, title: 'Egg, chick, hen',
    steps: [
      { picture: 'time/egg-1', text: 'الْبَيْضَةُ', masri: 'البيضة' },
      { picture: 'time/egg-2', text: 'الْكَتْكُوتُ', masri: 'الكتكوت' },
      { picture: 'time/egg-3', text: 'الدَّجَاجَةُ', masri: 'الفرخة' },
    ],
  },
  {
    id: 'salah-b', level: 4, fusha: true, title: 'The prayer: bowing, rising, prostration',
    steps: [
      { picture: 'salah/ruku', text: 'الرُّكُوعُ', clip: 'station-ruku' },
      { picture: 'salah/itidal', text: 'الرَّفْعُ مِنَ الرُّكُوعِ', clip: 'station-itidal' },
      { picture: 'salah/sujud', text: 'السُّجُودُ', clip: 'station-sujud' },
    ],
  },
  {
    id: 'juice', level: 4, title: 'Oranges, squeezing, drinking with the right hand',
    steps: [
      { picture: 'time/juice-1', text: 'الْبُرْتُقَالُ', masri: 'البرتقان' },
      { picture: 'time/juice-2', text: 'يَعْصِرُهُ', masri: 'بيعصره' },
      { picture: 'time/juice-3', text: 'يَشْرَبُ بِيَمِينِهِ', masri: 'بيشرب بإيده اليمين' },
    ],
  },
  {
    id: 'car', level: 4, title: "The seat belt, arriving at the grandmother's, greeting her",
    steps: [
      { picture: 'time/car-1', text: 'يَرْبِطُ حِزَامَ الْأَمَانِ', masri: 'بيربط الحزام' },
      { picture: 'time/car-2', text: 'يَصِلُ إِلَى بَيْتِ جَدَّتِهِ', masri: 'بيوصل بيت أنَّه' },
      { picture: 'time/car-3', text: 'يُسَلِّمُ عَلَى جَدَّتِهِ', masri: 'بيسلّم على أنَّه' },
    ],
  },

  /* Level 5: four and five steps. */
  {
    id: 'growing', level: 5, title: 'A baby, a young man, a grandfather',
    steps: [
      { picture: 'time/growing-1', text: 'الرَّضِيعُ', masri: 'النونو' },
      { picture: 'time/growing-2', text: 'الشَّابُّ', masri: 'الشاب' },
      { picture: 'time/growing-3', text: 'الْجَدُّ', masri: 'الجد' },
    ],
  },
  {
    id: 'factory', level: 5, title: 'The car factory: chassis, body, wheels',
    steps: [
      { picture: 'time/factory-1', text: 'الْهَيْكَلُ', clip: 'car-chassis' },
      { picture: 'time/factory-2', text: 'جِسْمُ السَّيَّارَةِ', clip: 'car-body' },
      { picture: 'time/factory-3', text: 'الْعَجَلَاتُ', clip: 'car-wheels' },
    ],
  },
  {
    id: 'bread', level: 5, title: 'Wheat, flour, bread',
    steps: [
      { picture: 'time/bread-1', text: 'الْقَمْحُ', masri: 'القمح' },
      { picture: 'time/bread-2', text: 'الدَّقِيقُ', masri: 'الدقيق' },
      { picture: 'time/bread-3', text: 'الْخُبْزُ', masri: 'العيش' },
    ],
  },

  {
    id: 'prayers', level: 5, fusha: true, title: 'Three of the prayers of the day: Fajr, Dhuhr, Maghrib',
    steps: [
      { picture: 'salah/time-fajr', text: 'صَلَاةُ الْفَجْرِ', clip: 'prayer-fajr' },
      { picture: 'salah/time-dhuhr', text: 'صَلَاةُ الظُّهْرِ', clip: 'prayer-dhuhr' },
      { picture: 'salah/time-maghrib', text: 'صَلَاةُ الْمَغْرِبِ', clip: 'prayer-maghrib' },
    ],
  },
  {
    id: 'salah-c', level: 5, fusha: true, title: 'The end of the prayer: prostration, tashahhud, salam',
    steps: [
      { picture: 'salah/sujud', text: 'السُّجُودُ', clip: 'station-sujud' },
      { picture: 'salah/tashahhud', text: 'التَّشَهُّدُ', clip: 'station-tashahhud' },
      { picture: 'salah/salam-right', text: 'التَّسْلِيمُ', clip: 'station-salam' },
    ],
  },
].map((sequence) => ({
  ...sequence,
  steps: sequence.steps.map((step, i) => ({ ...step, clip: step.clip || `order-${sequence.id}-${i + 1}` })),
}));

/* What the games say (drafts). The joining words are said between the
   steps' names when a sequence is told in order: «أَوَّلًا … ثُمَّ … وَأَخِيرًا …». */
const TIME_LINES = {
  first: { text: 'أَيُّهُمَا يَحْدُثُ أَوَّلًا؟', masri: 'أنهي اللي بيحصل الأول؟', clip: 'order-first' },
  before: { text: 'مَاذَا يَحْدُثُ قَبْلَ هَذَا؟', masri: 'إيه اللي بيحصل قبل ده؟', clip: 'order-before' },
  after: { text: 'مَاذَا يَحْدُثُ بَعْدَ هَذَا؟', masri: 'إيه اللي بيحصل بعد ده؟', clip: 'order-after' },
  order: { text: 'رَتِّبِ الصُّوَرَ', masri: 'رتّب الصور', clip: 'order-order' },
  firstly: { text: 'أَوَّلًا', masri: 'الأول', clip: 'order-firstly' },
  then: { text: 'ثُمَّ', masri: 'وبعدين', clip: 'order-then' },
  lastly: { text: 'وَأَخِيرًا', masri: 'وفي الآخر', clip: 'order-lastly' },
};

/* The three games of the door, by the ?g= of order.html. */
const TIME_GAMES = {
  first: { title: 'أَيُّهُمَا أَوَّلًا؟', line: 'first' },
  near: { title: 'الصُّورَةُ النَّاقِصَةُ', line: 'before' },
  all: { title: 'رَتِّبِ الصُّوَرَ', line: 'order' },
};

const TIME_LEVELS = [1, 2, 3, 4, 5].map((n) => TIME_SEQUENCES.filter((s) => s.level === n));

if (typeof module !== 'undefined') module.exports = { TIME_SEQUENCES, TIME_LINES, TIME_GAMES, TIME_LEVELS };
