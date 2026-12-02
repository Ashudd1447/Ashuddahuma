/* الْأَصْوَاتُ, the sounds door (the father's request of 2026-12-01; the plan,
   with his answers, is docs/sounds-plan.md). Loaded by the three games of the
   door, the admin page's sound picking, the Record page and the tools.

   A sound: its id, its name as it shows and as the father records it (fully
   voweled, Fusha only), its level (six levels of seven, the adhan and the
   Quran first for their blessing, the rarest names last), its picture (under
   images/, the reading path's where it already has the thing), and the place
   where it is heard, for أَيْنَ نَسْمَعُهُ؟ (null where no one place is
   true: a sneeze is heard anywhere, a lion lives on the savanna, which is
   not one of the places). `max` is how many seconds of the recording play
   (5 when not given).

   The names were checked against al-Tha'alibi's فقه اللغة and Ahmad Mukhtar
   Omar's معجم اللغة العربية المعاصرة (links in the plan). The father's
   choices of 2026-12-01: نَعِيقُ for the crow, صِيَاحُ for the rooster, طَنِينُ
   for the bees, صَفَّارَةُ الْحَكَمِ; the elephant was left out, and the
   classic ring of a telephone added. All wording is a draft until he has
   recorded it. */
const SOUNDS = [
  { id: 'adhan', name: 'الْأَذَانُ', level: 1, picture: 'sounds/adhan', place: 'masjid', max: 9 },
  { id: 'quran', name: 'تِلَاوَةُ الْقُرْآنِ', level: 1, picture: 'sounds/quran', place: 'masjid', max: 11 },
  { id: 'cat', name: 'مُوَاءُ الْقِطَّةِ', level: 1, picture: 'path/w-qitta', place: 'home' },
  { id: 'rooster', name: 'صِيَاحُ الدِّيكِ', level: 1, picture: 'sounds/rooster', place: 'farm' },
  { id: 'car-horn', name: 'بُوقُ السَّيَّارَةِ', level: 1, picture: 'sounds/car-horn', place: 'street', max: 3 },
  { id: 'door-knock', name: 'طَرْقُ الْبَابِ', level: 1, picture: 'sounds/door-knock', place: 'home', max: 4 },
  { id: 'clapping', name: 'التَّصْفِيقُ', level: 1, picture: 'sounds/clapping', place: null },

  { id: 'dog', name: 'نُبَاحُ الْكَلْبِ', level: 2, picture: 'path/w-kalb', place: null },
  { id: 'lion', name: 'زَئِيرُ الْأَسَدِ', level: 2, picture: 'sounds/lion', place: null, max: 6 },
  { id: 'rain', name: 'الْمَطَرُ', level: 2, picture: 'path/w-matar', place: null },
  { id: 'phone', name: 'رَنِينُ الْهَاتِفِ', level: 2, picture: 'sounds/phone', place: 'home' },
  { id: 'laughing', name: 'الضَّحِكُ', level: 2, picture: 'sounds/laughing', place: null },
  { id: 'whistle', name: 'صَفَّارَةُ الْحَكَمِ', level: 2, picture: 'sounds/whistle', place: null, max: 3 },
  { id: 'sneeze', name: 'الْعُطَاسُ', level: 2, picture: 'sounds/sneeze', place: null, max: 3 },

  { id: 'cow', name: 'خُوَارُ الْبَقَرَةِ', level: 3, picture: 'path/w-baqara', place: 'farm' },
  { id: 'sheep', name: 'ثُغَاءُ الْخَرُوفِ', level: 3, picture: 'sounds/sheep', place: 'farm' },
  { id: 'waves', name: 'أَمْوَاجُ الْبَحْرِ', level: 3, picture: 'path/w-bahr', place: 'sea', max: 6 },
  { id: 'train', name: 'صَفِيرُ الْقِطَارِ', level: 3, picture: 'sounds/train', place: null, max: 6 },
  { id: 'airplane', name: 'هَدِيرُ الطَّائِرَةِ', level: 3, picture: 'path/maze-plane', place: 'sky', max: 6 },
  { id: 'sparrow', name: 'زَقْزَقَةُ الْعُصْفُورِ', level: 3, picture: 'path/w-usfur', place: 'garden' },
  { id: 'crying', name: 'الْبُكَاءُ', level: 3, picture: 'sounds/crying', place: 'home' },

  { id: 'horse', name: 'صَهِيلُ الْحِصَانِ', level: 4, picture: 'path/w-faras', place: 'farm' },
  { id: 'donkey', name: 'نَهِيقُ الْحِمَارِ', level: 4, picture: 'sounds/donkey', place: 'farm', max: 6 },
  { id: 'bee', name: 'طَنِينُ النَّحْلِ', level: 4, picture: 'sounds/bee', place: 'garden' },
  { id: 'thunder', name: 'هَزِيمُ الرَّعْدِ', level: 4, picture: 'sounds/thunder', place: 'sky', max: 6 },
  { id: 'ambulance', name: 'سَيَّارَةُ الْإِسْعَافِ', level: 4, picture: 'sounds/ambulance', place: 'street', max: 6 },
  { id: 'fireworks', name: 'الْأَلْعَابُ النَّارِيَّةُ', level: 4, picture: 'sounds/fireworks', place: 'sky', max: 6 },
  { id: 'cough', name: 'السُّعَالُ', level: 4, picture: 'sounds/cough', place: null, max: 3 },

  { id: 'frog', name: 'نَقِيقُ الضِّفْدَعِ', level: 5, picture: 'sounds/frog', place: 'garden' },
  { id: 'snake', name: 'فَحِيحُ الثُّعْبَانِ', level: 5, picture: 'path/w-thuban', place: 'desert', max: 4 },
  { id: 'car-engine', name: 'هَدِيرُ مُحَرِّكِ السَّيَّارَةِ', level: 5, picture: 'sounds/car-engine', place: 'street', max: 6 },
  { id: 'water', name: 'خَرِيرُ الْمَاءِ', level: 5, picture: 'sounds/water', place: 'forest' },
  { id: 'keyboard', name: 'النَّقْرُ عَلَى لَوْحَةِ الْمَفَاتِيحِ', level: 5, picture: 'sounds/keyboard', place: 'home', max: 4 },
  { id: 'snoring', name: 'الشَّخِيرُ', level: 5, picture: 'sounds/snoring', place: 'home', max: 6 },
  { id: 'crow', name: 'نَعِيقُ الْغُرَابِ', level: 5, picture: 'sounds/crow', place: 'garden' },

  { id: 'dove', name: 'هَدِيلُ الْيَمَامَةِ', level: 6, picture: 'sounds/dove', place: 'garden', max: 6 },
  { id: 'gallop', name: 'وَقْعُ حَوَافِرِ الْحِصَانِ', level: 6, picture: 'sounds/gallop', place: null },
  { id: 'camel', name: 'رُغَاءُ الْجَمَلِ', level: 6, picture: 'path/w-jamal', place: 'desert', max: 6 },
  { id: 'duck', name: 'بَطْبَطَةُ الْبَطَّةِ', level: 6, picture: 'path/w-batta', place: 'farm' },
  { id: 'hen', name: 'نَقْنَقَةُ الدَّجَاجَةِ', level: 6, picture: 'path/w-dajaja', place: 'farm' },
  { id: 'monkey', name: 'ضَحِكُ الْقِرْدِ', level: 6, picture: 'sounds/monkey', place: 'forest' },
  { id: 'yawn', name: 'التَّثَاؤُبُ', level: 6, picture: 'sounds/yawn', place: 'home', max: 4 },
];

