// input.js — mouse and keyboard: walking, hotspot clicks, inventory use,
// and the cursor that says what answers back. A click on a hotspot while
// Mira is walking retargets her at once — walking and using answer together.
import { hotspotAt } from './hotspots.js';
import { itemAt, selectItem } from './inventory.js';
import { STRIP } from './inventory.js';
import { unlockAudio } from './audio.js';

export function makeInput() {
  return { mouse: { x: -1, y: -1 }, hovered: null, hoveredItem: null, pending: null };
}

function canvasPos(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / rect.width;
  const sy = canvas.height / rect.height;
  return { x: (ev.clientX - rect.left) * sx, y: (ev.clientY - rect.top) * sy };
}

export function attachInput(canvas, game) {
  const input = game.input;
  const updateHover = (pos) => {
    input.mouse = pos;
    input.hovered = pos.y < STRIP.y ? hotspotAt(pos.x, pos.y, game.flags) : null;
    input.hoveredItem = pos.y >= STRIP.y ? itemAt(pos.x, pos.y, game.inv) : null;
    // The cursor says what answers back: pointer over anything usable.
    canvas.style.cursor = input.hovered || input.hoveredItem ? 'pointer' : 'default';
  };

  canvas.addEventListener('mousemove', (ev) => updateHover(canvasPos(canvas, ev)));

  canvas.addEventListener('click', (ev) => {
    unlockAudio(game.audio);
    const pos = canvasPos(canvas, ev);
    updateHover(pos);
    if (game.flags.won) {
      const b = winButtonRect();
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        game.reset();
      }
      return;
    }
    // While the ferry sails away, the ending plays out — no more clicks.
    if (game.flags.sailing) return;
    // Inventory first: picking an item selects it.
    if (pos.y >= STRIP.y) {
      const item = itemAt(pos.x, pos.y, game.inv);
      if (item) selectItem(game.inv, item.id);
      return;
    }
    const hotspot = hotspotAt(pos.x, pos.y, game.flags);
    if (hotspot) {
      // Walk there, then use it — even if she is already walking elsewhere.
      game.mira.targetX = hotspot.standX;
      input.pending = { hotspotId: hotspot.id, used: game.inv.selected };
      return;
    }
    // Empty pier: just walk.
    input.pending = null;
    game.mira.targetX = Math.max(40, Math.min(1240, pos.x));
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === '1' && game.inv.items[0]) selectItem(game.inv, game.inv.items[0].id);
    if (ev.key === '2' && game.inv.items[1]) selectItem(game.inv, game.inv.items[1].id);
    if (ev.key === 'Escape') game.inv.selected = null;
    if (ev.key === 'm' || ev.key === 'M') game.audio.muted = !game.audio.muted;
  });
}

// Win panel's "Play again" button, shared with the renderer.
export function winButtonRect() {
  return { x: 540, y: 470, w: 200, h: 52 };
}

// Tooltip text for whatever the mouse is over right now.
export function tooltipFor(game) {
  const { hovered, hoveredItem } = game.input;
  if (hoveredItem) return `${hoveredItem.name} — ${hoveredItem.use}`;
  if (hovered) {
    const sel = game.inv.selected;
    if (sel) return `Use ${sel} on ${hovered.label}`;
    return `${hovered.label} — ${hovered.hint}`;
  }
  return '';
}
