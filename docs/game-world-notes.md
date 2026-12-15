# Educational Game World: where the new game starts

Written on 2026-12-14, the day the father tried the first journey (`رِحْلَةُ سَلَمَةَ`, `journey.html`) and the archery overhaul and set both aside. It holds his verdict, his comments in his own words, what was published as drafts, the ideas he wants used, and Claude's advice on how to build the new game. **Nothing of the new game is built or decided.** The new game is a new door, not a revision of the journey.

## 1. His verdict

"The new game is not what I envisioned. It's not interesting. Not polished. Not exciting. Moving from one place to the other is simply clicking on a box which the green circle indicates." "We are essentially building a whole new infrastructure. I don't think it is worth our time and allowance to fix this game." "The whole game is just too boring."

What he wants instead, the same day:

- "The new game is a whole new door NOT revision of the current game."
- His conversation with ChatGPT about the game's infrastructure is the starting point: "Use the ideas ChatGPT put forth for infrastructure/general game design, transition from one activity to the next, etc." (section 4).
- "I like ChatGPT's idea of mixing explorer and builder, but keep the explorer side heavier."
- "We can use a lot of movie/story-like narrations to make it attractive. Kids enjoy watching videos. It's going to be hard for me to create several hours of voice narrations so I strongly prefer we don't make it like that, but I will likely have to record a lot more voice to make this attractive."
- Of the example pictures at the end of that document: "I don't need you to copy any one of those specifically but you can see that there is a big difference between what we have and what these games have."
- "ChatGPT is suggesting Godot. Tell me if you think that would be helpful." (section 5).

Claude's own reading of what went wrong, so it is not repeated: the places were drawn plainly in code as a stand-in for painted pictures, so the first thing he saw was dull; nothing moved through the world (a ring on a box, a sheet of paper, another page for the ride); and three places with 25 stops were built before one stop had been made exciting and shown to him.

## 2. His comments, for the new build

In his words, numbered as he sent them (1 and 2 are the verdict above, 15 the wrap-up). The note under each says what it asks of the new game; none of them was applied to the journey, which he set aside.

3. "The Fusha/Egyptian toggle ONLY when BOTH recordings exist. The duaa of riding has the toggle when only one recording exists."
   - The rule is now per screen, not per page: the switch shows only while what is on the screen has both recordings. The driving game's page has both for the seat belt and the places, so the switch stood through the du'a too, which has one. This is also true of the live driving game and is not mended yet.
4. "The car and the ride are boring. Make it more exciting, more challenging, faster, nicer looking. The steering is also too loose. I tried with the arrow keys on my laptop/keyboard. The tilt sensor on the tablet I think was the same from the driving game. Tighten up the steering a little."
5. "In the instruction, replace المس with something which would also work for a mouse on a laptop even though that is not likely with a kid. اختر? Find a better word if you will."
   - Suggested: «اِخْتَرْ» (choose), which fits a finger, a mouse, a gate and a target alike.
6. "When he selects what letter starts the word أم, make the choice أ Not the plain hamza. A child learning to read might not understand. Make this a universal rule. Show the vehicle the hamza is riding when a vehicle exists."
   - Everywhere: a hamza is shown on its seat (أ إ ؤ ئ), never as a bare ء, wherever the word gives it one.
7. "When the car passes through the gate with the right letter, the gate just pops out of view/the screen. This applies to almost all buildings by the side of the road when you drive by them. Make it a natural/realistic exit/passing through."
8. "First screenshot. The whole letter with its diacritics should fit inside the card/square." (The three hamza sound tiles: the letter with its mark stood out of the top or the bottom of its card.)
9. "The audio for تاج is paused for a second before the ج."
   - The word had no recording, so it was said by its letters' sounds one after another. A word is never said that way again: it waits for its own recording.
10. "The farm magically appears when he gets into a building in the city. Has to be real."
    - A place is reached by really traveling to it (see `feedback-make-it-real` in memory: nothing appears by magic).
