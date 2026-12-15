# رِحْلَةُ سَلَمَةَ, the Arabic adventure: the plan

First written on 2026-12-12 as a suggested plan, at the father's word: "Give me the suggested plan first before building." He read it the same night and answered. His answers are worked in below; section 13 keeps them in his own words, with what is still open. **Session 1, the road and the farm, is built** (2026-12-12, for his review, opened by its address only; section 14 says what it holds and what it left). **Session 3, the forest and the garden, was built the same night** at his word ("Do all you can which doesn't need me overnight"), before he had seen the farm, so it follows the farm's patterns and waits on the same answers (section 15). Session 2, the archery overhaul, was built that night too by another session, on its own branch. Nothing else of the plan is built. Every Arabic line that is not his own is a draft for him to change.

## 1. What he asked for

His words of 2026-12-12, after trying the letters' ladder:

- "I don't want the steps of the 'ladder' to be all on display from the beginning. I want the student to progress to level to level, unlocking a new level when the previous one is complete."
- "I also want the user interface to be MUCH more game like and interesting, rewarding. I want kids to want to play this. This needs a lot of thinking and a lot of polished design."
- "My ultimate goal in shaa Allah is for this to become the main Arabic teaching game with more content incorporated into it. This includes pretty much all the Arabic activities we have created so far."
- Not "a simple line connecting level numbers" as in Arabee Family and Reading.com: "I want it to be a real 'game'. An adventure in different venues? Jungle, farm, airport, factory, etc. The hero of the story can be عبد الله. We can decide how his figure looks in the next rounds." (The same night he renamed the hero سَلَمَة.)
- "We will likely need the alphabet song for this. I have the letter names and letter sounds recorded in IQRA1447 ... This would be part of the early levels." And the IQRA activity "which tells a little story about each letter", made Arabic: "we should likely just say ب as in بطة etc. Kids already know words. Give me the script as a draft to review and edit before I record it."
- "This should not be a simple click from one level to the next. I want a MAJOR overhaul in the user interface. We can take many rounds and sessions to do this."
- "My kid likes cars. Some of this can be a car ride/race. He liked the archery game. He liked the mazes, building the mosque, and loves the stories. These games can be the motivation. To start a game, you have to complete an activity."
- "The shooting targets in the archery games can be the multiple choices. He has to aim at the right answer." And the archery game itself needs an overhaul: "The shoulder 'dislocates' each time he shoots", and the far targets cannot be hit at the first try.
- "The draft should include which order of activities you are going to use, what theme."

From the same message, three flaws of the ladder that become rules for whatever replaces it: every game says what to do in words at its top, with a recorded line (marks alone "are not universally understood"); an arrow pulses only when it is to be tapped; and praise is for effort, never for only watching.

And from his answer to the plan, two more rules for every part of it: "Whatever you find that makes children play 7 times longer is what I want! If a game yields the best results with an adult by the kid's side, the game should say that in the beginning."

## 2. What was looked up first

Four helpers read in the background while the dialect switch was mended (one run, about 1.75 million tokens and half an hour; no review panel). What each found shapes the plan.

**In IQRA1447, in his own voice** (`C:\Claude Projects\Arabic App\1447 H`; 48 kHz WAV):

