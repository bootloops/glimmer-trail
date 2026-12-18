# Glimmer Trail developer guide

A quick, copy-paste guide to changing numbers, trying things live in the browser console, and making safe edits. For what each file does, see `NOTES.md`. For ideas, see `ROADMAP.md`.

Everything here was checked against the code on 2026-12-12. If a row is out of date, fix it in the same change that made it out of date.

## 1. Quick start

```bash
cd glimmer-trail
python -m http.server 8000      # then open http://127.0.0.1:8000/
```

- Open DevTools, then Application, then Service workers. While you are editing files by hand, tick **Update on reload** (or **Bypass for network**). The app caches its files for offline use, so without this your hand edits can be hidden by the cached copy.
- After a change you want to keep, bump the cache name in `sw.js` (for example `glimmer-trail-v3.70` to `v3.71`). Every patch we ship does this.
- Hard-refresh, then check the Console for red errors on every screen you touched.
- Test on a phone-width window (about 360 px) and a wide desktop.

If a change still will not show, reset the offline cache from the console:

```js
navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister()));caches.keys().then(k=>k.forEach(n=>caches.delete(n)))
```

Then reload twice.

## 2. Try it live, then keep it

Console changes are **not saved** and vanish on reload. They are for finding a good number. Once you like it, edit the file (section 3) and bump the cache.

**Size, lift and tilt of the sleeping pet and bed** (CSS variables, they update instantly):

```js
document.documentElement.style.setProperty("--bed-scale","3")
document.documentElement.style.setProperty("--bed-lift","-36px")
document.documentElement.style.setProperty("--bed-tilt","-72deg")
```

**Lesson card timing** (seconds before it moves on by itself, and the pause before it shows):

```js
GTLessons._cfg.secs=2;GTLessons._cfg.gap=300
```

**Settings** (these are saved, because they live in the saved data):

```js
GT_API.S().settings.autoNext=false;GT_API.save()
GT_API.S().settings.petArt=false;GT_API.save()
GT_API.S().settings.showAllGames=true;GT_API.save()
```

`autoNext` is "move on by itself" (lessons, tracing, Pattern Lab). `petArt` switches the drawn pets back to emoji. Reopen the screen after changing a setting.

## 3. The knob table

"Live" means you can try it in the console first. Otherwise edit the file, bump the cache, reload.

