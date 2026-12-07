// The game itself: state, the puzzle chain, and every line of dialogue.
// The world knows nothing about pixels or the mouse; it only answers clicks on hotspots
// and inventory slots, and tells the renderer what is true.
import {
  DEEDS,
  HOTSPOT_BRAM,
  HOTSPOT_CRATE,
  HOTSPOT_LANTERN,
  HOTSPOT_LIGHTHOUSE,
  HOTSPOT_ROPE,
  HOTSPOTS,
  ITEM_MATCHES,
  ITEM_OIL,
  OBJECTIVES,
  SAIL_SECONDS,
  SLOT_HEIGHT,
  SLOT_WIDTH,
  SLOT_X,
  SLOT_Y,
} from './config.js';

const SCREEN_TITLE = 'title';
const SCREEN_PLAY = 'play';
const SCREEN_WON = 'won';

// Lines for clicks on open water and empty dock: the scene answers, never stays silent.
const AMBIENT_LINES = [
  'The sea sighs against the pilings.',
  'Somewhere out in the dark, a gull complains.',
  'The dock creaks under Mira’s boots.',
  'Cold air smells of salt and faraway rain.',
];

/** The rectangle of the Play again button on the win panel. */
export const PLAY_AGAIN = { x: 530, y: 520, w: 220, h: 52 };

function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function slotAt(x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_HEIGHT) return null;
  for (let i = 0; i < SLOT_X.length; i += 1) {
    if (x >= SLOT_X[i] && x <= SLOT_X[i] + SLOT_WIDTH) return i;
  }
  return null;
}

