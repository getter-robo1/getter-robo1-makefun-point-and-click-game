// inventory.js — the inventory strip: two objects, drawn and clickable.
// Items are collected by playing, never by combining everything with
// everything: each item has one true use, and the game tells you when a
// use is wrong instead of letting you brute-force it.
export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Oil Can',
    use: 'Pour oil into the lantern',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    use: 'Strike a match at the lantern',
  },
};

export function makeInventory() {
  return { items: [], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.some((it) => it.id === id);
}

export function addItem(inv, id) {
  if (!hasItem(inv, id)) inv.items.push(ITEMS[id]);
}

export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}

export function selectedItem(inv) {
  return inv.selected ? ITEMS[inv.selected] : null;
}

// Strip geometry, shared with input hit-testing and the renderer.
export const STRIP = { x: 0, y: 656, w: 1280, h: 64, slot: 76, gap: 14 };

export function slotRect(index) {
  const total = 2 * STRIP.slot + STRIP.gap;
  const x0 = (STRIP.w - total) / 2 + index * (STRIP.slot + STRIP.gap);
  return { x: x0, y: STRIP.y + 8, w: STRIP.slot, h: 48 };
}

export function itemAt(px, py, inv) {
  for (let i = 0; i < inv.items.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return inv.items[i];
  }
  return null;
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(x, y + 8, 26, 22);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x + 20, y + 2, 16, 8);
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 6);
  ctx.lineTo(x + 46, y + 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x + 12, y + 18, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawMatches(ctx, x, y) {
  ctx.fillStyle = '#c94f43';
  ctx.fillRect(x, y + 10, 34, 20);
  ctx.fillStyle = '#f2e6c9';
  ctx.fillRect(x + 3, y + 13, 28, 14);
  ctx.strokeStyle = '#8a2f26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 14);
  ctx.lineTo(x + 8, y + 26);
  ctx.moveTo(x + 17, y + 14);
  ctx.lineTo(x + 17, y + 26);
  ctx.moveTo(x + 26, y + 14);
  ctx.lineTo(x + 26, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x + 40, y + 8, 3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawInventory(ctx, inv) {
  ctx.fillStyle = 'rgba(20, 14, 32, 0.92)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#8a7aa8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('INVENTORY', 16, STRIP.y + 30);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6a5a88';
  ctx.fillText('click an item, then click where to use it', 16, STRIP.y + 50);
  for (let i = 0; i < 2; i++) {
    const r = slotRect(i);
    const item = inv.items[i];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = item && inv.selected === item.id ? '#ffe9a8' : 'rgba(255, 233, 168, 0.45)';
    ctx.lineWidth = item && inv.selected === item.id ? 3 : 1.5;
    ctx.setLineDash(item ? [] : [5, 5]);
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (item) {
      if (item.id === 'oil') drawOilCan(ctx, r.x + 14, r.y + 3);
      else drawMatches(ctx, r.x + 18, r.y + 3);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(item.name, r.x + 6, r.y + r.h - 6);
    } else {
      ctx.fillStyle = '#6a5a88';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('empty', r.x + 22, r.y + 29);
    }
  }
  // Selected-item hint on the right.
  const sel = selectedItem(inv);
  if (sel) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${sel.name} — ${sel.use}`, STRIP.w - 16, STRIP.y + 38);
    ctx.textAlign = 'left';
  }
}