/* Where else a sound is heard, so that أَيْنَ نَسْمَعُهُ؟ never sets it
   against one of those places: the father, 2026-12-01, "Quran can play at
   home so don't make me choose between Masjid and home. Make the second
   option a distant one". Rain has no place at all ("We don't hear rain in
   the sky"). */
const SOUND_ALSO = {
  adhan: ['home', 'street'], quran: ['home'], cat: ['street', 'farm', 'garden'],
  crying: ['street', 'garden', 'masjid'], yawn: ['street', 'garden', 'masjid'],
  duck: ['garden'], sparrow: ['farm', 'forest', 'street'], crow: ['farm', 'forest', 'street'],
  dove: ['farm', 'forest', 'street', 'masjid'], bee: ['farm', 'forest'], frog: ['forest', 'farm'],
  water: ['garden'], snake: ['forest', 'garden', 'farm'], camel: ['farm'], 'car-engine': ['home'],
};

/* The places of أَيْنَ نَسْمَعُهُ؟, each with its name, its recording (the
   masjid and the house are said already, by the driving game and the qibla)
   and its picture. */
const SOUND_PLACES = {
  masjid: { name: 'الْمَسْجِدُ', clip: 'place-masjid', picture: 'sounds/place-masjid' },
  home: { name: 'الْبَيْتُ', clip: 'place-home', picture: 'sounds/place-home' },
  farm: { name: 'الْمَزْرَعَةُ', clip: 'place-farm', picture: 'sounds/place-farm' },
  street: { name: 'الشَّارِعُ', clip: 'place-street', picture: 'sounds/place-street' },
  sky: { name: 'السَّمَاءُ', clip: 'place-sky', picture: 'sounds/place-sky' },
  garden: { name: 'الْحَدِيقَةُ', clip: 'place-garden', picture: 'sounds/place-garden' },
  sea: { name: 'الْبَحْرُ', clip: 'place-sea', picture: 'sounds/place-sea' },
  forest: { name: 'الْغَابَةُ', clip: 'place-forest', picture: 'sounds/place-forest' },
  desert: { name: 'الصَّحْرَاءُ', clip: 'place-desert', picture: 'sounds/place-desert' },
};