| What | File and name | Now | Live? |
|---|---|---|---|
| Bed size | `styles.css` `--bed-scale` | 2.4 | yes |
| How high the sleeping pet sits | `styles.css` `--bed-lift` | -32px | yes |
| How far the sleeping pet rolls over | `styles.css` `--bed-tilt` | -72deg | yes |
| Stars for tracing: new character, finished section, name, how many names | `trace.js` `STAR` | 1, 1, 1, 5 | no |
| Bonus for the whole alphabet and for 0 to 20 | `trace.js` `SECT` (`bonus:2`) | 2 | no |
| Trace auto-advance pause | `trace.js` `scheduleAuto`: `(b==="s"?3200:2400)` plus 1800 or 600 | 2.4 s, 3.2 s for Seedlings | no |
| Trace sections that flow into each other | `trace.js` `CHAIN` | 0-9, then 10-20, then tens | no |
| Pattern Lab stars: per puzzle, per day, level-up | `playlab.js` `LAB` | 1, 10, 1 | no |
| Pattern Lab auto-next pause | `playlab.js`, the `schedule(go,stay,3200+...)` call | 3.2 s | no |
| Lesson card countdown and pause | `lessons.js` `CFG` | 5 s, 900 ms | yes |
| How often lessons check for "done" | `lessons.js`, `setInterval(watch,700)` | 700 ms | no |
| Time Match boards per lesson | `timematch.js`, `need=2` | 2 | no |
| Mini Lessons: stars for the first finish of each lesson | `minilessons.js` `finish`, `d.stars+1` | 1 | no |
| Mini Lessons: pause before Next moves on by itself (Seedlings, others), extra for a long explanation, pause between sorted items | `minilessons.js` `CFG` (`autoS`, `autoO`, `longExtra`, `sortGap`) | 3600, 2800, 1200, 700 ms | `GTMini.cfg.autoO=1500` |
| Tap the Beat: pause before Next moves on by itself | `app.js` `RUN.beat`, `beatAuto`: `b==="s"?3600:2800` | 3.6 s Seedlings, 2.8 s | no |
| Pet meters falling per hour: tummy, fun, clean, rest | `pet.js` `RATE` | 6, 5, 3, 4 | no |
| Lowest a pet meter can fall to | `pet.js` `FLOOR` | 35 | no |
| Nap length | `pet.js`, `anim("ph-sleep",3600)` and the `a.later(...,3600)` after it | 3.6 s | no |
| Pet House: number of rooms inside / outside | `pethouse.js` `NIN`, `NOUT` | 4, 3 | no |
| Pet walking speed | `pethouse.js` `walkTo`, `.6*dt` (rooms per second) | 0.6 | no |
| How long the pet stands still before wandering | `pethouse.js` `wander`, `9000` | 9 s | no |
| Where things stand in a room | `pethouse.js` `AREAS` (`x` across, `b` up from the floor, in percent) | per prop | no |
| Where the bath and the bed are. The pet now reads the real props from the screen (`propaim.js`); these numbers are only the fallback if a prop cannot be read | `washtrip.js` `WASH_AREA`, `BATH_X`; `naptrip.js` `BED_AREA`, `BED_X` | 3 and .3; 0 and .8 | `GTProps.center("Bath")` |
| How close to the middle of the bath counts as already there (room widths) | `washtrip.js` `NEAR` | .06 | no |
| How high the pet sits in the tub (fraction of the tub's height, from its top, where the pet's feet rest; smaller = higher) | `bathbed.js` `BB.SEAT` | .58 | `GTBathBed.BB.SEAT=.5` then wash |
| How long the pet stays in the tub, in ms (and with reduced motion) | `bathbed.js` `BB.BATH_MS`, `BB.BATH_MS_REDUCED` | 3600 and 2000 | no |
| Where the sleeping pet's feet rest on the bed (fraction of the bed picture's height, from its top; smaller = higher) | `bathbed.js` `BB.BED_SEAT` | .86 | `GTBathBed.BB.BED_SEAT=.8` (picked up within a second) |
| How much the sleeping pet is turned on the bed, in degrees (0 = sitting up in its blanket picture, -72 was lying on its side) | `bathbed.js` `BB.BED_TILT` | 0 | `GTBathBed.BB.BED_TILT=-10` |
| Taps for each Bath Time step: scrub, shampoo, rinse, towel | `bathtime.js` `BT.SCRUB`, `BT.LATHER`, `BT.RINSE`, `BT.DRY` | 8, 6, 5, 6 | `GTBathTime.BT.SCRUB=3` |
| How long the pet stays in the tub after the last step, in ms | `bathtime.js` `BT.AFTER_MS` | 2400 | no |
| Drawn pet: when it looks sad or sleepy | `petart.js` `syncMood`, `low<45` | 45 | no |
| Drawn pet: how far the eyes follow a finger | `petart.js` `aim`, `2.6` and `2.2` | | no |
| Game Room levels: how many good or poor rounds before a level change | `games2.js` `finish`, `perf>=.8`, `perf<.4`, `s.hi>=2` | 2 in a row | no |
| Difficulty by age group: multipliers for how many things (`qty`), how big numbers get (`range`), how many rounds (`rounds`) and how long windows last (`time`) | `difficulty.js` `PROFILES` (Seedlings, Sprouts, Explorers) | `qty` .8 / 1 / 1.4, `range` .7 / 1 / 1.5, `rounds` .75 / 1 / 1.25, `time` 1.3 / 1 / .8 | `GTDifficulty.PROFILES.e.qty=1.6` |
| Difficulty for one game and one age group only | `difficulty.js` `GAMES` | none | `GTDifficulty.GAMES.mirror={e:{qty:1.8}}` |
| Easier or harder for everyone (no Grown-ups control yet) | `settings.diffBias` read by `difficulty.js` | 0 (-1 easier, 1 harder: multipliers by .8 or 1.25) | `GT_API.S().settings.diffBias=1;GT_API.save()` |
| Mirror Match: cards by level, rounds | `games2.js` `mirror`: `[3,3,4,4,5]`, `DF("rounds",band,8,...)` | 3 to 5 cards, 8 rounds, then times the age group (Explorers 4 to 7 cards, 10 rounds) | no |
| Counting Trail: biggest number by level, answer choices, rounds | `games2.js` `counting`: `[5,6,8,10,12]`, `DF("qty",band,3,...)`, `DF("rounds",band,8,...)` | up to 5 to 12, 3 choices, 8 rounds, then times the age group (Explorers up to 8 to 15, 4 choices, 10 rounds) | no |
| Rule Switch Sort: rounds, rounds before the rule can switch | `games2.js` `ruleSwitch`: `DF("rounds",band,8,...)`, `DF("qty",band,3,...,inverse)` | 8 rounds, switch every 3; Seedlings 6 and 4, Explorers 10 and 2 | no |
| Adventure levels: walk speed, jump strength, gravity, air speed boost, jump forgiveness (coyote and buffer), swipe size and speed, tap size, camera lead and ease | `platformer.js` `KN` (`WALK`, `JUMP`, `GRAV`, `AIR`, `COYOTE`, `BUFFER`, `SWIPE_PX`, `SWIPE_MS`, `TAP_PX`, `LEAD`, `EASE`) | 120, 640, 1900, 1.4, .12 s, .14 s, 36 px, 450 ms, 12 px, 50, 6 | `GTPlatformer.KN.WALK=150` then reopen the level |
| Adventure levels: calm ring breath length and count, kind-line time, hop help reach, bubble pick-up radius | `platformer.js` `KN` (`BREATH_IN`, `BREATH_OUT`, `BREATHS`, `MSG_S`, `HOP_REACH`, `PICK_R`) | 3.5 s, 3.5 s, 2, 2.8 s, 118, 34 | `GTPlatformer.KN.BREATHS=1` |
| Adventure levels: stretches of land, gap width, bubbles (by age group) | `platformer.js` `makeLevel`: `DF("rounds",band,5,...)`, `DF("range",band,64,...)`, `DF("qty",band,6,...)` | 5 stretches, gap 64, 6 bubbles, then times the age group (Seedlings 4 and 45 and 5, Explorers 6 and 96 and 8) | no |
| Adventure levels: how many clouds, birds, falling bits (petals, leaves, snow), trees per stretch and flowers; how close the pet can get before animals hop or fly away; how often a fish leaps | `platformer.js` `SC` (`CLOUDS`, `BIRDS`, `PARTS`, `TREE_EVERY`, `FLOWERS`, `SCARE`, `PERCH_SCARE`, `HOP`, `FISH_MIN`, `FISH_MAX`) | 6, 3, 26, 170, 9, 90, 110, 70, 5 s, 9 s | `GTPlatformer.SC.CLOUDS=10` then reopen the level |
| Adventure levels: swimming (water level, swim speed, how close to the land counts as the side, climb time, how long to push, jump-out reach, bubble-lift time, hint time, Seedling auto-swim delay) | `platformer.js` `KN` (`WATER`, `SURF`, `SWIM`, `SWIM_EDGE`, `CLIMB_T`, `PUSH_T`, `JUMPOUT_R`, `RESCUE_S`, `HINT_S`, `AUTO_S`) | 262, 274, 90, 16, .45 s, .45 s, 70, 20 s, 6 s, 1 s | `GTPlatformer.KN.RESCUE_S=10` then reopen the level |
| Adventure levels: how close the pet must be to enter a glowing spot | `platformer.js` `KN.ZONE_R` | 30 | `GTPlatformer.KN.ZONE_R=45` then reopen the level |
| Adventure levels: which quests run inside an adventure, and the icon and name of each step | `platformer.js` `QREC` (one entry per quest id; the last step is always the lantern) | Breathe only | `GTPlatformer.QREC` |
| Adventure levels: the pet's cheer lines after each step (by age group, same order every time) | `platformer.js` `CHEER` | 8 lines per group | no |
| Adventure levels: secret spots per level, how close to find one, gifts allowed a day, sparkles for a finished step and for a secret | `platformer.js` `KN` (`SECRETS`, `SECRET_R`, `GIFT_CAP`, `SPARKLE_STEP`, `SPARKLE_SECRET`) | 2, 28, 2, 1, 2 | `GTPlatformer.KN.GIFT_CAP=5` then reopen the level |
| Adventure levels: the keepsake each quest gives the first time (one souvenir toy) | `platformer.js` `KEEP` (one entry per quest id) | Breathe: Seashell | `GTPlatformer.KEEP` |
| Adventure levels: which quests never use the adventure; the pictures used for generated spots in each region; the look of each region (animals, water colour, sky tint, mountains, extra scenery) | `platformer.js` `NOQ`, `ICONS`, `LOOKS` | none excluded; heart, mind and body sets | `GTPlatformer.LOOKS` |
| Adventure levels: the walking stick (its reach in pixels, the dead zone, how far up counts as a jump, the slowest walk) | `platformer.js` `KN` (`STICK_R`, `STICK_DEAD`, `STICK_JUMP`, `STICK_MIN`) | 40, .18, .55, .45 | `GTPlatformer.KN.STICK_R=50` then reopen the level |
| Adventure levels: which controls show (stick, tap and swipe, both) | Grown-ups, Settings, Adventure levels, Controls (`settings.advControls`: auto, stick, tap, all); `ctlMode` in `platformer.js` | auto | `GTPlatformer.ctlMode('p')` |
| Inner Garden: the lessons, their cards, the nutrients they feed and the conversation starters | `innergarden.js` `LESSONS` (one `L(...)` entry each), `NUTR`; see `INNER_GARDEN.md` | 15 lessons, 11 nutrients | `GTInnerGarden.data` |
| Inner Garden: how long a note can be, how many notes are kept | `innergarden.js` `MAXNOTE`, `MAXNOTES` | 600, 300 | `GTInnerGarden.open('ig_meet')` |
| Pet walk: ideas on each walk (Seedlings, Sprouts, Explorers), how far apart the glowing spots are, how long the path after the last one is, how many recent ideas are not repeated, stars for the first walk each day | `petwalk.js` `PW` (`IDEAS`, `SPACING`, `TAIL`, `SEEN_KEEP`, `STARS_PER_DAY`) | 3 / 4 / 5, 430, 320, 24, 1 | `GTPetWalk.PW.SPACING=300` then start a walk |
| Pet walk: the built-in ideas (eight per time of day) and the keepsakes | `petwalk.js` `IDEAS`, `KEEPW` | 32 ideas, 4 keepsakes | `GTPetWalk.ideas` |
| Pet House keys: how fast the pet walks with the keyboard (rooms a second), how close counts as next to a thing, how many times the hint shows, how long a hop lasts | `phkeys.js` `KN` (`SPEED`, `REACH`, `HINTS`, `HOP_MS`) | .42, .13, 3, 900 | `GTPetKeys.KN.SPEED=.6` |
| Lantern milestones: stars for each lantern, and the bonus stars paid when 1, 3, 6, 10 and 15 lanterns are finished in a day (the 15th pays 0 after the Firefly Festival, because the Grand Glow pays) | `starbalance.js` `SB` (`BASE`, `MS`) | 2 each; +2, +1, +2, +3, +3 | `GTStarBalance.SB.BASE=3` |
| Milestone scenes: how many seconds each scene plays, how many lanterns and fireworks | `milestones.js` `MS` (`SECS`, `LANTERNS`, `BURSTS`) | 3 to 7 seconds | `GTMilestones.play("festival")` |
| Code Lab unlock prize | `codetrail.js` `checkUnlock` | 5 stars | no |
| Word Detective stars: Word of the Day, per practice word, practice words per day | `worddetective.js` `WD` | 2, 1, 6 | no |
| Word Detective word length, tries and hints by band and level | `worddetective.js` `LEN`, `TRIES`, `HINTS` | Seedlings 3-4 letters, Sprouts 4-5, Explorers 5-6; 6 or 7 tries; 3, 2, 1 hints | no |
| Word Detective pause before the next word | `worddetective.js`, `schedule(go,stay,3400+...)` | 3.4 s | no |
| Word Rescue stars: per rescue, rescues per day | `rescue.js` `RS` | 1, 6 | no |
| Word Rescue word length, mistakes allowed (water levels), Seedling extra letters, hints | `rescue.js` `LEN`, `MAXW`, `EXTRA`, `HINTS` | Seedlings 3-4 letters and cannot lose; Sprouts 4-5 letters, 8 to 6 mistakes; Explorers 5-6 letters, 7 to 6 mistakes | no |
| Word Rescue pause before the next word | `rescue.js`, `schedule(go,stay,3600+...)` | 3.6 s | no |
| Picture Crossword stars: per puzzle, puzzles per day | `crossword.js` `CW` | 1, 6 | no |
| Picture Crossword words per puzzle and biggest grid, by band and level | `crossword.js` `COUNT`, `SIZE` | Seedlings 2-3 words (5x5 to 6x6), Sprouts 3-5 (6x6 to 7x7), Explorers 4-7 (7x7 to 9x9) | no |
| Picture Crossword hints; extra letters in the Seedling tray | `crossword.js` `HINTS`, `EXTRA` | 3, 3, 2; 3 | no |
| Picture Crossword pause before the next puzzle | `crossword.js`, `schedule(go,stay,4200+...)` | 4.2 s | no |
| Check-in: check-ins needed for the Weekly Treasure, bonus stars, choices, stars if fewer items | `checkin.js` `CI` | 6, 10, 3, 15 | `GTCheckin.CI.need=3` |
| Check-in gift for each weekday (Monday first) | `checkin.js` `GIFTS` | stars 2, strawberry, stars 2, carrot, stars 3, honey, stars 3 | no |
| Star Balance: lanterns per day at full stars, stars per lantern, stars per lantern after that | `starbalance.js` `SB.QUEST_FULL`, `QUEST_STARS`, `QUEST_AFTER` | 6, 3, 1 | `GTStarBalance.SB.QUEST_FULL=3` |
| Star Balance: stars to fill the Glow Jar, bonus stars if no items are left | `starbalance.js` `SB.JAR_CAP`, `JAR_FALLBACK` | 60, 10 | `GTStarBalance.SB.JAR_CAP=10` |
| Daily lanterns: Grand Glow stars, cheer-on counts, titles at Grand Glow days | `lanterns.js` `GL` | 5, [5, 10], [1, 5, 15, 30] | `GTLanterns.GL.grandStars=1` |
| Pet House: need bubble appears below this level | `phscene.js` `NEED_BELOW` | 60 | no |
| Pet Stories: stars for the first story finished each day; the stories themselves | `phstory.js` `STORY_STARS`, `STORIES` | 1; six stories | no |
| Pet Character: drift limit, hearts per day, level thresholds, level star gifts, quirk gap (ms), hugs to be brave, brave stars | `petchar.js` `KN.DRIFT`, `DAY_POINTS`, `LEVELS`, `LEVEL_STARS`, `QUIRK_EVERY`, `WORRY_STEPS`, `BRAVE_STARS` | 20, 14, [0,15,45,100], [0,3,5,10], 90000, 3, 3 | `GTPetChar.KN.WORRY_STEPS=1` |
| Pet Character: each pet's traits, favorites, quirk and worry | `petchar.js` `SHEETS` | 12 pets and a default | no |
| Kitchen and Washroom: the recipes, their steps, the real recipe text and the drawn furniture | `phkitchen.js` `RECIPES`, `ART` | 6 activities | no |
| Wall Line: where each room's back-wall line sits (on the 400 x 300 picture, bigger = lower), the Home floor guess, and how far presents drop | `phlayout.js` `KN.LINE_U`, `HOME_FLOOR`, `HOME_OFF`, `PRESENT_DROP` | play 204.5, kitchen 206.5, wash 206.5, yard 208.5, park 216, pond 232; .71; .004; .03 (also `EMOJI_BASE` .12, `KCU_BOOST` 1.15, `BOARD_GAP` 10 = pixels between the Recipe board and the window) | `GTWallLine.KN.LINE_U.kitchen=210; GTWallLine.apply()` |
| Compact Menus: scale of every in-scene menu (pictures, text, tiles, buttons) | `phcompact.js` CSS variable `--cp` | 1 | `document.documentElement.style.setProperty("--cp", 0.9)` |
| Lessons: how long a finished quest waits before the Lesson complete popup, and how long its countdown is | `lessons.js` `CFG.questGap`, `CFG.questSecs` | 2600 ms, 8 s | `GTLessons._cfg.questGap=1500` |
| Pet art: which shapes can be drawn, and the one trap | `petart.js` | Draw props inside the pet with `propsBack` / `propsFront`. Never let a shape rely on the page's `transform-box`: tilted shapes are fixed by the `.pa [transform]` rule in `injectCSS`, but prefer paths | see notes |
| Pet art room light and test hook | `petart.js` `todNow`, `GTPetSVG.light("night")` | morning 6-9, day 9-17, evening 17-20, late 20-6, Starry night room is night | yes (console) |
| The words | `wordbank.js` `RAW` (lists s3, s4, p4, p5, e5, e6; add `"word|emoji"`) | about 375 words | `GTWords.add("p4",["word"])` |
| Store prices | `pet.js` `ITEMS` (`p:`) | per item | no |

