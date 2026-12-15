# Letters shake hands: from the letter alone to its shapes in a word

The father's request (2026-12-05): a bridge between the letters his son knows standing alone and the shapes they take when they join, before the reading path `خُطْوَةً خُطْوَةً`, which needs it. This file is the plan as it stands after his answers of that evening, and what was built from it on 2026-12-08 (see "Built for his review"). The child cannot reach any of it yet: the page is in `public/` but no door leads to it, and it is not in the offline copy. The first test of the animation is in `proto/` (see "The test"). Every Arabic line here is Claude's draft unless it says it is the father's.

## His decisions (2026-12-05)

- **A new activity**, a card of its own on the `اقرأ` door, standing **before** `خُطْوَةً خُطْوَةً`: "he needs the skills in this activity for the other."
- **Its name:** `الْحُرُوفُ تَتَصَافَحُ` ("name sounds good").
- **The picture is a handshake.** Each letter has an arm and a hand on each side where it joins; when two letters hold hands, the arms fuse into the real joined shape and the hands disappear. One hand shows where a letter joins on one side, two where it joins on both, none where none is needed (the letters that join on one side only never show a second hand).
- **Each letter keeps its own color** after joining, "so he can appreciate each letter after they fuse." The color goes by the letter's place in the word (first, second, third), not by the letter.
- **Two letters first, then a third** to make a word he knows (join س to د, then أ comes: أسد). Any word already in the app will do; otherwise the words he knows in the curriculum draft's word bank. **Each word that appears shows its picture card.**
- **The vowel marks come on only at the end**, when the word is whole, "to make it simpler."
- **How each family moves** is his (see "The letters, family by family").
- **The dots** go only as far as they must: "Be careful with how far dots move to the right and if they need to move at all, as a systematic issue."
- **Built in code**, not as generated video: he saw the test ("it looks great") and said to keep going.
- **The song:** his own voice singing, as he sang the alphabet in IQRA1447, not music. He takes three lines of Claude's draft (below) and with them drops his own line («عندما تلتقي الحروف في كلمة تصافح بعضها البعض»).
- **No hadith as an opening.**
- **The cover:** two letters shaking hands, two letters that make a word with a good meaning. His thought: يَد, the يـ shape of ي shaking hands with د.
- **The magnet board game: yes. Find the letter: with the letters' names.**

## Built for his review (2026-12-08)

(Live since the night of 2026-12-10: see "Live" below. What follows is the record of the build and of his reviews.)

His word: "Let's complete all the letters. Don't deploy until I've reviewed." Build order steps 1 and 2 are done, and the page of step 3 as far as the families and their words.

**Where to look.** `shake.html` on the local site (`http://localhost:5000/shake.html`), and on a temporary preview link that is not the live site and expires on 2026-12-17: `https://ashudd--letters-shake-enihxu6z.web.app/shake.html` (`firebase hosting:channel:deploy letters-shake --expires 7d`; put up again on the night of 2026-12-10 with the three games). Nothing links to the page: it is opened by its address.

**The page.** A map of twelve cards, one per family of letters; inside a card, the family's words as buttons; a tap on a word plays it on the stage: its letters come on one at a time and shake hands, then the marks come on, the picture card comes and the word is said (the reading path's picture and recording). The green arrow breathes when a word is done; nothing moves on by itself. A dashed button is a word the app does not have yet (no picture, no recording): his to accept or change. No song, no narration and no letter names are in it, as none is recorded.

**Every letter in every shape.** Between them the 68 words show each of the 22 letters that join on both sides at the start, in the middle and at the end of a word, the six that give one hand only, ة, ء and لا (as one letter, which gives one hand). The families and their words are `public/js/shake-words.js`:

| Card | Words (a star marks a word the app does not have) |
|---|---|
| أسد | أَسَد (the أ comes last and stands beside), سَمَك |
| ا د ذ ر ز و | بَاب، بَلَد، نَافِذَة، مَطَر، خُبْز، نُور، دَار (in دَار nobody gives a hand) |
| ب ت ث | بَيْت، جَبَل، كُتُب، تَمْر، مُثَلَّث* |
| ن ي | نَمِر، عِنَب*، سُفُن، يَد*، أَبِي |
| ج ح خ | جَمَل، نَجْمَة، ثَلْج*، حُوت، بَحْر، مِلْح*، خَمْسَة، نَخْلَة*، بَطِّيخ* |
| س ش ص ض | شَمْس، مَسْجِد، عَشَرَة، عُشّ*، صُوَر، عُصْفُور، قَمِيص*، وُضُوء، أَخْضَر، أَبْيَض |
| ف ق | فِيل، تُفَّاح، ضَعِيف*، قَلَم، بَقَرَة، طَبَق* |
| ل م | لَحْم، مَلِك، قَمَر، طَوِيل |
| ط ظ | طَيْر، بَطَّة، خَيْط*، ظَلَام، نَظِيف*، حَفِظَ* |
| ع غ | عَلَم، لَعِبَ، سَمِعَ، غُرَاب*، صَغِير، صَمْغ* |
| ك | كَلْب، سَمَكَة، مَلِك |
| ه ة | his own run هـ → ها → لها → له (the ا goes away again by a handshake played backward), هِلَال، سَهْم*، فَوَاكِه*، مِيَاه*، كُرَة |

**The letters with a movement of their own** (`public/js/shake-special.js`, in his words at its head):

- *ع and غ joining a letter before them:* the open mouth of the head closes into the loop; the whole head melts from one shape to the other, no part appearing from nowhere.
- *ك joining the letter after it* (3.4 seconds): the hamza turns into a short bar where it stands; the bar rises and lands on the top of the upright, pointing right; under its weight the upright bends over to the left while the bar tilts up: كـ. Then the hands.
- *ه between two letters* (3.2 seconds): its two loops, side by side, turn a quarter turn to stand one above the other, then melt into ـهـ.
- *ه and ة at the end of a word:* the letter melts into its end shape, the second loop closing up.
- *The head of م, the hat of ج and every stroke that only shifts:* it slides from its old place to its new one (each point by how deep it lies in the old shape and in the new), where the test showed the two through each other.

**How it is made** (the plan's design, with one change: the page still reads the font's ink at the size of its own screen, so letters are sharp on any screen, but it decides nothing):