11. "The first letter questions asking to pick what he hears is three hamzas in a row. Don't do that. Spaced repetition is fine but not in a row with nothing changed."
12. "I give up with the ي مكسورة. Use طيِّب."
    - Card 28's last line: «وَهُنَا تَحْتَهُ كَسْرَةٌ: يِ. ... طَيِّبٌ!», with no picture on that line (his earlier word).
13. "The whole game is just too boring."
14. Archery: "The archery game's figure has a very odd shaped body, head, ears, hands, altogether. Make it look natural. The shooting mechanism is also not right. When you raise that little disk/circle above the target, the aim of the shooter goes up but the disk itself stays stuck on the target. I don't like this mechanism altogether. The one in the earlier stages before this last revision was better. Where you see the trajectory all the way to the target. Not ideal but better than this revision. I've tried a couple archery and sniper games on play store. All used the method in the two screenshots. That focused area on the target. The sniper game made it interesting by asking to shoot different targets ... You were given the option to zoom in and out, scan the field right and left to find your target (the target wasn't always right in front of you). Sniper design doesn't apply exactly to archery but we can use the concept. Instead of having three targets right in front of him to select from, make him scan the field right and left to find his target. ... This is an archery game for a four year old so no blood, no killing, obviously. But we can use the concepts to make it interesting. The sniper game also had the targets moving sometimes which made it harder. We can incorporate that at later levels. You can make the target sit on top of a moving car for example, and the kid has to adjust to hit the target. The movement was very slow."
    - So the overhaul on the branch `claude/archery-overhaul-e79922` is **not** to be merged; the live archery stays as it was. For the new game: a natural figure (or a first-person view, as in his screenshots); a focused aiming area on the target; the field wider than the screen, scanned left and right to find the target; zoom in and out; a short task for each round, as those games give one ("find and hit ..."), which is where a question fits; slow moving targets at later levels. His screenshots are kept with the notes (section 4).

## 3. What was published as drafts

At his word ("publish it as a draft, together with the paper craft game ... under a door called تجارب which is ONLY accessible when I log in with my ... email. NOT for anyone else"):

- A door `تَجَارِبُ` on the home page that only the admin's account sees (the account he named is the site's admin account, whose hash is in `js/account.js`; the email itself is written nowhere in this repository). It opens `drafts.html`, with two cards: `رِحْلَةُ سَلَمَةَ` (`journey.html`) and `طَيُّ الْوَرَقِ` (`fold.html`).
- Each draft page checks with the sign-in server that the admin is signed in before it shows anything, and sends anyone else to the home page (`js/drafts.js`). On this computer (localhost) they open freely.
- The lock is on the page, not on the file: the site has no server code, so a draft's files sit on the public server like every other file. Nobody is shown the pages, but someone who knew a file's address could read its code. A lock on the files themselves would need server code (Cloud Functions), which the site does not have.
- The drafts are not in the offline copy, so they need a connection.

## 4. The ideas he wants used

