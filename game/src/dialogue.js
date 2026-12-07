// dialogue.js — every spoken line, and Old Bram's memory.
// Bram's words change with what Mira has done: he remembers the oil, the
// matches and the lit lantern, and says so. No line ever repeats the same
// way twice — the scene is worth re-reading.
export function makeDialogue() {
  return { speaker: '', line: '', until: 0 };
}

// Show a line for a while (0 = until replaced). Returns the dialogue object.
export function say(dialogue, speaker, line, ms = 9000) {
  dialogue.speaker = speaker;
  dialogue.line = line;
  dialogue.until = ms > 0 ? Date.now() + ms : 0;
  return dialogue;
}

export function dialogueVisible(dialogue) {
  return dialogue.line !== '' && (dialogue.until === 0 || Date.now() < dialogue.until);
}

// Bram remembers: his greeting depends on the puzzle flags.
export function bramLine(flags) {
  if (flags.lit) {
    return 'Bram: You lit her, Mira! The ferry sails tonight — and I will tell every soul on this pier it was you.';
  }
  if (flags.oiled) {
    return 'Bram: You oiled her! Now strike one of my matches — the dark is already losing.';
  }
  if (flags.metBram) {
    return 'Bram: Still dark, still dry. The oil can is in my crate, mind — take it, and be quick about it.';
  }
  return 'Bram: Evening, Mira. The lantern is dark and the last ferry cannot sail without her light. Take my matches — but the lamp is dry as bone. It needs oil first.';
}

export function miraLines() {
  return {
    crateFirst: 'Mira: An oil can, still half full. The lantern will drink this gladly.',
    crateEmpty: 'Mira: Only rope and old nets left in the crate now.',
    lanternDry: 'Mira: The lantern is dark — and dry. Oil first, then a flame.',
    lanternOiled: 'Mira: The wick drinks the oil. Now it only needs a flame.',
    lanternLit: 'Mira: Light! Golden, warm light — the ferry can sail!',
    oilOnBram: 'Bram: Ha! Save the oil for the lamp, lass — I am slippery enough already.',
    matchesOnCrate: 'Mira: No need to set the supplies alight. The lantern is the one that is thirsty for fire.',
    matchesOnBram: 'Bram: Keep them, Mira. I gave you those matches for the lantern, not for me.',
    oilOnLanternDone: 'Mira: Already oiled. It is the flame we are waiting for now.',
    matchesOnLanternDry: 'Mira: A match alone will not catch on a dry wick. Oil first.',
    ropeBefore: 'Mira: The ferry is tied fast. She sails when the lantern burns.',
    ropeUntied: 'Mira: The rope comes free — the ferry is away!',
    itemOnRope: 'Mira: No — the rope answers to hands, not to that.',
    lighthouse: 'Mira: The old lighthouse has stood dark for years. That is why this little lantern matters so much tonight.',
    walkHint: 'Mira: (Click a glowing ring to walk over and use it.)',
  };
}
