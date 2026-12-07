// The screenshot scenes behind ?shot=cover|oiling|sails|win. Each one sets the world to a
// fixed moment of a real playthrough — the same seed and the same frozen clock every time —
// so the frame is what the game really looks like, and the same run always gives the same frame.
import { HOTSPOT_LANTERN } from './config.js';

// The clock is frozen for every shot, so stars, fireflies and ripples never drift between runs.
const SHOT_TIME = 12.0;

function baseScene(world) {
  world.reset();
  world.state.time = SHOT_TIME;
}

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'oiling') {
    baseScene(world);
    state.hasOil = true;
    state.hasMatches = true;
    state.selected = 'oil';
    state.hover = HOTSPOT_LANTERN;
    state.mouse = { x: 710, y: 430, inside: true };
    state.dialogue = 'Use the oil on the lantern post — the wick is thirsty.';
    return { screen: 'play' };
  }
  if (name === 'sails') {
    baseScene(world);
    state.hasOil = true;
    state.hasMatches = true;
    state.oiled = true;
    state.lit = true;
    state.deeds = [true, true, true, false];
    state.sailing = true;
    state.sailT = 0.45;
    state.dialogue = 'Mira works the knot loose. The rope slithers into the water — the ferry is free!';
    return { screen: 'play' };
  }
  if (name === 'win') {
    baseScene(world);
    state.hasOil = true;
    state.hasMatches = true;
    state.oiled = true;
    state.lit = true;
    state.sailing = true;
    state.sailT = 1;
    state.deeds = [true, true, true, true];
    state.won = true;
    state.screen = 'won';
    state.dialogue = 'The lantern burns! The last ferry sails home.';
    return { screen: 'won' };
  }
  // The cover: the lantern lit, the glow on the dock, both items in the inventory.
  baseScene(world);
  state.hasOil = true;
  state.hasMatches = true;
  state.oiled = true;
  state.lit = true;
  state.deeds = [true, true, true, false];
  state.dialogue = 'The lantern burns bright and steady, a warm star over the black water.';
  return { screen: 'play' };
}
