# Adventure levels (plan)

Status: plan only. Nothing in the app uses this yet. Written 2026-12-14.

## The idea

Today a child taps an island on the map, the pet walks to it, and the quest opens. An adventure level is an optional step in between: the quest's island opens a small side-scrolling world. The pet is the character. The child explores, collects a few things, and reaches a lantern station at the end. The station opens the normal quest, exactly as it opens today. Finishing the quest lights the lantern, gives the stars and logs the activity, exactly as today.

First level: **Bubble Pond**, for the Breathe quest (`breathe`, Heart Cove). If we do not like it, we turn it off or revert it, and the app is as it was.

## Rules (the same gentle rules as the rest of the app)

- No timers, no lives, no enemies, no scores that go down. Falling into the pond is a splash, not a restart: the pet swims, and climbs out at the side of the land (see Swimming below).
- Stars reward effort, never speed. The level gives no stars of its own in the first version; the quest does. Anything we add later is capped per day like the other games.
- Always a **Skip** button that goes straight to the quest, and a Grown-ups switch (**Off** until we decide to keep it).
- Everything stays on the device. Nothing is sent anywhere.
- Reduce Motion is respected: no camera shake, no parallax, a plain fade between screens.
- A wrong answer in the quest never advances it (unchanged).

## What the child sees (Bubble Pond)

A calm pond at dusk. Lily pads and mossy stones are the platforms. The pet starts at the left. Glowing bubbles float above the platforms; collecting a few of them is the "game". Two lotus rings along the way invite a slow breath: stand in a ring and a big soft bubble grows and shrinks with the pet (three slow breaths, no counting score, can be skipped by walking on). The level ends at a stone pedestal with an unlit lantern: the **lantern station**. "Ready?" with a big Start button (opens the Breathe quest) and a small Skip link.

Length: about one minute to start. It is a setting (see Knobs), and we judge it by playing it on a phone. Seedlings get a shorter one.

## Controls (phone first)

- **Tap to walk:** tap anywhere on the ground ahead and the pet walks there, with a small ripple where you tapped. This is the main control for every age.
- **Jump:** a large round jump button (bottom right) and swipe up anywhere. Both always work. For Seedlings the level needs no jumping: gaps are small enough to be crossed by walking, and the jump button is only for fun.
- **Keyboard** (desktop): arrow keys or A and D to walk, space to jump.
- Buttons are at least 56 px, all have text labels for screen readers, and nothing requires holding or two fingers.

## Pet and art

The pets are front-facing SVG drawings (`petart.js`). The first version draws the child's own pet in the same front-facing art, slides it along the ground with a small bounce and a squash on landing, and flips it left or right to face where it is going. Side-view walking art can come later. Pets with no drawn art keep their emoji. The pet's personality (`petchar.js`) can change what it says, later.

## Difficulty

Numbers come from `difficulty.js` (`GTDifficulty.n`): `range` scales gap widths and level length, `qty` scales how many bubbles there are, `rounds` how many breath rings. Seedlings need no jumping.

## How it plugs in (small and reversible)

- Hook: when `go("quest", id)` is called while the child is on the map (`body.view-map`), no level is running, the Grown-ups switch is on, and a level exists for `id`, open the level instead. The station calls the original `go("quest", id)` with a one-time bypass flag. Quests opened from Lessons paths or anywhere else are never intercepted.
- Everything new is in new files with a `pf-` prefix (`platformer.js` engine, `pflevels.js` level data, `pfhook.js` the hook) and one injected `<style id="pf-css">`. No existing file is changed except `index.html`, `sw.js` and the docs.
- Saved data: a tiny `d.adv = {v:1, seen:{breathe:n}}` per explorer. Nothing else.
- Activity log: `adv_level` (level id, bubbles collected, skipped or not), described in Grown-ups, Activity.
- Revert: turn the switch Off, or remove the `pf` script lines from `index.html`, or revert the pull request.

## Knobs (to go in the DEV_GUIDE knob table when they exist)

Walk speed, jump height, gravity, camera lead, level length, gap widths, bubbles per level, breath rings per level, checkpoint spacing, how long the kind line shows.

## Build order (one small pull request each, one merged before the next)

1. This plan.
2. The engine behind the Off switch: canvas, front-facing pet, tap to walk, jump button and swipe, soft landings, one test level opened from a button in Grown-ups (not from the map yet). You try it on your phone.
3. Bubble Pond itself: pond art, bubbles, lotus rings, lantern station.
4. The island hook and the station that opens the Breathe quest, plus Skip.
5. Polish: sounds (`GTAudio`), read-aloud lines, activity log line, Grown-ups switch text.
6. Decide: keep, change, or revert. Only then a second island.

