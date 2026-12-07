// Lantern of the Last Ferry — shared constants: the view, the clock, and every hotspot.
// One file, one job: nothing here draws or decides, it only names things.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const STEP = 1 / 60;
export const SAIL_SECONDS = 2.5;

// Hotspot ids, used by the world, the renderer and the input layer alike.
export const HOTSPOT_CRATE = 'crate';
export const HOTSPOT_BRAM = 'bram';
export const HOTSPOT_LANTERN = 'lantern';
export const HOTSPOT_ROPE = 'rope';
export const HOTSPOT_LIGHTHOUSE = 'lighthouse';

// Where each hotspot lives on the 1280x720 scene, and the name the tooltip shows.
export const HOTSPOTS = [
  { id: HOTSPOT_LIGHTHOUSE, name: 'Old Lighthouse', x: 36, y: 150, w: 170, h: 290 },
  { id: HOTSPOT_CRATE, name: 'Wooden Crate', x: 205, y: 470, w: 130, h: 110 },
  { id: HOTSPOT_LANTERN, name: 'Lantern Post', x: 655, y: 330, w: 110, h: 250 },
  { id: HOTSPOT_ROPE, name: 'Mooring Rope', x: 795, y: 525, w: 160, h: 80 },
  { id: HOTSPOT_BRAM, name: 'Old Bram', x: 855, y: 395, w: 110, h: 185 },
];

// The inventory strip: two slots, bottom left of the screen.
export const SLOT_WIDTH = 64;
export const SLOT_HEIGHT = 44;
export const SLOT_Y = 666;
export const SLOT_X = [24, 96];
export const ITEM_OIL = 'oil';
export const ITEM_MATCHES = 'matches';
export const ITEM_NAMES = { [ITEM_OIL]: 'Oil Can', [ITEM_MATCHES]: 'Matches' };

// The four deeds the win panel ticks off, in story order.
export const DEEDS = [
  'Found the oil can',
  "Borrowed Bram's matches",
  'Lit the lantern',
  'Untied the mooring rope',
];

// The objective line at the top of the screen, one per stage of the puzzle.
export const OBJECTIVES = {
  start: 'Find oil for the lantern — search the crate on the dock.',
  hasOil: 'Oil in hand. Old Bram usually carries matches — talk to him.',
  hasBoth: 'Oil the lantern post, then light it with a match.',
  oiled: 'The lantern is oiled. Strike a match and light it.',
  lit: 'The lantern burns! Untie the mooring rope…',
  sailing: 'The ferry is leaving — wave her off!',
  won: 'The last ferry sails home.',
};
