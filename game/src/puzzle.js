// puzzle.js — the puzzle state machine. One story, one chain, no
// combine-everything-with-everything: oil first, then a flame, and the
// ferry sails. Every wrong use answers with a story line, not silence.
import { addItem, hasItem } from './inventory.js';
import { bramLine, miraLines, say } from './dialogue.js';

export function makeFlags() {
  return { metBram: false, gotOil: false, oiled: false, lit: false, won: false };
}

export function bramMood(flags) {
  return flags.lit ? 'grateful' : 'idle';
}

// What happens when Mira arrives at a hotspot. `used` is the selected
// inventory item (or null for a plain click). Returns true when the click
// did something worth a sound.
export function useHotspot(game, hotspotId, used) {
  const { flags, inv, dialogue } = game;
  const L = miraLines();
  if (hotspotId === 'crate') {
    if (used) {
      if (used.id === 'matches') say(dialogue, 'Mira', L.matchesOnCrate);
      else say(dialogue, 'Mira', 'Mira: The oil stays in the can until the lantern needs it.');
      return false;
    }
    if (!flags.gotOil) {
      flags.gotOil = true;
      addItem(inv, 'oil');
      say(dialogue, 'Mira', L.crateFirst);
      return true;
    }
    say(dialogue, 'Mira', L.crateEmpty);
    return false;
  }
  if (hotspotId === 'bram') {
    if (used) {
      if (used.id === 'oil') say(dialogue, 'Bram', L.oilOnBram);
      else say(dialogue, 'Bram', L.matchesOnBram);
      return false;
    }
    if (!flags.metBram) {
      const firstLine = bramLine(flags);
      flags.metBram = true;
      addItem(inv, 'matches');
      say(dialogue, 'Bram', firstLine, 12000);
      return true;
    }
    say(dialogue, 'Bram', bramLine(flags), 12000);
    return false;
  }
  if (hotspotId === 'lantern') {
    if (flags.lit) {
      say(dialogue, 'Mira', L.lanternLit);
      return false;
    }
    if (used && used.id === 'oil') {
      if (flags.oiled) {
        say(dialogue, 'Mira', L.oilOnLanternDone);
        return false;
      }
      flags.oiled = true;
      say(dialogue, 'Mira', L.lanternOiled);
      return true;
    }
    if (used && used.id === 'matches') {
      if (!flags.oiled) {
        say(dialogue, 'Mira', L.matchesOnLanternDry);
        return false;
      }
      flags.lit = true;
      flags.won = true;
      say(dialogue, 'Mira', L.lanternLit, 0);
      return true;
    }
    say(dialogue, 'Mira', flags.oiled ? L.lanternOiled : L.lanternDry);
    return false;
  }
  return false;
}

export function objectiveLine(flags) {
  if (flags.lit) return 'The lantern burns — the last ferry sails tonight!';
  if (flags.oiled) return 'The lantern is oiled. Strike a match and light it.';
  if (flags.gotOil) return 'Oil in hand. Now light the lantern — ask Bram for a flame.';
  return 'Light the lantern so the last ferry can sail.';
}

// Has the player done anything Bram would remember? Used for the win panel.
export function rememberedDeeds(flags) {
  const deeds = [];
  if (flags.gotOil) deeds.push('took the oil from his crate');
  if (flags.oiled) deeds.push('oiled the lantern');
  if (flags.lit) deeds.push('lit the lantern');
  return deeds;
}

export { hasItem };
