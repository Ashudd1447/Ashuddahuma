# الْأَصْوَاتُ: the sounds door

The father's request (2026-12-01): a new door on the home page, `الْأَصْوَاتُ`. A sound plays and the child picks its picture; the name of the sound shows only after he picks, in Fusha, and the father records the names. Sounds must be true to what they represent; pictures in the modern Recraft look of the reading path, with the site's rules for faces. The adhan and Quran recitation come first, for their blessing. No more than seven sounds a level, a revision screen at the end of each level (picture and name; a tap plays the sound and then the name), and the rarest names at the very end, where he may leave them out. He listed 29 sounds and asked for the obvious ones a 4-year-old should know to be added.

## His answers to the first plan (2026-12-01)

1. Names: keep `نَعِيقُ` for the crow, `صِيَاحُ` for the rooster, `طَنِينُ` for the bees, `صَفَّارَةُ الْحَكَمِ`; drop the elephant.
2. Add the classic ring of a telephone ("there is nothing wrong with phone ringing").
3. The sound choosing goes in a section of the existing admin page.
4. He made a Freesound account but would rather not look up, download or upload anything himself, and does not want to record the sounds unless it is absolutely necessary.
5. The name-then-picture step is good, as long as it comes after the sound-then-picture base.
6. No "what we say when we hear it" (only a few sounds have one: not consistent). No sound memory. No behind-the-doors.
7. Yes to "where does it live" and to the sound scene.
8. The held-back yawn with a hand over the mouth is fine.
9. Downloading from Wikimedia Commons is fine.
10. The Quran: a free Al-Fatihah by al-Minshawi, Abdul Basit, al-Husary, al-Shuraim, Muhammad Ayyub or Maher al-Muaiqly; a man in the picture is fine; if none is free, his own Al-Fatihah.

## What is built (2026-12-01, not committed or deployed)

