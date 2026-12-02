# The reading path: from أَ to words he has never seen

The father's request (2026-11-30): a progression in the spirit of keybr.com, where every lesson adds to the one before, from pronouncing أَ, then أَ with a second letter, to reading words he does not know beforehand. The IQRA Level 2 workbook teaches letter pairs and shapes, but leaves putting sounds together to the teacher. This file is the plan and the first word list. Nothing in it is built yet except the two activities it reuses (build and trace, in `معلم القراءة`). All of it is Claude's draft for the parents to correct.

## His answers (2026-11-30)

- **Where he is:** he knows every letter by name, and very few marks. He cannot yet tell بَ from بِ or بُ. So the path is organized around the marks, not the letters. He does not need to meet the letters one at a time; he needs to meet the sounds they make with each mark.
- **Reading aloud:** a ✓ for the parent on "read it yourself" is fine, but never a hard stop: he sometimes uses the Galaxy Tab on his own.
- **The last letter:** a word that stands alone keeps its last letter bare, with no sukoon (أَسَد, not أَسَدْ). Most of these words would take another mark in a sentence, and showing it now would confuse him.
- **Tracing:** one stroke per letter, and lifting the finger keeps what is written (built this way).
- **Words:** Claude drafts them, starting from the word bank of the curriculum outline (V2, set aside as a plan but kept for its list of words he knows). The parents review everything.
- **Building:** pieces go in reading order, never in random order (built this way).
- **No Egyptian:** this activity is Fusha only, text and voice.

## What is built now (in `معلم القراءة`)

- **رَكِّبْ (build):** the six words from their pieces, each piece in the shape it has in the word, placed from the right in reading order. Each piece says its sound as it lands. From the fourth word on, one decoy (the same letter in a wrong shape) is in the tray.
- **اُكْتُبْ (write):** each of the six words traced with a finger, letter by letter, dots tapped, the hamza traced, and nothing lost on a lift or a slip. The strokes come from the font (`tools/make-word-strokes.js`); only the order and direction of each letter shape are written by hand (`tools/trace-forms.json`).
- **Recordings owed:** 18 cards on the Record page under "Reading game: build and trace": the two prompts and 16 letter sounds (`snd-*`). Until they are recorded, everything works silently except the words themselves, which are already recorded.

## The principles

