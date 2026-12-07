// render.js — the HUD over the painted scene: objective bar, dialogue box,
// tooltip, inventory strip and the win panel. All canvas-drawn, no DOM.
import { W, H } from './scene.js';
import { drawHotspotMarkers } from './hotspots.js';
import { drawInventory } from './inventory.js';
import { dialogueVisible } from './dialogue.js';
import { objectiveLine, rememberedDeeds } from './puzzle.js';
import { tooltipFor, winButtonRect } from './input.js';

function drawObjective(ctx, flags) {
  ctx.fillStyle = 'rgba(20, 14, 32, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 12, 560, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('✦ ' + objectiveLine(flags), 30, 34);
}

function drawDialogue(ctx, dialogue) {
  if (!dialogueVisible(dialogue)) return;
  const x = 16;
  const y = 56;
  const w = 760;
  const h = 78;
  ctx.fillStyle = 'rgba(20, 14, 32, 0.88)';
  ctx.strokeStyle = 'rgba(255, 233, 168, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(dialogue.speaker, x + 16, y + 26);
  ctx.fillStyle = '#f5efe0';
  ctx.font = '16px system-ui, sans-serif';
  wrapText(ctx, dialogue.line, x + 16, y + 52, w - 32, 21);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawTooltip(ctx, game) {
  // No tooltip over the win panel or while the ferry sails away.
  if (game.flags.won || game.flags.sailing) return;
  const tip = tooltipFor(game);
  if (!tip) return;
  const { x, y } = game.input.mouse;
  ctx.font = 'bold 14px system-ui, sans-serif';
  const tw = ctx.measureText(tip).width;
  const tx = Math.max(8, Math.min(W - tw - 26, x + 16));
  const ty = Math.max(8, y - 34);
  ctx.fillStyle = 'rgba(20, 14, 32, 0.92)';
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw + 18, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(tip, tx + 9, ty + 18);
}

function drawWinPanel(ctx, game) {
  const deeds = rememberedDeeds(game.flags);
  ctx.fillStyle = 'rgba(20, 14, 32, 0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = 340;
  const y = 170;
  const w = 600;
  const h = 330;
  ctx.fillStyle = '#2b1d4e';
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Ferry Sails!', 640, y + 58);
  ctx.fillStyle = '#f5efe0';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Golden light spills across the water.', 640, y + 96);
  ctx.fillText('The ferry horn sounds. The night is saved.', 640, y + 122);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Bram will remember:', 640, y + 168);
  ctx.fillStyle = '#f5efe0';
  ctx.font = '16px system-ui, sans-serif';
  deeds.forEach((d, i) => ctx.fillText('• Mira ' + d, 640, y + 196 + i * 24));
  const b = winButtonRect();
  ctx.fillStyle = '#c94f43';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Play again', 640, b.y + 34);
  ctx.textAlign = 'left';
}

export function drawHUD(ctx, game, t) {
  drawObjective(ctx, game.flags);
  drawDialogue(ctx, game.dialogue);
  drawHotspotMarkers(ctx, t, game.input.hovered, game.flags.lit, game.flags);
  drawInventory(ctx, game.inv);
  drawTooltip(ctx, game);
  if (game.flags.won) drawWinPanel(ctx, game);
}
