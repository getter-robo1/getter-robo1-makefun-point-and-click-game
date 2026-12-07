// main.js — bootstrap and game loop for Lantern of the Last Ferry.
// One scene, one character you walk, one fisherman who remembers what
// you did, and a lantern that must burn before the last ferry can sail.
import { W, H, drawScene, WALK_Y } from './scene.js';
import { makeMira, updateMira, drawCharacters } from './character.js';
import { attachInput } from './input.js';
import { makeInventory } from './inventory.js';
import { makeDialogue, say } from './dialogue.js';
import { makeFlags, useHotspot, bramMood } from './puzzle.js';
import { makeAudio, playPickup, playMatch, playHorn, playTalk, playStep, playUntie } from './audio.js';
import { drawHUD } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function newGame() {
  return {
    canvas,
    mira: makeMira(300),
    flags: makeFlags(),
    inv: makeInventory(),
    dialogue: makeDialogue(),
    input: null,
    audio: makeAudio(),
    sailStart: 0,
  };
}

const game = newGame();
game.input = { mouse: { x: -1, y: -1 }, hovered: null, hoveredItem: null, pending: null };
attachInput(canvas, game);

game.reset = () => {
  const fresh = newGame();
  game.mira = fresh.mira;
  game.flags = fresh.flags;
  game.inv = fresh.inv;
  game.dialogue = fresh.dialogue;
  game.sailStart = 0;
  game.input.pending = null;
  game.input.hovered = null;
  say(game.dialogue, 'Mira', 'Evening on the pier. The lantern is dark — and the last ferry is waiting.', 9000);
};

// Opening line: the goal is on screen from the first frame.
say(game.dialogue, 'Mira', 'Evening on the pier. The lantern is dark — and the last ferry is waiting.', 12000);

// Exposed for headless playtests and screenshots: the game's own state,
// read and driven through its real click handlers, never faked.
window.__game = game;

let lastT = performance.now();
let lastStatus = '';
let stepSoundAt = 0;

// How far the ferry has sailed, 0 to 1 over SAIL_MS once untied.
const SAIL_MS = 2600;
function sailProgress(now) {
  if (!game.flags.sailing) return 0;
  if (game.sailStart === 0) game.sailStart = now;
  return Math.min(1, (now - game.sailStart) / SAIL_MS);
}

function frame(now) {
  const dt = Math.min(50, now - lastT);
  lastT = now;

  updateMira(game.mira, dt);
  if (game.mira.walking && now - stepSoundAt > 320) {
    stepSoundAt = now;
    playStep(game.audio);
  }

  // Arrived at a hotspot: use it now — walking and using answer at once.
  if (!game.mira.walking && game.input.pending) {
    const { hotspotId, used } = game.input.pending;
    game.input.pending = null;
    const before = { ...game.flags };
    const acted = useHotspot(game, hotspotId, used ? { id: used } : null);
    if (game.flags.lit && !before.lit) {
      playMatch(game.audio);
    } else if (game.flags.sailing && !before.sailing) {
      playUntie(game.audio);
      setTimeout(() => playHorn(game.audio), 400);
    } else if ((game.flags.gotOil && !before.gotOil) || (game.flags.metBram && !before.metBram)) {
      playPickup(game.audio);
    } else if (hotspotId === 'bram') {
      playTalk(game.audio);
    }
    void acted;
  }

  // The ferry sails away once untied; the win panel follows her out.
  const sail = sailProgress(now);
  if (game.flags.sailing && !game.flags.won && sail >= 1) {
    game.flags.won = true;
  }

  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, now, game.flags.lit, sail, game.flags.untied);
  drawCharacters(ctx, game.mira, bramMood(game.flags), now);
  drawHUD(ctx, game, now);

  // Screen-reader status, only when it changes.
  const status = game.flags.won
    ? 'You lit the lantern. The last ferry sails!'
    : game.dialogue.line;
  if (status && status !== lastStatus) {
    lastStatus = status;
    statusEl.textContent = status;
  }
  void WALK_Y;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
