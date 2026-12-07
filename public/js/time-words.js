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

   `topic`: the title over the round (TIME_TOPICS), its clip order-topic-<id>.

   `fusha: true`: the sequence is Fusha only, text and voice, as the salah
   door is (the father, 2026-11-26). `father: true`: one of the six the
   father gave. `pending`: its pictures are not made yet, so the games leave
   it out.

   The wording is Claude's; the father let it stand when he had the activity
   built (2026-12-02). His second look (2026-12-06) took out the way to the
   masjid, put school in the day in place of sleep, a hen on her egg before
   the egg hatches (so the chicken does not come before the egg), the
   grandmother at her door and then on her sofa (the car stopping at her house
   could be read as setting off), the old man, and the prayer without the
   rising from bowing, which looks like the opening takbir. His third look
   (the same day) put a farm field in place of the grandmother, made the chick
   الصُّوص, the ages صَبِيٌّ، شَابٌّ، شَيْخٌ (Egyptian طفل، شاب، رجل كبير), and
   gave every sequence a title, shown and said, that names what is put in
   order without giving the order away (`topic`, from TIME_TOPICS). His fourth
   look (that night) took out the prayer with the opening takbir, whose raised
   hands can be read as the rising from bowing: no sequence shows either. */
/* The titles over the rounds (the father, 2026-12-06: "a short title on top
   to tell what we are ordering ... describe the general activity without
   giving away the answer"). One without `masri` belongs only to sequences
   that are always said in Fusha. All Claude's drafts. */
const TIME_TOPICS = {
  morning: { text: 'الصَّبَاحُ', masri: 'الصبح' },
  plant: { text: 'النَّبْتَةُ', masri: 'الزرعة' },
  sun: { text: 'الشَّمْسُ', masri: 'الشمس' },
  cake: { text: 'الْكَعْكَةُ', masri: 'الكيكة' },
  success: { text: 'النَّجَاحُ', masri: 'النجاح' },
  running: { text: 'الْجَرْيُ', masri: 'الجري' },
  salah: { text: 'الصَّلَاةُ' },
  wudu: { text: 'الْوُضُوءُ' },
  masjid: { text: 'بِنَاءُ الْمَسْجِدِ' },
  bedtime: { text: 'وَقْتُ النَّوْمِ', masri: 'وقت النوم' },
  butterfly: { text: 'حَيَاةُ الْفَرَاشَةِ', masri: 'حياة الفراشة' },
  ice: { text: 'الثَّلْجُ', masri: 'التلج' },
  outside: { text: 'الْخُرُوجُ لِلَّعِبِ', masri: 'الخروج للعب' },
  land: { text: 'الْأَرْضُ الْعَطْشَى', masri: 'الأرض العطشانة' },
  laundry: { text: 'الْغَسِيلُ', masri: 'الغسيل' },
  moon: { text: 'الْقَمَرُ', masri: 'القمر' },
  meal: { text: 'وَقْتُ الطَّعَامِ', masri: 'وقت الأكل' },
  archery: { text: 'الرِّمَايَةُ', masri: 'الرماية' },
  coop: { text: 'فِي قُنِّ الدَّجَاجِ', masri: 'في عشة الفراخ' },
  juice: { text: 'الْعَصِيرُ', masri: 'العصير' },
  field: { text: 'فِي الْحَقْلِ', masri: 'في الغيط' },
  age: { text: 'عُمْرُ الْإِنْسَانِ', masri: 'عمر الإنسان' },
  factory: { text: 'مَصْنَعُ السَّيَّارَاتِ', masri: 'مصنع العربيات' },
  wheat: { text: 'رِحْلَةُ الْقَمْحِ', masri: 'رحلة القمح' },
  prayers: { text: 'أَوْقَاتُ الصَّلَاةِ' },
};