## 4. Console cookbook

Open the Console on the page you want to test. These use the same tools the app uses.

**Stars and progress**

```js
GT_API.D().stars=(GT_API.D().stars||0)+50;GT_API.save();GT_API.chrome()
```

```js
const d=GT_API.D();d.trace=d.trace||{done:{}};d.trace.done=d.trace.done||{};[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].forEach(c=>d.trace.done[c]=1);GT_API.save()
```

```js
GT_API.D().trace={done:{}};GT_API.save()
```

(The last one resets all tracing progress for the current explorer.)

**Pet**

```js
GTPet.P().t.tum=Date.now()-10*3.6e6;GT_API.save()
```

That makes the pet hungry. Use `cln` for dirty, `fun` for bored and `rst` for tired, then reopen the Pet House.

```js
GTRooms.state
GTRooms.switchPlace("out")
GTRooms.walkTo(2.5)
GTPetSVG.syncMood()
```

**Games and levels**

```js
GTLab._dbg().pz.ans
```

That prints the answer to the Pattern Lab puzzle you are looking at (handy for testing).

```js
GT_API.SK("mirror").lvl=3;GT_API.save()
```

**Lessons**

```js
GTLessons.paths().map(p=>p.id)
GTLessons.steps().map(s=>s.id)
```

**Move around**

