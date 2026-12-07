# getter-robo1-makefun-point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/getter-robo1/getter-robo1-makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/getter-robo1/getter-robo1-makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## Lantern of the Last Ferry — a point and click tale

Dusk on a small harbour pier. Mira, the young ferry keeper, must light the
lantern so the last ferry can sail — but the lamp is dry, and the only
matches belong to Old Bram, a fisherman who never forgets a favour.

**How to play**

- **Click anywhere on the pier** — Mira walks there. Click a glowing ring
  while she is walking and she walks over and uses it at once.
- **Five hotspots:** the Supply Crate (take the oil can), Old Bram (talk —
  he gives you his matches, and his words change with what you have done),
  the Lantern Post (oil first, then a flame), the Mooring Rope (once the
  lantern burns, untie it and the ferry visibly sails away), and the
  Lighthouse (a quiet piece of the harbour's story).
- **Inventory strip:** two objects — Oil Can and Matches. Click an item to
  select it, then click a hotspot to use it there. Wrong uses get a story
  answer, not silence.
- **The puzzle is the story:** oil the dry lamp, strike a match, untie the
  rope, and the ferry sails. Bram remembers everything: he greets you
  differently after you oil the lantern, and waves you off when it burns.
- **Sound:** gentle waves, a pickup chime, a match strike, a creaking rope
  and a ferry horn — all synthesized live with WebAudio. Press `M` to mute.
  Keys `1` / `2` select inventory items, `Esc` deselects.

**How to run**

Serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser. No build step, no network request — every asset is drawn
on canvas or synthesized in code.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

**Structure**

- `game/index.html` — the page, canvas only.
- `game/src/main.js` — bootstrap and game loop.
- `game/src/scene.js` — the painted dusk harbour (sky, sea, lighthouse,
  pier, ferry, lantern post, crate, stars, fireflies, water ripples).
- `game/src/character.js` — Mira's walk and Old Bram.
- `game/src/hotspots.js` — the five usable hotspots and their markers.
- `game/src/dialogue.js` — every spoken line, and Bram's memory.
- `game/src/inventory.js` — the inventory strip and its two objects.
- `game/src/puzzle.js` — the puzzle state machine (oil, then flame, then
  untie the rope and watch the ferry sail).
- `game/src/input.js` — mouse, keyboard, and the cursor that says what
  answers back.
- `game/src/audio.js` — synthesized waves, chimes, match and ferry horn.
- `game/src/render.js` — objective bar, dialogue box, tooltip, win panel.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.

Original idea, art, sounds and names — no commercial game was copied.

<sub>Entered on [make.fun](https://make.fun/?ref=thf4xkts&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