- **The door** `sounds.html` on the home page, with three cards.
- **`مَا هَذَا الصَّوْتُ؟`** (`listen.html`, `js/listen.js`): a map of six levels, each opening when the one before is finished. A level: the seven sounds one by one, each picked from three pictures (four from level three on a screen with room), the name showing in gold and said after the right pick; then the seven names, each said and shown, its picture picked and its sound played; then the revision (the seven pictures with their names, a tap plays the sound and then the name). A wrong pick wobbles with the buzzer and stays faded. Kept under `listen`.
- **`أَيْنَ نَسْمَعُهُ؟`** (`places.html`, `js/places.js`): the sounds of the levels he has finished, those with one true place, come one at a time; he drags each (or taps a place) to the place where it is heard. Nine places, each a Recraft picture with nothing in it that makes a sound: the masjid, the house, the farm, the street, the sky, the garden, the sea, the forest, the desert. Sounds heard anywhere (clapping, laughing, a sneeze, a cough, a dog, a whistle, a train, the gallop) and the lion (whose place, the savanna, is not one of them) are left out of it.
- **`اِبْحَثْ عَنِ الصَّوْتِ`** (`scene.html`, `js/scene.js`): three scenes, the farm (rooster, cow, horse, sheep, hen, dog, donkey, duck), the street (airplane, train, the car's horn and engine, ambulance) and the garden (sparrow, crow, dove, bees, frog, stream). A sound plays; he taps what made it; a green ring stays and its name shows and is said.
- **The data**: `js/sounds-words.js` (the sounds, levels, places, scenes and lines), shared with the Record page and the tools.
- **Playback**: `sound.play(name, { shaped: true, max })` plays only the sounding part of a recording, at one common loudness, for at most `max` seconds, fading out when cut short. Nothing is re-encoded.
- **Sound picking**: the admin page's "Choose the sounds" lists every sound's candidates; each plays as the game plays it; the choice is kept in the browser and saved as `public/sounds/picks.json`. Then `node tools/make-sounds.js` copies each kept candidate to `public/audio/sounds/<id>.mp3`, writes `public/sounds/sounds.json` (file and credit), and adds the files to `FILES` in `sw.js`; the credits page lists them.
- **Record cards**: 42 names (`sound-name-<id>`), five lines (`sounds-what`, `sounds-pick`, `sounds-review`, `sounds-where`, `sounds-find`) and seven places (`place-farm`, `place-street`, `place-sky`, `place-garden`, `place-sea`, `place-forest`, `place-desert`; the masjid and the house are recorded already), all Fusha.

## His second look (2026-12-01, later that night)

- The muezzin covers his ears with his palms (as the adhan is called), at the mihrab, and the microphone stays, pointing at his mouth: redrawn seen from the side facing the mihrab, his hands then edited onto his ears (`image_edit`, nano_banana_2_lite).
- He chose a giggling recording of a child younger than the boy drawn: redrawn as two toddlers, one tickling the other.
- The bees were too small: a close picture of three large bees, and in the garden scene bees as big as the sparrow (their drawn eyes painted out).
- أَيْنَ نَسْمَعُهُ؟: "Quran can play at home so don't make me choose between Masjid and home. Make the second option a distant one": every sound now lists the other places where it is also heard (`SOUND_ALSO`), and a round never sets a sound against one of them. Rain has no place ("We don't hear rain in the sky").
- اِبْحَثْ عَنِ الصَّوْتِ: the car stood for its horn and its engine; now one sound to a thing (the horn).
- The monkey: his pick (`monkey-5`) starts at 2.0 s, where its typical calls begin (`CUTS` in `tools/make-sounds.js`).
- The admin page: a button beside his name at the top of the home page when he is signed in as the admin.
- All 42 sounds are now chosen and in `public/audio/sounds/`.

## His third look (2026-12-02)

- أَيْنَ نَسْمَعُهُ؟ had "excessive and unnecessary repetition": it is now one pass, each sound once in rounds of at most four, the question said once, a place's name only the first time it takes a sound in a round, then أحسنت and a play-again button.
- "Choose the sounds" moved off the admin page to `sounds-pick.html`, behind a link.
- No zoom and no text selection anywhere on the child's pages.
- He recorded every card, the sounds door's 54 among them.

## The names

Each label is the sound's own Arabic name joined to what makes it (`زَئِيرُ الْأَسَدِ`), fully voweled like the other games' labels, so the new word always comes with a word he knows. Where a sound has no name of its own, the label is the event itself (`الْمَطَرُ`, `التَّصْفِيقُ`). Fusha only, text and voice.

Sources: al-Tha'alibi's فقه اللغة وسر العربية, the chapters on the sounds of animals, water, sleepers and the body ([ص ١٤٩](https://shamela.ws/book/11235/135), [ص ١٥٠](https://shamela.ws/book/11235/136), [ص ١٥١](https://shamela.ws/book/11235/137), [ص ١٥٢](https://shamela.ws/book/11235/138)), and Ahmad Mukhtar Omar's معجم اللغة العربية المعاصرة for modern use.

- **Crow** (his choice `نَعِيقُ`): al-Tha'alibi gives both `النَّعِيقُ والنَّعِيبُ` for the crow ([ص ١٥٢](https://shamela.ws/book/11235/138)), the modern dictionary `نَعِيق` ([معجم اللغة العربية المعاصرة](https://shamela.ws/book/29511/28634)); al-Azhari, in تاج العروس, holds `نَعَقَ` for the shepherd ([٢٦/ ٤٢٨](https://shamela.ws/book/7030/14084)).
- **Sparrow**: al-Tha'alibi `السَّقْسَقَةُ`; modern `زَقْزَقَة` ([معجم اللغة العربية المعاصرة](https://shamela.ws/book/29511/11863)).
- **Bee** (his choice `طَنِينُ`): modern `طَنَّ ... النَّحلُ` ([معجم اللغة العربية المعاصرة](https://shamela.ws/book/29511/17781)).
- **Rooster** (his choice `صِيَاحُ`): the hadith's `صِيَاحَ الدِّيكَةِ` (al-Bukhari 3303).
- **Hen**: al-Tha'alibi `النَّقْنَقَةُ والقَوْقَاءُ`. **Duck**: `البَطْبَطَةُ لِلْبَطِّ` (al-Tha'alibi). **Monkey**: `الضَّحِكُ لِلقِرْدِ` (al-Tha'alibi): it shares its word with the child's laughing, so the two stand in different levels. All three in the last level.
- **Snoring**: `الشَّخِيرُ مِنَ الفَمِ` (al-Tha'alibi). **Whistle**: `صَفَّارَةُ الْحَكَمِ`, the modern dictionary's own example ([ص ١٣٠٢](https://shamela.ws/book/29511/16320)). **Car horn**: `بُوقُ السَّيَّارَةِ`. **Horse**: `الصَّهِيلُ` its voice; the gallop `وَقْعُ حَوَافِرِ الْحِصَانِ`.

## The levels

| Level | Sounds |
|---|---|
| 1 | الْأَذَانُ · تِلَاوَةُ الْقُرْآنِ · مُوَاءُ الْقِطَّةِ · صِيَاحُ الدِّيكِ · بُوقُ السَّيَّارَةِ · طَرْقُ الْبَابِ · التَّصْفِيقُ |
| 2 | نُبَاحُ الْكَلْبِ · زَئِيرُ الْأَسَدِ · الْمَطَرُ · رَنِينُ الْهَاتِفِ · الضَّحِكُ · صَفَّارَةُ الْحَكَمِ · الْعُطَاسُ |
| 3 | خُوَارُ الْبَقَرَةِ · ثُغَاءُ الْخَرُوفِ · أَمْوَاجُ الْبَحْرِ · صَفِيرُ الْقِطَارِ · هَدِيرُ الطَّائِرَةِ · زَقْزَقَةُ الْعُصْفُورِ · الْبُكَاءُ |
| 4 | صَهِيلُ الْحِصَانِ · نَهِيقُ الْحِمَارِ · طَنِينُ النَّحْلِ · هَزِيمُ الرَّعْدِ · سَيَّارَةُ الْإِسْعَافِ · الْأَلْعَابُ النَّارِيَّةُ · السُّعَالُ |
| 5 | نَقِيقُ الضِّفْدَعِ · فَحِيحُ الثُّعْبَانِ · هَدِيرُ مُحَرِّكِ السَّيَّارَةِ · خَرِيرُ الْمَاءِ · النَّقْرُ عَلَى لَوْحَةِ الْمَفَاتِيحِ · الشَّخِيرُ · نَعِيقُ الْغُرَابِ |
| 6 (rare) | هَدِيلُ الْيَمَامَةِ · وَقْعُ حَوَافِرِ الْحِصَانِ · رُغَاءُ الْجَمَلِ · بَطْبَطَةُ الْبَطَّةِ · نَقْنَقَةُ الدَّجَاجَةِ · ضَحِكُ الْقِرْدِ · التَّثَاؤُبُ |

Sounds that could be confused stand in different levels (laughing and the monkey, the horse's voice and its gallop, rain, the sea and running water, the horn and the engine, crying and laughing, coughing and sneezing). A question never shows the horse and the galloping horse together.

## The sounds

- 120 candidates, three per sound, found on Freesound and Wikimedia Commons by their descriptions (Claude cannot hear: the parents' ears decide), CC0 first, CC BY and CC BY-SA where needed, no NC. They are in `public/sounds/candidates/` with `public/sounds/candidates.json`, kept out of git and out of the deploy (`.gitignore`, `firebase.json`): only the ones kept reach the site, with their credits. Raw downloads in `../sounds-raw/`.
- Weak spots the search left: no free child's sneeze (all three adults); how soft each yawn is cannot be told from its description; only one candidate is certainly a chimpanzee and one certainly a dromedary; real snake hisses are rare; two sirens give no place.
- **The adhan**: the KLCC opening already on the site (`adhan-1.mp3`).
- **The Quran**: al-Minshawi's Al-Fatihah from Wikimedia Commons ([Sura Minshawi 1](https://commons.wikimedia.org/wiki/File:Sura_Minshawi_1.ogg)), held there as public domain in Egypt (recorded before 1969; Egypt protects a recording for 50 years). Its opening, cut at the pause after the second stretch of recitation, is the first candidate and what the game plays until a choice; the father's own ayat 1 and 2 are offered beside it. None of the other reciters he named has a free Al-Fatihah on Commons.

## The pictures

30 new (Recraft, `recraftv4_1_raster`, the reading path's look), 12 from the reading path (the cat, dog, cow, horse, hen, duck, camel, sparrow, snake, rain, sea, airplane), nine places and three scenes; `docs/recraft-images.md` has the recipe. About 119 credits; 95 left.

## Owed by the parents

- Record the 54 cards ("Sounds door" groups on the Record page).
- Review the pictures (contact sheets in `recraft/sounds-raw/review/`), the names, the lines (drafts: `مَا هَذَا الصَّوْتُ؟`, `اِسْمَعْ وَاخْتَرِ الصُّورَةَ`, `رَاجِعِ الْأَصْوَاتَ`, `أَيْنَ نَسْمَعُهُ؟`, `اِبْحَثْ عَنِ الصَّوْتِ`) and the places given to each sound.
