# The activities

Every activity the child can open, under its subject: the list the curriculum and its schedule will be built from (see "The curriculum to come" in `CLAUDE.md`). The parents reviewed it on 2026-12-03. Every new activity adds its row under its subject, and a changed one updates its row; a door is not a row.

- **id**: the name the code uses, and the page that opens it.
- **Levels**: how the activity is divided, as built.
- **Minutes**: about how long one sitting takes. Claude's guesses until the parents correct them.
- **Teaches**: optional, in a few words.

The subjects: Quran, Islamic studies, Arabic, Math, Thinking, Science, The world around us, How things work, Sports.

## Quran

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| سُورَةُ ٱلْفَاتِحَةِ (Al-Fatihah (the reciter)) | `fatihah`: `fatihah.html` | 7 ayat; 2 ways (whole surah, ayah by ayah) | 5 | Listening to Al-Fatihah and reading it back, ayah by ayah |

## Islamic studies

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| الْوُضُوءُ (Wudu) | `wudu`: `wudu.html` | 11 steps, then a "what comes next?" quiz | 10 | The steps of wudu, in order |
| الصَّلَوَاتُ الْخَمْسُ (The five prayers) | `prayers`: `prayers.html` | 5 prayers, then 2 quizzes | 5 | The names of the five prayers and their times of day |
| الْقِبْلَةُ (The qibla) | `qibla`: `qibla.html` | 3 places, 3 rounds each | 5 | Facing the qibla: the Kaaba, the mihrab, the arrow at home |
| صَلَاتِي (My prayer) | `pray`: `pray.html` | 2 rak'at, then a quiz | 10 | The positions and words of a two-rak'ah prayer |
| الْقَصَصُ (Stories) | `story`: `story.html?s=zamzam`, `story.html?s=ibrahim`, `story.html?s=adam` | 3 stories (Zamzam, 13 pages; Ibrahim and the fire, 14 pages and the ayah 21:69; Adam and the tree, 14 pages and the ayah 7:27) | 5 | Prophets' stories, listened to and followed word by word |