```js
GT_API.go("lessons")
GT_API.go("play")
GT_API.go("garden")
```

The screen names come from the nav in `app.js`.

**Seasons**: add `?date=2026-12-25` to the address to see a celebration day.

## 5. Back up before you experiment

The saved data is one item in the browser, `glimmerTrail.v1`. To copy it to the clipboard:

```js
copy(localStorage.getItem("glimmerTrail.v1"))
```

Paste it into a text file somewhere safe. This is a raw safety copy. To put it back, run `localStorage.setItem("glimmerTrail.v1", PASTE_IT_HERE)` (paste the text inside quotes after escaping any quotes, or simply keep the file) and reload. The supported backup is **Grown-ups, Export** and **Import**. Never rename a saved key without writing a migration.

## 6. Add something new

**A new file**

1. Create it, wrapped in `(function(){ "use strict"; ... })();`.
2. Add `<script src="yourfile.js"></script>` to `index.html`, after what it depends on.
3. Add `"./yourfile.js"` to `CORE` in `sw.js`, and bump the cache name.
4. Add a row to the files table in `NOTES.md`, and a line under `## Unreleased` in `CHANGELOG.md`.
5. Add a row to the knob table above for every tunable number.

**A new lesson or path**

```js
GTLessons.addStep({id:"my_step",title:"My lesson",e:"⭐",done:()=>false,go:()=>{ /* open your activity */ }})
GTLessons.addPath({id:"my_path",title:"My path",steps:["my_step"]})
```