- `public/js/shake-ink.js`: letters as ink, shared by the two files below.
- `public/js/shake-derive.js` with `shake-special.js`: works out a handshake at one fixed size (letters 256 dots tall): which ink stays, leaves, comes or melts, the tail's line, the joining stroke, the letters with their own movement. Never loaded by the page unless a word is missing from the file (how a new word is tried), or with `?live` in the address.
- `tools/make-letter-rigs.js` (the local site running): runs that for every word and writes `public/shapes/rigs.json` (600 KB, 59 KB as sent), all in units of the letter size; with a folder as its argument it also plays every word from the file and writes a sheet of pictures per family (kept in `../shake-proofs`). Never edit the file by hand; run the tool after any change to the words or the rules.
- `public/js/shake.js`: draws. For each handshake it reads the two letters' ink, looks up what was decided, and plays five pictures of time (the letter comes, stands, the shapes change, the hands shake, the letters join), forward for a letter that comes and backward for one that leaves. Each handshake is made ready while the picture stands still (under a tenth of a second on this computer).
- `public/js/shake-page.js`, `shake.html`, `css/shake.css`: the map and the stage.
- `node tools/test-shake.js`: every word at computer, tablet and phone sizes by a clock the script holds (207 plays): fails if the page throws, a word does not finish, the last moving picture of a handshake, or of a letter that comes to stand beside the others, is not the plain word (the change is under 1 hundredth of a letter square at computer and tablet sizes and 1.5 at phone size, where the first test had 1 to 3), or a word is missing from the file. Run it before a deploy that touches the activity.

**Found and mended while building:** a faint outline left where a tail had been; a pale ghost of the old ه while it turned; the arms' round ends showing as small blobs beside the letters until the real glyphs took over (the arms now start exactly at the inner end of the joining stroke); the ه of مِيَاه, which the font draws round after a letter that does not join though alone it has two loops, changing in a blink (a letter that comes to stand beside the others now melts into the shape it has there).

**Not done, on purpose, until he has reviewed:** the card on `اقرأ` and its cover; the files in `sw.js` (the offline copy, with the 29 letter names); the row in `docs/activities.md`; the song and the narration (nothing is recorded); the magnet board; pictures and recordings for the 19 new words. (Find the letter, the letter names and remembering where he stopped came with the games of 2026-12-10, below.)

**Known limits:** on a phone held upright a word of five letters is small (the letters must stand apart to hold hands): hold it sideways. Only Chrome on this computer has run it; the tablet and the iPad are his to try on the preview link.

**His review (2026-12-10): "This is really good", and the joints.** He sent three screenshots: "the joints between the letters are not clean. Missing spaces or duplicated shapes creating odd shapes." Four causes, all general, all mended in `public/js/shake.js` and `shake-derive.js`:

- *A slanted nick where an arm left its letter.* The flat end given to the arms on 2026-12-08 was cut by a wrongly drawn shape. Drawn right now.
- *An arm standing apart from its letter* (ـع, ـح, ـج, ـخ). Their joining stroke comes down to the line at a slant, and the arm was a level bar that began only where the stroke is level. An arm is now the letter's own joining stroke, stretched: it leaves the letter along the stroke the new shape really has (center line and thickness read from the ink), reaches the cut, and goes on level to the hand. Inside its letter it never lies where the letter has no ink, and when the letters are together it is exactly the joining stroke. Where the stroke was not read by itself (the tooth of ـتـ), the arm starts where the stroke is a true level bar, short of the arch under the tooth.
- *The cut between two letters was misjudged where a letter hangs over its joining stroke* (the loop of ـع and ـغ: 22 dots off at computer size), so the arms met beside the true joint and the real glyphs then came in over the other letter's arm as a muddy patch. The cut is now read where the two letters' ink really meets, row by row.
- *The hands blended into each other as they let go* (they faded while lying on the other letter's arm). Now the hands let go first and draw back into their own arms without fading; each arm stops dead at the line where the two meet, so the two colors stand side by side with a straight edge, as in the joined word; then the letters come together.

`node tools/test-shake.js` now checks the joints too, in every picture of every handshake (136 handshakes, three sizes): points along each arm, from where it leaves its letter to the hands, are read off the screen and none may be paper; and once the hands have let go, the two colors may not lie over each other at the joint. All 207 plays pass. Before these fixes the same check found the floating arms, the nicks and five muddy joints (all of them ع or غ).

## Practice: suggestions (2026-12-10)

His question: "How do we add practice and fun to this. All these demonstrate the concept. How do we practice it in a fun way for a 4 year old. Give me suggestions before you build." These are suggestions for him to choose from. They came from Claude and from three helpers that worked alone (what exists and what research says; game design inside this app; learning design), and are put in one order here, easiest first. Every Arabic line is a draft.

| | What he does | What he must know | Size |
|---|---|---|---|
| 1. His turn | The words he has just watched, but the coming letter waits: he drags it to the word and the handshake plays. After one of the six it only comes to stand beside. Nothing can go wrong. (A later polish: the arm follows his finger, forward and back, like a stretchy toy.) | Nothing yet: he causes the change and watches it closely | small |
| 2. Build the word | A picture card, its word said, and the word's letters standing alone on a shelf, shuffled. The next place glows; he drags the letters on in reading order and each shakes hands with the last. A letter out of turn goes back. Later the shelf holds one look-alike extra (ت beside ب). The line `رَكِّبِ الْكَلِمَةَ` is already recorded. | The letters of a word he hears, in order, and what each becomes when it joins | small to medium |
| 3. Who is this? | A word in grey with one letter lit in its joined shape; under it three letters alone that look alike (ب ت ن ي for a tooth; ع ف ق for a middle loop). He taps the one it is, and the word plays its handshake as the proof. | A joined shape calls up the letter he knows: the direction reading needs | medium |
| 4. Which shape fits? | A word with one letter missing at its start or end; on a shelf the same letter in two or three shapes, each drawn with the hands that shape gives. The right one shakes hands and fuses; another is seen holding a hand out to nobody, wobbles and goes back. | The shape a letter takes by its place: who stands on its right, who on its left | medium (a gap in the middle needs more of the engine) |
| 5. Will they shake hands? | Two letters, the second just come; two picture buttons (two hands held; two letters side by side). He guesses, then the letters do what they truly do. Half the pairs are led by one of the six, half by a look-alike that does join (ل beside ا, ن beside ر, ف beside و). Five or six pairs, as a closer. | The six letters that give no hand to the next | small |
| 6. Take it apart | A joined word; he pulls the last letter away and the handshake plays backward: the hands let go, the tail grows back, the letter stands alone. Then a button sends them all back in a quick chain. | The letter alone hiding in each joined shape | small to medium |
| 7. Find the letter | (Planned.) A letter's name is said and he taps it in a word; its alone shape shows above it. Better still as "one letter, three places": three words with the letter at the start, in the middle and at the end. | One letter in all its shapes | small, but needs the 27 letter names recorded |

Kept for later or set beside: a letter train (wagons that couple as the letters shake hands: his favorite things, but the largest build and a second picture on top of the first); "which word is it?" (a joined word and two pictures; it overlaps the reading path); the dots of ب ت ث ن ي inside a word (dots, not joining); printed paper letters with hands for the table; the free magnet board (any letter with any letter needs either many more worked-out handshakes in the file or the working-out to run on the tablet).

**How a sitting could go** (about five minutes): one word from an earlier family first, so it opens with something he can do; one new word watched; his turn on the next two (1 or 2); one round that asks him to decide (3 or 4); done. A round he missed comes back once before the end.

**Claude's recommendation:** build 2 with 1 folded into it first (every letter he drags on shakes hands: he makes the word, and it needs nothing new from the parents), then 4 as the first real decision, then 3, with 5 as the closer for the six letters. Keep practice to the 49 words that already have a picture and a recording until the 19 new words are settled.

**What the engine needs for any of them** (small): a way to wait for the child between letters (today a word plays through); a quicker pace for practice; worked-out handshakes for the new scenes (a word in reading order, a pair, a taking apart), which is one run of the tool. Letters come and go only at the ends of what stands, so a letter dropping into the middle is real work.

**What exists and what research says** (as far as it was checked): "Antura and the Letters", an established Arabic literacy game, has a mini-game variation where "Player must find the correct form" (read on its own documentation page; it runs against a timer, which this site would not copy), and its letters are blocks placed in slots: nothing was found that shows letters changing shape as they join. A study of kindergarteners learning new letter-like shapes (Seyll and Content, Frontiers in Psychology, 2022: 69 children of 5 and 6; the title, the sample and the abstract were read) concludes that what helps is "the detailed visual analysis" of the shape, with handwriting better than typing; a helper reports from the same paper that assembling a shape from ready parts did as well as writing it, which would make build and choose games on a touch screen real practice, but those figures were not re-read. A helper also reports a study of Arabic-speaking schoolchildren in which joining was the largest kind of spelling error tied to the script; that page could not be re-opened to check, so it stands as a lead, not a finding. Nothing was found that tests how children of 4 to 6 best learn the joined shapes themselves.

## Practice: three games, built for his review (2026-12-10)

His answer the same night: "Let's build the games 2, 3, and 7. For game 2, start with 1 inside the game. Take the word سهم for example. He drags the ه then م and sees them form the word. The next step is the letters are scattered and revert to stand alone form. He pulls them in order and watches them change shapes as he does so. FYI, you should have names of all letters recorded." And of the lesson: "The ـهـ needs polishing. See the outlier ink in the screenshot. Otherwise, you did a great job."

**The ـهـ.** The stray ink was the font's own: in Noto Naskh the middle ه has a small tick hanging under the left end of its joining stroke, which the eye passes over in running text and which stood out once the letter had a color of its own. `split()` in `shake-ink.js` now takes it off the middle ه wherever the letter is read (`trimTick`: the ink that hangs below the stroke, from the letter's left edge to the wall of its lower loop), so no drawing of the letter has it: the lesson, the games, the proof sheets.