## Arabic

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| رِحْلَةُ سَلَمَةَ (Salamah's journey), built so far: the road from home, the farm, the forest and the garden. A draft the father set aside on 2026-12-14: not for the child, and behind the admin's door تَجَارِبُ only | `journey`: `journey.html` | 3 places of the 10 planned, 25 stops that open one after another: the farm (7: cards ء · ب ت ث · ج ح خ · د ذ, and 3 of reading), the forest (9: cards ر ز · س ش · ص ض · ط ظ · ع غ, and 4 of reading) and the garden (9: cards ف ق · ك ل · م ن · ه و ي, and 5 of reading). Each stop is a warm-up, the new thing, three or four short games, a mission at the car's gates and a visitor that comes to the place; a ride between places; the names song line by line, then whole, then the sounds song. Carries on where he stopped, inside a stop too | 7 a stop | The 28 letters by name and with fatha, damma and kasra (the father's letter cards); their joined shapes; the long vowels (ا at the farm, و and ي in the garden); 44 words read, from أَب and بَاب to كَبِير and هِلَال |
| سُلَّمُ الْحُرُوفِ (The letters' ladder) | `shake-track`: `shake.html?game=track` | 14 rungs, each a group of letters played as watch, which letter is this, where is the letter, build the word (about 12 rounds); carries on where he stopped | 6 | The joined shapes of every letter, the easier first, with the letters of the rungs below mixed in |
| الْحُرُوفُ تَتَصَافَحُ (Letters shake hands): the families | `shake`: `shake.html` | 12 families of letters, 68 words, each watched as its letters shake hands and join | 5 | How a letter alone takes its shapes inside a word |
| رَكِّبِ الْكَلِمَةَ (Build the word) | `shake-build`: `shake.html?game=build` | 49 words, short ones first; two steps a word (his turn, then the letters scattered and brought on in order); carries on where he stopped | 5 | The letters of a word in order, and what each becomes when it joins |
| أَيُّ حَرْفٍ هَذَا؟ (Who is this?) | `shake-who`: `shake.html?game=who` | 44 rounds; carries on where he stopped | 5 | Knowing a letter by its joined shape, among letters that look like it |
| أَيْنَ الْحَرْفُ؟ (Find the letter) | `shake-find`: `shake.html?game=find` | 29 letters, up to three words each; carries on where he stopped | 5 | One letter at the start, in the middle and at the end of words; the letters' names |
| خُطْوَةً خُطْوَةً (The reading path) | `path`: `path.html` | 11 stages, 117 words; a lesson at a time | 15 | Reading by the vowel marks; sounding out, building and writing words |
| صُوَرٌ وَكَلِمَاتٌ (Pictures and words) | `reading`: `reading.html` | 6 words, 4 steps (practice, match, build, write) | 10 | Reading six words; building and writing them |
| أَيْنَ؟ (Where?) | `where`: `where.html` | 3 stages, 8 words | 10 | Position words: فِي، عَلَى، تَحْتَ … |
| الطِّبَاعَةُ (Typing) | `typing`: `typing.html` | Open-ended: a new letter when he is ready | 5 | Where the Arabic letters are on a keyboard |

## Math

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| صِلْ كُلَّ رَقْمٍ بِالصُّورَةِ (١٢٣) (Match each number to its picture: Arabic digits) | `match-ar`: `match.html?d=ar` | 8 rounds | 8 | Numbers 1 to 10 and counting |
| صِلْ كُلَّ رَقْمٍ بِالصُّورَةِ (123) (Match each number to its picture: 1 2 3) | `match-en`: `match.html?d=en` | 8 rounds | 8 | The digits 1 to 10; their English names, heard |
| عُدَّ (Count (from the books)) | `sheet-count`: `sheet.html?g=count` | 21 rounds | 5 | Counting to 10 |
| لَوِّنْ بِعَدَدِ الرَّقْمِ (Color as many as the number (from the books)) | `sheet-color-count`: `sheet.html?g=color-count` | 12 rounds | 5 | Counting out a number of things |
| صِلْ كُلَّ مَجْمُوعَةٍ بِعَدَدِهَا (Match each group to its number (from the books)) | `sheet-match-number`: `sheet.html?g=match-number` | 4 rounds | 3 | Counting groups |
| صِلِ النِّقَاطَ بِالتَّرْتِيبِ (Join the dots in order (from the books)) | `sheet-dots`: `sheet.html?g=dots` | 5 rounds | 5 | The order of the numbers |
| الْأَكْثَرُ (Which is more (from the books)) | `sheet-more`: `sheet.html?g=more` | 9 rounds | 3 | More and fewer |
| الْأَكْبَرُ وَالْأَصْغَرُ (Bigger and smaller (from the books)) | `sheet-size`: `sheet.html?g=size` | 6 rounds | 3 | Comparing sizes |
| الْعَدَدُ النَّاقِصُ (The missing number (from the books)) | `sheet-missing`: `sheet.html?g=missing` | 3 rounds | 2 | The order of the numbers |
| لَوِّنِ الْأَشْكَالَ (Color the shapes (from the books)) | `sheet-shapes`: `sheet.html?g=shapes` | 1 round | 2 | Shapes |
| الْجَمْعُ بِالصُّوَرِ (Adding with pictures (from the books)) | `sheet-add`: `sheet.html?g=add` | 9 rounds | 5 | Adding small numbers |
| لَوِّنْ كُلَّ رَقْمٍ بِلَوْنِهِ (Color each number (from the books)) | `sheet-color-number`: `sheet.html?g=color-number` | 2 rounds | 3 | Reading digits; colors |
| اِجْمَعْ وَعُدَّ (Collect and count) | `collect`: `collect.html` | 50 rounds | 10 | Counting, shapes, colors, sizes, more and fewer |
| السَّاعَةُ (The clock) | `clock`: `clock.html` | 12 hours; 10 scenes of "my day" | 5 | Telling the time in whole hours; the hours of his day |

## Thinking

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| رَتِّبِ الدَّوَائِرَ (The color board) | `circles`: `circles.html` | 50 boards | 10 | Planning moves ahead |
| رَكِّبِ الصُّورَةَ (Jigsaw puzzles) | `puzzle`: `puzzle.html` | 36: 33 pictures from 4 to 48 pieces and 3 lessons of plain pieces, each opening when the one before is done; hints at 9, 12 and 16 pieces | 5 to 20 | Seeing how parts make a whole; corners first, then the edge; a bump goes into a gap, never into a bump; matching colors and shapes |
| صِلْ كُلَّ صُورَةٍ بِظِلِّهَا (Match each picture to its shadow (from the books)) | `sheet-shadow`: `sheet.html?g=shadow` | 5 rounds | 3 | Matching shapes |
| الْمُخْتَلِفُ (The odd one out (from the books)) | `sheet-different`: `sheet.html?g=different` | 15 rounds | 5 | Seeing what is different |
| الصُّورَتَانِ الْمُتَشَابِهَتَانِ (The two that are alike (from the books)) | `sheet-similar`: `sheet.html?g=similar` | 6 rounds | 3 | Seeing what is the same |
| مَاذَا يَأْتِي بَعْدُ؟ (What comes next? (from the books)) | `sheet-next`: `sheet.html?g=next` | 12 rounds | 5 | Patterns |
| اِبْحَثْ عَنِ الْحَرْفِ (Find the letter (from the books)) | `sheet-letter`: `sheet.html?g=letter` | 4 rounds | 3 | Spotting a letter among others |
| اِبْحَثْ عَنِ الِاخْتِلَافَاتِ (Spot the differences (from the books)) | `sheet-differences`: `sheet.html?g=differences` | 3 rounds | 3 | Looking closely |
| أَكْمِلِ الرَّسْمَ (Complete the picture (from the books)) | `sheet-complete`: `sheet.html?g=complete` | 4 rounds | 3 | Copying the missing half of a drawing |
| الْمَتَاهَاتُ (Mazes) | `mazes`: `mazes.html` | 50 mazes in 3 sections | 5 | Finding a way; finger control |
| الْمُكَعَّبَاتُ (The block puzzle) | `blocks`: `blocks.html` | No levels: free play | 10 | Fitting shapes into a space |
| التَّرْتِيبُ (Ordering: put the pictures in order) | `order`: `order.html` | 5 levels over 26 sequences | 5 | The order of events |

## Science

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| الضَّوْءُ وَالْمِرْآةُ (Light and mirrors) | `light`: `light.html` | 12 levels in 3 places | 10 | Light goes in straight lines and bounces off a mirror |
| الْمِيزَانُ (The balance) | `balance`: `balance.html` | 40 levels in 6 stages | 10 | Equal weight; adding and taking away |
| حَمِّلِ الْمَرْكَبَ (Load the boat) | `boat`: `boat.html` | 30 levels | 10 | Balancing front and back; fitting loads |

## The world around us

Also the home of the time door's activities to come: seasons, months, days of the week.

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| مَا هَذَا الصَّوْتُ؟ (What is this sound?) | `listen`: `listen.html` | 6 levels of 7 sounds | 10 | The sounds of animals, nature and things, and their names |
| أَيْنَ نَسْمَعُهُ؟ (Where do we hear it?) | `places`: `places.html` | One pass over the sounds of the levels he has finished | 5 | Where each sound is heard |
| اِبْحَثْ عَنِ الصَّوْتِ (Find the sound) | `scene`: `scene.html` | 3 scenes | 5 | Finding what made a sound in a picture |

## How things work

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| بِنَاءُ الْمَسْجِدِ (Building the masjid) | `build`: `build.html` | 5 stages | 15 | Machines and tools, the order of building, safety gear |
| مَصْنَعُ السَّيَّارَاتِ (The car factory) | `factory`: `factory.html` | 10 jobs | 15 | How a car is put together |
| قِيَادَةُ الْمَرْكَبَاتِ (Driving) | `drive`: `drive.html` | 3 rides (and 2 copies of the roads, still to compare) | 5 | Road rules (lights, crossings, seat belt); the du'a of riding |

## Sports

| Activity | id | Levels | Minutes | Teaches |
|---|---|---|---|---|
| الرِّمَايَةُ (Archery) | `archery`: `archery.html` | 10 levels | 10 | Aiming; the hadith on archery |
