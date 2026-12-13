# The Arabic adventure: a suggested plan (draft for the father's review)

Written on 2026-12-12 at his word: "Give me the suggested plan first before building." Nothing in it is built. Every Arabic line, every name and every order below is a draft for him to change. Where the plan had to choose, it says what it chose, why, and what the other way would be; the choices that are his are gathered in section 13.

## 1. What he asked for

His words of 2026-12-12, after trying the letters' ladder:

- "I don't want the steps of the 'ladder' to be all on display from the beginning. I want the student to progress to level to level, unlocking a new level when the previous one is complete."
- "I also want the user interface to be MUCH more game like and interesting, rewarding. I want kids to want to play this. This needs a lot of thinking and a lot of polished design."
- "My ultimate goal in shaa Allah is for this to become the main Arabic teaching game with more content incorporated into it. This includes pretty much all the Arabic activities we have created so far."
- Not "a simple line connecting level numbers" as in Arabee Family and Reading.com: "I want it to be a real 'game'. An adventure in different venues? Jungle, farm, airport, factory, etc. The hero of the story can be عبد الله. We can decide how his figure looks in the next rounds."
- "We will likely need the alphabet song for this. I have the letter names and letter sounds recorded in IQRA1447 ... This would be part of the early levels." And the IQRA activity "which tells a little story about each letter", made Arabic: "we should likely just say ب as in بطة etc. Kids already know words. Give me the script as a draft to review and edit before I record it."
- "This should not be a simple click from one level to the next. I want a MAJOR overhaul in the user interface. We can take many rounds and sessions to do this."
- "My kid likes cars. Some of this can be a car ride/race. He liked the archery game. He liked the mazes, building the mosque, and loves the stories. These games can be the motivation. To start a game, you have to complete an activity."
- "The shooting targets in the archery games can be the multiple choices. He has to aim at the right answer." And the archery game itself needs an overhaul: "The shoulder 'dislocates' each time he shoots", and the far targets cannot be hit at the first try.
- "The draft should include which order of activities you are going to use, what theme."

From the same message, three flaws of the ladder that become rules for whatever replaces it: every game says what to do in words at its top, with a recorded line (marks alone "are not universally understood"); an arrow pulses only when it is to be tapped; and praise is for effort, never for only watching.

## 2. What was looked up first

Four helpers read in the background while the dialect switch was mended (one run, about 1.75 million tokens and half an hour; no review panel). What each found shapes the plan.

**In IQRA1447, in his own voice** (`C:\Claude Projects\Arabic App\1447 H`; 48 kHz WAV):

| What | Where | Note |
|---|---|---|
| The 29 letter names | `app\public\audio\lesson30\name01.wav` to `name29.wav` | Already copied to this site (`audio/name-*.wav`) |
| The names song | `app\public\audio\lesson31\song-names.wav` | 16.4 s, one take, the 28 names in four lines of seven (ا…خ، د…ص، ض…ق، ك…ي), with the second at which each letter begins |
| The sounds song | `app\public\audio\lesson32\song-sounds.wav` | 55.7 s, one take: every letter with fatha, damma, kasra (أَ أُ إِ، بَ بُ بِ … يَ يُ يِ), with the second at which each of the 84 sounds begins |
| Each letter with its three short vowels, spoken | `app\public\audio\lesson21\wordNNa.wav` (fatha), `c` (damma), `e` (kasra) | 84 clips. A trap: this lesson numbers ء as 27 and ي as 28 and has no alif |
| The letter stories | `app\public\audio\lesson20\word01.wav` to `word29.wav` | English ("This is the letter baa. It looks like a boat with one bubble below it ..."), 20 to 35 s each. Not usable here as they are; their make-up is the model for the Arabic ones |

Not there: a letter's bare sound alone, a sukoon alone, anything Arabic for instructions or praise. The IQRA letter card (one letter a screen: a picture, the letter very large, four sound cards that light as the voice reaches them, nothing checked and nothing praised) and its question kinds (name it; look-alike among ب ت ث; letter hunt; memory pairs; which sound; same or different; which haraka) are good models, and section 6 uses them.

**How this site's games can be put to work** (the code was read; line references are kept in the helper's report):