## How we test each step

- A scripted check in a browser page that loads the new file with stand-ins for the app, run before every patch is sent.
- Then on your phone and on a desktop window: the Console shows no red errors, Back and Skip always return to the map, Reduce Motion works, the quest still lights its lantern, and the Off switch really turns it all off.

## Scenery and seasons (step 3)

The world is decorated so the child can read it at a glance: a signpost at the start, a soft glow above the lantern station that can be seen from far away, and (for Seedlings and Sprouts) a faint dotted arc over each gap showing where a jump goes. Trees, bushes, flowers, grass, rocks, reeds and lily pads fill the land and pond. Clouds drift, birds fly across, fireflies and butterflies wander in summer, and petals, pollen, leaves or snow fall depending on the season.

Animals react to the pet. A bird on a tree flies off when the pet comes close and returns later. The frog on a lily pad hops into the pond. A rabbit or squirrel hops a little way along its land. A fish leaps now and then. A duck floats between the stretches of land. Under Reduce Motion everything stays still (the pictures are still drawn).

Seasons: spring (blossom trees, flowers, petals, butterflies), summer (full green, many flowers, fireflies), autumn (orange and red trees, mushrooms and pumpkins, falling leaves, a squirrel), winter (snow on the land, snowy pines and bare trees, snowflakes, a snowman). The default is Auto, from the date in the Northern Hemisphere. Grown-ups, Settings, Adventure levels has a "Scenery season" choice for the Southern Hemisphere or for a favourite. It is saved as `settings.advSeason` (`auto`, `spring`, `summer`, `autumn`, `winter`). The scenery is the same every time for a given level and season (it is made from a fixed seed), so nothing flickers.

## The pet as the other player (a note for later)

The pet will also be the second player in two-player games (Pong, checkers, chess, card games and so on). Ideas to keep in mind: one shared "pet opponent" interface (the game gives the pet the state and the legal moves, the pet returns a move), the pet's skill comes from `difficulty.js` by age group, it loses and wins kindly and may quietly keep games close, it never sees a hand it should not see, it works offline with simple built-in logic, and it reacts in the pet's own personality (`petchar.js`). The pet picture used here (a small sprite over a canvas) should be reusable for that.

## Swimming (step 3b)

If the pet walks or falls off the land, it splashes into the pond and swims. The child swims left and right the same way as walking (tap, or the arrow keys) and gets out in either of two ways: swim into the side of the land and keep pushing for a moment (the pet climbs out), or swim close to the land and press the jump button or swipe up (the pet jumps out, toward the way it is facing). White arrows bob at the sides of the land to show where to get out. Seedlings are helped: the pet heads for the nearest side by itself after about a second and climbs out. If a child does nothing for 20 seconds, a friendly bubble lifts the pet out, so nobody is ever stuck. The pet stays in the gap between two stretches of land, never under the land, and never loses anything.

## Quests inside the adventure (step 4a)

