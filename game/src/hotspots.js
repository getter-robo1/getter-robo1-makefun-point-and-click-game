// hotspots.js — the five usable hotspots: what they are, where they are,
// what they look like when hovered, and what the cursor should say about them.
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Lantern Post',
    hint: 'The ferry lantern — dark and dry',
    x: 1028, y: 300, w: 104, h: 120,
    // Stand spot for Mira when she walks here.
    standX: 980,
  },
  {
    id: 'crate',
    label: 'Supply Crate',
    hint: 'Something rattles inside',
    x: 108, y: 460, w: 130, h: 110,
    standX: 300,
  },
  {
    id: 'bram',
    label: 'Old Bram',
    hint: 'The fisherman — talk to him',
    x: 478, y: 520, w: 90, h: 105,
    standX: 620,
  },
  {
    id: 'rope',
    label: 'Mooring Rope',
    hint: 'The ferry is tied fast',
    x: 940, y: 460, w: 90, h: 90,
    standX: 900,
  },
  {
    id: 'lighthouse',
    label: 'Lighthouse',
    hint: 'The old light on the headland',
    x: 108, y: 160, w: 80, h: 130,
    standX: 300,
  },
];

export function hotspotAt(px, py, flags) {
  for (const h of HOTSPOTS) {
    // Once untied, the rope is gone with the ferry — nothing left to click.
    if (h.id === 'rope' && flags && flags.untied) continue;
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

export function drawHotspotMarkers(ctx, t, hovered, lit, flags) {
  // A soft pulsing ring plus a floating label, so every hotspot looks usable.
  for (const h of HOTSPOTS) {
    if (h.id === 'rope' && flags && flags.untied) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 1 + Math.sin(t * 0.003 + cx) * 0.08;
    const active = hovered && hovered.id === h.id;
    ctx.save();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(255, 233, 168, 0.75)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, (h.w / 2 + 8) * pulse, (h.h / 2 + 8) * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label chip above the hotspot.
    const label = h.id === 'lantern' && lit ? 'Lantern — LIT' : h.label;
    ctx.font = 'bold 15px system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const lx = cx - tw / 2 - 9;
    const ly = h.y - 34;
    ctx.fillStyle = 'rgba(20, 14, 32, 0.82)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, tw + 18, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, lx + 9, ly + 18);
    ctx.restore();
  }
}