| Game | How it can serve | Effort |
|---|---|---|
| Letters shake hands (the stage) | Runs inside another page as it is: `shake.create(canvas).play(...)` returns when the word is whole | small |
| Build and write a word (`reading-build.js`, `reading-trace.js`) | Already run on two pages with a "done" callback | small |
| The reading path's rounds (`path-engine.js`) | The engine has no page in it; `path.js` needs one small door, `play(rounds, done)` | medium |
| Driving | Its own page, opened for one ride and coming back at the arrival. A clean seam exists for questions: lines of stars already own lanes, and a gate that holds the car is a new kind of stop | small for a ride, medium for gates |
| Archery | Its own page; the engine already names the target an arrow hit | medium (after its overhaul) |
| Mazes, building the masjid, the car factory, stories, أَيْنَ؟ | Their own pages, opened for one maze, one stage, one story, and coming back | small each |
| Mazes as carriers of questions | Not clean: a printed maze has 3 to 47 forks in small cells | not recommended |

Five risks of putting several games in one page, all real: six of the games are top-level scripts that cannot share a page (the second dies on a name already taken); ids repeat (`again` is on 8 of 11 pages); no game can be taken down again (listeners, frame loops, background sound keep running); one voice a page; and progress would be owned twice. So the plan keeps the big games on their own pages and brings into the new page only the three that were made for it.

**Archery, measured by stepping the real code:**