**Where they are.** Three gold cards at the top of the map on `shake.html`, over the twelve families, each with a bar of how far he has got. A round can be opened by its address for a review: `shake.html?game=build&at=34` (his example, سَهْم), `?game=who&at=1`, `?game=find&at=2`. Each game has the lesson's three buttons under it: the round before, this round again, the next (green, breathing when the round is done). Nothing moves on by itself, and nothing can be lost.

**Build the word** (`رَكِّبِ الْكَلِمَةَ`, said when the game opens: the reading game's recording). Two steps a word, as he described:

1. *His turn.* The first letter stands on the line. The next waits under it, alone, in its color, breathing; he drags it up (it rides with the finger) or taps it, and it comes to the word and shakes hands, or stands beside after one of the six. So for each letter. Whole, the marks come on, the picture card comes and the word is said.
2. *Scattered.* The joined word fades into its letters, each back in its shape alone and in plain ink, and they move down to a shelf, shuffled. He brings them on in reading order; each one changes shape as it shakes hands, and takes its color. A letter out of turn wobbles, the soft buzzer plays, and it goes back; after two misses the right one breathes. Whole: the chime, the marks, the word said.

49 rounds: the 48 words the app has a picture and a recording for (five letters at most), the short ones first, and سَهْم, his example, which has neither yet (round 34).

**Who is this?** (`أَيُّ حَرْفٍ هَذَا؟`, a draft title, seen and not said). A word stands in pale ink with one letter lit in its joined shape; under it, three letters alone: the one it is and two that look like it. A tap on the right one: the chime, its name said, then the word builds itself by its handshakes as the proof, the picture comes and the word is said. A tap on another: the buzzer, its name said, and it fades. 44 rounds, one for each joined shape the app's words show (a middle shape first, then a start, then an end). The look-alikes are Claude's choice (`SHAKE_LOOK` in `shake-words.js`), his to correct: ب ت ث ن ي among themselves; ج ح خ with ع; د ذ ر ز و; س ش ص ض; ط ظ; ع غ with ح ف ق; ف ق with غ م و; ك ل ا د; م ه with ف.

**Find the letter** (`أَيْنَ الْحَرْفُ؟`, a draft title). A letter alone stands large at the top and its name is said (a tap says it again). Under it, up to three words with their pictures, in plain ink: the letter at a start, in a middle and at an end where the app's words allow. He taps the letter in each word; it lights in the round's color. A tap on another letter makes that letter wobble, with the buzzer. A whole word is said; the last one after a chime. 29 rounds, one a letter with the hamza, in the alphabet's order, on the reading path's words. ظ, غ and ه have one word each and ث and ذ two, until the new words are accepted.

**The letters' names.** He had recorded all of them for the IQRA kids alphabet (lesson 30: `name01.wav` to `name29.wav`, ب to ء). They were copied to `public/audio/name-<id>.wav` (29 files, 2.5 MB, 48 kHz as recorded), each made quieter so its loud part sits where this site's word recordings sit, and each has a card on the Record page ("Letter names"), so a take recorded there replaces it. The table from letter to file is `SHAKE_NAMES` in `shake-words.js`. IQRA's quiz lines are in English and were not brought over; the two new titles have no recording, so they are read by a parent.

**Remembering where he stopped.** Each game carries on from the round after the last one finished: `{v: 1, build, who, find}` under `shake` in `localStorage`.

**In the code.** `shake.js` gained the waiting for a finger (`how.mode`: `turn` puts each next letter on a shelf, `build` puts them all there, with `scatter` to take the joined word apart first), a quicker pace (`how.speed`), the line, the size and the shelf's height by play (`how.line`, `size`, `shelf`), and `show(scene, {lit})`, the joined word standing still with one letter lit. `shake-page.js` holds the three games and their rounds; `tools/make-letter-rigs.js` also works out every game word in reading order; `tools/test-shake.js` plays every round of the three games at each size as well (build: both steps, each handshake measured as in the lesson; who: the right letter tapped, then the proof; find: every letter asked for tapped where its ink is, after a tap on another letter that must find nothing).

**Checked.** `node tools/test-shake.js` on 2026-12-10: 573 plays, none wrong (at each of the three sizes the 69 lesson words, 49 + 44 + 29 rounds of the games, 405 handshakes; the largest change at the end of a handshake 0.74 hundredths of a letter square at computer size, 0.78 at tablet size, 1.52 at phone size; no paper along an arm at the two large sizes). Each game was also played by hand in the browser at computer size and on a phone-sized screen held upright (drags and taps, right and wrong), and looked at on a phone-sized screen held sideways, where the choices and the letter to find are drawn smaller so the word keeps its room. Only Chrome on this computer has run them: the tablet and the iPad are his to try on the preview link, where a finger and not a mouse does the dragging.

**Not done, his to say:** the two titles; the look-alike sets; whether سَهْم and the other new words come in; pictures and recordings for them; whether a wrong tap in "who is this?" should say the wrong letter's name (it does now).

## Live (2026-12-10, night)

His third message of the night, after trying the games: "When shuffling the letters for word باب then asking him to put it back, only one of the two ب letters was deemed correct even though they are both in the intact form and both are exactly the same. Fix this." Then: "Commit, push, deploy."

**The twin letters.** In build the word, each letter on the shelf stood for one place in the word, so the ب that stood for the last place was refused when the first was wanted. Two letters that are the same letter alone are now one and the same: either is right wherever that letter is wanted; the one he takes becomes the wanted one and the other waits for the second place (`live.same` in `shake.js`). `tools/test-shake.js` now plays بَاب by the real clock with real taps, each time on the twin, and fails if one is refused.

**What went on the site with his "deploy"** (the steps this plan kept for his approval):

- The card `الْحُرُوفُ تَتَصَافَحُ`, first on the `اقرأ` door (`read.html`), before `خُطْوَةً خُطْوَةً`, as he decided on 2026-12-05.
- Its cover, `images/doors/shake.webp`: يـ and د shaking hands, his thought for the cover, taken from the activity's own drawing (the word يَد played to the middle of its handshake) and set on the door covers' beige: `node tools/make-shake-cover.js`. No other card shows it. The cover's word is still his to change.
- The offline copy: the page, its code, `shapes/rigs.json`, the cover and the 29 letter names in `FILES` in `sw.js` (39 files).
- Four rows in `docs/activities.md`, under Arabic: the families, and each of the three games.
- The families' words he has watched are remembered too (`seen`, beside the games' rounds, under `shake`).
- Find the letter also takes any lesson word that has a picture and a recording, so a new word that is accepted joins it by itself.

