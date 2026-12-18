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

## 8. His second review, and the direction he set (2026-12-17)

He tried the mended draft and wrote sixteen points; nothing was built that day ("Talk to me before we build"). In his words:

1. "I'm going back on a previous instruction. اختر الضفدع لتسمع صوته is not right. Go back to المس, wherever this applies. See below first though. Might do away with this instruction altogether."
2. "Also, اختر أين تذهب السيارة is strange language. Use another instruction wording."
3. "The random sound المسجد when you drive by it is also strange."
4. "The rightmost of the two circles points in the wrong direction. I am supposed to go to the carpenter now. I don't like the idea of these yellow circles for navigation."
5. "The arrow pointing to the frog is confusing when we are also showing the circles on the ground to lead the car. The frog's arrow might be interpreted as direction to the car. I don't like the yellow circles either. Find better ways to indicate both (frog and car direction). Maybe let the frog pass in front of the car or something (and don't let it be killed). This can be a demonstration rather than something he has to click himself. Maybe a good idea is to lead the way with those educational elements. For example, follow the frog to the carpenter. We can say هل تسمع نقيق الضفدع or something like that."
6. "I might need more than one voice for this game. I cloned my voice in Eleven labs but have issues with the clone quality. Might use recordings generated by Eleven labs for phrases in this game. Single words or short phrases are not good from a cloned voice. Something to keep in mind. If I need the frog to talk or some other character in addition to my voice."
7. "I want this game to be fun. I want the kid to want to stay and not get bored of all the questions we are asking. We are certainly moving in the right direction but there is more to be done in terms of game design and overall flow."
8. "The maze popping in as a barrier to getting to the carpenter was one example. The transition was abrupt. Can we make it more of a conversation. For example, the frog saying I know who can help us fix this. Follow me, etc. Then saying we need to get to the end of this maze to get to the carpenter, etc. The maze then doesn't simply appear with the frog picture cut and pasted at the top. Just needs some visual enhancement and better transition."
9. "I am giving general direction here but want your intelligence in fine tuning this plan. Talk to me before we build."
10. "This game will eventually be the whole curriculum in shaa Allah so we have to choose content in a gradual manner which makes sense. The letters joining each other is probably not the best first Arabic activity to show. In the session "Letter shapes learning bridge", we drafted a plan for a script for the letters. Using pieces of this might be a better start, with some modification. The script introduces fatha damma kasra which is a level ahead of just identifying names of pictures such as أسد when he sees a picture of a lion, etc. Just knowing the letters and knowing that أسد starts with أ is a typical start. I don't want to start with the alphabet song as the first Arabic activity."
11. "The blue truck faints in and out of the picture as it moves."
12. "The five wooden boards don't fill all the broken space in the bridge. Make it right."
13. "The Phaser copy is enough." (No fork on GitHub.)
14. "Maybe the frog should be a rabbit أرنب to introduce the letter أ. The rabbit can say I can help you get there. I am a rabbit. My name starts with أ. I am not sure what else should be introduced right here. Keep in mind we don't have to copy and paste one of our activities as is. We just started this whole project 6 weeks ago so we were really trying things out and experimenting. We might have to rebuild those activities to fit this new Educational World."
15. "At some point, the Azan should play which would be the door to teaching Wudu, Salah, Islamic manners, etc."
16. "Again, try to put things together, draft a high level plan for when to introduce what, then give me more details about the first three scenes and what they teach. Looks like Recraft and Phaser are doing well. Eleven Labs is a work in progress as I mentioned. Will try to make it work for the voice of the other characters in shaa Allah."

With it he pasted a second reply of ChatGPT's ("First Adventure: The Broken Bridge"): the adventure as one continuous experience, the frog met as a character who leads into the maze, the first Arabic as picture, spoken word, first sound, letter (not joining, not the vowels, not the song), the sign جِسْر shown and read and not built, a list of Arabic stages, and a plan for more than one voice.

What Claude found in the build, for the next one:

- **The stray circle (4):** the circle on the right was the first drive's "touch here" ring (`hint()` in `world.js`, drawn 430 to the west of where the car left the gate), which had not been taken away; the one on the left was the true one, at the grove's gate. Both kinds go: he wants no circles on the ground.
- **The bridge's gap (12):** the broken span in the painting runs from about 1291 to 2156 across, and the five sections cover 1323 to 2098, so a sliver of water shows at each end until the whole bridge's picture is laid over them. The sections are to be cut again to fill the span exactly.
- **The truck that fades (11):** not confirmed; most likely the layer of palm leaves drawn over the vehicles south of the lane, which is every green pixel there and so also the plants beside the grove's path: the truck is wider than the path and passes under them. To be watched frame by frame before it is changed.

