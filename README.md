# Glimmer Trail

A free, private, offline-capable "learn how to learn" game for children ages 3 to 11.
No accounts, no ads, no tracking, no chat with strangers, no links out. Everything a child does stays on their own device.

Live site: https://bootloops.github.io/glimmer-trail/

## What children do

Glimmer Trail is a map of 15 quests ("lanterns") in three regions. Stars reward effort, never speed.

- **Heart Cove**: breathing, naming feelings, kindness, gratitude, trying again.
- **Mind Meadow**: noticing, wondering, asking why, teaching Glim, memory, focus, sorting.
- **Body Hills**: stretching, animal moves, tapping a beat.

Around the map there is a lot more to explore:

- **Glim**, a friendly firefly companion with built-in help and guided tours of each screen. Optional local-AI chat that only a grown-up can switch on.
- **Pet House**: care for a pet, dress it up, decorate, play, listen to songs. Walk through the Playroom, Home and Kitchen, then outside to the Yard, Park and Pond. A Shop and a Closet are in the scene.
- **Play tab**: Calm Corner, Calm Bubble, Pattern Play, Doodle Pad, a Game Room of age-adapted games, Glow Arena, and **Code Trail** for Explorers.
- **Code Trail**: 20 block-coding puzzles (sequences, loops, nested loops, if, repeat-until, debugging). Finishing level 10 unlocks the **Code Lab**, a free-play sandbox, and a prize for the pet.
- **Journal and Garden**: wonders, feelings, thank-yous, doodles, treasures and a garden that grows as skills are practised.
- **Read aloud** for quests, choices and the results page. Auto means on for Seedlings, and grown-ups can set it On or Off.

## Age groups

| Group | Ages | Notes |
|---|---|---|
| Seedlings | 3 to 5 | Pictures, short prompts, read aloud on by default |
| Sprouts | 6 to 8 | Simple reading and typing |
| Explorers | 9 to 11 | Harder games, Code Trail, longer writing |

## For grown-ups

- Progress, settings and kept stories are stored in this browser only (`localStorage`, key `glimmerTrail.v1`).
- The Grown-ups area (behind a quick maths check) has progress, activity log, settings, data export and import.
- **Idea Workshop** (optional): if you run [Ollama](https://ollama.com) on your own device, it can draft new activities, stories and pet-store items. You review every idea and only approved ones are added. The AI never talks to the child unless you switch the chat on.
- This is an educational game, not a clinical or therapeutic tool.

## Run it locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000. To test on a phone on the same network, use your computer's address, for example `http://192.168.x.x:8000`.
Opening `index.html` directly works for most things, but the service worker and Ollama need a web server.

## Deploy (GitHub Pages)

Settings, Pages, Deploy from a branch, `main` and `/ (root)`. After every change, bump the `CACHE` name in `sw.js` so phones pick up the new files.

## Map background

Put a tall portrait image (about 2:3) at `map_bg.png`. If it is missing, a painted gradient is used.

## Working on the project

- `main` is the source of truth. Small, safe changes, one pull request at a time.
- Read [`NOTES.md`](NOTES.md) first: it has the file map, shared names, conventions and the pitfalls we have already hit.
- See [`ROADMAP.md`](ROADMAP.md) for what is next and [`CHANGELOG.md`](CHANGELOG.md) for what has changed.