**What went out as a draft, his to say:** the two game titles (not recorded); the look-alike letters; a wrong tap in "who is this" saying that letter's name; the pace of ك and ه; the 19 new words, which stand in the families with dashed buttons, no picture and no recording (سَهْم alone is also in build the word, as his example). Until some of them are accepted, find the letter has one word for ظ, for غ and for ه, and two for ث and for ذ: the app's words with a picture and a recording hold no others (ظَلَام; صَغِير; هِلَال; ثُعْبَان and ثَلَّاجَة; ذُرَة and نَافِذَة). The new words that would fill those rounds: نَظِيف and حَفِظَ for ظ, غُرَاب and صَمْغ for غ, سَهْم, فَوَاكِه and مِيَاه for ه, مُثَلَّث and ثَلْج for ث.

## His fourth review (2026-12-11): the right hand, sound, clearer cues, the ladder

His words, after trying it live: "Several edits. Take them in series. Mostly organization. Some code." Built the same day for his review; not committed or deployed until he says.

**"Make it a right hand shake not the current left hand shake, universally."** Seen from the side, two right hands hold with the back of the hand that reaches to the right toward us, and the other hand behind it. The engine drew the hand of the letter on the right in front, which is the picture of two left hands. Now the hand of the letter on the left (the later letter, reaching to the right) is drawn last, in front. One place in `shake.js` draws every hand, so it holds for every word, for a letter that leaves (the handshake played backward) and for the cover, which was remade (`node tools/make-shake-cover.js`).

**"I hear no sound at all."** A mistake of Claude's from the first build: `shake-page.js` asked for `window.sound` before every sound, and on this site `sound` is a plain global (`const sound` at the top of `sound.js`), not a property of `window`; so every chime, buzzer, word and letter name was skipped, on every device, since 2026-12-08. No test caught it, because nothing listens. The page now calls `sound` directly. What he asked to hear, as built:

