# Roadmap

Status as of December 2026. Small patches, one pull request at a time. `main` is the source of truth.

## Recently shipped
- Pet House rooms (Playroom, Home, Kitchen), Yard, Park and Pond, an in-scene Closet and a Shop button
- Glim companion, Glim guide tours and a "show me how" flow for each screen
- Code Trail: levels 11 to 20, a Repeat until wall block, and the Code Lab free-play sandbox (unlocked after level 10)
- Link preview card and PNG app icons for shared links and phone home screens
- Tap the Beat now checks the real rhythm and speed
- Quest results page is read aloud when Read aloud is on

## Now
- Fix the `audio.js` "AudioContext was not allowed to start" warning (start sound on the first tap)
- Phone check of Code Trail, Code Lab and the Glim guide on small screens
- Review the Game Room games (`games.js`, `games2.js`, `arena.js`) for any place a wrong answer still advances. The trail quests in `app.js` were reviewed; Tap the Beat was the only one with this bug
- Delete old merged feature branches on GitHub

## Next
- Two-player games where the pet is the other player (Pong, checkers, chess, card games): one shared pet-opponent interface, skill by age group, kind winning and losing. See ADVENTURE_PLAN.md
- Adventure levels: tap an island, explore a small side-scrolling level with your pet, reach a lantern station that opens the quest. First level: Bubble Pond for Breathe, behind a Grown-ups switch. See ADVENTURE_PLAN.md
- Tap the Beat: add a count-in so children know when to start tapping
- More Code Trail levels and Code Lab sharing ideas (save more than one board)
- More Story Nook books for every age band
- Improve Make a Story with topic suggestions and grown-up review
- Play games for ages 0 to 3, then 3 to 5, 6 to 8 and 9 to 11
- Accessibility: dyslexia-friendly font, high-contrast mode, screen-reader announcements
- Read-aloud for the Pet House Shop and other new screens

## Later
- More quests and seasonal activities
- Expand the Calm Corner toolbox
- Printable grown-up activity ideas
- Better offline support and a clear "new version available" update flow
- A small automated smoke test that loads the app, opens each screen and checks for console errors

## Ideas to keep in mind
- Keep the project portable: everything needed to continue lives in the repo (`NOTES.md`), and Ollama can be used locally for help
- Keep it free and private: no accounts, no analytics, no ads
- Dev-only AI helper (kept outside the app, never in the child UI): the local model drafts patch scripts in the anchored-Python style for a developer to review and apply through the normal PR flow.
- Quest and Game Maker: the local model fills in fixed game templates (quiz, sort, order, memory match, true or false, word builder) as data. The app validates and safety-checks it, a grown-up approves it, and it appears on the map or in the Game Room. The model never writes code that runs in the app.
- Dollhouse plan: (1) overview screen, done. (2) Kitchen activity (follow a recipe in order, count ingredients) and a daily mailbox gift. (3) Music room using the beat game. (4) Outfits unlocked by room activities. (5) Craft room and garden room. Every room stays free, with original characters and no random-chance prizes.
- Lessons tab (patch 1 of 3) done. Next: patch 2 Time Match plus a Time path, patch 3 grown-ups AI path builder with a no-AI builder. Later: move lesson tiles out of Play, age tiers for teens, adults and seniors, kitchen recipes and mailbox in two small pieces.
- Time Match (patch 2 of 3) done. Next: patch 3 grown-ups AI path builder with a no-AI builder. Later: Set the Clock, time-of-day and elapsed-time questions, AM/PM, move lesson tiles out of Play.
- Learning paths done (Lessons tab, Time Match, path builder: patch 3 of 3). Next: move lesson tiles out of Play, age tiers for teens, adults and seniors, kitchen recipes and mailbox in two small pieces, a Question Pack workshop.
- Pet Art (step 1 of the pet upgrade) done. Next: poses and prop interactions with depth and time-of-day lighting, then a smarter pet mind (drives, memory, move queue, diary), offerings and keepsakes, predict-what-the-pet-does game. More animals get drawn art over time.