The plan Claude put to him that day (a roadmap of what is introduced when, and the first three scenes) is in the session's own record until he has answered it; what he agrees goes here.

### His answers to the plan, the same day, and the trial

1. "When you say the greeting, I presume you mean السلام عليكم and وعليكم السلام. We can teach the full version later. Those ones I want to record myself not the clone."
2. "The words أرنب أسد are widely taught as starting with alif, not hamza. In the script, I chose hamza to teach the sounds. We have to make a compromise. We can say, for the sake of these kinds of games where you are matching pictures to their names, alif with hamza. This is to be correct and consistent when we introduce the diacritics later and the alif as a pure letter of madd, and at the same time be consistent with general teaching."
3. "We don't have the full Azan. I think it would make sense and be reasonable to play the whole thing if we are going to have a Salah/Wudu section. We need that recording from somewhere. Can you find a free version online? We would NOT play the whole azan everytime a Masjid shows up."
4. "The rabbit won't be the guide for the whole game. Each scene can have its guide depending on what we are teaching."
5. "One letter at a sitting doesn't have to be a general rule. That is too long. You can make the similar letters be in one session like ب ت ث. I think this is reasonable."
6. "You can go ahead and try the rabbit as a guide for this game. I presume you will search for an appropriate voice on Eleven labs yourself, right? If you do, it must be one which is mine permanently (the notice period). Some voices are only mine for 2 years after the owner retracts them. I don't want to deal with this. Be very careful about this."
7. "If you are going to teach Wudu in this first session, سلمة has to make an appearance. Plan that early, before the Azan. Maybe he can come out of the car to greet the rabbit or something like that."

What followed, the same day (a trial only; nothing in `public/` changed):

