/* The game world's first place, the river crossing, as data: where the car
   may drive, where things stand, what answers a touch, and the mission
   "mend the bridge" step by step (world.js plays it). A demo for the
   father's review (2026-12-15): every Arabic line here that the site has no
   recording for is Claude's draft.

   Every place is measured in the pixels of the master painting (5504 x
   3072; recraft/world-raw/master-a.webp, outside the repo). The game's own
   unit is half of one. Headings are degrees clockwise from east: 0 east,
   90 south (toward us), 180 west, 270 north. */
'use strict';
const WORLD = {
  size: [5504, 3072],
  unit: 0.5,          // game units to a master pixel
  art: 0.75,          // the pictures' pixels to a master pixel ("hi"); the ground also comes at 0.5 ("lo")
  tiles: { cols: 4, rows: 2, w: 1376, h: 1536 },

  /* Where the car's middle may be. Roads are lines with a half-width; open
     ground is polygons. The bridge is a road only once it is whole. */
  roads: [
    { id: 'lane', hw: 42, pts: [[2300, 1447], [2700, 1430], [3200, 1430], [3600, 1442], [4000, 1464], [4500, 1478], [4850, 1505], [5200, 1532], [5300, 1538]] },
    { id: 'drive', hw: 22, pts: [[4852, 1165], [4860, 1300], [4862, 1420], [4862, 1505]] },
    { id: 'masjid', hw: 40, pts: [[3122, 1200], [3126, 1250], [3130, 1432]] },
    { id: 'grove', hw: 28, pts: [[3190, 1432], [3200, 1600], [3192, 1800], [3185, 2000], [3180, 2200], [3188, 2400], [3198, 2600], [3215, 2780], [3270, 2905], [3500, 2952], [3800, 2940], [4050, 2900], [4260, 2835]] },
    { id: 'bridge', hw: 26, pts: [[1200, 1455], [2300, 1447]], when: 'bridge' },
    { id: 'far', hw: 40, pts: [[1200, 1455], [1100, 1464], [900, 1502], [700, 1530], [450, 1524], [200, 1486], [70, 1462]] },
  ],
  /* Open ground is where the car's middle may be. Its edge is kept the car's half length (150) from anything
     painted that stands up and that the car could face (a wall, a bench, a stack of timber, the reeds of the
     bank), and joins a road by lying over its edge: ground that did not reach the lane was an island no drive
     could come to (found 2026-12-16). */
  open: [
    { id: 'yard', fast: true, pts: [[4215, 2825], [4300, 2745], [4600, 2745], [4600, 2890], [4215, 2915]] },
    { id: 'west-of-masjid', pts: [[2540, 965], [2800, 975], [2800, 1065], [2960, 1135], [3090, 1135], [3090, 1415], [2450, 1425], [2450, 1330], [2540, 1150]] },
    { id: 'east-of-masjid', pts: [[3160, 1135], [3860, 1135], [3860, 1440], [3160, 1420]] },
    { id: 'far-bank', pts: [[800, 1275], [1120, 1315], [1120, 1405], [800, 1430]] },
  ],
  holes: [[2600, 1215, 95], [2370, 1265, 70], [4100, 855, 70], [3957, 1385, 50]],        // rocks in the open ground: x, y, radius

  river: [[1290, 0], [2050, 0], [2095, 400], [2065, 900], [2205, 1250], [2218, 1700], [2165, 2300], [2055, 3072], [1060, 3072], [1130, 2300], [1195, 1700], [1245, 1250], [1320, 700]],

  /* The bridge's pieces, as recraft/world-raw/build-art.js cut them: each picture's corner in the painting. */
  bridge: {
    slots: [[1323, 1328, 193, 236], [1477, 1328, 183, 236], [1631, 1328, 174, 236], [1785, 1328, 164, 236], [1939, 1328, 159, 236]],
    whole: [1150, 1322, 1180, 468],
    rail: [1176, 1448, 1096, 118],
    railBase: 1552,                 // the near railing stands in front of whatever is north of this line
    order: [4, 3, 2, 1, 0],         // the sections are laid from his bank outward
  },
  canopy: { at: [2290, 1380], size: [3214, 1692], parts: 2 },

  spots: {
    start: [4856, 1185, 90],              // in the driveway, facing the gate
    out: [4862, 1500],                    // on the lane, outside the gate
    bridgeEast: [2440, 1444],
    groveGate: [3196, 1600],              // where the palms close over the path: the maze begins here
    groveWait: [3192, 1500],
    yard: [4262, 2858],                   // where the car comes out into the carpenter's yard
    yardIn: [3215, 2780],
    truckHome: [4545, 2750, 180],
    truckBridge: [2850, 1312, 180],       // the truck parked beside the lane by the bridge, clear of it
    carAside: [2540, 1030],               // where the car waits, out of the work's way
    pile: [2486, 1336],                   // the sections of deck, unloaded
    sign: [2392, 1338],
    farmer: [690, 1530],
    masjid: [3125, 1230],
    home: [4860, 1330],
  },

  /* What is alive in the place. */
  ducks: { path: [[1480, 640], [1830, 520], [1960, 830], [1700, 1010], [1450, 900]], count: 3 },
  frog: { at: [2286, 1122], leap: [2120, 1090] },
  butterflies: [[4330, 1150], [5180, 1130], [2660, 860], [3520, 900], [4560, 1180]],
  edges: [[150, 1482, 180]],                 // a barrier where the far road ends; the lane leads on east, out of the picture, the way the farmer goes

  /* What stands on the ground and may not be driven into, in the painting's pixels on the ground (a length going
     north counted in full): a vehicle is a line along its heading with a half-length and a radius, anything else
     a circle; `gap` is the ground always left between two. world.js keeps the car's body clear of them all, and the
     trucks clear of the car. */
  bodies: { gap: 14, car: { half: 78, r: 72 }, truck: { half: 126, r: 81 }, pile: { r: 100 }, sign: { r: 34 }, barrier: { r: 80 } },

  /* The sounds door's recordings, for what answers a touch: the real sound, then its name. A creature not heard
     yet is pointed out (a ring, an arrow, its own soft call) and `hint` is shown and said once a visit. */
  voices: {
    frog: { sound: 'sounds/frog.mp3', max: 3, name: 'نَقِيقُ الضِّفْدَعِ', clip: 'sound-name-frog', hint: { text: 'اِخْتَرِ الضِّفْدَعَ لِتَسْمَعَ صَوْتَهُ', clip: 'world-frog' } },
    duck: { sound: 'sounds/duck.mp3', max: 3, name: 'بَطْبَطَةُ الْبَطَّةِ', clip: 'sound-name-duck', hint: { text: 'اِخْتَرِ الْبَطَّةَ لِتَسْمَعَ صَوْتَهَا', clip: 'world-duck' } },
    water: { sound: 'sounds/water.mp3', max: 3.5, name: 'خَرِيرُ الْمَاءِ', clip: 'sound-name-water' },
  },
  places: {
    masjid: { name: 'الْمَسْجِدُ', clip: 'place-masjid' },
  },

  /* What is written and said. `clip` is the recording's name; a line with no recording yet is shown and not said. */
  lines: {
    title: 'عَالَمُ سَلَمَةَ',
    parents: 'يَتَعَلَّمُ الطِّفْلُ أَكْثَرَ وَأَحَدُ وَالِدَيْهِ بِجَانِبِهِ',
    drive: { text: 'اِخْتَرْ أَيْنَ تَذْهَبُ السَّيَّارَةُ', clip: 'world-drive' },
    seek: { text: 'اِبْحَثْ عَنِ الطَّرِيقِ إِلَى النَّجَّارِ', clip: 'world-seek' },
    lead: { text: 'قُدِ الشَّاحِنَةَ إِلَى الْجِسْرِ', clip: 'world-lead' },
    build: { text: 'ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا', clip: 'world-build' },
    word: { text: 'رَكِّبِ الْكَلِمَةَ', clip: 'build-word' },
    cross: { text: 'اُعْبُرِ الْجِسْرَ', clip: 'world-cross' },
    story: [
      { text: 'فِي اللَّيْلِ هَبَّتْ عَاصِفَةٌ شَدِيدَةٌ.', clip: 'world-story-1' },
      { text: 'وَفِي الصَّبَاحِ كَانَ الْجِسْرُ مَكْسُورًا.', clip: 'world-story-2' },
      { text: 'شَاحِنَةُ الْفَلَّاحِ لَا تَسْتَطِيعُ الْعُبُورَ.', clip: 'world-story-3' },
      { text: 'هَيَّا نُصْلِحِ الْجِسْرَ!', clip: 'world-story-4' },
      { text: 'بِسْمِ اللَّهِ', clip: 'bismillah' },
    ],
    ending: [
      { text: 'عَبَرَتِ الشَّاحِنَةُ الْجِسْرَ.', clip: 'world-end-1' },
      { text: 'الْحَمْدُ لِلَّهِ', clip: 'alhamdulillah' },
    ],
    praise: { text: 'أحسنت', clip: 'well-done' },
    counts: ['وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة'],
  },

  /* The activities the place opens, by the one contract (world.js, "activities"). */
  maze: { number: 122 },
  word: { word: 'جِسْر', clip: 'w-jisr' },
};

if (typeof module !== 'undefined') module.exports = { WORLD };