- The shoulder: the right shoulder is drawn between two points 20 cm apart and slides between them as the hand moves (159 pixels on a computer screen), because the arm as drawn (40.5 cm) cannot reach the string (51.7 cm away). After a shot the joint crosses his back in 0.15 s, and the hand travels 1.2 m in 0.64 s, so the elbow whips round at up to 765 degrees a second. That is the "dislocation".
- The far targets: the arrow points at the place under the finger 12 m ahead, but the rings stand at 6.5 to 20 m and an arrow at full draw drops 0.58 m at 9 m, 2.37 m at 18 m and 2.96 m at 20 m (5.97 m and 7.46 m at half draw). A finger on the target hits only in level 1; at 20 m the sight must be held in a window of 44 by 46 pixels, 109 pixels above the target, and there each tenth of the draw moves the strike half a meter. The first shot cannot be right.
- Also: a tuft at the crown of his head, against the flat-hair rule (and on the sports door's cover); the quiver always holds three arrows while he takes a fourth; the head swings 4 cm each way.

**What other products do and what is known** (V = the helper read it on the page named; the pages are listed in the helper's report):

- Both apps he named are as he says: Arabee Family is scenery with one winding ribbon of markers, Reading.com a park with numbered buttons along a trail (V, screenshots).
- The products children return to make the learning the game's own action and let something of the child's grow: Teach Your Monster to Read (a monster the child makes travels islands; matching sounds to letters is the adventure's task; missed letters come back more often), Antura and Feed the Monster for Arabic (a journey across worlds; a monster that grows) (V).
- When the lesson is the game, children learn more and choose to play far longer: in Habgood and Ainsworth's study (2011, 58 children of 7 to 11) the version where dividing was the fighting taught more than the same game with a quiz between fights, and children given a free choice played it seven times longer (V). No such study with preschoolers or with reading was found.
- Rewards that are payment weaken interest: preschoolers promised a reward for drawing later drew half as much by choice (Lepper); knowledge motivated preschoolers more than stickers (Alvarez and Booth 2014); reviewers of ABCmouse found its tickets and shop pulled children away from the activities (V).
- Short and often beats long: five-year-olds taught phonics in three 2-minute sittings a day gained 8.3 points against 1.3 for one 6-minute sitting (Seabrook 2005, 24 children) (V). The WHO's limit for ages 3 to 4 is an hour of screen a day, less being better (V).
- Movement and sound that belong to the story help; things to poke at during the task distract (Takacs 2015, 43 studies of e-books) (V).
- A reading game helps most with a grown-up beside the child: GraphoGame's effect was nil overall and clear (0.48) with high adult interaction (McTigue 2020) (V).
- Feed the Monster let a level pass with 2 right of 5, showed no right answer and gave no second try; after it more children scored zero, and its evaluation points to the joined shapes and the marks left untaught (Comings 2018) (V). This site already teaches both.
- For Arabic: a letter's name begins with its sound, and preschoolers give a letter's sound together with a vowel, rarely as a bare consonant (V): his IQRA way, the letter with fatha, damma and kasra, fits that. The traditional qaida goes all letters, joined letters, then the marks (V). Among schoolchildren, letters that differ only in dots slowed naming, and a letter's changed shape did not (Asaad and Eviatar 2013) (V). No study was found that tests when to start the marks, or whether an alphabet song helps.

## 3. The idea in one paragraph

**A journey by car.** عبد الله sets out from home in his car, and the game is his trip. The world is a handful of **places**, and each place is **one living picture** that fills the screen and stands still: the farm, the forest, the factory, the building site. A place holds a few **stops**; only the stop he has reached is open, the ones behind him stay open, and what lies ahead is under morning mist. Every stop is one small thing of Arabic, learned and then used inside one of his own games: the car's gates carry the answers, the archery targets carry the answers. Every stop he finishes makes the place **grow** (an animal comes to the farm, a part goes onto the car in the factory, a course of stone onto the masjid), and when a place is finished he **drives** to the next one himself. There are no numbers on a line anywhere.

Why a journey by car: cars are what he loves most; the site already has a driving game he plays, with roads, lights, crossings and an arrival where the place's name is said; a road orders the places without numbering them; and the places he named (farm, jungle, factory, airport) are destinations. Why a still picture for each place: nothing scrolls, so nothing makes a parent dizzy, and a picture that fills up with what he has done is the kind of reward the evidence favors over points.

## 4. The places, and what is learned where

The order of learning is the one the family has already built toward, which is also the qaida's: the letters; then the letters joined; then the marks and reading words; then words in sentences and stories. Section 13 (decision 3) gives the other way to order it.

| # | Place (draft name) | What he learns there | Stops | It grows by | The game it opens |
|---|---|---|---|---|---|
| 0 | الْبَيْتُ, home | The belt, the du'a of riding, and off he goes | 0 | | A short ride to the farm (the driving game) |
| 1 | الْمَزْرَعَةُ, the farm | The letters ا to ذ: name, sound, "as in" words. The names song's first line (ا to خ) | 4 | An animal for each stop (the duck, the cow, the hen, the horse) | The farm's mazes (three of the printed ones) |
| 2 | الْغَابَةُ, the forest | The letters ر to غ. The song's second line (د to ص) | 5 | Birds and trees | Archery in a clearing (the game, mended) |
| 3 | الْحَدِيقَةُ, the garden | The letters ف to ي. The song's last two lines, the whole names song, then the sounds song | 4 | Flowers and a fountain | More mazes; the block puzzle |
| 4 | الْمَصْنَعُ, the factory | The letters joined, first half (the ladder's rungs 1 to 7: the idea, ا د ذ, ر ز و, ب ت ث, ن ي, ل م, ف ق) | 7 | The car is built, a job or two a stop (it has ten) | The finished car's test drive (a new road) |
| 5 | مَوْقِعُ الْبِنَاءِ, the building site | The letters joined, second half (rungs 8 to 14: س ش, ص ض, ط ظ, ج ح خ, ع غ, ك, ه ة) | 7 | The masjid rises, a stage for every stop or two | Building the masjid, whole, as free play |
| 6 | الْمَطَارُ, the airport | The three short vowels on every letter, and the first words read alone (the reading path's stages 1 to 3) | 7 | Planes at the gates | A plane game, to be designed (his son's books are «مُوسَى الطَّيَّارُ») |
| 7 | الْوَاحَةُ, the oasis | The long vowels, ج, the sukoon (stages 4 to 6) | 7 | Palms, a well, tents | The desert ride |
| 8 | الْمِينَاءُ, the harbor | ق, the ة, ث ذ ظ (stages 7 to 9) | 7 | Boats along the quay | Load the boat; the corniche ride |
| 9 | الْمَكْتَبَةُ, the library | The shadda, the hamza (stages 10 and 11); the words of place (أَيْنَ؟); the six picture words | 7 | A book on the shelf for each stop | The stories, one opened at a time |
| 10 | الْمَسْجِدُ, the masjid | He reads a short text by himself to his parents | 1 | | اللَّهُ أَكْبَرُ, and the adhan's opening |

About sixty stops. At two stops a day that is about six weeks of new matter, longer with the days he only plays and reviews. His four examples are all there (the jungle as الْغَابَةُ); the garden, the oasis, the harbor and the library are added because the site already has their games and their sounds (`place-farm`, `place-forest`, `place-garden`, `place-oasis` and `place-masjid` are recorded).

Only the first place is to be built first (section 12). The table is the map the rest follows, and he can reorder it now at no cost.

## 5. A stop: the order of activities

Every stop has the same five beats, so a child of four learns what to expect. About five minutes.

1. **Warm-up** (from the second stop on, under a minute): four quick questions on what he missed before and on the oldest things, so the old letters keep coming back.
2. **Meet** (he watches and listens; no praise follows): the new thing is shown and said. A letter's card with his recording; or the handshake of a word; or the new sounds, said for him to say back.
3. **Practice** (two or three short games, the easier first, three to five questions each): which letter is this; where is the letter; touch the sound you hear; which letter does the picture begin with.
4. **The mission**: the same questions inside one of his games. Three gates across the road, each with a letter, and the voice names one: he drives through it. Or three targets in the clearing, each with a letter: he shoots the one named. Three or four questions.
5. **The place grows**: the animal walks in, the part goes on, the stone is lifted; the praise that belongs (section 7); the mist lifts from the next stop and his car drives to it.

The three kinds of stop, beat by beat:

| Beat | A letters stop (places 1 to 3) | A joined-letters stop (places 4, 5) | A reading stop (places 6 to 9) |
|---|---|---|---|
| Warm-up | names and sounds of earlier letters | earlier joined shapes | earlier sounds and words |
| Meet | the letter card of each new letter (section 6) | two or three words shaking hands (as built) | the new sounds, heard and said back |
| Practice 1 | name it: hear a name, touch the letter among three unlike it | which letter is this (as built) | touch the sound you hear, among look-alikes |
| Practice 2 | look-alike: the same among its dot-neighbors (ب ت ث) | where is the letter (as built) | slide and sound out a word |
| Practice 3 | which sound: hear بُ, touch it among بَ بُ بِ; then: which letter does بَطَّة begin with? | build the word: his turn, then scattered (as built) | build the word from its pieces; write it |
| Mission | the car's gates | the archery targets; in the factory, the crane sets a word's letters in order | the gates and the targets with words; then he reads two new words aloud to a parent, who taps |
| It grows | an animal | a job on the car, a stage of the masjid | a plane, a palm, a boat, a book |

At set points a stop also has **the song**: the line of the names song for the letters just finished, each letter lighting as his voice reaches it (the times are in IQRA's data), and at the end of place 3 the whole song, then the sounds song. He sings along; nothing is asked.

## 6. The letters chapter, and the script he asked for

**What a letter's card shows** (IQRA's card, made Arabic): the letter very large in its color; its name; two pictures of words that begin with it; three sound cards, بَ بُ بِ. His recording plays once and the screen follows it: the letter glows through its name, each picture through its word, each sound card through its sound. Then «دَوْرُكَ الْآنَ» and time for the child to say them. A tap on a picture says its word, a tap on a sound card says that sound (the spoken clips of IQRA's lesson 21, or the reading path's own, which this site already has for many letters).

**The script, one recording a letter.** As he said, no likening to shapes: the letter, words the child knows, its three sounds. The order of the sounds is that of his own sounds song, fatha, damma, kasra. A ✱ marks a word the site has no picture or recording of yet.

| # | Letter | Script (draft) |
|---|---|---|
| 1 | ا | هَذَا حَرْفُ الْأَلِفِ. أَلِف، مِثْلُ: أَسَد، أَرْنَب. أَ، أُ، إِ. |
| 2 | ب | هَذَا حَرْفُ الْبَاءِ. بَاء، مِثْلُ: بَطَّة، بَاب. بَ، بُ، بِ. |
| 3 | ت | هَذَا حَرْفُ التَّاءِ. تَاء، مِثْلُ: تُفَّاح، تَمْر. تَ، تُ، تِ. |
| 4 | ث | هَذَا حَرْفُ الثَّاءِ. ثَاء، مِثْلُ: ثُعْبَان، ثَلَّاجَة. ثَ، ثُ، ثِ. |
| 5 | ج | هَذَا حَرْفُ الْجِيمِ. جِيم، مِثْلُ: جَمَل، جَبَل. جَ، جُ، جِ. |
| 6 | ح | هَذَا حَرْفُ الْحَاءِ. حَاء، مِثْلُ: حُوت، حَقِيبَة. حَ، حُ، حِ. |
| 7 | خ | هَذَا حَرْفُ الْخَاءِ. خَاء، مِثْلُ: خُبْز، خَمْسَة. خَ، خُ، خِ. |
| 8 | د | هَذَا حَرْفُ الدَّالِ. دَال، مِثْلُ: دُبّ، دَجَاجَة. دَ، دُ، دِ. |
| 9 | ذ | هَذَا حَرْفُ الذَّالِ. ذَال، مِثْلُ: ذُرَة، ذَهَب✱. ذَ، ذُ، ذِ. |
| 10 | ر | هَذَا حَرْفُ الرَّاءِ. رَاء، مِثْلُ: رُطَب، رُمَّان✱. رَ، رُ، رِ. |
| 11 | ز | هَذَا حَرْفُ الزَّايِ. زَاي، مِثْلُ: زَرَافَة، زَيْتُون✱. زَ، زُ، زِ. |
| 12 | س | هَذَا حَرْفُ السِّينِ. سِين، مِثْلُ: سَيَّارَة، سَمَك. سَ، سُ، سِ. |
| 13 | ش | هَذَا حَرْفُ الشِّينِ. شِين، مِثْلُ: شَمْس، شَجَرَة. شَ، شُ، شِ. |
| 14 | ص | هَذَا حَرْفُ الصَّادِ. صَاد، مِثْلُ: صُوَر، صُنْدُوق✱. صَ، صُ، صِ. |
| 15 | ض | هَذَا حَرْفُ الضَّادِ. ضَاد، مِثْلُ: ضِفْدَع✱، ضَوْء✱. ضَ، ضُ، ضِ. |
| 16 | ط | هَذَا حَرْفُ الطَّاءِ. طَاء، مِثْلُ: طَائِرَة، طَيْر. طَ، طُ، طِ. |
| 17 | ظ | هَذَا حَرْفُ الظَّاءِ. ظَاء، مِثْلُ: ظَلَام، ظَرْف✱. ظَ، ظُ، ظِ. |
| 18 | ع | هَذَا حَرْفُ الْعَيْنِ. عَيْن، مِثْلُ: عُصْفُور، عَلَم. عَ، عُ، عِ. |
| 19 | غ | هَذَا حَرْفُ الْغَيْنِ. غَيْن، مِثْلُ: غُرَاب✱، غَزَال✱. غَ، غُ، غِ. |
| 20 | ف | هَذَا حَرْفُ الْفَاءِ. فَاء، مِثْلُ: فِيل، فَرَس. فَ، فُ، فِ. |
| 21 | ق | هَذَا حَرْفُ الْقَافِ. قَاف، مِثْلُ: قَمَر، قَلَم. قَ، قُ، قِ. |
| 22 | ك | هَذَا حَرْفُ الْكَافِ. كَاف، مِثْلُ: كُرَة، كِتَاب. كَ، كُ، كِ. |
| 23 | ل | هَذَا حَرْفُ اللَّامِ. لَام، مِثْلُ: لُعَب، لَحْم. لَ، لُ، لِ. |
| 24 | م | هَذَا حَرْفُ الْمِيمِ. مِيم، مِثْلُ: مَسْجِد، مَوْز. مَ، مُ، مِ. |
| 25 | ن | هَذَا حَرْفُ النُّونِ. نُون، مِثْلُ: نَجْمَة، نَمِر. نَ، نُ، نِ. |
| 26 | ه | هَذَا حَرْفُ الْهَاءِ. هَاء، مِثْلُ: هِلَال، هَدِيَّة✱. هَ، هُ، هِ. |
| 27 | و | هَذَا حَرْفُ الْوَاوِ. وَاو، مِثْلُ: وَرْدَة، وَلَد. وَ، وُ، وِ. |
| 28 | ي | هَذَا حَرْفُ الْيَاءِ. يَاء، مِثْلُ: يَد✱، يَاسَمِين✱. يَ، يُ، يِ. |

Notes for his editing:

- **The wording.** "مِثْلُ" stands for his "as in". Shorter still would be «بَاء: بَطَّة، بَاب». A warmer way, which suits letters that shake hands, lets the letter speak: «أَنَا حَرْفُ الْبَاءِ. أَنَا فِي أَوَّلِ بَطَّة، وَفِي أَوَّلِ بَاب. صَوْتِي: بَ، بُ، بِ.» His choice; the table is the plain one he described.
- **The words** are the reading path's, which have pictures and his recordings, wherever one begins with the letter. Twelve are new (marked ✱): ذَهَب، رُمَّان، زَيْتُون، صُنْدُوق، ضِفْدَع، ضَوْء، ظَرْف، غُرَاب، غَزَال، هَدِيَّة، يَد، يَاسَمِين. Each would need a picture and, to be tappable alone, a recording. He may prefer others: خَرُوف for خ in place of the number خَمْسَة, ذَيْل for ذ, هُدْهُد for ه. The site has no word yet that begins with ض, غ or ي.
- **The alif** is given the hamza's three sounds, as his sounds song opens (أَ أُ إِ). IQRA keeps the hamza as a twenty-ninth card; here it would come with the reading path's last stage.
- **The order of the sounds** follows his song (بَ بُ بِ). The reading path teaches fatha, kasra, damma in that order; one of the two should give way so the child hears one order everywhere (decision 11).
- One shared line follows every card and is recorded once: «دَوْرُكَ الْآنَ».

**Other lines the first place needs** (drafts, one recording each; the place names `place-farm` and the praise are recorded):

| For | Line (draft) |
|---|---|
| name it, look-alike | اِلْمَسِ الْحَرْفَ الَّذِي تَسْمَعُ اسْمَهُ |
| which sound | اِلْمَسِ الصَّوْتَ الَّذِي تَسْمَعُهُ |
| first letter of a picture | بِأَيِّ حَرْفٍ تَبْدَأُ هَذِهِ الْكَلِمَةُ؟ |
| the car's gates | قُدِ السَّيَّارَةَ إِلَى الْحَرْفِ الَّذِي تَسْمَعُهُ |
| the song | أَنْشِدْ مَعِي |
| after a card | دَوْرُكَ الْآنَ |
| the biggest praise | اللَّهُ أَكْبَرُ, the new recording "Takbeer!" (its card is on the Record page) |

## 7. What makes him want to play

His games are used in three ways, the strongest first.

1. **The game carries the question** (the mission of every stop). This is his own idea for archery, widened to the car. It is also what the one direct study favors: when the learning is the game's action, children learn more and play longer by choice.
   - *The car's gates.* The car comes to a row of three gates, one over each lane, each with a letter on its sign, and stops as it does at a red light. The voice asks. He steers to a lane and presses the pedal: the right gate lifts, with the chime and the letter's name; a wrong one stays down with the soft buzzer and he steers again. Nothing is lost and nothing is timed. Three or four rows on a short ride.
   - *The archery targets.* Three faces in the clearing at one distance, a letter on each. The voice asks. He aims and shoots: the right face turns gold and says its name; a wrong one shakes, fades and stays. A button says the question again. A face fits a letter or a sound, not a whole word (it is 62 pixels across on a phone at that distance, 126 on a tablet).
   - Later, in their places: the crane lifts a word's letters into order on the masjid's wall; the factory's line joins them.
2. **The place grows by his work.** The farm fills with its animals, the car is put together job by job across the factory's seven stops, the masjid rises across the building site's. What he keeps is tied to what he did, which is the kind of reward that holds a preschooler's interest; there are no coins, no shop and no counters.
3. **Each place opens a game to play freely** when its stops are done: mazes, archery, the test drive, building the masjid whole, the desert ride, the stories. And the ride from each place to the next is his to drive.

His sentence "To start a game, you have to complete an activity" is kept in all three: the mission comes after the practice, a job on the car after a stop, a place's game after the place. What the plan does not recommend is a toll on every later play (a round of questions each time he wants a maze): where games were made the wages for lessons, children came to treat the lessons as the price. Instead every sitting opens with the short warm-up, which does the reviewing. This is decision 5, and it is his.

## 8. Praise, in his order

"The ladder is the soft click > chime > أحسنت > then ما شاء الله > then الله أكبر."

| He hears | For |
|---|---|
| the soft note | one right thing: a letter touched, a gate passed, an arrow on the right face |
| the chime | a game of a stop finished (three to five questions) |
| أحسنت | a stop's mission done |
| مَا شَاءَ اللَّهُ | a stop finished, as the place grows |
| اللَّهُ أَكْبَرُ | a place finished, before the ride to the next; and the journey's end |

Rules: none of it follows a beat he only watched (his word); the words on the screen are the recording's; one voice at a time; a wrong answer gets the soft buzzer, shows nothing lost, and may be tried again at once.

## 9. Opening the way, and not all on display

- Only the place he is in is on the screen. A place's stops are things in its picture (the pond, the barn, the field, the gate), not numbered buttons; the one he has reached breathes; those behind him can be played again; those ahead lie under mist that lifts one stop at a time.
- A stop opens when the one before is finished. Nothing is failed. A stop is **gold** when four of its mission's five questions were right at the first try; otherwise it is finished in plain color, and what he missed comes back in the next warm-ups until he has it. (Two right of five let children guess their way through Feed the Monster; a wall he cannot pass would break the site's rule that nothing is lost. Gold without a wall is the middle way.)
- The next place opens when every stop of this one is finished, and he drives there.
- **For the parents**, behind the ☰ held down: put him at any stop (his son knows the letters' names and may start further on), open everything for a look, a daily number of new stops if they want one (none by default), and what he keeps missing. This is all of the "report" for now; nothing is shared between devices.

## 10. How it looks and feels

- **A place is a painted picture** in today's world, by the site's rules: the farm as a real farm, no figure with a face, the boy's hair flat. Its things are separate drawings laid over it, so they can arrive: the duck walks to the pond. One picture a place, each shown to him before it goes in (Recraft, the family's plan). Until a picture is approved the place is drawn plainly in code, so building never waits for art.
- **The car is the hero on the map**: عبد الله's car stands at the stop he has reached and drives the few lengths to the next. His figure can come later, as he said; section 13 asks one thing about it now.
- **A stop's screen is calm.** A card of paper over the place's picture, dimmed; the instruction in words at the top with its speaker; the choices; the three round buttons the site already uses. While a question is open nothing moves but the choices. The show is kept for where it distracts from nothing: the arrival, the mission, the place growing, the mist lifting.
- **Sound**: the place's own quiet background (the site makes these in code, with no music: birds for the farm and the forest, the hum of the factory, the building site), the car's motor and horn, his voice.
- **Every rule of this round holds**: the instruction is on the screen in words and said; an arrow breathes only when it is to be tapped; no praise for watching.

## 11. The archery overhaul

In this order, by value for the work:

1. The tuft off his head (and the sports door's cover picture mended).
2. One strength: every shot leaves at full draw, so the pull only says "ready", and a clear landing mark shows in every level. About fifteen lines; levels 7 to 10 get easier.
3. The shoulder: one fixed shoulder that gives at most 6 cm toward a hand out of reach (tried: the joint's travel falls from 159 to 43 pixels), a short hold behind the jaw after the release, a slower reload (1.2 to 1.5 s) and a new path for the hand, tuned on a sheet of frames so the elbow never whips and the hand never crosses the head.
4. The finger names the strike: the game works out the lift the distance needs, so an arrow aimed with the finger on a target hits it (tried: all twelve fixed targets, against one today). The cost: the arrow is then seen to point a little above a far target, as a real archer's does, where on 2026-11-25 he asked that the arrow point where it is aimed. Decision 9. The plan's suggestion: yes in the answer game, where choosing the target is the task, and his to say for the ten levels.
5. A test for it (`tools/test-archery.js`; there is none).
6. Then the answer game of section 7.

## 12. How it would be built, and in what order

**Made new:** `journey.html` with `js/journey.js` (the place, the stops, the mist, the growing, the saves), `js/journey-data.js` (places and stops as data, so content is added without code), `js/letters.js` (the letter card and the letter games), `css/journey.css`, `tools/test-journey.js` (plays every stop by a held clock, as the letters' test does). A stop is a list of beats, and a new kind of activity is added by naming it there: that is how the rest of the site's Arabic comes in later.

**Brought into the new page** (they were made to be): the handshake stage, the build and write steps, the reading path's rounds. The four games of the letters activity move out of `shake-page.js` into a file both pages use.

**Opened as their own pages and come back** (`?from=journey`, one line each where they end): the rides, the gates and the targets, a maze, a stage of the masjid or the car, a story, a stage of أَيْنَ؟.

**Saved** under one key, `journey`: the place and stop he stands at, the stops finished and the gold ones, what the place has grown, what he misses. Each old game keeps its own save.

**Sessions**, each ending on a link for his review, nothing deployed without his word:

| Session | What he sees at its end |
|---|---|
| 1. The road and the farm | The first place whole, opened by its address only: the ride from home, four letter stops (ا · ب ت ث · ج ح خ · د ذ) with the letter cards (his words on the screen; his voice when recorded), the three practice games, the mist and the opening of stops, the farm growing, the praise, the parents' key. The mission as far as it gets: the car's gates |
| 2. Archery | The overhaul of section 11 and the answer game |
| 3. The letters, whole | The forest and the garden; all 28 cards; both songs |
| 4. The letters joined | The factory and the building site: the ladder's fourteen rungs as stops; the car and the masjid built by his stops. The ladder's own door goes |
| 5 and 6. Reading | The airport, the oasis, the harbor: the reading path's stages as stops |
| 7. The library and the end | أَيْنَ؟, the picture words, the stories; the masjid; the old doors kept or retired as he says |

**What he would record, as the sessions come:** first the 28 letter cards and the seven lines of section 6; then, place by place, each place's name where it is not recorded (الْمَصْنَعُ، مَوْقِعُ الْبِنَاءِ، الْمَطَارُ، الْمِينَاءُ، الْمَكْتَبَةُ) and each new game's one line. The songs, the names and the spoken sounds come over from IQRA as the names did.

**Pictures:** one painted picture a place and its handful of things; the twelve new words' pictures. Each shown to him first.

## 13. What is his to decide

Each with what the plan suggests. A word on any of them is enough; silence on one means the suggestion stands for the first build and can be changed after he has seen it.

1. **The frame.** A journey by car from place to place, each place one living picture that grows. *Suggested.* The other way would be a town of buildings that open one by one.
2. **The places and their order** (section 4). His four are in; the garden, the oasis, the harbor and the library are added. Which place should the first build be? *Suggested: the farm.*
3. **The order of learning.** All the letters, then joined, then the marks and words: the qaida's order and what is built. *Suggested.* The other way takes five or six common letters all the way to read words before the next five; it reaches reading sooner, which the evaluations of other Arabic games favor, but every list of words the site has would be made again.
4. **The letters for a child who knows their names.** Keep the chapter, short, with the parents' key to start him further on. *Suggested.*
5. **Games as the motivation.** Missions in every stop, a place's game when the place is done, the ride between places; no toll of questions on each later play, a warm-up at the start of every sitting instead. *Suggested.* If he wants the toll, it is a small thing to add.
6. **Opening the next stop.** By finishing; gold for four of five at the first try; misses come back. *Suggested.*
7. **A daily number of new stops.** Off unless the parents set it. *Suggested.*
8. **عبد الله.** In the first build he is his car. When his figure is drawn: the same boy as in the site's hundred pictures (navy sweater, red scarf), now named عبد الله, or a new boy? *Suggested: the same boy,* so the pictures the child already knows stay his.
9. **Archery: the finger names the strike** (section 11, point 4). *Suggested: yes in the answer game.*
10. **The name.** «رِحْلَةُ عَبْدِ اللَّهِ» *is the draft.*
11. **The letter cards:** the plain wording or the letter that speaks; the twelve new words; and one order for the three sounds everywhere (his song's بَ بُ بِ, or the reading path's بَ بِ بُ).
12. **Until it is built:** the letters' ladder stays as it is, mended, or its door is hidden.
