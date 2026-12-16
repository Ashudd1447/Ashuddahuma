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

## 6. His answers, and the demo (2026-12-15)

The plan was put to him as six decisions (engine, look, world and hero, first mission, recording, a limit). He showed it to ChatGPT and answered: "I agree to Phaser but only as a demo at this point. Make me something I can try first. Agreed on the storybook look. River crossing as first mission is fine but with fewer steps as ChatGPT suggests. Go ahead and build that demo." Not answered in words, and taken as proposed until he says otherwise: the hero (سَلَمَة and his red car; no figure is drawn yet), Fusha only, and the limit (25 points of one week's Fable meter and 350 Recraft credits for the slice).

What ChatGPT's reply added, and what the demo did with it:

- **Fewer steps.** Four stages, each serving the one goal, mending the bridge: explore and find the bridge; find the materials (the maze through the palm grove to the carpenter); build (the truck brings the deck's sections, he lays them, counted aloud); open the crossing (he builds the word جِسْر on the sign, the farmer's truck crosses). The boat game is out of the mission, for later.
- **A reusable mission framework**, before more places: in the demo the place and the mission's spots and lines are data (`js/world-data.js`), and the activities open by one contract (below). The mission's steps themselves are still written as code in `js/world.js`; making them data is the first job if he goes on.
- **Layered scenery**, not one painting with everything baked in: the land is one painting, and everything that moves or changes is its own picture over it (the car, the trucks, the deck's sections, the railing that passes in front of the car, the palms' leaves that pass over it, the sign, the animals).
- **A trial of Godot beside Phaser**: not done; he chose to judge the Phaser demo first.

**The demo** is `world.html`, behind the drafts door (`تَجَارِبُ`) only; `CLAUDE.md` describes its code. As he would see it: the first screen with the line for parents; the red car rolls out of the garden gate; a finger on the ground and the car drives there (fast on the lane, slower on grass, never into the water); the frog, the ducks and the river answer a touch with the real recording and its name from the sounds door; at the bridge, the story (a painting of the night's storm, the broken bridge, the farmer's truck that cannot cross); the maze opens inside the place and, done, he comes out in the carpenter's yard; the loaded truck follows his car to the bridge; five sections of deck come off it and he drags each to its place, counted «وَاحِد» to «خَمْسَة»; the sign is planted and he builds جِسْر on its board; the farmer's truck crosses; the bridge stays mended when the game is opened again, and the far bank is his to drive to.

**The activity contract** (the part meant to last): `launch(id, data)` gives a Promise of `{ completed, attempts, time }`, or of `null` when the child left the activity. A game on its own page runs in a frame over the place, opened as `<page>?world=1&...`, dresses itself for the world (no list, no logo, no ✕ of its own, the world's line and pictures) and reports with `parent.postMessage({ from: 'ashudd-activity', id, completed, attempts }, origin)`; the mazes are the first (`mazes.js`, `IN_WORLD`). A game written as a module plays on a board of the world's own page; the letters' "build the word" is the first (`letter-games.js`).

**How the pictures were made** (Recraft, the family's plan; raw files and every tool in `recraft/world-raw/`, outside the repo): the place is one painting, 5504 by 3072, first composed by GPT Image 2 from a written layout and then painted again at full size by Nano Banana Pro; the broken bridge is an edit of the bridge's region, registered to the painting and let in only where the deck's boards are, so that the railings never move; the car and the truck were painted over guide sheets drawn in code at the painting's camera angle, sixteen headings each (`make-guide.js`), so that they turn in even steps and stand right on the ground; `build-art.js` cuts everything for the site. 182 credits.

**Still to do if he goes on, in the order he may want it:** his eleven lines recorded (the story is shown and not said until then); the mission's steps as data; the activities' insides dressed in the world's look; a figure of سَلَمَة; a second place.

## 7. His review of the demo, and what was mended (2026-12-16)

He tried it and sent seven points:

1. "Overall, this is a substantial improvement and we are moving in the right direction. I want to improve on this and keep it."
2. "I don't like the sea background sound. Suggest other sounds or just remove it. If we use another background sound. It probably should be intermittent not a constant noise. I also don't like the car's sound. It's more noise."
3. "The car doesn't respect other object boundaries. See screenshot. Two cars overlapping. Fix systematically." (His picture: the red car drawn inside the carpenter's truck in the yard.)
4. "Nothing tells the kid that clicking/touching the duck will cause it to quack and give its name. Make it clearer. Point the kid to it."
5. "In this preview link, nothing happens when I cross the bridge. The game doesn't progress. No broken bridge, storm, rebuilding, etc."
6. "What do you mean added the Phaser library? I want to have it so it's mine in the future. Meaning, if they decide to take it private later, I can still legally use it since I "forked it/downloaded it" when it was free, if that makes sense."
7. "Once you have fixed the above, commit the changes, push it to github and deploy as a draft under the admin page. I will publish when we have more built in shaa Allah."

What was done, the same day:

- **Sound (2).** Nothing hums behind the picture any more: the wind over the water (`ambience('river')`) and the motor (`sound.engine`) are gone, for the car and for the trucks. What is left is what something does: the horn, the thud of a section as it lands, the knock of the farmer's wheels on the deck, the storm in the story, the chime, and the voices. One new thing, his to keep or drop: a creature in sight calls softly now and then by itself (its own real recording from the sounds door, quiet, every 20 to 35 seconds, never while anything is being said). Only he can say how it sounds: Claude cannot hear.
- **Solid things (3).** A rule for everything, not a patch for the yard. Every vehicle has a body on the ground (a line along its heading with a half length and a half width: `bodies` in `world-data.js`), every other standing thing a circle (the pile of deck, the sign, the barrier), and no step and no turn may bring two bodies nearer than a gap of 14 (`bars()` in `world.js`). What stands still is also fenced out of the ground the car's way is found on, so the car goes round it; head on, the car stops short of it; where its way is barred it slides along the thing; a truck waits for its way to clear. A drive of the story's own cannot hang the story: if something stood where the story did not foresee, the picture fades and the thing is put in its place (`bring()`). The test watches the least ground between any two bodies through the whole mission.
  What the rule found on the way: the open ground north of the lane had never been joined to the lane (two islands no drive could reach, so the car never reached its waiting place by the bridge and stood on the lane beside the truck); the truck parked on the lane, where the farmer's truck then drove through it; and the lane's east end had a barrier the farmer's truck drove through. Now the ground is joined, the truck parks beside the lane and the car waits on the grass facing the bridge, the east barrier is gone (the lane leads on out of the picture, the way the farmer goes) and the far road keeps its own.
  What the rule does not do: a body in front hides what is behind it, as in any picture seen from above at a slant, so a car just south of the truck covers the truck's wheels; and the painting's own things (walls, stacks of timber, the reeds) have no bodies of their own: the open ground's edges are drawn the car's half length away from them.
- **Pointing him to the duck and the frog (4).** While one of them is in sight and has not been heard yet: a gold ring round it, an arrow bobbing over it, its own soft call now and then, and once a visit its line shown and said, «اِخْتَرِ الْبَطَّةَ لِتَسْمَعَ صَوْتَهَا» or «اِخْتَرِ الضِّفْدَعَ لِتَسْمَعَ صَوْتَهُ» (drafts, a Record card each). Touched once, it is not pointed out again (kept on the device), and a finger near it is enough (the reach was widened).
- **"Nothing happens when I cross the bridge" (5).** The game was not broken: on that screen the mission had already been played to its end. Claude's own test play the night before had finished it in the app's preview pane, the finished state is kept by design (the bridge stays whole), and nothing told him so: he opened a world with a whole bridge and nothing left to do. Mended three ways: that kept state was removed; the first screen now shows «مِنَ الْبِدَايَةِ» under the arrow whenever a mission is begun or done on the device (it was only in the ☰ menu); and a played game is not to be left in the pane he looks at.
- **Phaser as his own (6).** Phaser 4.3.0 is under the MIT license, which has no end date and no way to take it back from someone who holds a copy; the copyright line and the license text must stay with it. The site's copy (`public/js/vendor/phaser.min.js` with `PHASER-LICENSE.md`) is in his repository, and the whole official package, source included, is kept in `vendor/phaser/` with its checksums (`README.md` there). A fork of the project's repository on GitHub was offered and not made: it would create a public repository on his account, so it waits for his word.
- **(7)** Committed, pushed and published as a draft behind `تَجَارِبُ` only.

**Next, when he says:** his thirteen lines recorded; the mission's steps as data; the activities' insides dressed in the world's look; a figure of سَلَمَة; a second place. He publishes it to everyone "when we have more built".