- **The adhan (3):** the whole recording is already on the computer: `../adhan-raw/4/kuala-lumpur-klcc-dhuhr-adhan.mp3`, 3 minutes 6 seconds, the same "Azan Zhur Masjid KLCC" (Bryce Fegley, CC0, archive.org) whose first six seconds are `audio/adhan-1.mp3`. Nothing was fetched. Whether it runs clean from the first takbir to its last line is for his ear; when the whole of it goes in, the line on `المصادر` that says only its beginning was taken is to be changed.
- **A voice that stays his (6):** ElevenLabs' notice period is about voices that other users share in the Voice Library: when their owner takes one back it stays for the notice period (30 days to 2 years) or goes at once if it has none. A voice made with Voice Design lives in his own account ("the voices you've created are only accessible through your account") and cannot be published to the Voice Library, so no owner can take it back. So a character's voice is designed, never borrowed. Three previews for the rabbit were made with Voice Design (`eleven_ttv_v4`, Arabic; 103 of the month's 40,000 credits), for his ear; none is saved as a voice until he picks one. Copies, the description and the line sent: `../elevenlabs-raw/rabbit-voice/`.
- **The rabbit and سَلَمَة, a first look (6, 7):** two sheets in the painting's style (Recraft, 44 credits): the rabbit (four poses; Nano Banana Pro drew a pale eye-shaped patch on each face, which GPT Image 2.6 took out in an edit) and a boy for سَلَمَة (GPT Image 2.6: flat black hair, navy sweater, red scarf, dark grey trousers, a plain face, the look of the boy in the wudu and prayer pictures, so that those could carry on with him; a faint line where a mouth would be on two poses was painted out). One picture puts them on the painting by the garden gate: the car out of the gate, سَلَمَة out of the car with his right hand raised, the rabbit sitting up before him. They are side views, not yet painted from the place's own camera as the car is: that comes with the real sprites. Files and the script: `../recraft/world-raw/trial/`.
- **Agreed from his answers:** the greeting is السلام عليكم and وعليكم السلام, in his own recorded voice; the letter of أَرْنَب and أَسَد is called alif with hamza in picture games (Claude's draft of the words: «أَلِفٌ عَلَيْهَا هَمْزَةٌ», his to settle); a guide for each scene, by what it teaches, the rabbit for this one; letters that look alike may share a sitting (ب ت ث); the whole adhan only where wudu and the prayer are taught; سَلَمَة is seen early, before the adhan.

### His third message that day: the picks, and a new سَلَمَة

1. "Voice 1 for rabbit."
2. "Search for another Muazzin. Give me choices."
3. "I changed my mind. I want the rabbit to say السلام عليكم يا سلمة. Salama then responds وعليكم السلام ورحمة الله. I won't use my own voice since it will break the pattern."
4. "I want you to clone a voice for Salama. The rabbit was better then I expected. It was child like. I want another child like voice for Salama. The style for voice 1 for rabbit was good. Just make a change so it's recognizably different."
5. "The rabbit picture is fine."
6. "I want an overhaul of Salama's figure. I want it less western and more Islamic. No red scarf. Make me a couple models to choose from. One of them should show him carrying a bow and arrow. Hair longer and thicker than the current picture you showed me but overall even in length with no stray standing tufts. The whole hair doesn't have to be flat like the picture just no off tufts. You can show me one model with a kufi over his head just for me to see. I want him about 4-5 years old so a little older. I want him a modern character not a boy from the ancient Arabian desert, yet carrying the bow and arrow. If you have other ideas, tell me. Show me a few models."
7. "YOur words for alif with hamza are fine."

What followed (still a trial; nothing in `public/` changed):

- **The rabbit's voice is kept:** voice 1, saved in his ElevenLabs account as «الأرنب (أشدهما)», voice id `xUzZR06GDk6d1mxnYoI3`. The rabbit's picture is approved.
- **The greeting, settled:** the rabbit says «السَّلَامُ عَلَيْكُمْ يَا سَلَمَةُ» and سَلَمَة answers «وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ», each in his own generated voice, not the father's.
- **Alif with hamza:** «أَلِفٌ عَلَيْهَا هَمْزَةٌ», approved.
- **A voice for سَلَمَة:** three previews made with Voice Design (`../elevenlabs-raw/salama-voice/`), for his ear. ElevenLabs refused a first description that asked in so many words for the voice of a boy of five; their published rule is that children's and child-like voices cannot be shared in the Voice Library. The description it accepted asks for what the rabbit's did (a young man's light voice in a storybook style), softer and calmer so the two can be told apart.
- **Nine models of a new سَلَمَة** (Recraft, GPT Image 2.6, 36 credits; `../recraft/world-raw/trial/salama-models.jpg` and `salama-models-older.jpg`): 1 a white thobe with a quilted green vest and sneakers; 2 a sand qamis over olive trousers with sandals; 3 the first with a white kufi; 4 the second as an archer (the bow in his left hand, a quiver on his back, an arm guard); 5 the first with the bow slung on his back, a quiver at his hip and a satchel; 6 a teal hooded tunic over grey trousers, with the bow; 7 to 9 are 4 to 6 drawn a little older (taller, a smaller head). Hair thick and even, wavy in 1 to 3 and straight in 4 to 9. The model left a faint shadow or line where a nose and a mouth would be on faces seen from the front; every face was made plain by smoothing the skin inside it (`make-models.js`) and looked at large.
- **Other muezzins, to choose from** (nothing fetched; he listens at the links): al-Minshawi's adhan in three recordings (`archive.org/details/Athanlelmenshawy`, 3:53, at the Umayyad Mosque; `20241128_20241128_2109`, 2:33, said to be of 1955; `20230209_20230209_1744`, 3:09, "from the fifties") and Sheikh Muhammad Rif'at's Maghrib adhan (`hasan_20190421`, 3:53): no license, old enough to be public domain in Egypt, the footing of al-Minshawi's recitation already on the site; a visitor's recording at the Prophet's Mosque (Commons, CC BY 3.0, 3:06) and a visitor's video at the Grand Mosque of Makkah (Commons, CC BY 3.0, 3:17); Asim Javed's own Friday adhan (archive.org, CC0 from the muezzin, 3:39; already in `../adhan-raw/2/`); five adhans from Doha, one for each prayer (archive.org `adhan.recordings.from.doha.qatar`, a public-domain label from the uploader, origin not stated). Recordings of al-Surayhi and of Makkah's muezzins uploaded by others with a free label are not theirs to give.

### His fourth message that day: the hoopoe, model 6, the adhan

1. "The voice for Salama is clearly older. Redo."
2. "Also make me a voice for الهدهد. I will use the هدهد many times in this game in shaa Allah, as a friend and advisor for Salama. Make the sound a wiser calmer voice. I might use this voice to tell the stories. The هدهد can tell Salama stories. The stories have to be triggered by things in the game. For example, the name zamzam, Ismail or Hajar have to be somewhere in the game for the هدهد to come and tell the corresponding story of Ismail and Zamzam."
3. "Model 6 for the Salama but change the color of the trousers. Ok for this model to wear a kufi during Salah."
4. "I choose the Doha Maghrib Azan. Note the actual Azan ends at 2:19. After that it's a duaa. The transition between the Azan and the duaa is flowing water. Cut that out as well."
5. "I downloaded a very nice Azan and saved it in the folder adhan-raw from https://ar.assabile.com/. They say free to download but I couldn't find anything about using for an app. Can I use it? If yes, this is better than the Doha azan."

What followed (a trial still; nothing in `public/` changed):

- **سَلَمَة is model 6** (the teal hooded tunic, white sneakers, the bow and the quiver; the younger build of the two drawings), with a kufi at the prayer. The trousers' color is his to pick of three (`../recraft/world-raw/trial/salama-6-trousers.jpg`: A sand, B cream, C navy; D shows him at prayer with the kufi and no bow).
- **The hoopoe** (الْهُدْهُد) is to come back through the game as سَلَمَة's friend and advisor, and may tell the stories; a story is told when something in the world calls for it (a name such as زمزم, إسماعيل or هاجر met in the game). Three previews of a voice for him: `../elevenlabs-raw/hudhud-voice/`.
- **سَلَمَة's voice, a second round** (`../elevenlabs-raw/salama-voice/salama-voice-4..6.mp3`), asked lighter, higher and younger. A second wording sent with it was refused by ElevenLabs' safety filter, like the first round's first try: the service will not be asked for a small child's voice.
- **The Doha Maghrib adhan** was fetched at his word (`../adhan-raw/6-doha/`, archive.org `adhan.recordings.from.doha.qatar`, 3:18, about 100 kbps mono) and cut to the adhan alone, `doha-maghrib-adhan-only.mp3`, 2:18.4: the voice falls away at 2:18.2 to 2:18.4, the water runs from there to 2:20.2 and the du'a begins at 2:20.3 (read from the recording's loudness and its zero crossings by `find-end.js`). The cut has no fade; the game is to fade its last third of a second. Its "public domain" label is the uploader's, and an adhan followed by water and a du'a is how a broadcast packs it, so its footing is not clear.
- **The adhan he saved from assabile.com** (`../adhan-raw/أذان نور الدين حمزة المغربي المسجد اللأقصى.mp3`, 3:05, 16 kbps mono at 16 kHz): assabile has no terms, license or copyright page; it only says its files are for "listening and free download"; nothing grants a use in another site or app, and nothing says who owns the recordings. The muezzin is alive and has a site of his own, so the way to use it is his permission (and a better copy from him). Not legal advice.

### His fifth message that day: the cast is chosen

1. "Salama voice 6."
2. "For the hoopoe, voice number 3. And the site rules don't mean that even quoting the Quran has to be by me. Only pure recitations of the Quran have to me me or Al Minshawi. Our three stories all end in recitations of the Quran by Al Minshawi. Those stay by Al Minshawi. The other pages of the three stories can be by the cloned voice."
3. "Salama in the sand trousers, A."
4. "Can I record the Azan I want with my phone and use it, similar to how people record the Makkan Azan?"

So the cast, all his picks:

- **سَلَمَة:** model 6 with the sand trousers (teal hooded tunic, white sneakers, thick even black hair, the bow and a quiver; a white kufi at the prayer; a plain face). Voice «سلمة (أشدهما)», `Lz70tLOQfn7NpDceKwDj`.
- **The rabbit**, the guide of the first adventure: the trial's picture. Voice «الأرنب (أشدهما)», `xUzZR06GDk6d1mxnYoI3`.
- **The hoopoe**, his friend and advisor through the game, who may tell the stories. Voice «الهدهد (أشدهما)», `KY05w4L8Uxcb1EpnzFy8`. A first look was painted (`../recraft/world-raw/trial/hudhud-look.jpg`, 12 credits; a faint feather contour where an eye would be was blurred away), not yet seen by him.
- **The Quran and generated voices, as he put it:** only a recitation of the Quran must be his voice or al-Minshawi's; narration that quotes the Quran's words may be generated. (Of the three stories, Ibrahim and Adam end on an ayah page recited by al-Minshawi; Zamzam has none today.)
- **Recording an adhan himself (4), Claude's answer, not legal advice:** a recording he makes himself of a live adhan is his own recording, which is all the visitors' recordings at Makkah, Madinah and Kuala Lumpur are; the one thing left is the muezzin's own say over his voice, so asking him is the right and safe way, and easy at a masjid he knows. Recording a recording (a file or a broadcast played back and caught with the phone) makes nothing his: it stays the first recording's. The adhan he likes, from al-Aqsa, could only be had that way by being there, or by the muezzin's leave.

## 9. The first adventure, built for his review (2026-12-17 and 18)

His word to build, in his words:

1. "I want the hoopoe to only come for words of wisdom, reminders, etc. Not to narrate everything in the story. You can use my voice أبو موسى المصري for the general narration. Salama can just say Bismillah himself. The Hudhud only gets introduced when we are telling a story with a moral like the prophets' stories or giving advice, words of wisdom, Islamic teachings, etc."
2. "Agree with the rabbit naming the letter name inside his own sentence."
3. "Agree to costs."
4. "Go ahead and build something for me to review. I want to have that first scene until the broken bridge is fixed eventually deployed this session for me to review."
5. "I don't know if you meant to build the Azan and wudu piece in this round. I would have to review the pictures, script, etc."
6. "If you will show pictures of the farmer and the carpenter, show them in an Islamic beard."
7. "Perhaps to start the story off, Salama's mother sends him off. I think it will be needed to show his parents to eventually teach بر الوالدين concepts. Let's not show the mother or father in the opening scene. Just her voice. You have to generate that voice. Can you do that from my voice? Mother in her 30s. The mother and father will also be giving words of wisdom and teaching, relating stories at some point, not just the hoopoe."

So this round is the adventure from the garden gate to the mended bridge, with no adhan and no wudu (those wait for his review of their pictures and script), and no hoopoe (nothing in it is a word of wisdom yet). Who speaks: the mother, heard and not seen (a designed woman's voice; a clone of his own voice stays a man's); سَلَمَة and the rabbit in their own voices; the narrator in his cloned voice «أبو موسى المصري» (`6b2Hpz5MByxRUKSlU4YB`, `eleven_v4`, the pausal text); numbers and single words in his own recordings. The carpenter is drawn with a full beard and a plain face; the farmer stays in his truck.

The script as built (every line a draft for his review; M the mother, S سَلَمَة, R the rabbit, N the narrator):

- At home, سَلَمَة standing by his car: M «فِي أَمَانِ اللَّهِ يَا سَلَمَةُ. لَا تَتَأَخَّرْ يَا بُنَيَّ! وَلَا تَنْسَ دُعَاءَ الرُّكُوبِ. بَارَكَ اللَّهُ فِيكَ.» · S «إِنْ شَاءَ اللَّهُ يَا أُمِّي. بِسْمِ اللَّهِ!» He gets in, and the car rolls out of the gate.
- The rabbit comes along the wall and stops before the car; سَلَمَة steps out: R «السَّلَامُ عَلَيْكُمْ يَا سَلَمَةُ!» · S «وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللَّهِ.» (his right hand raised) · R «أَنَا أَرْنَبٌ، وَاسْمِي يَبْدَأُ بِأَلِفٍ عَلَيْهَا هَمْزَةٌ.» (a card shows أ, and under it أَرْنَب with that letter lit) · R «هَيَّا يَا سَلَمَةُ، اِتْبَعْنِي!» (this is also the line at the top while he follows, a button that says it again).
- On the way: the frog crosses the lane in front of the car, which stops for it, then R «هَلْ تَسْمَعُ نَقِيقَ الضِّفْدَعِ؟»
- At the river: the picture looks at the ducks, which flap and quack: R «اُنْظُرْ! الْبَطُّ يَسْبَحُ فِي النَّهْرِ.» (first left to the chance of the ducks being in sight while he drove; from the lane they seldom are, and on a phone never, so it became the story's first moment) · then the bridge: S «اُنْظُرْ! الْجِسْرُ مَكْسُورٌ!» · N «فِي اللَّيْلِ هَبَّتْ عَاصِفَةٌ شَدِيدَةٌ.» · N «وَفِي الصَّبَاحِ كَانَ الْجِسْرُ مَكْسُورًا.» · N «شَاحِنَةُ الْفَلَّاحِ لَا تَسْتَطِيعُ الْعُبُورَ.» · S «هَيَّا نُصْلِحِ الْجِسْرَ!» · R «أَنَا أَعْرِفُ مَنْ يُصْلِحُهُ: النَّجَّارُ. اِتْبَعْنِي!»
- At the grove's mouth: R «النَّجَّارُ فِي آخِرِ هَذَا الْبُسْتَانِ. هَيَّا نَبْحَثْ عَنِ الطَّرِيقِ.» (and these words are the maze's line) · at a dead end R «لَيْسَ مِنْ هُنَا يَا سَلَمَةُ، اِرْجِعْ.» · in the yard R «وَصَلْنَا! هَذِهِ وَرْشَةُ النَّجَّارِ.»
- In the yard, سَلَمَة out of the car: S «السَّلَامُ عَلَيْكُمْ يَا عَمِّي!» · N «قَالَ النَّجَّارُ: وَعَلَيْكُمُ السَّلَامُ. سَأُصْلِحُ الْجِسْرَ، إِنْ شَاءَ اللَّهُ.» (the carpenter's hand raised) · the carpenter gets into his truck · R «هَيَّا يَا سَلَمَةُ، اِتْبَعْنِي!»
- At the bridge again: N «ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا.» (the line at the top while he builds; each section counted in the father's own recorded voice) · the carpenter carries the sign and sets it up: N «كَتَبَ النَّجَّارُ عَلَى اللَّوْحَةِ: جِسْرٌ.» (the word shown large; read to him, not built) · the farmer's truck crosses: N «عَبَرَتِ الشَّاحِنَةُ الْجِسْرَ.» · سَلَمَة out by his car: S «الْحَمْدُ لِلَّهِ! عَادَ الْجِسْرُ كَمَا كَانَ.» · R «مَا شَاءَ اللَّهُ! أَحْسَنْتَ يَا سَلَمَةُ.»

Twenty-four clips in all (`public/audio/world-*.wav`; texts, voices and ElevenLabs sessions in `elevenlabs-raw/world-1/sessions.json`), about 520 ElevenLabs credits. Checked in the dictionaries: عَبَرَ يَعْبُرُ and هَبَّتْ تَهُبُّ (section 6, for the demo), and for this round يَسْبَحُ فِي النَّهْرِ: «سَبَحَ يَسْبَحُ بِالْفَتْحِ فِيهِمَا», مختار الصحاح ([ص ١٤٠](https://shamela.ws/book/23193/1533)), and «سَبَحَ بِالنَّهْرِ، وَفِيهِ، كَمَنَعَ», تاج العروس ([٦/ ٤٤٣](https://shamela.ws/book/7030/3222)). The other verbs are common ones whose vowels are not in doubt (يَبْدَأُ، تَسْمَعُ، أَعْرِفُ، اِرْجِعْ، اِتْبَعْنِي، ضَعْ); وَرْشَة and بُسْتَان (for the palm grove) are modern usage, his to change.

What each of his sixteen points became (section 8), and what the build left:

- Rings, arrows and the lines that said to touch a creature are gone; the rabbit leads (he keeps ahead, waits standing up, comes back and calls when he is not followed, goes round a car that stands on his way); a drawn hand shows the first touch. The masjid's name is no longer said.
- The maze is entered through talk and a camera that goes into the grove; its frame opens out of the grove's mouth in the grove's colors (green walls on sand), the carpenter himself at its end in place of a square picture of his yard; the rabbit speaks inside it at a dead end. The maze itself is the site's, as before: the activities "dressed in the world's look" are still to come.
- The first Arabic is the letter the rabbit's name begins with, shown and said, with no question asked. The sign's word is read, not built.
- The truck "fainting in and out": it was the palms' leaves over the lane and the grove's path. Cars, trucks, سَلَمَة and the carpenter are now seen through the leaves (drawn again over them, a little faint).
- The five sections were recut to the broken bridge's own gap, which was wider than the first five by a sliver at each end.
- Not built, as he said: the adhan and wudu (his review of pictures and script first), the hoopoe (nothing here is a word of wisdom), سَلَمَة's father.
- Not done: the steps are still code, not data (the next job, with the second place); the opening runs about 35 seconds before the car is his, which may be long for a first touch; no real tablet has run it and nobody has heard it.