| What | Where | Note |
|---|---|---|
| The 29 letter names | `app\public\audio\lesson30\name01.wav` to `name29.wav` | Already copied to this site (`audio/name-*.wav`) |
| The names song | `app\public\audio\lesson31\song-names.wav` | 16.4 s, one take, the 28 names in four lines of seven (ا…خ، د…ص، ض…ق، ك…ي), with the second at which each letter begins |
| The sounds song | `app\public\audio\lesson32\song-sounds.wav` | 55.7 s, one take: every letter with fatha, damma, kasra (أَ أُ إِ، بَ بُ بِ … يَ يُ يِ), with the second at which each of the 84 sounds begins |
| Each letter with its three short vowels, spoken | `app\public\audio\lesson21\wordNNa.wav` (fatha), `c` (damma), `e` (kasra) | 84 clips. A trap: this lesson numbers ء as 27 and ي as 28 and has no alif |
| The letter stories | `app\public\audio\lesson20\word01.wav` to `word29.wav` | English ("This is the letter baa. It looks like a boat with one bubble below it ..."), 20 to 35 s each. Not usable here as they are; their make-up was the model for the Arabic ones |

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
- The same story again teaches more than a new story each time: three-year-olds read one story three times in a week learned its new words and kept them, while those read three different stories holding the same words did not (Horst, Parsons and Bryan 2011, *Frontiers in Psychology*; looked up for his question about the stories, read from the journal's summary, not the whole paper).

## 3. The idea in one paragraph

**A journey by car.** سَلَمَة sets out from home in his car, and the game is his trip. The world is a handful of **places**, and each place is **one living picture** that fills the screen and stands still: the farm, the forest, the factory, the building site. A place holds a few **stops**; only the stop he has reached is open, the ones behind him stay open, and what lies ahead is under morning mist. Every stop is one small thing of Arabic, learned and then used inside one of his own games: the car's gates carry the answers, the archery targets carry the answers. Every stop he finishes makes the place **grow** (an animal comes to the farm, a part goes onto the car in the factory, a course of stone onto the masjid), and when a place is finished he **drives** to the next one himself. There are no numbers on a line anywhere.

Why a journey by car: cars are what he loves most; the site already has a driving game he plays, with roads, lights, crossings and an arrival where the place's name is said; a road orders the places without numbering them; and the places he named (farm, jungle, factory, airport) are destinations. Why a still picture for each place: nothing scrolls, so nothing makes a parent dizzy, and a picture that fills up with what he has done is the kind of reward the evidence favors over points.

He agreed with this section as it stands (2026-12-12).

## 4. The places, and what is learned where

He agreed with the places and their order. **The order of learning is his hybrid** (2026-12-12): "Don't teach all letters before he can read and don't take 5 letters all the way to reading then start over. Something in between. Teach all the letters as you suggested but heavier on a set which takes him to reading, then focus on another set, etc. This takes more organization." How the plan organizes it, for him to correct when he has seen the farm:

1. **Every letter gets its card, in the song's order**, across the first three places, as first suggested: the farm ء to ذ, the forest ر to غ, the garden ف to ي. The card is his script (section 6), so the three short vowels come with each letter from the first stop.
2. **Each of those places takes its own letters on to reading before the road goes on.** After the cards of a group come its joined shapes (the handshake, as built) and then real words, read with the letters he has so far. He reads his first words at the farm's third stop, with five letters, and what he can read grows at every place.
3. **Heavier on a set.** In each place the heavy letters are the ones that spell the words he can read there: they get the reading stops and most of the turns in the warm-ups and the games. The other letters of the place get their card and lighter practice, and keep coming back in the warm-ups. Which letters are heavy is worked out from the word lists, so it follows the words as words are added (at the farm: أ ب ت ج خ د heavy, ث ح ذ light).
4. **Not all the way, and nothing starts over.** A place takes its letters as far as words with the short vowels and the long ones (بَاب، أَسَد، كِتَاب). The other marks, the sukoon, the ة, the shadda, the hamza's seats, ال and the tanween, are each taught once, to all the letters together, in the places after the garden.

**The three places of the letters:**

| # | Place (draft name) | Its stops, in order | Words he reads there | It grows by | The game it opens |
|---|---|---|---|---|---|
| 0 | الْبَيْتُ, home | The belt, the du'a of riding, and off he goes | | | A short ride to the farm (the driving game) |
| 1 | الْمَزْرَعَةُ, the farm (7 stops) | card ء · card ب ت ث · **read** (the alif that stretches: بَ، بَا) · card ج ح خ · **read** · card د ذ · **read** | أَب، بَاب، أَخ, and two new ones: تَاج (his card's own word) and دَجَاج | An animal for each stop | The farm's mazes (three of the printed ones) |
| 2 | الْغَابَةُ, the forest (9 stops) | card ر ز · **read** · card س ش · **read** · card ص ض · card ط ظ · **read** · card ع غ · **read** | دَار، أَسَد، شَرِبَ، رُطَب, and about six new ones, to choose from: جَزَر، حَجَر، جَرَس، شَجَر، سَحَاب، صَبَاح، شَارِع، غُرَاب (his card's own word) | Birds and trees | Archery in a clearing (the game, mended) |
| 3 | الْحَدِيقَةُ, the garden (9 stops) | card ف ق · **read** · card ك ل · **read** · card م ن · **read** · card ه و ي · **read** (the و and the ي that stretch: بُو، بِي) · **read** | Forty the site already has: فَرَس، بَلَد، كِتَاب، جَبَل، مَطَر، سَمَك، قَمَر، قَلَم، جَمَل، وَلَد، فِيل، حُوت، هِلَال، نُور ... | Flowers and a fountain | More mazes; the block puzzle |

The names song is sung line by line as its letters are finished (ا to خ at the farm, د to ص in the forest, ض to ق and ك to ي in the garden), then whole at the garden's end, and then the sounds song.

What the site's own lists say (counted by a script, 2026-12-12): of the 47 words the site has a picture and a recording for that need only the short and long vowels, 3 can be read with the farm's letters, 4 more with the forest's and 40 more with the garden's, because most of them need ل م ن و ي, which the song brings last. So the first two places each need a few new words (a picture and a recording each), and the garden has more words than its stops use; the rest feed the warm-ups and missions of the later places. The other way would be to hand out the cards in an order chosen for words: after nine letters it reads about a dozen of the site's words where the song's order reads three. It is not suggested: he asked for the letters as first suggested, and his script and his song are in that order.

**The six places of the marks** are a sketch, each to be settled when the road reaches it:

| # | Place (draft name) | Taught once, to all the letters | The site's words that wait for it | It grows by | The game it opens |
|---|---|---|---|---|---|
| 4 | الْمَصْنَعُ, the factory | The sukoon, and ـَيْ and ـَوْ (كَلْب، شَمْس، بَيْت، مَوْز) | 25, and 21 of his cards' words | The car is built, a job or two a stop (it has ten) | The finished car's test drive (a new road) |
| 5 | مَوْقِعُ الْبِنَاءِ, the building site | The ة (سَمَكَة، شَجَرَة، كُرَة) | 22 | The masjid rises, a stage for every stop or two | Building the masjid, whole, as free play |
| 6 | الْمَطَارُ, the airport | The shadda (سَيَّارَة، دَرَّاجَة، بَطَّة) | 17 | Planes at the gates | A plane game, to be designed (his son's books are «مُوسَى الطَّيَّارُ») |
| 7 | الْوَاحَةُ, the oasis | The hamza in its seats (مَاء، سَمَاء، طَائِرَة), and the tanween | 6 | Palms, a well, tents | The desert ride |
| 8 | الْمِينَاءُ, the harbor | ال, with the letters that swallow its ل (not built anywhere on the site yet) | | Boats along the quay | Load the boat; the corniche ride |
| 9 | الْمَكْتَبَةُ, the library | Words in sentences: the words of place (أَيْنَ؟); a story's page read by himself | | A book on the shelf for each stop | The stories |
| 10 | الْمَسْجِدُ, the masjid | He reads a short text by himself to his parents | | | اللَّهُ أَكْبَرُ, and the adhan's opening |

The sukoon comes first of these, and how it is taught is his to say: "You can see that I didn't include sukoon in this script. We will have to cover the sukoon in another way. You can ask me about it in a coming session."

About fifty-five stops. At two stops a day that is about a month of new matter, longer with the days he only plays and reviews.

**Where the letters' ladder goes.** Its fourteen rungs dissolve into the first three places: each family of letters shakes hands right after its cards (in the song's order now, not the ladder's), on the same stage and with the same three games. The handshake may show a word that holds letters he has not met, since he only watches one letter change; the words he is asked to read hold only letters he has. Until the adventure is ready the ladder's own door stays, mended (his answer to decision 12).

Only the first place was to be built first (section 12); the forest and the garden followed the same night, at his word (section 15).

## 5. A stop: the order of activities

Every stop has the same five beats, so a child of four learns what to expect. About five minutes. He "generally" agreed (2026-12-12), and asked about the stories, which follow the table.

1. **Warm-up** (from the second stop on, under a minute): four quick questions on what he missed before and on the oldest things, the heavy letters more often, so the old letters keep coming back.
2. **Meet** (he watches and listens; no praise follows): the new thing is shown and said. A letter's card with his recording; or the handshake of a word; or a new mark, said for him to say back.
3. **Practice** (two or three short games, the easier first, three to five questions each).
4. **The mission**: the same questions inside one of his games. Three gates across the road, each with a letter, and the voice names one: he drives through it. Or three targets in the clearing: he shoots the one named. Three or four questions.
5. **The place grows**: the animal walks in, the part goes on, the stone is lifted; the praise that belongs (section 8); the mist lifts from the next stop and his car drives to it.

The three kinds of stop, beat by beat:

| Beat | A card stop (places 1 to 3) | A reading stop (places 1 to 3) | A mark's stop (places 4 to 9) |
|---|---|---|---|
| Warm-up | names and sounds of earlier letters | earlier sounds, joined shapes and words | earlier words |
| Meet | the letter card of each new letter (section 6) | the group's letters shake hands in a word or two (as built); a letter that stretches, when it is new (بَ، بَا) | the new mark, heard and said back |
| Practice 1 | name it: hear a name, touch the letter among three unlike it | which letter is this (as built) | touch the sound you hear, among look-alikes |
| Practice 2 | look-alike: the same among its dot-neighbors (ب ت ث) | where is the letter (as built) | slide and sound out a word |
| Practice 3 | which sound: hear بُ, touch it among بَ بُ بِ; then: which letter does بَطَّة begin with? | slide and sound out a word; build it, his turn and then scattered (as built) | build the word from its pieces; write it |
| Mission | the car's gates, a letter on each | the gates or the targets with the place's words: he hears one and drives to it or shoots it. Then he reads two words aloud to the grown-up beside him, who taps | the same, with the mark's words |
| It grows | an animal | an animal, a bird, a flower | a job on the car, a stage of the masjid, a plane, a palm, a boat, a book |

At set points a stop also has **the song**: the line of the names song for the letters just finished, each letter lighting as his voice reaches it (the times are in IQRA's data). He sings along; nothing is asked.

**The stories** (his thought, 2026-12-12: "wonder if we should incorporate the Arabic stories here (that means he would listen to a story with its cards each day - or less frequent if we don't have enough stories. I can probably make another 15 stories easily but can't promise 60 stories)"). Suggested: yes, as a gift and never as a task, and fifteen are enough.

- About every fourth stop brings a new story: when that stop is finished, a book arrives on the place's shelf.
- At the end of every stop after that the shelf is offered: the newest story, or any earlier one. So he can hear a story every day, and the same one several days running, which at his age teaches more than a new story each day (section 2).
- Fifty-five stops then need about fourteen stories. The three the site has come first (the farm's fourth and seventh stops, the forest's fourth), and each one he writes takes the next place. A stop whose story is not written yet brings none.

**A grown-up beside him.** His word: "If a game yields the best results with an adult by the kid's side, the game should say that in the beginning." This one does (section 2: a reading game's effect was nil alone and clear with an adult). So the journey says so on its first screen, in a line for the parent (draft, worded so that it speaks to a mother as well as a father: «يَتَعَلَّمُ الطِّفْلُ أَكْثَرَ وَأَحَدُ وَالِدَيْهِ بِجَانِبِهِ»), and the steps that need a listener are made for two: the child says a card's sounds back, the child reads a word aloud, and the grown-up taps.

## 6. The letter cards: his script

**What a letter's card shows** (IQRA's card, made Arabic, fitted to his script): the letter very large in its color. His opening line plays and the letter glows. Then three panels light one after another as his lines reach them: the letter with its fatha beside that line's word and its picture, the same with the damma, the same with the kasra. Nothing is asked and nothing is praised. Then «دَوْرُكَ الْآنَ» and time for the child to say them; a tap on a panel says its line again.

**The script is his** (2026-12-12: "For the letter scripts, use the script below"), set here as he sent it, a line to a cell, with the two changes he ruled on the same night (cards 18 and 28, under the table). The order of the sounds is his song's: fatha, damma, kasra.

| # | Card | Opening | With the fatha | With the damma | With the kasra | Words new to the site |
|---|---|---|---|---|---|---|
| 1 | الهمزة | هَذِهِ هَمْزَةٌ! | هُنَا فَوْقَهَا فَتْحَةٌ: أَ. أَسَدٌ! | وَالْآنَ فَوْقَهَا ضَمَّةٌ: أُ. أُمٌّ! | انْظُرْ! تَحْتَهَا كَسْرَةٌ: إِ. إِبْرَةٌ! | إِبْرَة |
| 2 | الباء | هَذَا حَرْفُ الْبَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: بَ. بَطَّةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: بُ. بُومَةٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: بِ. بِطْرِيقٌ! | بُومَة، بِطْرِيق |
| 3 | التاء | هَذَا حَرْفُ التَّاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: تَ. تَاجٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: تُ. تُوتٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: تِ. تِينٌ! | تَاج، تِين |
| 4 | الثاء | هَذَا حَرْفُ الثَّاءِ! | انْظُرْ! فَوْقَهُ فَتْحَةٌ: ثَ. ثَعْلَبٌ! | الْآنَ فَوْقَهُ ضَمَّةٌ: ثُ. ثُعْبَانٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: ثِ. ثِيَابٌ! | ثَعْلَب، ثِيَاب |
| 5 | الجيم | هَذَا حَرْفُ الْجِيمِ! | هُنَا فَوْقَهُ فَتْحَةٌ: جَ. جَمَلٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: جُ. جُبْنٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: جِ. جِسْرٌ! | جُبْن، جِسْر |
| 6 | الحاء | هَذَا حَرْفُ الْحَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: حَ. حَبْلٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: حُ. حُوتٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: حِ. حِبْرٌ! | حَبْل، حِبْر |
| 7 | الخاء | هَذَا حَرْفُ الْخَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: خَ. خَرُوفٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: خُ. خُبْزٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: خِ. خِيَارٌ! | خَرُوف، خِيَار |
| 8 | الدال | هَذَا حَرْفُ الدَّالِ! | هُنَا فَوْقَهُ فَتْحَةٌ: دَ. دَجَاجَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: دُ. دُبٌّ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: دِ. دِيكٌ! | دِيك |
| 9 | الذال | هَذَا حَرْفُ الذَّالِ! | انْظُرْ! فَوْقَهُ فَتْحَةٌ: ذَ. ذَهَبٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: ذُ. ذُرَةٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: ذِ. ذِئْبٌ! | ذَهَب، ذِئْب |
| 10 | الراء | هَذَا حَرْفُ الرَّاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: رَ. رَجُلٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: رُ. رُمَّانٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: رِ. رِيشَةٌ! | رَجُل، رُمَّان، رِيشَة |
| 11 | الزاي | هَذَا حَرْفُ الزَّايِ! | هُنَا فَوْقَهُ فَتْحَةٌ: زَ. زَرَافَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: زُ. زُجَاجَةٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: زِ. زِرٌّ! | زُجَاجَة، زِرّ |
| 12 | السين | هَذَا حَرْفُ السِّينِ! | هُنَا فَوْقَهُ فَتْحَةٌ: سَ. سَمَكَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: سُ. سُلَحْفَاةٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: سِ. سِنْجَابٌ! | سُلَحْفَاة، سِنْجَاب |
| 13 | الشين | هَذَا حَرْفُ الشِّينِ! | هُنَا فَوْقَهُ فَتْحَةٌ: شَ. شَمْسٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: شُ. شُبَّاكٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: شِ. شِبْلٌ! | شُبَّاك، شِبْل |
| 14 | الصاد | هَذَا حَرْفُ الصَّادِ! | هُنَا فَوْقَهُ فَتْحَةٌ: صَ. صَقْرٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: صُ. صُنْدُوقٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: صِ. صِفْرٌ! | صَقْر، صُنْدُوق، صِفْر |
| 15 | الضاد | هَذَا حَرْفُ الضَّادِ! | انْظُرْ! فَوْقَهُ فَتْحَةٌ: ضَ. ضَوْءٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: ضُ. ضُحًى! | وَهُنَا تَحْتَهُ كَسْرَةٌ: ضِ. ضِفْدَعٌ! | ضَوْء، ضُحى، ضِفْدَع |
| 16 | الطاء | هَذَا حَرْفُ الطَّاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: طَ. طَائِرَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: طُ. طُيُورٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: طِ. طِفْلٌ! | طُيُور، طِفْل |
| 17 | الظاء | هَذَا حَرْفُ الظَّاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: ظَ. ظَرْفٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: ظُ. ظُفْرٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: ظِ. ظِلٌّ! | ظَرْف، ظُفْر، ظِلّ |
| 18 | العين | هَذَا حَرْفُ الْعَيْنِ! | هُنَا فَوْقَهُ فَتْحَةٌ: عَ. عَسَلٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: عُ. عُصْفُورٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: عِ. عِنَبٌ! | عَسَل، عِنَب |
| 19 | الغين | هَذَا حَرْفُ الْغَيْنِ! | هُنَا فَوْقَهُ فَتْحَةٌ: غَ. غَزَالٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: غُ. غُرَابٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: غِ. غِطَاءٌ! | غَزَال، غُرَاب، غِطَاء |
| 20 | الفاء | هَذَا حَرْفُ الْفَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: فَ. فَرَاشَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: فُ. فُسْتَانٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: فِ. فِيلٌ! | فَرَاشَة، فُسْتَان |
| 21 | القاف | هَذَا حَرْفُ الْقَافِ! | هُنَا فَوْقَهُ فَتْحَةٌ: قَ. قَمَرٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: قُ. قُطْنٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: قِ. قِطَّةٌ! | قُطْن |
| 22 | الكاف | هَذَا حَرْفُ الْكَافِ! | هُنَا فَوْقَهُ فَتْحَةٌ: كَ. كَعْبَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: كُ. كُرَةٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: كِ. كِتَابٌ! |  |
| 23 | اللام | هَذَا حَرْفُ اللَّامِ! | هُنَا فَوْقَهُ فَتْحَةٌ: لَ. لَبَنٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: لُ. لُعْبَةٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: لِ. لِسَانٌ! | لَبَن، لُعْبَة، لِسَان |
| 24 | الميم | هَذَا حَرْفُ الْمِيمِ! | هُنَا فَوْقَهُ فَتْحَةٌ: مَ. مَوْزٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: مُ. مُكَعَّبٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: مِ. مِفْتَاحٌ! | مُكَعَّب |
| 25 | النون | هَذَا حَرْفُ النُّونِ! | هُنَا فَوْقَهُ فَتْحَةٌ: نَ. نَجْمٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: نُ. نُورٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: نِ. نِصْفٌ! | نَجْم، نِصْف |
| 26 | الهاء | هَذَا حَرْفُ الْهَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: هَ. هَدِيَّةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: هُ. هُدْهُدٌ! | انْظُرْ! تَحْتَهُ كَسْرَةٌ: هِ. هِلَالٌ! | هَدِيَّة، هُدْهُد |
| 27 | الواو | هَذَا حَرْفُ الْوَاوِ! | هُنَا فَوْقَهُ فَتْحَةٌ: وَ. وَرْدَةٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: وُ. وُضُوءٌ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: وِ. وِسَادَةٌ! | وِسَادَة |
| 28 | الياء | هَذَا حَرْفُ الْيَاءِ! | هُنَا فَوْقَهُ فَتْحَةٌ: يَ. يَدٌ! | وَالْآنَ فَوْقَهُ ضَمَّةٌ: يُ. يُشِيرُ! | وَهُنَا تَحْتَهُ كَسْرَةٌ: يِ. هَذِهِ تُحِبُّ أَنْ تَخْتَبِئَ فِي وَسَطِ الْكَلِمَةِ: صَغِيرٌ! | يَد، يُشِيرُ |

His rulings on it, the same night:

- **The ي with a kasra (card 28).** He had found no word for it ("I found nothing for ياء مكسورة. Get creative. Maybe say قلما تجدها في أول الكلمات or some other way to escape it") and took the draft in which the sound hides in the middle of a word, with a word of his own: "Agree with يِ 'hiding in the middle' but we haven't introduced the shadda yet. Use صغير. I don't think we should show a picture card here to avoid implying to the kid whatever is in the picture card starts with يِ." So that line shows its word and no picture. **One thing for him to look at again:** in صَغِير the ي carries no kasra; it is the long vowel after غِ, so the card would say "under it is a kasra" and then show a ي that has none. A true يِ in a word a child knows is always doubled (طَيِّب، جَيِّد، سَيِّد). His cards already bring words with a shadda from the first card on (أُمٌّ، بَطَّةٌ، دُبٌّ), since a card's words are heard and not read, so طَيِّب would sit among them as they do. The dictionary check below looked for a ي with a kasra and no shadda: it exists, but not in a small child's Fusha (مَشَايِخ، يُضَايِقُ، تَزْيِين); the nearest to home is مُتَضَايِق, upset, which he knows from Egyptian speech and which is voweled the same in Fusha. So the choices are طَيِّب, مُتَضَايِق, the line with no word at all, or صَغِير kept knowingly. One more small thing in the line: a letter's name may be a he or a she, so «تَحْتَهُ» and «هَذِهِ تُحِبُّ» are each right, but «هَذِهِ» comes straight after «كَسْرَةٌ» and can be heard as the kasra that hides; «هَذَا يُحِبُّ أَنْ يَخْتَبِئَ», like the rest of the card, or «هَذِهِ الْيَاءُ تُحِبُّ أَنْ تَخْتَبِئَ» says who hides. It is set as he said until he says otherwise.
- **عُقْدٌ became عُصْفُورٌ (card 18).** In Fusha the necklace is عِقْد, with a kasra; the damma is the Egyptian way. "Agree with عصفور." The site has its picture and recording.
- **لِسَانٌ stays (card 23)**, drawn as a mouth and its tongue alone: "You can draw a mouth and tongue. Not an issue if it's not a full face with features. This rule applies to other single face parts like a solo nose, eye, etc, if we need to." It is now part of the site's rule on faces (`CLAUDE.md`).

What is still to settle in it:

- **One spelling.** «انْظُرْ» is shown as «اُنْظُرْ», the site's way with an opening alif (اِسْتَمِعْ، اُكْتُبْ). Nothing else of his text is touched.
- **The tanween.** His script writes the words with it (أَسَدٌ); the reading path shows a word that stands alone with a bare last letter (أَسَد, his rule of 2026-11-30). The card shows what he says when he records it.
- **The alif.** The script opens with the hamza and has no card for the alif, which has no sound of its own. The plan meets it at the farm's first reading stop as the letter that stretches the fatha (بَ، بَا), with its name from the song. He may want a card for it.
- **No sukoon**, by his choice; it is the factory's matter (section 4).

**Checked against the dictionaries** (2026-12-12, night: three readers and a skeptic working through the Shamela library, the one finding that touches the live site read again by Claude). Every word of the script stands as he voweled it, each read in a dictionary that marks or names its vowels (Mukhtar al-Sihah, al-Misbah al-Munir, al-Qamus al-Muhit, Mu'jam al-Lugha al-Arabiyya al-Mu'asira; the library's copy of al-Mu'jam al-Wasit prints its headwords bare, so it served for meanings only). Three notes, none asking for a change, since the first vowel, which is what a card teaches, is the same either way: the classical dictionaries head the frog's entry with ضِفْدِع, the one form no authority questions, while his ضِفْدَع is accepted by the modern ones and was rejected by al-Khalil, so he may prefer to record ضِفْدِعٌ; ظُفْر is the lighter form of ظُفُر; فُسْتَان is an Arabized word and the usual modern one. عُقْد with a damma is in none of them for a necklace, which is عِقْد. The same check caught a wrong vowel of Claude's own: the dictionaries give لَمَسَ يَلْمِسُ and يَلْمُسُ («لَمَسَهُ مِنْ بَابِ ضَرَبَ وَنَصَرَ», Mukhtar al-Sihah p. 285), so the command is اِلْمِسْ (or اُلْمُسْ), never اِلْمَسْ. The two draft lines below are corrected (the second keeps الصَّوْتَ: its choices are one letter with three vowels, so "the letter" would not tell them apart), and so is the letters game's line, «اِلْمِسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ» (`shake-find`), which stays on the live site with the wrong vowel until the next deploy; it is not recorded yet.

**The recordings:** four a letter, one for each line, so the screen follows each line and a tap on a panel says that line again: 112 with the ي's last line. Until they are recorded a card shows its words and plays what the site has: the letter's name, and from IQRA the letter spoken with each vowel.

**The pictures:** the cards show 83 words with a picture (the ي's last line shows its word alone). The site has a picture and a recording for 28 of them; 55 are new (the table's last column) and each needs a picture, shown to him before it goes in. They are made place by place: the farm's nine cards need 16.

**Other lines the first place needs** (drafts, one recording each; the place name `place-farm` and the praise are recorded, and the reading path's «اِسْمَعْ وَرَدِّدْ» serves where the child says a thing back):

| For | Line (draft) |
|---|---|
| the first screen, for the parent | يَتَعَلَّمُ الطِّفْلُ أَكْثَرَ وَأَحَدُ وَالِدَيْهِ بِجَانِبِهِ |
| name it, look-alike | اِلْمِسِ الْحَرْفَ الَّذِي تَسْمَعُ اسْمَهُ |
| which sound | اِلْمِسِ الصَّوْتَ الَّذِي تَسْمَعُهُ |
| first letter of a picture | بِأَيِّ حَرْفٍ تَبْدَأُ هَذِهِ الْكَلِمَةُ؟ |
| the car's gates, letters | قُدِ السَّيَّارَةَ إِلَى الْحَرْفِ الَّذِي تَسْمَعُهُ |
| the car's gates, words | قُدِ السَّيَّارَةَ إِلَى الْكَلِمَةِ الَّتِي تَسْمَعُهَا |
| a word read aloud | اِقْرَأِ الْكَلِمَةَ بِصَوْتٍ عَالٍ |
| the song | أَنْشِدْ مَعِي |
| after a card | دَوْرُكَ الْآنَ |
| the biggest praise | اللَّهُ أَكْبَرُ, the new recording "Takbeer!" (its card is on the Record page) |

## 7. What makes him want to play

His word on this section: "Whatever you find that makes children play 7 times longer is what I want!" That is the first of the three ways below, and every new activity is designed that way first.

His games are used in three ways, the strongest first.

1. **The game carries the question** (the mission of every stop). This is his own idea for archery, widened to the car. It is also what the one direct study favors: when the learning is the game's action, children learn more and play longer by choice.
   - *The car's gates.* The car comes to a row of three gates, one over each lane, each with a letter on its sign, and stops as it does at a red light. The voice asks. He steers to a lane and presses the pedal: the right gate lifts, with the chime and the letter's name; a wrong one stays down with the soft buzzer and he steers again. Nothing is lost and nothing is timed. Three or four rows on a short ride.
   - *The archery targets.* Three faces in the clearing at one distance, a letter on each. The voice asks. He aims and shoots: the right face turns gold and says its name; a wrong one shakes, fades and stays. A button says the question again. A face fits a letter or a sound, not a whole word (it is 62 pixels across on a phone at that distance, 126 on a tablet).
   - Later, in their places: the crane lifts a word's letters into order on the masjid's wall; the factory's line joins them.
2. **The place grows by his work.** The farm fills with its animals, the car is put together job by job across the factory's stops, the masjid rises across the building site's. What he keeps is tied to what he did, which is the kind of reward that holds a preschooler's interest; there are no coins, no shop and no counters.
3. **Each place opens a game to play freely** when its stops are done: mazes, archery, the test drive, building the masjid whole, the desert ride, the stories. And the ride from each place to the next is his to drive.

His sentence "To start a game, you have to complete an activity" is kept in all three: the mission comes after the practice, a job on the car after a stop, a place's game after the place. There is no toll on every later play (a round of questions each time he wants a maze): where games were made the wages for lessons, children came to treat the lessons as the price. Instead every sitting opens with the short warm-up, which does the reviewing. He agreed (2026-12-12: "I generally agree with your recommendation based on the research you did where a round of questions is not charged before every play of a game").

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
- Every child takes every stop, in order: "Skip that super customization. It's a curriculum. They all have to sit through it." There is no test to place a child further on, and no daily number.
- **The parents' corner.** He asked what this was ("I don't quite understand this part. Will see when it's built"). It is one hidden screen for the grown-up, never the child, behind the ☰ held down. It does three things: opens every stop for a look without playing through to it, which is how he will review each build; shows what the child keeps missing; and puts the child back at his stop by hand when the family moves to another device, since nothing is shared between devices yet.

## 10. How it looks and feels

- **A place is a painted picture** in today's world, by the site's rules: the farm as a real farm, no figure with a face, the boy's hair flat. Its things are separate drawings laid over it, so they can arrive: the duck walks to the pond. One picture a place, each shown to him before it goes in (Recraft, the family's plan). Until a picture is approved the place is drawn plainly in code, so building never waits for art.
- **The car is the hero on the map**: سَلَمَة's car stands at the stop he has reached and drives the few lengths to the next. When his figure is drawn it is the same boy as in the site's pictures (navy sweater, red scarf), now named سَلَمَة: "Make it سَلَمَة. Same figure."
- **The first screen** says, for the parent, that the journey goes best with a grown-up beside the child (section 5).
- **A stop's screen is calm.** A card of paper over the place's picture, dimmed; the instruction in words at the top with its speaker; the choices; the three round buttons the site already uses. While a question is open nothing moves but the choices. The show is kept for where it distracts from nothing: the arrival, the mission, the place growing, the mist lifting.
- **Sound**: the place's own quiet background (the site makes these in code, with no music: birds for the farm and the forest, the hum of the factory, the building site), the car's motor and horn, his voice.
- **Every rule of this round holds**: the instruction is on the screen in words and said; an arrow breathes only when it is to be tapped; no praise for watching.

## 11. The archery overhaul

In this order, by value for the work:

1. The tuft off his head (and the sports door's cover picture mended).
2. One strength: every shot leaves at full draw, so the pull only says "ready", and a clear landing mark shows in every level. About fifteen lines; levels 7 to 10 get easier.
3. The shoulder: one fixed shoulder that gives at most 6 cm toward a hand out of reach (tried: the joint's travel falls from 159 to 43 pixels), a short hold behind the jaw after the release, a slower reload (1.2 to 1.5 s) and a new path for the hand, tuned on a sheet of frames so the elbow never whips and the hand never crosses the head.
4. The finger names the strike: the game works out the lift the distance needs, so an arrow aimed with the finger on a target hits it (tried: all twelve fixed targets, against one today). The cost: the arrow is then seen to point a little above a far target, as a real archer's does, where on 2026-11-25 he asked that the arrow point where it is aimed. Agreed for the answer game, where choosing the target is the task; the ten levels stay as they are unless he says.
5. A test for it (`tools/test-archery.js`; there is none).
6. Then the answer game of section 7.

## 12. How it would be built, and in what order

**Made new:** `journey.html` with `js/journey.js` (the place, the stops, the mist, the growing, the saves), `js/journey-data.js` (places, stops, cards and word lists as data, so content is added without code), `js/letters.js` (the letter card and the letter games), `css/journey.css`, `tools/test-journey.js` (plays every stop by a held clock, as the letters' test does, and checks that every word he is asked to read holds only letters and marks he has met). A stop is a list of beats, and a new kind of activity is added by naming it there: that is how the rest of the site's Arabic comes in later.

**Brought into the new page** (they were made to be): the handshake stage, the build and write steps, the reading path's rounds. The four games of the letters activity move out of `shake-page.js` into a file both pages use.

**Opened as their own pages and come back** (`?from=journey`, one line each where they end): the rides, the gates and the targets, a maze, a stage of the masjid or the car, a story, a stage of أَيْنَ؟.

**The hand-off, as built (2026-12-12).** A ride of the journey is handed to the driving game inside the journey's own save: `ride` in `localStorage` `journey` holds `{ kind: 'trip' or 'gates', road, to (a trip's place), id and step (a mission's stop and its step), look, line: { text, clip }, rows: [{ ask: a recording, alt: recordings to say in its place while it is not made, signs: three texts, the left lane first, right: which of them, key }], praise }`. The page is `drive.html?from=journey`. At its end it writes `ride.result` (`{ arrived: true }` for a trip; `{ first: [true, false, ...] }` for the gates, each row right at the first try or not) and goes to `journey.html` in place of itself; left by the ✕, it writes nothing, and the stop waits at its mission. The archery answer game, built the same night on its own branch, takes a mission another way: `{ key, back, line: { text, clip }, rounds: [{ say, choices: [{ text, clip, right }] }] }` in `sessionStorage` under `journey-mission`, opened as `archery.html?from=journey&m=<key>`, leaving `{ key, rounds, firstTry }` under `journey-result`. When the forest sends its missions to the targets the journey is to speak that contract, and the gates can be moved to it then, so that there is one.

**Saved** under one key, `journey`: the place and stop he stands at, the stops finished and the gold ones, what the place has grown, what he misses. Each old game keeps its own save.

**Sessions**, each ending on a link for his review, nothing deployed without his word:

| Session | What he sees at its end |
|---|---|
| 1. The road and the farm | The first place whole, opened by its address only: the first screen with its line for the parent, the ride from home, the farm's seven stops (card ء · card ب ت ث · read · card ج ح خ · read · card د ذ · read) with the letter cards (his words on the screen; his voice when recorded), the practice games, the handshake stage brought in, his first words read (أَب، بَاب، أَخ، تَاج، دَجَاج), the mist and the opening of stops, the farm growing, the praise, the first story on its shelf, the parents' corner. The mission as far as it gets: the car's gates. The Record cards for the farm's letter cards and lines |
| 2. Archery | The overhaul of section 11 and the answer game |
| 3. The letters, whole | The forest and the garden; all 28 cards; both songs |
| 4. The sukoon | The factory, after his word on how the sukoon is taught; the car built by his stops |
| 5 to 7. The other marks | The building site, the airport, the oasis, the harbor: a mark a place |
| 8. The library and the end | أَيْنَ؟, the picture words, a story's page read by himself; the masjid; the old doors (the ladder, the reading path) kept or retired as he says |

**What he would record, as the sessions come:** first the farm's nine letter cards (four lines each) and the lines of section 6; then the other cards, place by place, each place's name where it is not recorded (الْمَصْنَعُ، مَوْقِعُ الْبِنَاءِ، الْمَطَارُ، الْمِينَاءُ، الْمَكْتَبَةُ), each new game's one line, and each new word. The songs, the names and the spoken sounds come over from IQRA as the names did.

**Pictures:** one painted picture a place and its handful of things; the script's 55 new words and the new reading words, place by place. Each shown to him first.

## 13. What he decided, and what is still open

**His answers of 2026-12-12**, to the twelve questions the first draft asked. "Agree with all except the following", so where he said nothing the suggestion stands.

1. **The frame.** A journey by car from place to place, each place one living picture that grows. *Agreed* ("Agree with your idea in section 3").
2. **The places and their order.** *Agreed* ("the places in section 4"). The first build is the farm.
3. **The order of learning.** *His hybrid*, set out in section 4: "Don't teach all letters before he can read and don't take 5 letters all the way to reading then start over. Something in between. Teach all the letters as you suggested but heavier on a set which takes him to reading, then focus on another set, etc. This takes more organization."
4. **A child who already knows the letters.** *No placing further on:* "Skip that super customization. It's a curriculum. They all have to sit through it."
5. **Games as the motivation.** Missions in every stop, a place's game when the place is done, the ride between places; no toll of questions on each later play. *Agreed*, with: "Whatever you find that makes children play 7 times longer is what I want! If a game yields the best results with an adult by the kid's side, the game should say that in the beginning."
6. **Opening the next stop.** By finishing; gold for four of five at the first try; misses come back. *Agreed.*
7. **A daily number of new stops.** *None* (the suggestion was "off unless the parents set it"; after his answer to 4 the plan leaves the setting out).
8. **The hero.** *سَلَمَة*, the same boy as in the site's pictures: "I changed my mind about the name of the hero. Make it سَلَمَة. Same figure." In the first build he is his car.
9. **Archery: the finger names the strike.** *Agreed* for the answer game.
10. **The name.** *«رِحْلَةُ سَلَمَةَ»* ("This makes the name of the game in point 10 رحلة سلمة").
11. **The letter cards.** *His own script* (section 6), which is the plain wording: a voice tells about the letter («هَذَا حَرْفُ الْبَاءِ»). The other way the draft had offered, the letter that speaks, had the letter talk about itself («أَنَا حَرْفُ الْبَاءِ»); his script settles it. The order of the three sounds everywhere in the journey is his song's: "the order should be fatha damma kasra like the song."
12. **Until it is built.** *The ladder stays, mended* ("mended ladder"). It went live with its fixes on 2026-12-12.

On the parents' corner: "I don't quite understand this part. Will see when it's built" (section 9 says it more plainly now). On the stories: section 5.

**Still open, none of it in the way of the farm:**

1. Whether صَغِير stays in the ي's last line, since its ي carries no kasra (section 6). عُقْد and لِسَان are settled there.
2. The two new words the farm reads, تَاج and دَجَاج, and the forest's six (section 4): his to accept or change; each needs a picture and a recording.
3. The stories' place in a stop (section 5): the suggestion is a new one about every fourth stop, offered at the end of every stop.
4. How the sukoon is taught: his to say, in a coming session.
5. Whether the alif gets a card (section 6).
6. The line for the parent on the first screen, and the other draft lines of section 6.
7. The organization of the hybrid itself (section 4), once he has seen the farm.

## 14. Session 1, the road and the farm: what was built, and what it left

Built on 2026-12-12, the night he answered the plan, for his review. Opened by its address only (`/journey.html`): no door leads to it and the offline copy does not hold it, until he approves it. `CLAUDE.md` describes the code; `node tools/test-journey.js` plays all of it on this computer (2,610 checks on 2026-12-13), and `node tools/test-journey-deployed.js <address>` a short way through a deployed copy.

**What he sees**

- The first screen: the name, the car on its road, and the line for the parent in a frame marked «لِلْوَالِدَيْنِ».
- Home: a house and the car on its street. A tap on the car opens the driving game for one ride: the seat belt, the du'a, a short road seen from behind (a crossing, a light, stars), and the farm at its end, where «الْمَزْرَعَةُ» and «الْحَمْدُ لِلَّهِ» are said; the journey takes the ride back by itself.
- The farm as one picture, drawn plainly in code (two layouts, for a screen wider than tall and for one taller than wide): the hutch by the gate, the pond, the barn, the pasture, the stable, the coop, the yard, and a tree with a shelf under it. The car stands at the stop he has reached, which breathes in a gold ring; the stops behind him can be tapped again; the rest lies under mist.
- The seven stops, as section 4 orders them: card ء · card ب ت ث · read · card ج ح خ · read · card د ذ · read.
- A card stop: a warm-up from the second stop on (four questions); each letter's card in his script (the letter large, his opening line, then the three panels lit one after another, each with its sound, its picture and its word, and «دَوْرُكَ الْآنَ»); name it; the look-alike game (not for the hamza, which has no neighbor); which sound; which letter a picture's word begins with (on the words that have a recording); then the mission.
- A reading stop: a warm-up; at the first one the alif, with its name, stretching بَ to بَا and تَ to تَا; two words watched as their letters shake hands; which letter is this (three); where is the letter (two letters); two words slid and sounded out; a word built, his turn and then scattered; the mission; then two words read aloud to the grown-up, who taps «قَرَأَهَا وَحْدَهُ» or «بِمُسَاعَدَةٍ».
- The mission, the car's gates: the driving game opens for a short quiet ride with a row of three gates for each question, a sign over each lane. The car stops before a row and the voice asks; he steers to a lane and presses a pedal; the right gate's bar lifts and its sign turns green, a wrong one shakes, fades and stays down. Five rows at a card stop (two names, three sounds); three at a reading stop (words), which with the two words read aloud makes five. Gold is four of the five right at the first try.
- The place grows: back at the farm an animal waits in a gold ring at the way in; a tap lets it in and it walks to its home: a rabbit (the hutch), a duck (the pond), a cow (the barn), a sheep (the pasture), a horse (the stable), a rooster (the coop), hens (the yard). «مَا شَاءَ اللَّهُ», a star on the stop (gold or plain), the mist lifts from the next stop and the car drives to it.
- The stories: Zamzam comes to the shelf with the fourth stop and Ibrahim with the seventh; once one has come, the shelf is offered at the end of every stop, and can be tapped under the tree at any time. A story opened from it comes back to the farm.
- The farm's end: the first line of the names song (ا to خ), each letter lit as his voice reaches it, then «اللَّهُ أَكْبَرُ» with its stars, and the mist over the way on thins.
- The parents' corner: in the ☰ menu, an entry that opens only when held down. It opens any stop at any of its five beats for a look (nothing of a look is kept), opens the song, sets the child's place by hand («هُوَ هُنَا»), opens every stop at once, starts over, and lists what he keeps missing. For a review a stop also opens by its address: `journey.html?stop=3&beat=mission` (beats: `warm`, `meet`, `games`, `mission`, `grow`).

**What is a draft, for him to rule on**

- Every picture: the farm and home as drawn in code (a painted farm is to replace it), the barn at the ride's end, and the 16 new word pictures (`images/journey/`: the card words new to the site, and دَجَاج; خَرُوف uses the sounds door's sheep).
- The lines that are not his: the nine of section 6, and three more this session needed: «هَيَّا بِنَا إِلَى الْمَزْرَعَةِ» (at home), «اُنْظُرْ كَيْفَ تَتَصَافَحُ الْحُرُوفُ» (before a word is watched), «مَنْ جَاءَ إِلَى الْمَزْرَعَةِ؟» (while an animal waits); and the two small labels under the read-aloud buttons.
- What each stop holds beyond the plan: which words are watched and which letters are asked about (in `js/journey-data.js`), the animals and their order, the shelf under a tree.
- The hamza is shown as «ء» on its card and its tiles, and as أَ أُ إِ with the vowels, as his script writes them.

**Sounds until he records**

- Nothing of his script is recorded yet: a card shows his words and says the letter's name for its opening, and for each line the letter with that vowel (his voice, from IQRA's lesson 21) and then the word, where the word has a recording.
- The Record page has the cards: 36 lines for the farm's nine letter cards, the 12 draft lines, and 17 new words (65 to record), plus the 27 letter sounds brought from IQRA, which a new take replaces.
- A new word he is asked to read before it is recorded (تَاج، دَجَاج) is said by its letters' sounds, one after another, as the slide does. A card's new word is shown and not said.
- The names song and its times came from IQRA. IQRA's times for the song's first line are one letter late (they take «بَاء» for the end of «أَلِف»: the recording has the ف of أَلِف at 0.38 to 0.58 s and a sung vowel after it), so that line's times were read again from the recording itself; the other three lines keep IQRA's times and are to be read the same way before the forest uses them. The same fault is in the IQRA app's own karaoke, unless he has set it there by tapping.

**What it left**

- The farm's own game (three of the printed mazes), which section 4 opens when the farm is finished, and the ride on to the forest: the way on stays under mist.
- Stars or other gains inside a gates ride (it is a quiet road with no traffic); the targets (session 2).
- A painted picture of the farm, and سَلَمَة's own figure: he is his car.
- His own tries: only Chrome on this computer has run it, with no sound heard (the test listens at the sound module's doors and finds every sound asked for). The tablet and the iPad are his: steering through the gates by tilting, the pace of the cards, and whether a page that comes back from a ride speaks without a touch (it is built to wait for one).

## 15. Session 3, the forest and the garden: what was built, and what it left

Built on the night of 2026-12-12 to 13, after the farm and before he had seen it, at his word: "Heading to bed now in shaa Allah. Do all you can which doesn't need me overnight." So nothing here is a new idea: it is the farm's pattern, twice more, with his other nineteen cards, and it waits on the same answers as the farm (above all whether this organization of his hybrid is what he meant). On the same preview link; `node tools/test-journey.js` plays all three places.

**What he sees**

- **The road on.** When a place is finished and its line of the song is sung, the mist over the way on lifts, the car drives to the way out and waits there in a gold ring, and the line over the picture says where to: «هَيَّا بِنَا إِلَى الْغَابَةِ», then «هَيَّا بِنَا إِلَى الْحَدِيقَةِ». A tap on the car is the ride: the belt, the du'a, a road of its own with a light and a crossing, and the place at its end (the forest's edge, the garden's gate), where its name is said. At a place's way in stands a signpost with the name of the place before: a tap leads back, with no ride, and every stop there is still open; the car at that place's way out leads forward again.
- **The forest** (الْغَابَةُ, nine stops): card ر ز · read · card س ش · read · card ص ض · card ط ظ · read · card ع غ · read. Its things: the oak, the brook with its footbridge, the fallen log, the stump, the rocks, the pines, the pool, the berry bush, the hut. What comes with each stop: عُصْفُور، ثَعْلَب، سِنْجَاب، بُومَة، صَقْر، طُيُور، ضِفْدَع، غَزَال، غُرَاب. The third story (Adam) comes to the shelf with its fourth stop. At its end the song's second line (د to ص).
- **The garden** (الْحَدِيقَةُ, nine stops): card ف ق · read · card ك ل · read · card م ن · read · card ه و ي · read · read. At its eighth stop the و and the ي stretch a vowel, as the alif did at the farm (بُ، بُو and نُ، نُو; بِ، بِي and فِ، فِي). Its things: the rose arch, the bench, the rose bush, the lily pond, the tulip bed, the greenhouse, the trellis, the birdbath, the fountain. What comes: فَرَاشَة، قِطَّة، طَيْر، سُلَحْفَاة، نَحْلَة، يَمَامَة، هُدْهُد، بُلْبُل، طَاوُوس. A stop's flowers open when it is finished, and the fountain runs when the garden is.
- **The songs.** The names song line by line as its letters are finished: ا to خ at the farm's end, د to ص at the forest's end, ض to ق after the garden's second stop (when ف and ق are done), and ك to ي at the garden's end; then the whole song, its four lines one under another; then the sounds song, a letter at a time with its three sounds (بَ بُ بِ), each lit as his voice reaches it, and the 28 letters in a strip under them. Every sheet waits for the green arrow.
- **The words he reads**, each holding only what he has met by then:

| Stop | Words (new to the site in **bold**: drafts) |
|---|---|
| Forest 2, after ر ز | دَار، **جَزَر**، **حَجَر** |
| Forest 4, after س ش | أَسَد، شَرِبَ، **جَرَس**، **شَجَر** |
| Forest 7, after ص ض ط ظ | رُطَب، **صَبَاح** |
| Forest 9, after ع غ | **شَارِع**، **غُرَاب** (his card's own word) |
| Garden 2, after ف ق | فَرَس، **طَبَق** |
| Garden 4, after ك ل | كِتَاب، جَبَل، بَلَد، كُتُب، لُعَب |
| Garden 6, after م ن | مَطَر، سَمَك، قَمَر، قَلَم، جَمَل، نَمِر، سُفُن، نَار، عَلَم |
| Garden 8, after ه و ي and the two that stretch | نُور، فِيل، حُوت، تُوت |
| Garden 9 | وَلَد، كَبِير، صَغِير، هِلَال، طَوِيل، سَرِير، جَدِيد، كُوب |

- **The parents' corner** lists the three places; a look into a place he is not in changes nothing of his own. A stop opens by its address in any place: `journey.html?place=garden&stop=8&beat=meet`.

**What is a draft, for him to rule on**

- **The reading words new to the site**: the six of this plan's own candidates (جَزَر، حَجَر، جَرَس، شَجَر، صَبَاح، شَارِع; سَحَاب was left out), and one more of the builder's, طَبَق, because the site has only فَرَس for the garden's first reading stop (it is also one of the letters activity's words that wait for a picture).
- **Forty-four new word pictures** (`images/journey/`; contact sheets in `recraft/journey-raw/review/`): 37 for the cards and 7 for the reading words. Two card words took none: يَد is the number game's open hand, and صِفْر is the numeral ٠ on a wooden block, drawn in code. The ي's kasra line shows no picture, as he said. To look at twice: لِسَان (a mouth and its tongue alone: the first try came out as a grown woman's glossy lips and was redone plain); the boy's hair in طِفْل and يُشِيرُ; هَدِيَّة (redone in blue and gold: the first came in green and red).
- **What comes to each place**, and its name: four of the names are new words that are only said, never read (نَحْلَة، يَمَامَة، بُلْبُل، طَاوُوس; يَمَامَة is the sounds door's own word for the dove).
- **Four lines**: «هَيَّا بِنَا إِلَى الْغَابَةِ», «هَيَّا بِنَا إِلَى الْحَدِيقَةِ», «مَنْ جَاءَ إِلَى الْغَابَةِ؟», «مَنْ جَاءَ إِلَى الْحَدِيقَةِ؟».
- **The two places as drawn in code**, their things and their order, the two roads and the two places at their ends, and which words each reading stop watches, slides and builds (`js/journey-data.js`).

**Sounds until he records**

- The 19 other letters with each short vowel came from IQRA's lesson 21 as the farm's nine did (84 clips in all now), so every card and every game of sounds speaks in his voice already.
- The names song's lines 2 to 4 were read from the recording as line 1 was: IQRA marks each name's vowel, up to a fifth of a second after the name begins (the hissing names most), and the lights now come on where the name does. The sounds song (IQRA's lesson 32, 55.7 s) keeps IQRA's times, which the recording bears out: a letter's first time is where its stretch of sound begins.
- The Record page has the new cards: 76 lines for the other 19 letter cards, the 4 lines above, the new words, and two syllables that sound a new word out and had no card (شَا for شَارِع and غُ for غُرَاب). Until شَا is recorded, شَارِع is watched, built and read aloud but neither slid nor asked for by voice; غُ is said meanwhile by the letter's own غُ from IQRA.

**Found when the night's work was checked** (2026-12-13, by the planning session, which ran every test again): the journey's test failed two times in five at phone size, always where a gates ride should begin. The cause was real: a gates ride shows its button to set off as `drive.js` runs, and `chase.js`, which the ride needs, comes after it, so a tap in that first moment began nothing (on that night's build an instant tap began the ride 1 time in 6). The button now waits for the whole page and keeps the tap (6 in 6), and the preview link was put up again with it.

**What it left**

- **The places' own games**: archery in a clearing for the forest and more mazes or the block puzzle for the garden (section 4), with the farm's mazes; and the targets as a stop's mission. The archery answer game is built on its own branch with its own hand-off (section 12); until it is merged every mission is the car's gates.
- **The way on from the garden**: the factory, which waits on his word about the sukoon.
- A painted picture for each place, and سَلَمَة's own figure.
- **His own tries**: as with the farm, only Chrome on this computer has run it, and nobody has heard it.
