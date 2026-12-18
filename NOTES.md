# Project notes

Everything someone needs to continue Glimmer Trail without any history. Keep this file up to date when you add a file or a convention.

## Principles
- Free, private, offline-capable. No accounts, ads, analytics or links out.
- Stars reward effort, never speed. Wrong answers must not advance a game.
- Small, safe changes. One pull request at a time. `main` is the source of truth.
- Plain JavaScript, HTML and CSS. No build step, no dependencies.

## Files
Everything lives in the repo root. Scripts are plain `<script>` files loaded by `index.html`, most wrapped in an `(function(){ "use strict"; ... })();` so names do not leak.

| File | What it does |
|---|---|
| `index.html` | Page shell, loads every script and `styles.css`, link-preview tags |
| `styles.css` | All styles |
| `data.js` | Content: bands, regions, quests, scenarios, stories text, game data (`GT.*`) |
| `app.js` | Core app: state and saving, routing, map, quest runtime, completion, Play, Journal, Garden, Grown-ups base |
| `aijson.js` | Reads what a local model sends back: `GTAIJson.parse(text)` (code fences, text before the JSON) and `GTAIJson.list(raw, hints, itemKeys)` (any wrapper key, one item on its own, a bare list). Used by the Idea Workshop and Make a Story in `app.js`, `aiitems.js` and `pathbuilder.js`. Loaded before `app.js` |
| `gufix.js` | Grown-ups repair: if a section is added after `grownups.js` made the tabs and lands inside another panel's title bar, it is moved out into its own folded section. Does nothing when the page is in order |
| `gupolish.js` | Grown-ups tidy-ups run after the page is built (debounced `GTGuPolish.CFG.WAIT`): ties labels to boxes and names the switches and text-size buttons, puts Activity first on Progress, folds Make a Story, renames repeated headings, adds an About line, and keeps a session-only safety copy before a backup import (`glimmerTrail.v1.beforeImport` in sessionStorage) with an Undo button. Saves nothing else |
| `pillsheets.js` | Makes the stars and glow-days pills in the top bar open sheets (`GTPillSheets.open("stars"|"glow")`). Reads `d.stars`, `d.spent`, `d.sb` (Star Balance), `d.rw` (sparkle streak), `d.daily`, `d.glow` and `d.visits`; saves nothing. The prize-chest button goes to the map and presses `#rw-open` from `rewards.js` |
| `platformer.js` | Adventure levels preview (see ADVENTURE_PLAN.md): a canvas side-scroller with tap to walk, jump button and swipe, the explorer's drawn pet as a DOM element over the canvas, a generated test level sized by `difficulty.js`, calm lotus rings, a lantern station, and a Grown-ups, Settings card to try it. Not hooked to the map yet. All names start `pf-`. Saves nothing |
| `petwalk.js` | The pet walk: ideas for each time of day (`IDEAS`), the walk level (flat path, glowing spots, home), the panel steps, the light and sky for the time of day, the map Walk button and the Grown-ups card. Uses the adventure engine through `GTPlatformer.bridge`. Saves `d.walk`; notes go to the Inner Garden journal |
| `beatfix.js` | Styles for Tap the Beat feedback written in `app.js` (`RUN.beat`): green `ok` and orange `miss` dots in `.beatdots`, the `win` pop, and the `bt-auto` timer line on the Next button (`--auto` is its duration). The auto-advance follows `settings.autoNext` and waits for read-aloud |
| `games.js`, `games2.js` | Game Room games (Word Builder, Freeze Fireflies, Glim's Trail, Letter Blast, Story Order, Garden Math, Rule Switch Sort, Mirror Match, Counting Trail) |
| `playlab.js` | Play tab tiles and extra games |
| `codetrail.js` | Code Trail (20 levels) and the Code Lab |
| `arena.js` | Glow Arena (snake-style arena game) |
| `pet.js` | Pet, store items, meters, `window.GTPet` |
| `petworld.js`, `petbuddy.js` | Pet on the map and as a companion during quests |
| `pethouse.js` | Pet House rooms, Closet, Shop button, outside areas, `window.GTRooms` |
| `phkeys.js` | Keyboard for the Pet House: hold arrows or A and D to walk, Space hops, Enter or E uses the glowing thing, Shift with arrows changes room. Uses `GTRooms` (walking, camera, place). Class prefix `pk-` |
| `dollhouse.js` | Dollhouse: animated SVG cutaway of the Pet House (Rooms button, `window.GTDollhouse`). Room list `ROOMS` holds each room's place, index and spot; tapping one calls `GTRooms.switchPlace` and `GTRooms.walkTo`. Add a room by adding a `ROOMS` entry and an art function |
| `activity.js`, `rewards.js` | Activity log, daily prize chest |
| `checkin.js` | Check-in and Weekly Treasure: a daily "Check in for Glim's gift" button inside the Today's Trail card (inserted above `.dslots`), a Mon-Sun week row, and a Weekly Treasure after 6 of 7 check-ins. Separate from the sparkle streak in `rewards.js`. Saves `d.ci`. Test days with `GTCheckin.at("2026-12-14")` |
| `starbalance.js` | Star Balance: after the 6th lantern each day new lanterns pay 1 star instead of 3 (Today's Trail lanterns always pay 3), a Star Meter (stars today) and a Glow Jar (60 stars of any kind, spending never empties it) on Today's Trail with a free gift when full. Wraps `GTLog.add` for `quest_done`, so `app.js` is untouched. Saves `d.sb` |
| `aiitems.js` | Pet Store Workshop (optional local AI) |
| `mapdata.js`, `worldmap.js`, `mapfit.js` | Lantern layout, world map, fit-to-screen |
| `lanterns.js` | Daily Lanterns: after the Firefly Festival the lanterns rest each night and relight as quests are finished; counts "glowing today", dim unlit lanterns, Grand Glow bonus and titles. Only repaints the map after `worldmap.js` and records `d.glow`; wraps `GTLog.add` to see `quest_done`. Test days with `GTLanterns.at("2026-12-20")` |
| `grownups.js` | Grown-ups tabs |
| `season.js` | Seasons: celebration calendar, countdown pill, themes, falling snow (`window.GTSeason`). Test a day with `?date=2026-12-25` |
| `seasonhouse.js` | Seasonal Pet House: winter yard, tree, presents, menorah, kinara, New Year. Hooks into `pethouse.js` (`areas`, `built`, `act`). Presents saved in `d.seasonal` |
| `petbrain.js` | Free Pet (experimental, off by default): feelings, tag-based world read from the Pet House props, fallback brain plus optional Ollama choice (validated JSON). Cosmetic only, never changes meters or stars. Saved in `d.pet.brain`. `window.GTPetBrain` |
| `petart.js` | Pet Art: drawn, animated SVG pets (Fox, Panda, Unicorn so far; others keep the emoji). Swaps the emoji inside `.ph-body` for a picture, keeps the emoji as hidden text for other code (`GTPetSVG`). Faces follow the `ph-eat`, `ph-love`, `ph-sleep`, `ph-wash` classes and the pet's needs. Switch: `settings.petArt` |
| `phscene.js` | Pet House scene controls and small-screen fit: hides the big Feed/Play/Wash/Nap row (the snack and toy choices open as a cartoon pop-up inside the room), a need bubble over the pet, tappable meters, and a one-line top bar under 420px. Every action clicks the Pet House's own dock buttons. Remove its script tag to undo |
| `phstory.js` | Pet Stories: tapping the Stories book in the Playroom walks the pet over and opens a small picture book in the room (six four-page stories with a question at the end, Read Aloud, +1 star for the first story each day). Intercepts the click in the capture phase so the old one-line Stories tap is skipped; pauses the free pet while open. Saves `d.pstory`. Remove its script tag to undo |
| `petchar.js` | Pet Character: a personality sheet for each pet (traits, favorite snack and place, special move, one gentle worry), drifting personality bars (capped at 20), quirk animations, a daily Pet Diary and morning hello, two friendship ladders (Friendship and Understanding), the worry-and-comfort moment, a 📔 button on the Pet House scene and a read-only Grown-ups card. Wraps `GTLog.add`, listens to Pet House clicks in the capture phase, seeds `brain.prefs` once for the Free pet. Saves `d.pc`. Test days with `GTPetChar.at("2026-12-20")`. Remove its script tag to undo |
| `phkitchen.js` | Kitchen and Washroom makeover: new backdrops and drawn furniture (fridge, counter with bowl, blender, stove, recipe board; tub, sink, tall mirror, toothbrush shelf), and step-by-step activities (Pancake batter, Fruit smoothie, Veggie soup, Sandwich, Wash your hands, Brush your teeth) in a card above the pet, with a Recipe Book of real recipes unlocked by playing. Restyles the existing Snacks, Mix, Soap, Bath and Mirror props in place (names, order and the bath trip x of .3 are unchanged) and adds Blender, Stove, Recipes and Teeth. Intercepts those clicks in the capture phase. Saves `d.kc`. Remove its script tag to undo |
| `phlayout.js` | Wall Line: stands the floor props of every Pet House room (Playroom, Home, Kitchen, Washroom, Yard, Park, Pond) on one line in front of the back wall, worked out from each room's drawn picture (400 x 300, slice) so it holds at any size. Floating and hanging props keep their own height; presents sit slightly lower; the Playroom bed's shift is passed to the sleeping pet as `--kc-bedshift`. Only changes each prop's inline `bottom`. Version 2 measures the drawn furniture by its real bottom (not the label box) so it stands on the seam, removes the empty space under emoji props, and sizes drawn furniture to the wall scale. Tune with `GTWallLine.KN.LINE_U.kitchen=210; GTWallLine.apply()` |
| `phcompact.js` | Compact Menus: CSS only. Makes the in-scene menus (kitchen and washroom cards, Recipe Book, story book, snack and toy pop-up, Stop playing, pet card) smaller with auto-fit tile rows. Selectors start with `#ph-room`, `#ph-wrap` or `#overlay` so they win over the earlier files without `!important`. Scale everything with `--cp` (default 1) |
| `naptrip.js` | Nap Trip: the Nap button walks the pet to the Playroom bed first (uses `GTRooms.state`, `walkTo`, `switchPlace` and the Bed prop at area 0, prop 2), and blocks walking while the pet has the `ph-sleep` class |
| `propaim.js` | Reads where a Pet House prop is drawn right now: `GTProps.center("Nap")` and `GTProps.center("Bath")` give the spot in room widths (the unit the pet walks in), from the screen; falls back to the last good reading. `naptrip.js` and `washtrip.js` use it, so moving furniture no longer breaks the trips. Reads only; saves nothing |
| `bathbed.js` | Looks only. While the pet is washed at the tub it sits in the tub (the stage's `translate` is set inline, a front wall of the tub with foam is drawn over it in `#ph-room`, z-index 2 above the stage, and follows the tub). While it sleeps near the bed it is lifted onto the bed (inline `translate`, `rotate:0`), independent of `naptrip.js`'s `.pm-onbed`. Knobs in `GTBathBed.BB` |
| `bathtime.js` | Bath Time activity. Intercepts the allowed Wash press when the pet is at the tub (document capture listener, loaded before `bathbed.js`), opens a `.bth-card` popup in `#ph-room` just above the pet (classes all start `bth-`, style sheet id `bth-css`, key styles also inline; `bt-` names clashed with another file), runs 5 steps, then presses the original Wash for the real effects (`GTBathTime.BT` knobs). A window-level capture listener makes the dock and meter buttons wait during the bath. Starts, and if lost restores, the in-tub look with `GTBathBed.startBath/endBath`. Saves nothing |
| `washtrip.js` | Wash Trip: the Wash button walks the pet to the washroom bathtub first (uses `GTRooms.state`, `walkTo`, `switchPlace` and the Bath prop at area 3). Capture-phase click on the dock's Wash button; lets it through when the pet is at the tub |
| `petvoice.js` | Pet vocabulary by time of day, season and celebration (`GTVoice.line`). `pet.js` and `pethouse.js` call it and fall back to their own lines |
| `snowday.js` | Snow Day: snowman and snow fort activities (Play tab tile in winter, `window.GTSnow`). Counts saved in `d.snow` |
| `trace.js` | Trace & Write: trace A-Z and 0-9 (Play tab tile for Seedlings and Sprouts, `window.GTTrace`). Letter shapes are SVG paths in `GL`; progress saved in `d.trace` |
| `cube.js` | Puzzle Cube: 3D 2x2 and 3x3 cube (Game Room tile, `window.GTCube`). Stickers have a position and a facing; a move turns the stickers of one layer. Counts saved in `d.cube` |
| `storymaker.js` | Story Maker: page count, reading level and sentence length for "Make a story" (hooked from `makeAIStory` in `app.js`, `window.GTStory`). Checks page count and page length, retries once, drops unsuitable stories. Choices in `settings.story` |
| `lessons.js` | The Lessons tab: learning paths made of lessons (steps). `GTLessons.addStep/addPath` lets other files add lessons and paths. Has a no-AI "Just for me" fallback path. Saves d.lessons. Quest lessons opened from a path keep the path bar, are seen as finished when `d.done[id].count` goes up (so replays count), show the Lesson complete popup (`GTLessons._cfg.questGap`, `questSecs`) and send their Back, Leave and Back to my path buttons to the path (capture-phase click handler in `lessons.js`) |
| `kidtext.js` | Kid Words: `GT.KID[questId] = {s, p, e}`, one short line per age band that finishes "You practiced ...". `app.js` (`kidSkill`) uses it on the Lantern lit page and in its read-aloud, and `lessons.js` (`whyOf`) under each lesson on a path; both fall back to `q.skill` from `data.js`. Also adds a folded "Lesson skills and ideas for home" panel at the top of Grown-ups, Progress, with the full `skill` and `home` text. Add a line here when you add a quest |
| `whychains.js` | Why Trails: replaces `GT.CHAINS` from `data.js` with 13 trails for the Ask Why quest. Each is `{id, e, title, bands, start, steps:[{opts:[{q,a},{q,a}]} x3]}`; `bands` (letters s, p, e) limits which ages are offered the trail (`app.js` filters on it; trails from the AI workshop have no `bands` and use their own `band`). Seedlings do only the first two steps, so keep those answers short. Write each question so it follows from either answer before it, and each answer so it stands alone |
| `morecontent.js` | More Lesson Content: adds to the lists in `data.js` (`KIND_SCEN`, `MISSIONS`, `TEACH_SEQ`, `FEEL_WORDS`, `SCENARIOS`, `THANK_PROMPTS`, `THANK_CHIPS`, `WONDER_CARDS`, `WONDER_TOPICS`) in the same shape, and fixes three entries (washing hands gets a scrub step, Proud gets a medal, "my family" gets a house). A new feeling word needs scenarios whose `ok` list uses it and `bands` letters that match, or it never shows. Seedling Kind Heart texts must stay short |
| `moresenses.js` | Adds a taste sense and more choices to `GT.SENSES`, and `GT.WONDER_IDEAS` (24 questions of 5 or more words, so Next enables at once). `app.js` `RUN.notice` picks 3 (Seedlings), 3 plus mind (Sprouts) or 4 plus mind (Explorers) of the senses at random and shows 5 choices each; `RUN.wonder` (Explorers) shows 4 ideas |
| `clocks.js` | Shared analog and digital clock drawing and wording (`window.GTClock`: svg, digital, words, rnd). Hands: short red = hour, long blue = minutes |
| `timematch.js` | Time Match (Game Room tile, `window.GTTimeMatch`): match clocks to times or words, five levels. Registers the Time Teller path with `GTLessons`. Saves d.time |
| `minilessons.js` | Mini Lessons: a small engine for short lessons (pick, sort into two groups, put steps in order; `GTMini.add({id,title,e,why,dom,cards})`) and the Kitchen Helper and Healthy Habits paths made from 12 of them. Cards say which ages they are for with `b` (letters s, p, e). In a pick card the first answer in `o` is the right one (they are shuffled when shown). Sort items are `[emoji, name, group 0 or 1, optional reason]`. Saves only `d.minis` |
| `minipaths2.js` | Data only: 15 more Mini Lessons (ids `nm_` numbers, `sc_` science) and the Number Fun and Little Scientists paths. Adds them with `GTMini.add` and `GTLessons.addStep/addPath` (waits for both to exist). Progress is in `d.minis` like the other Mini Lessons |
| `innergarden.js` | The Inner Garden (ages 9+): fifteen lessons with Lumen and Querel, a card player (conversation, pick, sort, order, explore, reflect, seed), the garden screen and private journal, and the Grown-ups progress card. Registers with `GTLessons`. See `INNER_GARDEN.md` |
| `wordbank.js` | The words the word games use, by band and length (s3, s4, p4, p5, e5, e6), entries like `word` or `word|emoji`. `GTWords.list/daily/add`. Many Sprout words come from the Dolch and Fry school lists |
| `worddetective.js` | Word Detective: Wordle-style game (Game Room entry via `window.GTGames`, own screen via `GTWordDetective.open('practice'|'daily')`, Word Detective path in Lessons). Saves `d.wd`. Levels via `a.SK` |
| `rescue.js` | Word Rescue: hangman as a rescue (right letters bring a helicopter, wrong letters raise the water; never a loss). Game Room entry via `window.GTGames`, own screen `GTRescue.open()`, Word Rescue lessons in the Word Games path. Saves `d.rescue`. Uses `wordbank.js` |
| `crossword.js` | Picture Crossword: a fresh small crossword per game, made from the picture words in `wordbank.js` (`GTCrossword.make`). Game Room entry via `window.GTGames`, own screen `GTCrossword.open()`, two lessons in the Word Games path. Saves `d.crossword` |
| `pathbuilder.js` | Learning Path Workshop in Grown-ups, Create: build paths for the Lessons tab by AI suggestion (local Ollama, picks lesson ids only), a built-in no-AI helper, or by hand. Saved in `settings.lessonPaths`; registered with `GTLessons.addPath` |
| `glim.js`, `glimguide.js` | Glim companion and guided tours |
| `jukebox.js`, `song.js`, `audio.js` | Music box, Song Studio, sounds (`window.GTAudio`) |
| `readchoices.js` | Reads situations and answers aloud, one at a time |
| `sw.js` | Service worker. Caches the files in `CORE` |
| `manifest.json`, `icon*.png`, `apple-touch-icon.png`, `og-image.png`, `icon.svg` | App and link-preview icons |
| `map_bg.png` | Optional map picture |
| `CHANGELOG.md`, `ROADMAP.md`, `README.md`, `NOTES.md` | Docs |
| `DEV_GUIDE.md` | Developer guide: the knob table (numbers you can change and whether you can try them live in the console), a console cookbook, how to add things, and troubleshooting. Update its knob table whenever you add a tunable number |

If a file in this table is missing from the repo or not listed here, trust the repo and fix the table.

## How the pieces talk
- `window.GT_API` is the bridge other scripts use: `D()` (current explorer's data), `save()`, `esc()`, `band()`, `prof()`, `go(view)`, `chrome()`, `confetti()`, `S()` (settings).
- Other globals: `window.GTPet` (pet), `window.GTAudio` (sounds), `window.GTLog` (activity log), `window.GTRooms` (Pet House), `window.GTCode` (Code Trail).
- `GT` holds content data from `data.js`.
- Age bands are `s` (Seedlings 3-5), `p` (Sprouts 6-8), `e` (Explorers 9+). `T({s,p,e})` picks text by band.
- Read aloud: `readOn()` is true when the setting is On, or Auto and the band is Seedlings. `speak(text)` reads text.
- Scripts that add to a screen usually watch `#view` with a `MutationObserver` and decorate after the screen renders.

## Where data is saved
- Browser `localStorage`, key `glimmerTrail.v1`. Per explorer: stars, done quests, skill levels, pet, journal, doodles, treasures and more.
- Code Trail: `d.code.stars[level]`, `d.code.lab` (Code Lab unlocked), `d.code.labd` (Lab board and program), `d.code.finale`.
- Backups are the Export and Import buttons in Grown-ups. Never rename saved keys without a migration.

## Making a change
1. `git checkout main && git pull origin main`, then check `git log --oneline -3` shows the PR you just merged.
2. Make a branch with a new name. Never reuse a branch name: `git branch -a` first, delete old ones.
3. Change the smallest thing that works. Bump the cache name in `sw.js` (for example `glimmer-trail-v3.45` to `v3.46`) whenever a cached file changes.
4. Add a line under `## Unreleased` in `CHANGELOG.md`.
5. Push, open a PR, check it says "No conflicts", merge, then `git pull origin main` and delete the branch.
6. Do not start the next change until the previous PR is merged. Patches that touch `sw.js`, `CHANGELOG.md` or the end of `styles.css` will conflict if they overlap.

Patches have been delivered as Python scripts that edit files by matching exact text ("anchors") and stop without changing anything if an anchor is missing or found more than once. Keep that habit.

## Testing
- Serve locally: `python -m http.server 8000`, open on desktop and on a phone on the same network.
- Hard-refresh after a change: the service worker serves cached files.
- Check the browser console for errors on every screen you touched.
- A game must not advance on a wrong answer. Test the wrong path, not only the right one.
- Test on a small phone width (about 360 px) and a wide desktop.

## Pitfalls we have already hit
- Reusing a branch name makes `apply.sh` stop ("a branch named ... already exists").
- Starting a PR from an old `main` gives merge conflicts in `sw.js`, `CHANGELOG.md` and `styles.css`. Always pull first.
- A script check with `node --check` needs a file ending in `.js`.
- Style changes made by script in a loop (map pet position) can retrigger themselves and freeze a screen. Guard against loops.
- Rhythm and timing checks must compare against the real pattern, not the player's own average.
- Overlays that need to float and dim the screen are styled by id (for example `#ct-finale`). Reuse the id.
- Auto read-aloud is on only for Seedlings. If a child above that is not hearing results, set Read aloud to On.

## Optional local AI (Ollama)
- Grown-ups, Create tab: set the address (default `http://localhost:11434`), connect, pick a model.
- Serve the site over a local web server and allow its origin with `OLLAMA_ORIGINS`.
- Generated items are validated and shown to a grown-up first. Nothing goes to a child unreviewed.
- Without a hosted AI, a small local model is enough to draft and to help continue the project.

## Ideas parked
See `ROADMAP.md`.

## Class name prefixes (read before adding CSS)

The Pet House builds its wall and floor classes from item ids: `pw-sky`, `pw-sun`, `pw-pink`, `pw-meadow`, `pw-night` and `pf-wood`, `pf-grass`, `pf-rug`, `pf-cloud`. A new rule like `.pw-sky{...}` therefore restyles the whole Pet House room. Never start a new class with `pw-` (use `pwk-` for the pet walk) and never reuse those wall or floor names.

Prefixes in use: `ph-` Pet House, `pm-` rooms, `pc-` pet card, `kc-` kitchen cards, `pb-` story book, `ps-` pill sheets, `pf-` adventure levels, `pwk-` pet walk, `ig-` Inner Garden, `aw-` Adventure Workshop, `pk-` Pet House keys. Check a new prefix with a search before using it.