An explorer with "Adventure style" turned on (Grown-ups, Settings, Adventure levels, one switch per explorer, off for everyone to begin with) plays the Breathe quest inside a level when they tap its island on the map. Quests opened from anywhere else (Lessons paths, Today's trail from a path, the Play tab) always run the classic way, and so does everything for an explorer who has the switch off.

How it works: just before app.js would show a quest's first page it offers the quest's steps to `GTQuestHost.take()` (platformer.js). If an adventure is wanted, the level takes the steps over. Each step is still run by app.js itself, with its own page, its own checks, and the same stars and lantern at the end, so nothing about the learning changes. The level only decides when each step appears: as a glowing spot the pet finds, in order.

For Breathe the five spots are a message in a bottle (the intro page), the still pool (how does your body feel), the breathing bubble (the breaths), the fireflies (how do you feel now) and the lantern (which one feels true, then Finish, then the usual "Lantern lit!" page). When the pet walks into the glowing spot it stops, and the step's page opens in a panel inside the level. A small "Not now" closes the panel without losing anything, and the spot stays lit. "Classic way" (top right) starts the same quest the classic way. After each step the pet cheers with a short line, sparkles pop, and one more lantern is counted at the top. The same cheer lines come in the same order each time (no random rewards).

To add a quest, add its entry to `QREC` in platformer.js (one icon and one name per step, the last being the lantern). The number of spots follows the number of steps the quest has.

## Sparkles, keepsakes and secret gifts (step 4b)

Inside an adventure the explorer collects sparkles. Sparkles are points for finding things (every bubble, one for each step of the quest, and two for each secret spot). They are cosmetic: stars still come only from finishing the quest, exactly as before. The total is shown on the "Lantern lit!" page and a running total is kept in the explorer's saved data (`av.sparkles`).

Keepsake: the first time an explorer finishes a quest's adventure they get one souvenir toy for the Pet House (Breathe gives a Seashell). It is only given once.

Secret spots: two faint twinkles are hidden along the level (a little bigger for Seedlings). Walking through one gives a gift picked at random from the prizes the pet does not own yet (the pool in rewards.js; clothes and decorations go to the closet, toys and food to the Pet House). To keep gifts special there are at most 2 a day. After that a secret still gives extra sparkles. Nothing is ever taken away or bought.

## Every quest, and a look for each region (step 4c)

With Adventure style on, every quest on the map plays inside a level, not just Breathe. The glowing spots are made from the quest's own steps, so a quest with nine steps has nine spots and one with five has five. The first spot is always a message (the intro page) and the last is always the lantern (the closing question and the "Lantern lit!" page). The spots in between use pictures that fit the region. Breathe keeps its own hand-picked pictures.

Each region has its own look. Heart Cove is the pond (as before). Mind Meadow is a quiet meadow with a lilac stream, owls on the trees, swans, butterflies in the sky, stacks of books and a purple-tinted sky. Body Hills has mountains in the distance, a mint-green stream, eagles and doves, goats, stacked stones and a warm sky. The seasons (spring to winter) still change the trees, weather and animals everywhere.

Every quest gives its own keepsake the first time its adventure is finished (a magnifying glass, a love letter, a little jar, a boomerang, a feather, a shooting star, a compass, crayons, a candle, a looking glass, a basket, a sunflower, hiking boots and a drum, besides the Seashell for Breathe). To keep a quest out of the adventure, add its id to `NOQ` in platformer.js; it will always play the classic way.

## Controls: a walking stick (step 5)

On touch screens there is now a walking stick in the bottom-left corner and the jump button in the bottom-right, so a thumb on each side can walk and jump at the same time without covering the view. Drag the stick left or right to walk (a small push walks slowly, a full push walks at full speed); push it up to jump. In the water the same stick swims and, pushed into the side of the land, climbs out. The jump button also reacts the instant it is touched.

Which controls show can be chosen in Grown-ups, Settings, Adventure levels, "Controls": Automatic (the default), Walking stick and jump button, Tap, swipe and jump button, or All of them. Automatic means the stick on touch screens (stick and tap together for Seedlings, who may prefer tapping), and tap and swipe with the mouse on computers. The keyboard (arrows or A and D, and space) always works. While a step's panel is open the stick and the jump button are hidden. The message line moved to the top of the level so it does not sit under the stick.

## The pet walk (step 6)

Taking the pet for a walk is an adventure for exploring things to wonder about. It uses the same level engine, opt-in switch and controls as the quests. A **Walk** button (named for the time of day: Morning, Afternoon, Evening or Night walk) shows on the map for explorers who have Adventure style on. A grown-up can also try it from Grown-ups, Settings, "Pet walk (preview)", where the time of day can be set instead of following the clock.

The path is flat and calm, with no gaps to fall into. Along it are glowing spots (three for Seedlings, four for Sprouts, five for Explorers) and then home. Each spot holds a small thing to wonder about: **a question** (❓), **something to notice** (👀) or **a little what-if** (💭). The child answers by telling their pet, noticing, choosing to be kind, brave or curious, or (Sprouts and Explorers) writing a short note, which goes into the private Inner Garden journal and is shared with a grown-up only if the child chooses. Explorers also get a "Go deeper" line from Lumen. Nothing is scored and there is no wrong answer. At home the child picks a favorite part, and the walk ends with sparkles, the secret spots from the adventure levels, +1 star for the first walk each day and a keepsake toy the first time each time of day is walked (Daisy, Clover, Sunset postcard, Little moon).

**Time of day** (from the clock: morning 5 to 11, afternoon 11 to 5, evening 5 to 9, night 9 to 5) changes the ideas, a wash of light over the whole level (cool and starry at night with fireflies and a moon, warm gold in the evening, soft pink in the morning), and a sun or moon in the sky. Each walk also borrows one of the three regional looks (pond, meadow or hills) so no two walks look the same.

**Ideas.** 32 are built in (eight for each time of day), each with a simple version for Seedlings, a standard one and a deeper line for Explorers. Any ideas a grown-up approved in the Adventure Workshop (`GTAdvPacks.walks`) are mixed in automatically, and the last 24 ideas a child saw are not repeated. Add ideas to `IDEAS` in `petwalk.js`.

## Open questions

- Level length (start at about a minute and tune by playing).
- Whether collecting bubbles should do anything (a small Glow Jar nudge, a Pet House souvenir) or stay just for fun.
- Whether other islands get levels of the same kind, and what each theme is.