/* The scenes of اِبْحَثْ عَنِ الصَّوْتِ: a picture and, for each thing in it
   that makes one of the sounds, where it stands, as an ellipse in fractions
   of the picture (x, y the middle; rx, ry the half-width and half-height).
   One sound to a thing: the car is its horn only (the father, 2026-12-01: the
   car was the answer twice, for its horn and its engine). Pictures 1216 by 896. */
const SOUND_SCENES = [
  {
    id: 'farm', picture: 'sounds/scene-farm', ratio: 1216 / 896,
    spots: [
      ['rooster', 495, 457, 45, 50], ['cow', 383, 423, 100, 62], ['horse', 610, 415, 88, 80],
      ['sheep', 122, 653, 98, 71], ['hen', 285, 668, 50, 52], ['dog', 757, 656, 74, 70],
      ['donkey', 995, 585, 122, 140], ['duck', 490, 780, 70, 62],
    ],
  },
  {
    id: 'street', picture: 'sounds/scene-street', ratio: 1216 / 896,
    spots: [
      ['airplane', 430, 141, 106, 62], ['train', 181, 320, 185, 42], ['car-horn', 513, 706, 152, 62],
      ['ambulance', 775, 644, 124, 66],
    ],
  },
  {
    id: 'garden', picture: 'sounds/scene-garden', ratio: 1216 / 896,
    spots: [
      ['sparrow', 250, 150, 62, 42], ['crow', 298, 505, 85, 72], ['dove', 1115, 415, 87, 82],
      ['bee', 738, 471, 148, 84], ['frog', 310, 830, 58, 52], ['water', 1090, 848, 68, 42],
    ],
  },
].map((scene) => ({ ...scene, spots: scene.spots.map(([id, x, y, rx, ry]) => ({ id, x: x / 1216, y: y / 896, rx: rx / 1216, ry: ry / 896 })) }));

/* The lines the games say (drafts). */
const SOUND_LINES = {
  what: { name: 'مَا هَذَا الصَّوْتُ؟', clip: 'sounds-what' },
  pick: { name: 'اِسْمَعْ وَاخْتَرِ الصُّورَةَ', clip: 'sounds-pick' },
  review: { name: 'رَاجِعِ الْأَصْوَاتَ', clip: 'sounds-review' },
  where: { name: 'أَيْنَ نَسْمَعُهُ؟', clip: 'sounds-where' },
  find: { name: 'اِبْحَثْ عَنِ الصَّوْتِ', clip: 'sounds-find' },
};

const soundName = (id) => `sound-name-${id}`; // the father's recording of a sound's name
const SOUND_LEVELS = [1, 2, 3, 4, 5, 6].map((n) => SOUNDS.filter((s) => s.level === n));

/* Which recording plays for each sound: the one the parents kept on the admin
   page (sounds/sounds.json, written by tools/make-sounds.js), else, until they
   have chosen, the first candidate (sounds/candidates.json, on this computer
   only). A Promise of { id: name }, the name as sound.play() takes it (a path
   under audio/). The adhan is the KLCC recording the site already has; the
   Quran, when nothing else is there, the father's own Al-Fatihah. */
function soundFiles() {
  const get = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return Promise.all([get('sounds/sounds.json'), get('sounds/candidates.json')]).then(([chosen, offered]) => {
    const out = {};
    for (const s of SOUNDS) {
      const kept = chosen && chosen.sounds && chosen.sounds[s.id];
      const first = offered && offered.sounds && (offered.sounds[s.id] || [])[0];
      if (kept) out[s.id] = kept.file;
      else if (first) out[s.id] = `../${first.file}`;
    }
    out.adhan = out.adhan || 'adhan-1.mp3';
    out.quran = out.quran || 'fatihah-1';
    return out;
  });
}

/* The sounds a child has met: those of the levels finished in مَا هَذَا الصَّوْتُ؟
   (kept under `listen`), the first level's at the least. */
function soundsLearned() {
  let done = [];
  try { done = (JSON.parse(localStorage.getItem('listen') || 'null') || {}).done || []; } catch { done = []; }
  const top = Math.max(1, ...done);
  return SOUNDS.filter((s) => s.level <= top);
}

if (typeof module !== 'undefined') module.exports = { SOUNDS, SOUND_ALSO, SOUND_PLACES, SOUND_LINES, SOUND_LEVELS, SOUND_SCENES, soundName };