- Each word is said when it is whole: in a family, in the proof of who is this, when a card is whole in find the letter, and at the end of each step of build the word.
- The chime (the site's own) when the right letter is chosen in who is this, when all of a card's letters are found in find the letter, and when the word is whole in build the word.
- In build the word, a soft short note for each right letter ("a softer, shorter chime or click since we have more than one letter and I don't want chime fatigue"): one quiet high note, a sixth of a second (`soft()`; `sound.tone(1047, 0, 0.16, 0.055)`). The handshake that follows makes no sound of its own there. Where he only watches (a family's word, the proof in who is this) the same soft note marks each handshake; the first build had the full chime there, which he never heard.
- A wrong letter: the soft buzzer, as before (now heard).

**"Make it clearer that he needs to click the letter from below."** While a letter is waited for, the place it is to stand in shows on the line as a dashed gold outline that breathes, with a dashed gold arrow running up to it: from the waiting letter itself in his turn (one letter, so the arrow says "this one, to here"), from the shelf under the place once the letters are scattered (never from the right letter: that would answer for him; after two wrong ones the right letter breathes, as before). The waiting letter in his turn takes a tap anywhere near it. Under the stage the line `رَكِّبِ الْكَلِمَةَ` stands as a button with a speaker and says it again; it is said when the game opens, which he had never heard either.

**"The cards for ثلاجة and ثعبان have the text cut off. Fix systematically."** Two causes. A word's size was guessed from its number of letters, which is too large for wide letters (لا, ة, ث with its marks): now a word is read, its ink measured, marks and all, and read again smaller until it lies inside its card with room to spare (`fitted()`). And on an upright phone, where the picture stands beside the word, the word's canvas was as wide as the whole card and ran on under the picture, so a word set in its middle lost its end: the canvas now takes only the room the picture leaves. The test fails if a word does not lie whole inside its canvas, or a canvas does not lie inside its card clear of the picture, in every round at every size.

**The ladder** (his sixth point: "The content should be organized in a progressive track. Watch the demo > which letter is this > where is the letter > construct the word ... KEEP what is built but ADD a door inside الحروف تتصافح which takes the student along the path progressively without him choosing ... Start with the easier letters then the more complex ones ... As you introduce more letters, make games cover mixed letters ... This will be MANY levels and young kids will lose momentum so give encouragement"). As built:

- *The door:* `سُلَّمُ الْحُرُوفِ` (a draft title), the first and widest card on the map, over the three games and the twelve families, which stay as they were. Its cover is a ladder drawn in SVG, a letter in one of its joined shapes on each rung (ب، جـ، ـسـ، ـعـ، ـه) and a star at the top; no other card shows it. A bar shows how many rungs are done.
- *The ladder's page:* fourteen rungs, the first at the bottom, each showing its letters and four small marks for its four steps (an eye, a question mark, a magnifying glass, blocks). A rung he has finished is gold, the rung he stands on is white with a green ring and a gold star beside it, the rungs above are pale. A flag stands at each landing and a star at the top. One large green button carries on from exactly where he stopped; a rung can also be tapped (a parent's way to go back or ahead). When a rung is finished the star is seen to rise to the next.
- *A rung* is a small group of letters from one family, played in his order: watch (up to three of the family's words, those that show the rung's letters in the most joined shapes), which letter is this (a question for each of its letters in each joined shape the words give, four at most), where is the letter (each letter's own round), build the word (two words: the ones just watched first; his turn, then scattered). About twelve rounds, some six minutes.
- *Mixed letters:* from the second rung, each of the three games also takes something of the rungs below: of the rung just below, and from the fourth rung of an older one as well, each in its turn; a word of a rung below is built in its scattered step only.
- *The order of the rungs* is Claude's, by how much a letter changes when it joins, and his to correct (`SHAKE_TRACK` in `shake-words.js`; the map's twelve families keep their own order):

| Rung | Letters | Watched | Built |
|---|---|---|---|
| 1 | the idea: أسد | أَسَد، سَمَك | سَمَك، أَسَد |
| 2 | ا د ذ | بَاب، بَلَد، نَافِذَة | بَاب، بَلَد |
| 3 | ر ز و (landing) | مَطَر، خُبْز، نُور | مَطَر، نُور |
| 4 | ب ت ث | بَيْت، جَبَل، كُتُب | بَيْت، كُتُب |
| 5 | ن ي | نَمِر، سُفُن، أَبِي | نَمِر، سُفُن |
| 6 | ل م | لَحْم، مَلِك، قَمَر | لَحْم، مَلِك |
| 7 | ف ق (landing) | فِيل، تُفَّاح، قَلَم | فِيل، قَلَم |
| 8 | س ش | شَمْس، مَسْجِد، عَشَرَة | شَمْس، مَسْجِد |
| 9 | ص ض | صُوَر، عُصْفُور، وُضُوء | صُوَر، وُضُوء |
| 10 | ط ظ | طَيْر، بَطَّة، ظَلَام | طَيْر، بَطَّة |
| 11 | ج ح خ (landing) | جَمَل، نَجْمَة، حُوت | جَمَل، حُوت |
| 12 | ع غ | عَلَم، لَعِبَ، سَمِعَ | عَلَم، لَعِبَ |
| 13 | ك | كَلْب، سَمَكَة، مَلِك | كَلْب، سَمَكَة |
| 14 | ه ة (the top) | his run ها، لها، له; هِلَال، كُرَة | كُرَة، هِلَال |

  Only words with a picture and a recording are used (and his own ه run). So ث has no question in which letter is this, and ه only one: the new words would fill those.
- *Encouragement, in his order* ("the ladder is the soft click > chime > أحسنت > then ما شاء الله > then الله أكبر"): the soft note for a letter; the chime for a round; `أحسنت` (the recording `well-done`) when a step of a rung is done; `مَا شَاءَ اللَّهُ` (`mashaallah`) when a rung is done; `اللَّهُ أَكْبَرُ` at the end of each stretch of the climb, rungs 3, 7, 11 and the top. Each comes with its words on the screen in a framed card and a burst of colored stars, larger each time. The last is the new recording he asked for: the card `Takbeer!` on the Record page (file `takbeer`); until it is recorded the ladder says `allahu-akbar`, the driving game's.
- *Where he is, while he plays:* a small strip at the top left shows the rung's number and its four steps, the one he is in green, the ones done gold.
- *Remembered:* the rungs finished and the round he stands at (`track: {did, level, at}` under `shake`).

**Checked (2026-12-11).** `node tools/test-shake.js` at each of the three sizes, the ladder played through at each: 390 plays a size, 1,170 in all, none wrong (every family word, every round of the three games, the fourteen rungs round after round with the praise that belongs at the end of each step, rung and landing, no word cut off in a card, the twin ب of بَاب). The largest change at the end of a handshake: 1.13 hundredths of a letter square at computer size, 0.78 at tablet size, 1.52 at phone size. A new check listens in on the site's sound module during a round of find the letter and fails if the letter's name, the buzzer, the chime for each whole card or each card's word is not asked for; a build round and a who is this round were listened in on by hand the same way (the line, five soft notes, one chime and the word twice for أَسَد; the buzzer, both names, the chime, one soft note and the word). Claude cannot hear: that the sounds are asked for is proven, how they sound is his to judge. Seen in pictures at computer and phone sizes: the right-hand shake, the place and arrow in both steps of build the word, the fitted cards, the three kinds of praise, the ladder with its star risen. It is on the preview link (put up again 2026-12-11, expires 2026-12-18), not on the live site.

**His to say, of what is new:** the title `سُلَّمُ الْحُرُوفِ`; the order of the rungs and the splitting of the families (س ش apart from ص ض, ا د ذ apart from ر ز و); where the landings are; how long a rung is; whether a rung may be tapped; the soft note itself; the Takbeer recording.

## His look at the ladder (2026-12-12): three flaws mended, and an overhaul asked for

His words: "In the game type select the letter/where is the letter, there is no instruction at all except those icons in the top left which are not universally understood. Show instruction text on top, and generate a line to record it ... I don't see much use in the top left pulsating icons." "The green arrow keeps pulsating pretty much throughout the game even when it shouldn't be clicked." "Encouragement words like أحسنت should not appear in sections where no effort was made such as watching the letters join each other." And: "The points above might be made irrelevant by the major overhaul below."

Mended the same day, as they are rules for whatever comes next too:

- *Instructions in words.* Each game shows what to do at its top, as a button with a speaker that says it again, and says it once as the game begins: `رَكِّبِ الْكَلِمَةَ` (recorded), and two drafts with a card each on the Record page ("Letters shake hands"): `أَيُّ حَرْفٍ هَذَا؟` (file `shake-who`) and `اِلْمِسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ` (file `shake-find`, said before the letter's name; first written with `اِلْمَسْ`, a vowel the dictionaries do not give for this verb, and corrected on 2026-12-12 before it was recorded). The strip of marks at the top left is gone.
- *The arrow.* It had breathed without end since the first build: its class was `go`, and the site's stylesheet has a `.go` of the driving games that breathes forever. The class is `fwd` now, and the arrow breathes only when a round is done. (The same kind of clash as `.stars`; `.top` on the finished ladder was a third, renamed `reached`. A new class name is checked against `style.css`.)
- *Praise for effort only.* No praise follows a step he only watched; the test expects none there.

The overhaul he asked for in the same message (levels that open one after another and are not all on display, a real game in places with a hero, his favorite games as the motivation) is planned in `docs/arabic-adventure-plan.md`; when its factory and building site are built, the ladder's fourteen rungs become their stops and the ladder's own door goes.

## The test (`proto/`)

A page that is not part of the site (`firebase deploy` sends only `public/`): `proto/shake.html` with `proto/shake.js`, served by `node proto/serve.js` (the `proto` entry in `.claude/launch.json`) at `http://localhost:5111/proto/shake.html`. It plays six words: أَسَد, سَمَك, جَمَل, قَلَم, بَيْت, يَد. Stills: `proto/frames-asad-1.png`, `proto/frames-jamal-1.png`, `proto/frames-bayt-1.png` (بي meeting ت, after his correction), and `proto/cover-idea-yad.png` (يـ and د shaking hands, a first look at the cover). With the proto server running, `node proto/check.js all` plays every word at three screen sizes and reports errors and the size of each last swap; `node proto/frames.js` writes still frames of a word; `node proto/look.js` draws how a handshake was worked out.

What it shows, with the site's own font and no letter drawn by hand:

1. The first letter stands alone in its color, on a ruled line.
2. The next letter comes and stands a little way off.
3. Each of the two takes the shape it has in the word: the first letter's tail turns to lie level with the line and reaches out, long, with a hand at its end; a part the new shape gains grows out of the letter (the tooth of ـيـ); a part it drops draws back into it (the tall end of ت); its dots go to their place in the new shape; the other letter holds out an arm from its side.
4. The hands hold and shake (a chime, three gold sparks).
5. The arms draw in, the letters come together, the hands melt into the joining stroke: the joined word, each letter in its color, the cut between two colors exactly where one letter ends.
6. A third letter does the same with the second (سمك, جمل, قلم, بيت: the middle letter gives both hands, one after the other), or comes and stands beside the others with no hand when it does not join (the أ of أسد).
7. The vowel marks come on in their letters' colors, the picture card comes and the word is said (the father's recording).

The same rules, with nothing written per letter, move: the bowl of س, ق, ل and ي, the belly of ج, the hanging tail of م, the upturned end of ب, the right-hand arm of د, م, ل, ك, ي and ت, the tooth ي grows in the middle of a word, and the dots.

**His one correction (the evening of 2026-12-05), and what it was.** When بي met ت, the two dots of ي went under ب, the ي never grew its tooth, and a green dot strayed; only the last picture was right. Three causes, all general, all mended in `proto/shake.js`:

- *The letters already standing were put in the wrong place.* The test found where they stand by laying the old shape of the letter beside the newcomer over its new shape; the ي at the end of بي and the ي in the middle of بيت are too unlike for that, so بي was drawn about a ninth of the letter size too far left, and the dots, which went to the right place, landed under a ب that was in the wrong one. Now the standing letters are placed by the font's own measure: a text that grows at its end keeps its right edge, one that grows at its start keeps its left edge. A standing letter never moves.
- *The test knew only a tail and a joining stroke.* Any other part a new shape gains (the tooth) waited for the last picture. Now a letter's ink is three kinds: what stays, what leaves and what comes. What comes grows out of the letter; what leaves draws back into it; a stroke that only shifts a little (the hat of ج alone and joined, the head of م) melts from one place to the other.
- *The dots were matched piece by piece* (two dots that touch count as one piece), and moved at the wrong moment. Now a letter's dots travel as one group, with their letter, from their place before to their place after and no further, while the letter takes its new shape, so that at the handshake each letter already looks as it does in the word (a tooth with its two dots under it).

A script now plays every word to its end at computer, tablet and phone sizes (18 runs) and measures what changes when the last moving picture gives way to the real joined glyphs: nothing throws, and the change is 1 to 3 hundredths of a letter square (the round ends of the arms), where before the correction بيت jumped. What is still rough: for the half second in which a letter's own body changes (م, the hat of ج), old and new show through each other; the hands are simple gloves drawn in code; only Chrome on this computer has run it.

## The tool: code, not a generated video

- **Generated video cannot be trusted with letters.** A video model draws what looks plausible, not the font's exact shapes: in between two true frames it invents letter shapes, and a child learning shapes would learn those. It cannot be told "the tail turns level, then recoils" and do exactly that every time, and no two clips would match.
- **Cost.** Quoted by Recraft on 2026-12-05 for this very handshake, first and last frame given, nothing spent: 192 credits for 4 seconds (Veo 3.1, 720p), 160 credits for 5 seconds (Seedance 2.5 Flash, 720p). The plan gives 2,000 credits a month and 1,878 were left. A handshake is 6 to 8 seconds and there are about 75 of them, before any retake.
- **Weight.** Clips would add hundreds of megabytes to an app that must work in airplane mode; the coded animation adds almost nothing.
- **The game needs it live.** On the magnet board any letter may meet any letter: that cannot be filmed in advance. In code the lesson and the game are the same animation.
- **A video file is still possible** from the code whenever one is wanted (for sharing, or for IQRA): the browser can record the page.
- Recraft stays the tool for the word pictures.

## How a handshake is drawn (for whoever builds it)

The test works everything out as the page opens, from the font's ink (`proto/shake.js`, commented):

- A word is drawn and its ink shared out to its letters the way `tools/derive-word-strokes.js` does (the first letter, then the first two, ..., each ending with an invisible joiner).
- The letters already standing keep their places (the font's own text widths say where). The newcomer, and a first letter that stands all alone, are laid over their in-word shapes where the two agree best, so that their bodies stay still and only what differs moves.
- A letter before a handshake and the same letter after it are laid over each other. What both have **stays**. Each piece only the first has **leaves**: the longest, when it is long, is the **tail** that becomes the arm; the others draw back into the letter. Each piece only the second has **comes**: a tooth, a joining stroke; it grows out of the letter. Every such pixel knows how far it is from the ink that stays, which is what lets a piece grow or draw back from its root.
- The tail's center line and thickness are read from the ink (thinning, and each point's distance to the paper), so it can be redrawn bending: every part of it turns toward the line, the part nearest the letter first, keeping its length ("the segment which is now straight and too long"); then it shortens to the joining stroke's length as the letters come together.
- The joining stroke's height and thickness are read at the cut between the two letters of the joined word, so an arm is exactly a stretched joining stroke.
- A letter's dots are one group that goes from its place before to its place after.
- A letter further off that the font reshapes when a newcomer arrives (or whose dots it moves to make room) changes the same way, with no arm.
- At rest the real glyphs are shown; only what moves is redrawn.

For the site this becomes:

- `tools/make-letter-rigs.js` (headless Chrome, like `make-word-strokes.js`): for each letter and each change of shape (alone → start and end → middle: the left hand; alone → end and start → middle: the right hand) it writes, in units of the font size, the tail's center line and thickness, the pieces that leave and come with their distances, the joining stroke's height and thickness, and the dots' places, to `public/shapes/rigs.json`; proof sheets of every rig; a `checked` list as in `trace-forms.json`. Never edited by hand.
- A small engine (`js/shake.js`) that draws each letter with `fillText` in its color (with a joiner on each side that joins, at the measured advances) and the moving parts from the file: no reading of pixels on the tablet.
- The few letters that need a drawing of their own (below) get hand-written steps in the same file's format.
- `node tools/test-shake.js`: every word of the activity stepped by a clock the script holds, at phone, tablet and computer sizes, failing when a frame throws, hands do not meet, a standing letter moves, a dot goes further than its place, anything leaves the screen, or the last moving frame is not the plain joined word (the measure the test already takes).
- The pace follows his rule for the path: nothing moves on by a timer where a recording is said; each step waits for its line to end.

## The letters, family by family

His words on the left; where the test stands on the right.

| Letters | How it moves (the father) | In the test |
|---|---|---|
| م | "the stick pointing downwards moves to be level with the line, looks left to shake hands" | works (سمك). Its head differs alone and joined in this font: it melts from one to the other for now, to be drawn |
| ب ت ث | "the end which looks up … moves to be level with the line, looks left" | works for ب (بيت); ت and ث are the same shape |
| ف | "like the ب family" | same rule, not yet tried |
| ج ح خ | "the end hanging below moves to be level with the line … then the segment which is now straight and too long shrinks/recoils" | works for ج (جمل) |
| س ش ص ض | like ج | works for س (أسد, سمك); the rest are the same rule |
| ق ل ن ي | like ج | works for ق, ل (قلم) and ي (بيت, يد); ن the same rule |
| ع غ | like ج; and joining a letter before it, "the arc of the عـ just grows to become a closed loop which looks like an inverted triangle" | the tail is the same rule; the closing head needs its own drawing |
| ك | it shakes hands with the letter before as it is; joining the letter after, the "hamza" flattens into a line, moves to the top of the ك, and its weight bends the upright | the right hand works (سمك); the rest needs its own drawing |
| هـ | it simply shakes hands with the letter after; joined on both sides the two loops turn to stand one above the other (ـهـ); the letter after goes away and it "stands up and loses one of the two loops" (ـه): هـ → ها → لها → له | needs its own drawing. In the site's font ه alone already looks like هـ; the round ه shows only at the end of a word after a letter that does not join (مِيَاه) |
| ط ظ | (not mentioned) the body never changes: only hands | same rule with no tail, not yet tried |
| ا د ذ ر ز و | one hand only, the right | works for د; the others the same rule |
| ة، ى، ء، لا | later: ة is the ه of the end with two dots; لا is one letter (his word) and could be the one "hug" | not in the first build |

Count: 22 letters join on both sides (start, middle, end: three handshakes each) and 7 on one side, about 75 arrivals in all, made from the movements above plus the drawings for ع, ك, ه and the head of م.

## The activity

- **Name:** `الْحُرُوفُ تَتَصَافَحُ` (his yes).
- **Where:** the first card on `اقرأ` (`read.html`), before `خُطْوَةً خُطْوَةً`. Its page a map like the path's: the opening, then a card per family (its letters, a word with its picture, a bar), then the games. It remembers where he stopped; rows in `docs/activities.md` (Arabic).
- **Its cover:** two letters shaking hands, in the animation's own drawing: يـ and د, the word يَد (his thought, and it is the hand of the handshake). `proto/cover-idea-yad.png` is a first look. Other two-letter words that join and mean something good, if he wants to compare: حُبّ (love), بِرّ (kindness, as in kindness to parents), مَعَ (together), كَفّ (the palm of the hand; its ك needs its own drawing).
- **Fusha only**, text and voice, as the path is.
- **A sitting** (about 5 minutes): two to four words of one family, each built by handshakes with its picture card at the end; then a few rounds of find the letter on those words.
- **The order** (draft): (1) the song and أسد: one handshake, and the أ that stands beside; (2) both hands: سمك; (3) the six that give one hand: دَار, وَرْدَة, بَاب; (4) ب ت ث ن ي, told apart by their dots; (5) ج ح خ; (6) س ش ص ض; (7) ف ق; (8) ل م; (9) ط ظ; (10) ع غ; (11) ك; (12) ه and ة.
- **What is said** is the father's to write, as the stories are. The beats that want a line: the letters' names as they come on; one for the tail ("it lifts its tail to the line"); one for the last letter keeping its tail; one for the six letters; the word itself (recorded for the path already). The song opens or closes a sitting.
- **The six letters:** the old spelling books gather them in «زُرْ ذَا وُدٍّ» (Nasr al-Hurini, [المطالع النصرية ص ٩٣](https://shamela.ws/book/97799/87)): "visit one who loves you". A line worth teaching him.

## Words

Of the 104 shapes (28 letters, with أ and ة), the path's 117 words already show 76, each with its picture and recording. For the joined shapes they do not show, words to consider ("his" = in the word bank as a word he knows):

| Shape | Word | Note |
|---|---|---|
| ـثـ and ـث | مُثَلَّث | he knows it from `اِجْمَعْ وَعُدَّ` |
| ـج | ثَلْج | |
| ـح | مِلْح or بَلَح | |
| ـخـ | نَخْلَة | |
| ـخ | بَطِّيخ or مَطْبَخ | |
| ـش | عُشّ or رِيش | |
| ـص | قَمِيص | |
| ـط | مِشْط or خَيْط | |
| ـظـ | نَظِيف or مِظَلَّة | the mazes have an umbrella |
| ـظ | حَفِظَ | no picture needed |
| غـ | غُرَاب or غَابَة | both pictures exist (the sounds door) |
| ـغ | صَمْغ | |
| ـف | ضَعِيف (his) or مُصْحَف | |
| ـق | طَبَق or طَرِيق | |
| ـنـ | اِثْنَان (his) or عِنَب | |
| ـهـ | سَهْم, ظُهْر, كَهْف or نَهْر | he knows ظُهْر from the prayers (its sky picture exists; the bare word is not recorded); سَهْم is the archery's |
| ـه | فَوَاكِه | |
| ه at the end, alone | مِيَاه | |

يَد is in the word bank too (a word suggested for him, not yet one of the path's): it needs its picture and recording if it is to be more than the cover. The father's own run for ه (ها, لها, له) has no pictures, which he allows. The Name of Allah, a sight word he knows, ends in ـه; it is not animated.

## The song

The three lines he keeps (Claude's draft, his choice of lines; the wording is still his to change):

> إِذَا الْحُرُوفُ اجْتَمَعَتْ … تَعَارَفَتْ تَصَافَحَتْ
> تَمُدُّ كَفًّا لِلسَّلَامْ … عَلَى السُّطُورِ فِي نِظَامْ
> قَدْ بَدَّلَتْ أَشْكَالَهَا … وَالصَّوْتُ بَاقٍ، يَا لَهَا!

When the letters gather they greet and shake hands; each holds out a hand in greeting, along the lines, in good order; they have changed their shapes, and the sound stays: how lovely they are. On the page each line lights as it is sung, the way a story page does, while handshakes play.

**How to sing it** (he asked; Claude cannot sing or hear, so these are ways to try, not a judgment by ear):

- *The beat.* Every half-line is eight syllables, and almost everywhere they go light, strong, four times over: clap on the second, fourth, sixth and eighth. تَ **عَا** رَ **فَتْ** تَ **صَا** فَ **حَتْ**. The first syllable is a light lead-in; the last is held. Sung slowly, two half-lines take one breath.
- *The reciting tone* (the simplest, and the way teaching poems in this meter have always been chanted): the first half-line on one steady note, its last syllable lifted and held, like a call; the second half-line from that higher note stepping down to rest on its last syllable, like the answer. The same for all three lines; stretch «يَا لَهَا» at the very end.
- *His alphabet tune from IQRA.* That song's lines are seven names long, and each half-line here is seven beats after its light first syllable, so one half-line fits one line of that tune: the tune he already sings carries these words. (Claude knows the song's layout, four lines of seven names, not its melody.)
- *A tune in notes*, if he wants one written to try: first half-line (do) mi mi sol sol mi mi re; second half-line (do) mi mi sol sol mi re do; the same for each line. A sketch, to be changed by ear.
- A guide that plays a tune as plain tones on this computer, for his ear only and never on the site, is possible if he asks for it; it has not been made.

**Who sings it.** The father will not sing the lines himself (2026-12-06), and a try with Suno, an AI music generator, gave music whatever he asked of it. How the lines can get a voice with no instrument anywhere (a munshid who works without music, a child who sings the munshid's tune, or a generated singer of our own), with prices and sources, is in `voice-only-songs.md`. He set the matter aside on 2026-12-07, so for now the lines have no voice and the activity is built without them.

**The kuttab's dot chant** he asked about is the sung form of a sentence reported from al-Khalil ibn Ahmad in Abu Amr al-Dani's «المحكم في نقط المصاحف»: «الألف ليس عليها شيء من النقط … والباء تحتها واحدة، والتاء فوقها اثنتان، والثاء ثلاث، والجيم تحتها واحدة، والخاء فوقها واحدة …» ([ص ٣٥](https://shamela.ws/book/5552/35)). The sung wording («أَلِفٌ لَا شَيْءَ عَلَيْهَا، وَالْبَاءُ وَاحِدَةٌ مِنْ تَحْتِهَا …») is from Claude's memory, and no recording of it was found to link. It is about dots, not shapes, so it has no place in this activity (it would suit a later one on the dots).

The three lines set aside, should he want them back: «وَالذَّيْلُ يَعْلُو وَيَقِلّْ … لِلسَّطْرِ حَتَّى يَعْتَدِلْ», «وَمَنْ أَتَى فِي الْآخِرِ … فَذَيْلُهُ لَمْ يُقْصَرِ», «وَسِتَّةٌ تُعْطِي يَدَا … وَاحِدَةً لِمَنْ مَضَى».

## The games

- **The magnet board** (`يَدًا بِيَدٍ`, draft): a shelf of letters; he drags one to the end of the line and it shakes hands with the last letter there (the lesson's animation, quicker), or stands beside it when the last letter gives no hand; taking the last letter away plays the handshake backward and the tail grows back. When the letters spell one of the app's words, its marks come on, its picture card comes and it is said. Five letters at most. No goal and nothing to lose.
- **Find the letter** (built 2026-12-10 as `أَيْنَ الْحَرْفُ؟`, with build the word and who is this: see "Practice: three games"): a word in plain ink with its picture; the letter's name is said; he taps it wherever it stands, and it lights in its color. The letter names are his IQRA recordings.
- **The right shape**, later: a word with one letter missing and its shapes to choose from; a wrong shape is seen not to fit.
- **In the path**, once a letter's shapes are met: the build step's extra piece is sometimes that letter in a wrong shape (`reading-build.js` makes such a piece already) instead of another vowel.

## What it needs from the parents

- The narration, in the father's words, then recorded; the song, sung by someone other than the father (`voice-only-songs.md`); about 15 new words. All Fusha.
- A look at about 15 new word pictures (Recraft, the path's look and rules).

## Build order

1. (Done 2026-12-08.) The rigs tool and the engine, from the test: every letter that follows the general movements, with proof sheets; the test script.
2. (Done 2026-12-08.) The drawings of their own: the head of م, ع and غ closing, ك, ه.
3. The page: (done) the families with their words; (done 2026-12-10) build the word, who is this, find the letter, the cover and the card on `اقرأ`, live; (to do) the song.
4. The magnet board.
5. The new words and their pictures; the right shape; the tie into the path.

## Still open

0. His review of every letter: on 2026-12-10 he found it "really good" and sent the joints back (mended, above); still his to say: the movements of ع, ك and ه, the pace, the 19 new words (accept, change or drop each), and, of the three games built on 2026-12-10 (build the word, who is this, find the letter), their titles, the look-alike letters and whatever he sends back; games 4, 5 and 6 of the suggestions wait for his word.
1. The cover's word: يَد is on the door since 2026-12-10; his to change.
2. The order of the sittings, and the words of each.
3. The narration's wording (his), and who sings the three lines, to which tune (`voice-only-songs.md`; set aside on 2026-12-07).
4. A letter that follows one of the six simply stands beside it (no hand offered, so no hand is refused): right?
5. The hands: the test's plain gloves, or a drawn hand from Recraft.
