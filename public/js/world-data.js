/* The game world's first place, the river crossing, as data: where the car
   may drive, where things stand, what answers a touch, and the first
   adventure, "the broken bridge", with its talk (world.js plays it). A
   draft for the father's review (2026-12-15, and the adventure of
   2026-12-18): every Arabic line here is Claude's draft, and its voices
   are generated ones he has still to hear.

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
    slots: [[1287, 1328, 212, 236], [1459, 1328, 202, 236], [1632, 1328, 192, 236], [1805, 1328, 181, 236], [1978, 1328, 177, 236]],     // recut 2026-12-18 to fill the whole gap (the father: "The five wooden boards don't fill all the broken space")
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
  ducks: { path: [[1500, 760], [1850, 640], [1990, 930], [1760, 1140], [1520, 1030]], count: 3 },        // their round comes down toward the bridge, where the rabbit points them out
  frog: { at: [2286, 1122], leap: [2120, 1090] },
  butterflies: [[4330, 1150], [5180, 1130], [2660, 860], [3520, 900], [4560, 1180]],
  edges: [[150, 1482, 180]],                 // a barrier where the far road ends; the lane leads on east, out of the picture, the way the farmer goes

  /* What stands on the ground and may not be driven into, in the painting's pixels on the ground (a length going
     north counted in full): a vehicle is a line along its heading with a half-length and a radius, anything else
     a circle; `gap` is the ground always left between two. world.js keeps the car's body clear of them all, and the
     trucks clear of the car. */
  bodies: { gap: 14, car: { half: 78, r: 72 }, truck: { half: 126, r: 81 }, pile: { r: 100 }, sign: { r: 34 }, barrier: { r: 80 } },

  /* The first adventure's talk (2026-12-18): who says what, with its clip. m the mother (heard, not seen), s Salama,
     r the rabbit, n the narrator (the father's cloned voice). Every line is a draft for his review. */
  cast: {
    lines: {
      mFarewell: { who: 'm', text: 'فِي أَمَانِ اللَّهِ يَا سَلَمَةُ. لَا تَتَأَخَّرْ يَا بُنَيَّ! وَلَا تَنْسَ دُعَاءَ الرُّكُوبِ. بَارَكَ اللَّهُ فِيكَ.', clip: 'world-m-farewell' },
      sMother: { who: 's', text: 'إِنْ شَاءَ اللَّهُ يَا أُمِّي. بِسْمِ اللَّهِ!', clip: 'world-s-mother' },
      rSalam: { who: 'r', text: 'السَّلَامُ عَلَيْكُمْ يَا سَلَمَةُ!', clip: 'world-r-salam' },
      sSalam: { who: 's', text: 'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ.', clip: 'world-s-salam' },
      rLetter: { who: 'r', text: 'أَنَا أَرْنَبٌ، وَاسْمِي يَبْدَأُ بِأَلِفٍ عَلَيْهَا هَمْزَةٌ.', clip: 'world-r-letter' },
      rFollow: { who: 'r', text: 'هَيَّا يَا سَلَمَةُ، اِتْبَعْنِي!', clip: 'world-r-follow' },
      rFrog: { who: 'r', text: 'هَلْ تَسْمَعُ نَقِيقَ الضِّفْدَعِ؟', clip: 'world-r-frog' },
      rDucks: { who: 'r', text: 'اُنْظُرْ! الْبَطُّ يَسْبَحُ فِي النَّهْرِ.', clip: 'world-r-ducks' },
      sBroken: { who: 's', text: 'اُنْظُرْ! الْجِسْرُ مَكْسُورٌ!', clip: 'world-s-broken' },
      sMend: { who: 's', text: 'هَيَّا نُصْلِحِ الْجِسْرَ!', clip: 'world-s-mend' },
      rCarpenter: { who: 'r', text: 'أَنَا أَعْرِفُ مَنْ يُصْلِحُهُ: النَّجَّارُ. اِتْبَعْنِي!', clip: 'world-r-carpenter' },
      rGrove: { who: 'r', text: 'النَّجَّارُ فِي آخِرِ هَذَا الْبُسْتَانِ. هَيَّا نَبْحَثْ عَنِ الطَّرِيقِ.', clip: 'world-r-grove' },
      rBack: { who: 'r', text: 'لَيْسَ مِنْ هُنَا يَا سَلَمَةُ، اِرْجِعْ.', clip: 'world-r-back' },
      rArrived: { who: 'r', text: 'وَصَلْنَا! هَذِهِ وَرْشَةُ النَّجَّارِ.', clip: 'world-r-arrived' },
      sUncle: { who: 's', text: 'السَّلَامُ عَلَيْكُمْ يَا عَمِّي!', clip: 'world-s-uncle' },
      nCarpenter: { who: 'n', text: 'قَالَ النَّجَّارُ: وَعَلَيْكُمُ السَّلَامُ. سَأُصْلِحُ الْجِسْرَ، إِنْ شَاءَ اللَّهُ.', clip: 'world-n-carpenter' },
      nBuild: { who: 'n', text: 'ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا.', clip: 'world-n-build' },
      nSign: { who: 'n', text: 'كَتَبَ النَّجَّارُ عَلَى اللَّوْحَةِ: جِسْرٌ.', clip: 'world-n-sign' },
      nEnd: { who: 'n', text: 'عَبَرَتِ الشَّاحِنَةُ الْجِسْرَ.', clip: 'world-n-end' },
      sEnd: { who: 's', text: 'الْحَمْدُ لِلَّهِ! عَادَ الْجِسْرُ كَمَا كَانَ.', clip: 'world-s-end' },
      rPraise: { who: 'r', text: 'مَا شَاءَ اللَّهُ! أَحْسَنْتَ يَا سَلَمَةُ.', clip: 'world-r-praise' },
    },
    story: [
      { text: 'فِي اللَّيْلِ هَبَّتْ عَاصِفَةٌ شَدِيدَةٌ.', clip: 'world-n-story-1' },
      { text: 'وَفِي الصَّبَاحِ كَانَ الْجِسْرُ مَكْسُورًا.', clip: 'world-n-story-2' },
      { text: 'شَاحِنَةُ الْفَلَّاحِ لَا تَسْتَطِيعُ الْعُبُورَ.', clip: 'world-n-story-3' },
    ],
    /* Where things stand and go in the adventure, in the painting's pixels. A figure with two places walks from
       the first to the second. */
    home: { salama: [[4745, 1224], [4782, 1214]], look: [4850, 1170] },
    meet: { car: [[4860, 1300], [4862, 1432]], rabbit: [[4540, 1440], [4670, 1452], [4750, 1522], [4812, 1606]], salama: [[4958, 1486], [4908, 1600]], look: [4872, 1540] },
    /* the rabbit's ways, which he leads along: out of the gate to the bridge, from the bridge to the grove's mouth,
       from the carpenter's yard back to the bridge. Each ends where he waits, off the lane. */
    routes: {
      explore: [[4812, 1606], [4720, 1570], [4640, 1502], [4600, 1484], [4300, 1470], [4000, 1464], [3600, 1442], [3200, 1432], [2900, 1432], [2700, 1432], [2560, 1438], [2440, 1400], [2318, 1312]],
      seek: [[2318, 1312], [2440, 1400], [2560, 1436], [2900, 1432], [3150, 1434], [3194, 1500], [3200, 1640]],
      lead: [[4462, 2894], [4420, 2946], [4300, 2952], [4150, 2950], [4050, 2915], [3800, 2940], [3500, 2952], [3270, 2905], [3215, 2780], [3198, 2600], [3188, 2400], [3180, 2200], [3185, 2000], [3192, 1800], [3200, 1600], [3190, 1470], [3100, 1434], [2900, 1432], [2560, 1436], [2440, 1400], [2318, 1312]],
    },
    grove: { car: [3192, 1486], look: [3196, 1660], into: [[3196, 1760], [3190, 1900]] },
    yard: { rabbit: [[4330, 2905], [4462, 2894]], salama: [[4428, 2838], [4446, 2852]], carpenter: [4512, 2840], cab: [4468, 2808], look: [4440, 2810] },
    bridge: { carpenter: [2618, 1322], cab: [2668, 1348], plant: [2452, 1348], sign: [2536, 1352], salama: [[2462, 1118], [2416, 1134]], rabbit: [[2300, 1230], [2350, 1140]], look: [2440, 1080] },
    /* the frog's way home across the lane, in front of the car: it starts when the car, on the lane, comes between
       the two x */
    frog: { from: 3350, to: 3040, cross: [[2975, 1570], [2962, 1478], [2950, 1388], [2850, 1338], [2740, 1322], [2630, 1322], [2520, 1318], [2462, 1238], [2428, 1160], [2352, 1118], [2286, 1122]] },
    hand: [4760, 1520],                    // where the drawn hand taps the lane, the first time he is to drive
    scale: { rabbit: 0.38, salama: 0.27, carpenter: 0.29 },        // the sprites' sizes: as in the picture the father chose from (a boy of 106 of the painting's pixels)
  },

  /* The sounds door's recordings, for what answers a touch: the real sound, then its name. Nothing points at a
     creature any more (no ring, no arrow, no line: the father, 2026-12-17); the rabbit names the frog and the ducks. */
  voices: {
    frog: { sound: 'sounds/frog.mp3', max: 3, name: 'نَقِيقُ الضِّفْدَعِ', clip: 'sound-name-frog' },
    duck: { sound: 'sounds/duck.mp3', max: 3, name: 'بَطْبَطَةُ الْبَطَّةِ', clip: 'sound-name-duck' },
    water: { sound: 'sounds/water.mp3', max: 3.5, name: 'خَرِيرُ الْمَاءِ', clip: 'sound-name-water' },
  },
  /* What is written beside the talk (`cast.lines` above). The line at the top is what he is to do, a button that
     says it again: the rabbit's "follow me" on the way, the narrator's while he lays the deck. */
  lines: {
    title: 'عَالَمُ سَلَمَةَ',
    parents: 'يَتَعَلَّمُ الطِّفْلُ أَكْثَرَ وَأَحَدُ وَالِدَيْهِ بِجَانِبِهِ',
    follow: { who: 'r', text: 'هَيَّا يَا سَلَمَةُ، اِتْبَعْنِي!', clip: 'world-r-follow' },
    build: { who: 'n', text: 'ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا', clip: 'world-n-build' },
    counts: ['وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة'],
    letter: { big: 'أ', word: ['أَ', 'رْنَب'] },          // beside the rabbit as he names his letter: the letter, and his name with it lit
  },

  /* The activities the place opens, by the one contract (world.js, "activities"). */
  maze: { number: 122 },
  word: { word: 'جِسْر' },                 // on the bridge's sign: written by the carpenter and read by the narrator, not built (the father, 2026-12-17: joining letters is not where Arabic begins)
};

if (typeof module !== 'undefined') module.exports = { WORLD };