1. **Read real words from the first week.** Every lesson uses only what has been taught, and each new step adds to the last (keybr's idea).
2. **The syllable is the unit.** A letter has no sound until it carries a mark: سَ is "sa". He learns each mark once, and it then works with every letter he already knows.
3. **The marks in order of difficulty:** fatha, then the bare last letter, kasra, damma, the long vowels, sukoon in the middle, ة, shadda, ال, then the hamza's seats.
4. **The sounds his dialect does not have come later**, each with its own lesson as "the book sound": ج (j, not g), ق (q, not the glottal stop), ث ذ ظ.
5. **His own words are the rewards.** A word from the word bank is used as soon as it can be read with what he knows; words he has never seen are the test of decoding.

## The stages (draft)

Each stage lists the words he can read by its end, from the word bank first ("his" in the bank = he knows it; "added" = suggested in the outline), then other words he can sound out. **The voweling of every word must be checked by a parent**, as with the workbook.

| Stage | New | Words (bank) | Words to sound out |
|---|---|---|---|
| A1 | fatha (ـَ) and the bare last letter | أَب · أَخ · أَسَد · مَطَر | بَلَد · وَلَد · عَلَم · فَرَس · سَمَك · كَتَبَ · رَسَمَ · أَكَلَ |
| A2 | kasra (ـِ) | نَمِر | مَلِك · لَعِبَ · شَرِبَ · رَكِبَ · لَبِسَ · سَمِعَ |
| A3 | damma (ـُ) | | كُتُب · مُدُن · سُفُن |
| — | the drill he most needs: بَ بِ بُ heard and told apart | | |
| B | the long vowels: ـَا ـِي ـُو | أَبِي · بَاب · كِتَاب · فِيل · حُوت · كَبِير · صَغِير · طَوِيل · سَرِير · هِلَال · كُوب | نَار · دَار · مَال · نُور · تُوت |
| J | ج, the book sound | | جَمَل · جَبَل |
| C | sukoon in the middle, and ـَيْ ـَوْ | أَرْنَب · كَلْب · لَحْم · شَمْس · بَحْر · أَرْض · أُخْت · مَسْجِد · بَيْت · مَوْز · عَيْن · خُبْز · تَمْر · عُصْفُور · مِفْتَاح · فُرْن · أَحْمَر · أَخْضَر · أَصْفَر · أَسْوَد · أَبْيَض | |
| Q | ق, the book sound | قِرْش · مَوْقِد · أَزْرَق · قَمَر · قَلَم | |
| D | ة at the end | سَمَكَة · شَجَرَة · زَرَافَة · نَعَامَة · طَاوِلَة · دَجَاجَة · نَجْمَة · وَرْدَة · نَمْلَة · كَعْبَة · وَرَقَة · بَقَرَة · حَقِيبَة · أَرِيكَة · خَمْسَة · سَبْعَة · تِسْعَة · عَشَرَة · أَرْبَعَة | كُرَة |
| TH | ث ذ ظ, the book sounds | ثُعْبَان · أُذُن · نَافِذَة · ظَلَام | |
| E | shadda (ـّ) | أُمّ · أُمِّي · دُبّ · جَدّ · جَدَّة · قِطَّة · بَطَّة · سُلَّم · أَرُزّ · تُفَّاح · ثَلَّاجَة · سَيَّارَة · دَرَّاجَة · سَجَّادَة · كُرْسِيّ · قَوِيّ · سِتَّة | |
| H | the hamza's seats and آ | سَمَاء · مَاء · رَأْس · قُرْآن · وُضُوء · طَائِرَة | |
| G | ال (moon letters, then sun letters), then two words together | الْبَاب · الْقَمَر · الشَّمْس · بَابُ الْبَيْتِ | |

أَبِي and أُمِّي, not بَابَا and مَامَا (the father, 2026-12-01): أَبِي in stage B, أُمِّي with the shadda in stage E.

The six words of `معلم القراءة` come back as he can read them: أَسَد in A1, بَاب in B, بَيْت, أَرْنَب and مَسْجِد in C, كَعْبَة in D.

## A lesson (5 to 8 minutes)

1. **Meet:** the new sound with letters he knows (بَ مَ لَ, then بِ مِ لِ), heard and seen.
2. **Hear and tap:** a sound is said, and he taps it among three or four that differ in just what is being learned (بَ بِ بُ; بَ بَا; بَ بْ).
3. **Slide to blend:** his finger slides under a word from right to left. Each sound plays as the finger passes it, and slowly or quickly they run together. Then the whole word plays.
4. **Build** (the activity built today), from pieces in their shapes.
5. **Read it yourself:** a word he has never seen. He reads it aloud and taps to check. The parent may tap ✓ or "needed help"; without a tap, the lesson goes on.
6. **Write** (the activity built today), one or two of the lesson's words.

## How it moves forward (the keybr part)

- Each sound (a letter with a mark) has a record: how often he tapped it right, and how quickly.
- A new step opens when every sound in play is solid: mostly right, quick enough, and seen often enough. A step also opens after a fixed number of lessons at most, so he is never stuck.
- Weak sounds come back more often, and at most one or two new things a day.
- Words are picked from those made only of what he knows: half of them hold the newest step, and words he has not seen come first.
- Which stage each word belongs to is worked out from its letters and marks by code (`word-pieces.js`), not typed by hand.

## Recordings (Fusha only)

- **Sounds:** about 4 per letter for the short vowels and the bare letter (112 for 28 letters), then the long ones and the shadda as their stages come. They are recorded stage by stage, not all at once.
- **Words:** each word of a stage, about 10 to 20 per stage.
- **Prompts:** about 10 lines (hear and tap, slide, read it yourself).
- The Record page will list them by stage.

## His decisions (2026-12-01)

He read this plan and said to build it: the stages in this order, the word list as drafted (he reviews the words and their voweling as they come), أَبِي and أُمِّي in place of بَابَا and مَامَا, and every reading activity in one place: `معلم القراءة` is renamed `اقرأ` and becomes a door of its own (`read.html`), holding the path (`خُطْوَةً خُطْوَةً`, `path.html`) and the six picture words (`صُوَرٌ وَكَلِمَاتٌ`, `reading.html`).

## Built (2026-12-01)

The stages A1 to H, their words and drills, are `public/js/path-words.js`; the engine is `public/js/path-engine.js` (no page in it; `node tools/test-path-engine.js` checks every word against its stage and plays learners through it); the page is `path.html` with `js/path.js`. Stage G (ال) is still to come: the alif of ال is not said at the start of a sentence only, and the sun letters swallow the ل, which the pieces of `word-pieces.js` do not handle yet.

## Pictures (2026-12-01)

His request after trying the path: "picture cards next to every word, everywhere", to tie each written word to the thing it names, made with the family's Recraft plan, simple and Islamic, like the word cards already on the site. Every one of the 117 words now has one, `images/<pic>.webp` from `pathPicture()` in `path-words.js`:

- the six of `صُوَرٌ وَكَلِمَاتٌ` keep their approved painted pictures (his choice); أَبِي and أُمِّي share the pictures of أَب and أُمّ; وُضُوء is the salah door's washing of the hands;
- the counting words are the number game's approved hands, laid out as that game shows them (`recraft/path-raw/compose-hands.js`);
- the color words are paint splashes, one color each (yellow redone, the first was olive);
- every other word is its own picture in `images/path/`, in a modern picture-book look, each thing where it really is (a bed in a bedroom, food on a dining table, a beach for the sea, the crescent at dusk), Musa (black hair with a tuft, navy sweater, red scarf) for the boy in every scene of a person, and every face plain. The animals are side views (a giraffe from the front), sized against each other (an elephant, a whale or a cow fills its square, a hen, a cat or a duck is small in hers, the ant tiny on a leaf), their eyes, noses and mouths erased after they were drawn.

Where they show: beside the word wherever the word is given (meet, blend, build, write); where he must read the word himself (a word tapped among others, a word read alone) only after he has answered, so the picture never reads it for him. His to change if he wants them always shown.

Six words were changed so that each could have a picture within the rules: رُسُل became رُطَب (no prophet is drawn), عَيْن became طَيْر and أُذُن became ذُرَة (no face part), رَأْس became كَأْس, and the abstract كَبُرَ and صَغُرَ became لُعَب and صُوَر. Each needs only what its stage teaches.

The first set, in the stories' painted style, he sent back the same day point by point: modern things in the open desert, bananas neither yellow nor curved like bananas, a rose on a lone stem, a crescent in daylight, a star filling the horizon, a globe untrue to geography, a cut-off foot, a cane held below its handle, hair under a veil, a tight dress. How the second set was made, and the checks each picture passed, are in `docs/recraft-images.md`.

His second review (2026-12-01, from the contact sheets): every eating and drinking picture with the right hand (both redone seen from the front, the cup and the bread in the hand on the left of the picture); the green flag of عَلَم read as a national flag, so it is now a plain orange pennant on a sandcastle; the bike's foot on the pedal; a kufi with hair through it (the one in the app was already the good one); a globe with a ring of white cloud; a flame not from the burner; a pen too large; a table with no leg on one side; a Mushaf wider than tall with its spine on the left; trees too small beside the elephant and the giraffe. All redone. He also had `اِسْمَعْ وَكَرِّرْ` changed to `اِسْمَعْ وَرَدِّدْ` (`كَرِّرْ` is Egyptian usage) and the map of bare signs redone so it says what each step holds: each card now shows its number, sign, a word with its picture, the name of what it teaches and a progress bar. The names and the line under the title are Claude's drafts.

## Pace (2026-12-02)

He found the path "a train of sounds": in the meet step the sounds and the lighting flew by with no time to repeat; in a tap round the sound played, a quick tap cut it, it played again a quarter second later, and the next round's sound started the moment its screen appeared. The rule now, everywhere in the path and in the build and write steps it shares with the reading game: a thing is lit exactly while its own sound plays (never by a timer), no sound starts before the one before it has ended and a gap has passed, a new screen settles 0.7 s before its first sound, the meet step leaves him his turn after each sound (1.3 s plus the sound's length), a quick right tap lets the question finish before the chime, a letter sound just heard is not said again (a word is, with its picture), and every answer is held before the next screen (1.3 s, a word 2 s, a built or written word 1.5 s). The numbers are `PACE` at the top of `path.js`, `reading-build.js` and `reading-trace.js`.
