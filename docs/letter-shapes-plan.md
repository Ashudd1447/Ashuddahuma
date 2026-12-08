# Letters shake hands: from the letter alone to its shapes in a word

The father's request (2026-12-05): a bridge between the letters his son knows standing alone and the shapes they take when they join, before the reading path `خُطْوَةً خُطْوَةً`, which needs it. This file is the plan as it stands after his answers of that evening. Nothing of it is on the site. A test of the animation exists in `proto/` (see "The test"). Every Arabic line here is Claude's draft unless it says it is the father's.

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
- **Find the letter** (`أَيْنَ الْبَاءُ؟`): a word in plain ink with its picture; the letter's name is said; he taps it wherever it stands, and it lights in its color. بَاب has two shapes of ب in one word. Needs the 28 letter names recorded (`alif-name` exists).
- **The right shape**, later: a word with one letter missing and its shapes to choose from; a wrong shape is seen not to fit.
- **In the path**, once a letter's shapes are met: the build step's extra piece is sometimes that letter in a wrong shape (`reading-build.js` makes such a piece already) instead of another vowel.

## What it needs from the parents

- The narration, in the father's words, then recorded; the 27 letter names; the song, sung by someone other than the father (`voice-only-songs.md`); about 15 new words. All Fusha.
- A look at about 15 new word pictures (Recraft, the path's look and rules).

## Build order

1. The rigs tool and the engine, from the test: every letter that follows the general movements, with proof sheets; the test script.
2. The drawings of their own: the head of م, ع and غ closing, ك, ه.
3. The page: the song, the family sittings with the words that exist; find the letter; the cover.
4. The magnet board.
5. The new words and their pictures; the right shape; the tie into the path.

## Still open

1. The cover's word: يَد, or one of the others.
2. The order of the sittings, and the words of each.
3. The narration's wording (his), and who sings the three lines, to which tune (`voice-only-songs.md`; set aside on 2026-12-07).
4. A letter that follows one of the six simply stands beside it (no hand offered, so no hand is refused): right?
5. The hands: the test's plain gloves, or a drawn hand from Recraft.