const TIME_SEQUENCES = [
  /* Level 1: the father's six. */
  {
    id: 'day', topic: 'morning', level: 1, father: true, title: 'Waking up, breakfast, going to school',
    steps: [
      { picture: 'time/day-1', text: 'يَسْتَيْقِظُ', masri: 'بيصحى' },
      { picture: 'time/day-2', text: 'يُفْطِرُ', masri: 'بيفطر' },
      { picture: 'time/day-3', text: 'يَذْهَبُ إِلَى الْمَدْرَسَةِ', masri: 'بيروح المدرسة' },
    ],
  },
  {
    id: 'plant', topic: 'plant', level: 1, father: true, title: 'Planting a seed, watering it, the plant grows',
    steps: [
      { picture: 'time/plant-1', text: 'يَزْرَعُ الْبِذْرَةَ', masri: 'بيزرع البدرة' },
      { picture: 'time/plant-2', text: 'يَسْقِيهَا', masri: 'بيسقيها' },
      { picture: 'time/plant-3', text: 'تَكْبُرُ النَّبْتَةُ', masri: 'الزرعة بتكبر' },
    ],
  },
  {
    id: 'sun', topic: 'sun', level: 1, father: true, title: 'Sunrise, noon, sunset, night',
    steps: [
      { picture: 'time/sun-1', text: 'شُرُوقُ الشَّمْسِ', masri: 'الشمس بتطلع' },
      { picture: 'time/sun-2', text: 'الظُّهْرُ', masri: 'الضهر' },
      { picture: 'time/sun-3', text: 'غُرُوبُ الشَّمْسِ', masri: 'الشمس بتغرب' },
      { picture: 'time/sun-4', text: 'اللَّيْلُ', masri: 'الليل' },
    ],
  },
  {
    id: 'cake', topic: 'cake', level: 1, father: true, title: 'Mixing the dough, the oven (the father puts it in), the cake',
    steps: [
      { picture: 'time/cake-1', text: 'يَخْلِطُ الْعَجِينَ', masri: 'بيخلط العجينة' },
      { picture: 'time/cake-2', text: 'فِي الْفُرْنِ', masri: 'في الفرن' },
      { picture: 'time/cake-3', text: 'نَضِجَتِ الْكَعْكَةُ', masri: 'الكيكة استوت' },
    ],
  },
  {
    id: 'study', topic: 'success', level: 1, father: true, title: 'Study, test, prize',
    steps: [
      { picture: 'time/study-1', text: 'يُذَاكِرُ', masri: 'بيذاكر' },
      { picture: 'time/study-2', text: 'الِامْتِحَانُ', masri: 'الامتحان' },
      { picture: 'time/study-3', text: 'الْجَائِزَةُ', masri: 'الجايزة' },
    ],
  },
  {
    id: 'race', topic: 'running', level: 1, father: true, title: 'Training, the race, the winner',
    steps: [
      { picture: 'time/race-1', text: 'يَتَدَرَّبُ', masri: 'بيتمرن' },
      { picture: 'time/race-2', text: 'السِّبَاقُ', masri: 'السباق' },
      { picture: 'time/race-3', text: 'يَفُوزُ', masri: 'بيكسب' },
    ],
  },

  /* Level 2: three steps; the prayer and wudu as the salah door shows them. */
  {
    id: 'salah-a', topic: 'salah', level: 2, fusha: true, title: 'The prayer: standing, bowing, prostration',
    steps: [
      { picture: 'salah/qiyam', text: 'الْقِيَامُ', clip: 'station-qiyam' },
      { picture: 'salah/ruku', text: 'الرُّكُوعُ', clip: 'station-ruku' },
      { picture: 'salah/sujud', text: 'السُّجُودُ', clip: 'station-sujud' },
    ],
  },
  {
    id: 'wudu-a', topic: 'wudu', level: 2, fusha: true, title: 'Wudu: the hands, the face, the feet',
    steps: [
      { picture: 'salah/wudu-hands', text: 'أَغْسِلُ كَفَّيَّ', clip: 'wudu-hands' },
      { picture: 'salah/wudu-face', text: 'أَغْسِلُ وَجْهِي', clip: 'wudu-face' },
      { picture: 'salah/wudu-foot-right', text: 'أَغْسِلُ رِجْلِيَ الْيُمْنَى إِلَى الْكَعْبَيْنِ', clip: 'wudu-foot-right' },
    ],
  },
  {
    id: 'masjid-a', topic: 'masjid', level: 2, title: 'Building the masjid: foundation, walls, dome',
    steps: [
      { picture: 'time/masjid-1', text: 'الْأَسَاسُ', clip: 'part-foundation' },
      { picture: 'time/masjid-2', text: 'الْجُدْرَانُ', clip: 'part-walls' },
      { picture: 'time/masjid-3', text: 'الْقُبَّةُ', clip: 'part-dome' },
    ],
  },
  {
    id: 'bedtime', topic: 'bedtime', level: 2, title: 'Bedtime: teeth, du\'a, sleep on the right side',
    steps: [
      { picture: 'day/teeth', text: 'يُنَظِّفُ أَسْنَانَهُ', masri: 'بيغسل سنانه' },
      { picture: 'day/bed', text: 'يَدْعُو قَبْلَ النَّوْمِ', masri: 'بيدعي قبل ما ينام' },
      { picture: 'day/nap', text: 'يَنَامُ عَلَى جَنْبِهِ الْأَيْمَنِ', masri: 'بينام على جنبه اليمين' },
    ],
  },
  {
    id: 'butterfly', topic: 'butterfly', level: 2, title: 'Caterpillar, chrysalis, butterfly',
    steps: [
      { picture: 'time/butterfly-1', text: 'الْيَرَقَةُ', masri: 'الدودة' },
      { picture: 'time/butterfly-2', text: 'الشَّرْنَقَةُ', masri: 'الشرنقة' },
      { picture: 'time/butterfly-3', text: 'الْفَرَاشَةُ', masri: 'الفراشة' },
    ],
  },
  {
    id: 'ice', topic: 'ice', level: 2, title: 'Ice melts into water',
    steps: [
      { picture: 'time/ice-1', text: 'مُكَعَّبُ الثَّلْجِ', masri: 'مكعب التلج' },
      { picture: 'time/ice-2', text: 'يَذُوبُ', masri: 'بيدوب' },
      { picture: 'time/ice-3', text: 'صَارَ مَاءً', masri: 'بقى مية' },
    ],
  },

  /* Level 3: three steps from everyday life. */
  {
    id: 'shoes', topic: 'outside', level: 3, title: 'Socks, shoes, out to play',
    steps: [
      { picture: 'time/shoes-1', text: 'يَلْبَسُ الْجَوْرَبَ', masri: 'بيلبس الشراب' },
      { picture: 'time/shoes-2', text: 'يَلْبَسُ الْحِذَاءَ', masri: 'بيلبس الجزمة' },
      { picture: 'time/shoes-3', text: 'يَخْرُجُ لِيَلْعَبَ', masri: 'بيخرج يلعب' },
    ],
  },
  {
    id: 'rain', topic: 'land', level: 3, title: 'Dry land, rain, the land turns green',
    steps: [
      { picture: 'time/rain-1', text: 'أَرْضٌ جَافَّةٌ', masri: 'أرض ناشفة' },
      { picture: 'time/rain-2', text: 'الْمَطَرُ', masri: 'المطر' },
      { picture: 'time/rain-3', text: 'تَخْضَرُّ الْأَرْضُ', masri: 'الأرض بتخضر' },
    ],
  },
  {
    id: 'laundry', topic: 'laundry', level: 3, title: 'Dirty clothes, the washing machine running, clean clothes',
    steps: [
      { picture: 'time/laundry-1', text: 'مَلَابِسُ مُتَّسِخَةٌ', masri: 'هدوم وسخة' },
      { picture: 'time/laundry-2', text: 'فِي الْغَسَّالَةِ', masri: 'في الغسالة' },
      { picture: 'time/laundry-3', text: 'مَلَابِسُ نَظِيفَةٌ', masri: 'هدوم نضيفة' },
    ],
  },
  {
    id: 'moon', topic: 'moon', level: 3, title: 'The moon grows: crescent, gibbous, full',
    steps: [
      { picture: 'time/moon-1', text: 'الْهِلَالُ', masri: 'الهلال' },
      { picture: 'time/moon-2', text: 'الْقَمَرُ الْأَحْدَبُ', masri: 'القمر قرّب يبقى بدر' },
      { picture: 'time/moon-3', text: 'الْبَدْرُ', masri: 'البدر' },
    ],
  },
  {
    id: 'meal', topic: 'meal', level: 3, title: 'Wash the hands, eat with the right hand, take the plate away',
    steps: [
      { picture: 'time/meal-1', text: 'يَغْسِلُ يَدَيْهِ', masri: 'بيغسل إيديه' },
      { picture: 'time/meal-2', text: 'يَأْكُلُ بِيَمِينِهِ', masri: 'بياكل بإيده اليمين' },
      { picture: 'time/meal-3', text: 'يَحْمِلُ طَبَقَهُ إِلَى الْمَطْبَخِ', masri: 'بيودّي طبقه المطبخ' },
    ],
  },
  {
    id: 'archery', topic: 'archery', level: 3, title: 'Archery: draw, shoot, hit',
    steps: [
      { picture: 'time/archery-1', text: 'يَشُدُّ الْقَوْسَ', masri: 'بيشد القوس' },
      { picture: 'time/archery-2', text: 'يَرْمِي السَّهْمَ', masri: 'بيرمي السهم' },
      { picture: 'time/archery-3', text: 'يُصِيبُ الْهَدَفَ', masri: 'بيصيب الهدف' },
    ],
  },

  /* Level 4: four steps. */
  {
    id: 'egg', topic: 'coop', level: 4, title: 'The hen on her egg, the egg hatches, the chick',
    steps: [
      { picture: 'time/egg-1', text: 'الدَّجَاجَةُ تَبِيضُ', masri: 'الفرخة بتبيض' },
      { picture: 'time/egg-2', text: 'تَفْقِسُ الْبَيْضَةُ', masri: 'البيضة بتفقس' },
      { picture: 'time/egg-3', text: 'الصُّوصُ', masri: 'الكتكوت' },
    ],
  },
  {
    id: 'juice', topic: 'juice', level: 4, title: 'Oranges, squeezing, drinking with the right hand',
    steps: [
      { picture: 'time/juice-1', text: 'الْبُرْتُقَالُ', masri: 'البرتقان' },
      { picture: 'time/juice-2', text: 'يَعْصِرُهُ', masri: 'بيعصره' },
      { picture: 'time/juice-3', text: 'يَشْرَبُ بِيَمِينِهِ', masri: 'بيشرب بإيده اليمين' },
    ],
  },
  {
    id: 'farm', topic: 'field', level: 4, title: 'The field: plowing, sowing, picking the corn',
    steps: [
      { picture: 'time/farm-1', text: 'يَحْرُثُ الْأَرْضَ', masri: 'بيحرت الأرض' },
      { picture: 'time/farm-2', text: 'يَزْرَعُ الْبُذُورَ', masri: 'بيزرع البدور' },
      { picture: 'time/farm-3', text: 'يَجْمَعُ الذُّرَةَ', masri: 'بيجمع الدرة' },
    ],
  },

  /* Level 5: four and five steps. */
  {
    id: 'growing', topic: 'age', level: 5, title: 'A boy, a young man, an old man',
    steps: [
      { picture: 'time/growing-1', text: 'صَبِيٌّ', masri: 'طفل' },
      { picture: 'time/growing-2', text: 'شَابٌّ', masri: 'شاب' },
      { picture: 'time/growing-3', text: 'شَيْخٌ', masri: 'رجل كبير' },
    ],
  },
  {
    id: 'factory', topic: 'factory', level: 5, title: 'The car factory: chassis, body, wheels',
    steps: [
      { picture: 'time/factory-1', text: 'الْهَيْكَلُ', clip: 'car-chassis' },
      { picture: 'time/factory-2', text: 'جِسْمُ السَّيَّارَةِ', clip: 'car-body' },
      { picture: 'time/factory-3', text: 'الْعَجَلَاتُ', clip: 'car-wheels' },
    ],
  },
  {
    id: 'bread', topic: 'wheat', level: 5, title: 'Wheat, flour, bread',
    steps: [
      { picture: 'time/bread-1', text: 'الْقَمْحُ', masri: 'القمح' },
      { picture: 'time/bread-2', text: 'الدَّقِيقُ', masri: 'الدقيق' },
      { picture: 'time/bread-3', text: 'الْخُبْزُ', masri: 'العيش' },
    ],
  },

  {
    id: 'prayers', topic: 'prayers', level: 5, fusha: true, title: 'Three of the prayers of the day: Fajr, Dhuhr, Maghrib',
    steps: [
      { picture: 'salah/time-fajr', text: 'صَلَاةُ الْفَجْرِ', clip: 'prayer-fajr' },
      { picture: 'salah/time-dhuhr', text: 'صَلَاةُ الظُّهْرِ', clip: 'prayer-dhuhr' },
      { picture: 'salah/time-maghrib', text: 'صَلَاةُ الْمَغْرِبِ', clip: 'prayer-maghrib' },
    ],
  },
  {
    id: 'salah-c', topic: 'salah', level: 5, fusha: true, title: 'The end of the prayer: prostration, tashahhud, salam',
    steps: [
      { picture: 'salah/sujud', text: 'السُّجُودُ', clip: 'station-sujud' },
      { picture: 'salah/tashahhud', text: 'التَّشَهُّدُ', clip: 'station-tashahhud' },
      { picture: 'salah/salam-right', text: 'التَّسْلِيمُ', clip: 'station-salam' },
    ],
  },
].map((sequence) => ({
  ...sequence,
  topic: { id: sequence.topic, ...TIME_TOPICS[sequence.topic], clip: `order-topic-${sequence.topic}` },
  steps: sequence.steps.map((step, i) => ({ ...step, clip: step.clip || `order-${sequence.id}-${i + 1}` })),
}));

/* The line the game says at the first round of a level and when it is tapped (a draft). */
const TIME_LINES = {
  order: { text: 'رَتِّبِ الصُّوَرَ', masri: 'رتّب الصور', clip: 'order-line' },
};

const TIME_LEVELS = [1, 2, 3, 4, 5].map((n) => TIME_SEQUENCES.filter((s) => s.level === n));

if (typeof module !== 'undefined') module.exports = { TIME_SEQUENCES, TIME_TOPICS, TIME_LINES, TIME_LEVELS };