`done()` must be true when the lesson is finished; the Lessons tab then shows the "Lesson complete" card by itself.

**A new Game Room game**: push an entry onto `window.GTGames` like `games2.js` does (`id`, `emoji`, `title`, `skill`, `run(root,a)`). Use `a.SK(id)` for its level and `finish()`-style rewards. Read its numbers through `GTDifficulty.n(kind, band, baseForThisLevel, {id, min, max})` (see the top of `difficulty.js`) so it gets easier for Seedlings and harder for Explorers like every other game, and add its rows to the knob table.

## 7. How we change things

- `main` is the source of truth. Pull before you start. Merge one pull request before you start the next.
- Patches are Python scripts that match exact text ("anchors") and stop without changing anything if an anchor is missing or appears more than once. Keep that habit.
- Stars reward effort, never speed. A wrong answer must not advance a game. Test the wrong path.
- No timers or penalties for children. Everything stays on the device.
- Every game scales by age group through `difficulty.js`. A new game must say which of `qty`, `range`, `rounds` and `time` it uses and must still work if `GTDifficulty` is missing.

## 8. When something goes wrong

| What you see | What to do |
|---|---|
| I edited a file and nothing changed | The offline cache is serving the old file. Tick "Update on reload", or run the reset line in section 1. |
| A number I typed does not seem to work | Another style may be overriding it (animations override CSS transforms). Try the live console version first. |
| The Pet House shows a blank screen | Check the Console for the first red error. If a recent pull request caused it, revert that pull request on GitHub. Do not re-apply the same patch. |
| `apply.sh` says "a branch named ... already exists" | `git branch -a`, delete the old branch, or choose a new name. |
| You answered `n` to "Commit and push?" | The edits are still in your folder. `git status`, then `git checkout` the branch (it is at the same commit as `main`, so the edits come along), `git add` the files by name, commit and push. |
| A patch says an anchor was found 0 or 2 times | The file differs from what the patch expects. Pull the latest `main` and ask for a fresh patch. Do not edit the patch. |
| Merge conflicts in `sw.js`, `CHANGELOG.md` or `styles.css` | You started from an old `main`. Pull, then reapply. |
| A screen freezes after a script change | A script that changes the page can retrigger itself in a loop. Guard it (check whether the work is already done before doing it). |