export function createWorld(random, audio) {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    hasOil: false,
    hasMatches: false,
    oiled: false,
    lit: false,
    sailing: false,
    sailT: 0,
    won: false,
    selected: null,
    dialogue: 'The last ferry waits in the dark. Light the lantern, Mira — or no one sails home tonight.',
    deeds: [false, false, false, false],
    hover: null,
    mouse: { x: 0, y: 0, inside: false },
    ambientIndex: 0,
  };

  function objective() {
    if (state.won) return OBJECTIVES.won;
    if (state.sailing) return OBJECTIVES.sailing;
    if (state.lit) return OBJECTIVES.lit;
    if (state.oiled) return OBJECTIVES.oiled;
    if (state.hasOil && state.hasMatches) return OBJECTIVES.hasBoth;
    if (state.hasOil) return OBJECTIVES.hasOil;
    return OBJECTIVES.start;
  }

  function say(line) {
    state.dialogue = line;
  }

  function openCrate() {
    if (state.hasOil) {
      say('The crate is empty now — just straw and the smell of old rope.');
      return;
    }
    state.hasOil = true;
    state.deeds[0] = true;
    audio.pour();
    say('Mira pries the crate open. Inside, wrapped in oilcloth: an oil can, still half full.');
  }

  function talkToBram() {
    if (!state.hasMatches) {
      state.hasMatches = true;
      state.deeds[1] = true;
      audio.click();
      say('Bram digs in his coat and presses a box of matches into her hand. “Don’t waste them, lass. The wind’s hungry tonight.”');
      return;
    }
    if (!state.oiled) {
      say('Bram squints at the dark lantern. “Oil first, then the match. The wick won’t drink a dry flame.”');
    } else if (!state.lit) {
      say('“Light her up, Mira! The tide won’t wait for a shy flame.”');
    } else {
      say('Bram grins, his beard catching the warm light. “There she is! Now cut her loose!”');
    }
  }

  function useLantern() {
    if (state.lit) {
      say('The lantern burns bright and steady, a warm star over the black water.');
      return;
    }
    if (state.selected === ITEM_OIL) {
      if (state.oiled) {
        say('The reservoir is already full.');
        return;
      }
      state.oiled = true;
      audio.pour();
      say('Mira pours the oil into the lantern’s reservoir. The wick darkens, drinking it in.');
      return;
    }
    if (state.selected === ITEM_MATCHES) {
      if (!state.oiled) {
        audio.strike();
        say('The match hisses and dies. A dry wick won’t hold a flame — it needs oil first.');
        return;
      }
      state.lit = true;
      state.deeds[2] = true;
      audio.strike();
      audio.chime();
      say('The match catches! The lantern flares to life, gold spilling across the dock.');
      return;
    }
    say('The lantern is dark and dry. Its wick needs oil before any match will take.');
  }

  function useRope() {
    if (!state.lit) {
      say('The rope holds the ferry fast to the dock. It stays tied until the lantern burns — the harbour rules are older than Bram.');
      return;
    }
    if (state.sailing) {
      say('The rope is already loose, trailing in the black water.');
      return;
    }
    state.sailing = true;
    state.sailT = 0;
    audio.creak();
    audio.horn();
    say('Mira works the knot loose. The rope slithers into the water — the ferry is free!');
  }

  function examineLighthouse() {
    say('The old lighthouse has stood dark for twenty years, since the night the great storm took its keeper. The town still looks to it first.');
  }

  function misuse(item, targetId) {
    if (item === ITEM_OIL && targetId === HOTSPOT_BRAM) {
      say('Bram chuckles and steps back. “Save the oil for the lantern, lass — I’m flammable enough as it is!”');
      return true;
    }
    if (item === ITEM_MATCHES && targetId === HOTSPOT_CRATE) {
      audio.strike();
      say('The matches spark against the crate lid, then fade. Nothing here needs a flame.');
      return true;
    }
    if (item === ITEM_MATCHES && targetId === HOTSPOT_ROPE) {
      say('Bram shakes his head. “Don’t burn the rope, lass — untie it when the light is up.”');
      return true;
    }
    if (item === ITEM_OIL && targetId === HOTSPOT_ROPE) {
      say('The oil drips onto the rope and the wet wood. The rope just gets slippery.');
      return true;
    }
    if (item === ITEM_OIL && targetId === HOTSPOT_LIGHTHOUSE) {
      say('Oil won’t help the old lighthouse — its lamp has been dark for twenty years.');
      return true;
    }
    if (item === ITEM_MATCHES && targetId === HOTSPOT_LIGHTHOUSE) {
      say('A match flame is a candle next to that old tower. It needs more than a spark.');
      return true;
    }
    return false;
  }

  function useHotspot(spot) {
    audio.unlock();
    if (state.selected && spot.id !== HOTSPOT_LANTERN && misuse(state.selected, spot.id)) {
      // The wrong item answers with a line, then puts itself away: the next click talks.
      state.selected = null;
      return;
    }
    if (state.selected && spot.id === HOTSPOT_LANTERN) {
      useLantern();
      return;
    }
    switch (spot.id) {
      case HOTSPOT_CRATE:
        openCrate();
        break;
      case HOTSPOT_BRAM:
        talkToBram();
        break;
      case HOTSPOT_LANTERN:
        useLantern();
        break;
      case HOTSPOT_ROPE:
        useRope();
        break;
      case HOTSPOT_LIGHTHOUSE:
        examineLighthouse();
        break;
      default:
        break;
    }
  }

  function reset() {
    state.screen = SCREEN_PLAY;
    state.time = 0;
    state.hasOil = false;
    state.hasMatches = false;
    state.oiled = false;
    state.lit = false;
    state.sailing = false;
    state.sailT = 0;
    state.won = false;
    state.selected = null;
    state.deeds = [false, false, false, false];
    state.hover = null;
    state.ambientIndex = 0;
    say('The last ferry waits in the dark. Light the lantern, Mira — or no one sails home tonight.');
  }

  const world = {
    state,
    screen() {
      return state.screen;
    },
    objective,
    reset,

    /** Advance the clock; the ferry's sailing animation finishes into the win screen. */
    step(dt) {
      state.time += dt;
      if (state.sailing && !state.won) {
        state.sailT = Math.min(1, state.sailT + dt / SAIL_SECONDS);
        if (state.sailT >= 1) {
          state.won = true;
          state.deeds[3] = true;
          state.screen = SCREEN_WON;
          state.hover = null;
          audio.chime();
        }
      }
    },

    /** A click at scene coordinates: title starts, win panel restarts, else hotspots and slots. */
    clickAt(x, y) {
      if (state.screen === SCREEN_TITLE) {
        audio.unlock();
        reset();
        return;
      }
      if (state.screen === SCREEN_WON) {
        if (x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w && y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h) {
          reset();
        }
        return;
      }
      const slot = slotAt(x, y);
      if (slot !== null) {
        const items = [state.hasOil ? ITEM_OIL : null, state.hasMatches ? ITEM_MATCHES : null];
        if (items[slot]) {
          state.selected = state.selected === items[slot] ? null : items[slot];
          audio.click();
        }
        return;
      }
      const spot = hotspotAt(x, y);
      if (spot) {
        useHotspot(spot);
        return;
      }
      state.selected = null;
      say(AMBIENT_LINES[state.ambientIndex % AMBIENT_LINES.length]);
      state.ambientIndex += 1;
    },

    /** Hover tracking for the cursor and the tooltip. */
    hoverAt(x, y, inside) {
      state.mouse.x = x;
      state.mouse.y = y;
      state.mouse.inside = inside;
      if (state.screen !== SCREEN_PLAY) {
        state.hover = null;
        return;
      }
      const spot = hotspotAt(x, y);
      state.hover = spot ? spot.id : null;
    },

    /** Keys 1 and 2 pick an inventory item; Escape puts it away; R restarts after a win. */
    key(key) {
      if (state.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
        reset();
        return;
      }
      if (state.screen === SCREEN_WON && (key === 'r' || key === 'R')) {
        reset();
        return;
      }
      if (state.screen !== SCREEN_PLAY) return;
      if (key === 'Escape') {
        state.selected = null;
        return;
      }
      if (key === '1' && state.hasOil) state.selected = ITEM_OIL;
      if (key === '2' && state.hasMatches) state.selected = ITEM_MATCHES;
    },

    /** The deeds, in order, for the win panel. */
    deeds() {
      return DEEDS.map((label, i) => ({ label, done: state.deeds[i] }));
    },
  };

  return world;
}