His conversation with ChatGPT (2026-12-13) is kept outside this repository: the document in `C:\Claude Projects\Ashudd1447\Master Game Architecture\`, and its text, its fourteen example pictures on one sheet and his own screenshots in `C:\Claude Projects\Ashudd1447\adventure-notes\game-world-2026-12-14\`. Read the whole text before planning. In short:

- **A children's adventure game that happens to teach**, not a teaching app with a game on top: the child explores a world, meets a situation, hears a short story, solves it with a skill, sees the world change, and discovers something more.
- **A world of little explorers and builders**: a town with its places (garden, workshop, library, farm, river, laboratory, masjid, harbor, forest, observatory); each place fits several subjects.
- **Five ways an activity belongs to the world**: missions with an in-world reason; world-building (what he does is seen to stay); exploration and discovery (not everything is a question); short narrated stories of 30 to 60 seconds; free-play places that need no mission.
- **Every activity has two identities**: what it teaches (letter matching) and what it is in the world (opening a gate). One activity can have several in-world identities.
- **Four layers**: the world (places, movement, missions, what is open); the activity modules, each launched by the world with data and returning a result (`completed`, `accuracy`, `attempts`, `time_spent`); the content as data, not code; progression and rewards kept apart from both.
- **Order of work**: the look first; then the framework; then three activities of very different kinds (a letter question, a maze, the mirrors); then the world; then the rest; then polish. "I would rather have 10 beautifully integrated activities in a polished world than 50 activities with inconsistent visuals."
- **Islamic content** keeps its own tone: quiet places for the Quran and the prayer, no points or collectibles for verses, no figures of prophets.
- **For a four-year-old**: no menus to read, few kinds of reward, no harsh failure, difficulty that adapts, and play that does not all hang on lessons.
- Its tool list: Godot, Recraft, Figma, Rive, Blender later, Audacity, Firebase, with the design documents written first (`GAME_DESIGN`, `VISUAL_STYLE`, `GAME_ARCHITECTURE`, `ACTIVITY_FRAMEWORK`, `CONTENT_SCHEMA`, `DEVELOPMENT_RULES`).

His own marks on it: explorer and builder together, "but keep the explorer side heavier"; story-like narration, but not hours of it.

## 5. Claude's advice (his to accept or change)

**Godot: not now.** It is a good engine and ChatGPT's reasons are sound in general. For this project it would cost more than it gives:

- The site's fifty activities, its recordings and its pictures are built for the browser. A Godot game cannot show them inside itself on a tablet app; they would be rebuilt one by one, each of them already reviewed by him in many rounds.
- In the browser Arabic is shaped by the browser itself, marks and Mushaf font included, and the letters activity reads the font's own ink. All of that would have to be proven again in another text system.
- A Godot game on the web (so that the site, its offline copy and the tablets stay as they are) draws with WebGL 2 only, has had its troubles on iPad Safari, loads an engine of some tens of megabytes, and its own documents say a native app runs noticeably better. What Godot is best at is the native app, which the family does not need today.
- Its editor is made for a person placing art by hand. Claude writes files and tests in a real browser with real taps (thousands of checks a run); a Godot game is one canvas, with far less to check from outside, and the connectors between Godot and Claude Code are community projects.

**What to build with instead:** the browser, with a real 2D game framework for the world (Phaser 4: camera, large scrolling scenes, sprites, tweens, particles, light and glow, isometric or free maps), added as one file with no build step, and the site's existing activities opened inside the world as modules. Text stays the browser's. What made the journey dull was the look and the lack of movement, not the browser. The four layers and the activity contract are written so that the world could be moved to Godot later, if store apps or heavier play ever call for it.

**How to build it:**

1. **The look first, before any code.** Three trial paintings of one scene in three looks drawn from his examples (a three-quarter illustrated village as in his pictures 1, 2 and 8; an isometric town as in 4, 5 and 7; a painted side view as in 10 to 12), as was done for the stories. He picks one, and a style sheet locks it (palette, line, light, sizes). Suggested: the three-quarter village, since a world seen from above suits a car and an explorer, and AI pictures hold a painted scene far better than matching isometric tiles.
2. **One place, made exciting, and nothing else** (a few sessions, with a limit agreed first): the hero really moving through a painted scene wider than the screen, the camera following; things alive around him; two discoveries that ask nothing; one mission with a short story at its start; three activities that belong to it (a letter that opens a gate, a maze, the mirrors), each opening inside the place and closing with something changed in it. He tries this on the tablet before a second place is begun.
3. **Then the framework hardens** around what worked: the four layers, the content as data, the saves, a test that plays every mission.
4. **Stories as moving pictures, not films:** two or three painted stills with slow movement over them and his voice, 20 to 30 seconds a mission. A recording list comes with each session, and what he has already recorded (letters, words, stories) is used first.
5. **Explorer heavier than builder:** exploring is what he does most of the time; building is what his missions leave behind (a bridge mended, a garden grown, the masjid finished).
6. **The design documents first**, short, written with him in the new session before code.

**Still his to decide in the new session:** the look; the hero (سَلَمَة and his car, as before, or new); the first place; Godot or the browser; how much he is willing to record for the first place; and the allowance to spend on the first slice.
