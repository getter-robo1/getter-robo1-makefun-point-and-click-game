// character.js — draws Mira, the ferry keeper you play, and Old Bram, the fisherman.
// Both are original silhouettes painted with canvas shapes; Mira walks the pier.
import { WALK_Y } from './scene.js';

export function makeMira(x) {
  return { x, targetX: x, walking: false, facing: 1, step: 0 };
}

export function updateMira(mira, dt) {
  const speed = 260; // pixels per second, brisk enough that walking never feels like waiting
  const dx = mira.targetX - mira.x;
  if (Math.abs(dx) > 4) {
    const move = Math.sign(dx) * Math.min(Math.abs(dx), (speed * dt) / 1000);
    mira.x += move;
    mira.facing = Math.sign(dx);
    mira.walking = true;
    mira.step += dt * 0.02;
  } else {
    mira.walking = false;
  }
  mira.x = Math.max(40, Math.min(1240, mira.x));
}

function drawMira(ctx, mira) {
  const x = mira.x;
  const y = WALK_Y;
  const bob = mira.walking ? Math.abs(Math.sin(mira.step)) * 3 : Math.sin(Date.now() * 0.002) * 1;
  const legSwing = mira.walking ? Math.sin(mira.step) * 8 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(1.15 * mira.facing, 1.15);
  // Legs.
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Teal coat.
  ctx.fillStyle = '#2f7d7a';
  ctx.beginPath();
  ctx.moveTo(-13, -72);
  ctx.lineTo(13, -72);
  ctx.lineTo(17, -30);
  ctx.lineTo(-17, -30);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#c94f43';
  ctx.fillRect(-10, -74, 20, 8);
  ctx.beginPath();
  ctx.moveTo(-8, -68);
  ctx.quadraticCurveTo(-26, -64 + Math.sin(Date.now() * 0.004) * 3, -30, -58);
  ctx.lineTo(-22, -54);
  ctx.quadraticCurveTo(-12, -60, -6, -66);
  ctx.closePath();
  ctx.fill();
  // Head and hair bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2438';
  ctx.beginPath();
  ctx.arc(0, -87, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-9, -96, 6, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in hand — she carries her own small light.
  ctx.strokeStyle = '#241a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -52);
  ctx.lineTo(20, -44);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(17, -44, 8, 10);
  ctx.restore();
}

function drawBram(ctx, t, mood) {
  // Old Bram: yellow oilskin, grey beard, flat cap, rod leaning at his side.
  const x = 520;
  const y = WALK_Y;
  const sway = Math.sin(t * 0.001) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.scale(1.15, 1.15);
  // Rod.
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(44, -110);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 230, 200, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, -110);
  ctx.quadraticCurveTo(52, -70, 46, -20);
  ctx.stroke();
  // Legs and boots.
  ctx.strokeStyle = '#3a3226';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.lineTo(-7, 0);
  ctx.moveTo(0, -36);
  ctx.lineTo(7, 0);
  ctx.stroke();
  // Yellow oilskin coat.
  ctx.fillStyle = '#d9a62e';
  ctx.beginPath();
  ctx.moveTo(-15, -76);
  ctx.lineTo(15, -76);
  ctx.lineTo(19, -32);
  ctx.lineTo(-19, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8891f';
  ctx.fillRect(-19, -52, 38, 5);
  // Beard and face.
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-10, -84);
  ctx.quadraticCurveTo(0, -62, 10, -84);
  ctx.quadraticCurveTo(0, -78, -10, -84);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#4a5a3a';
  ctx.beginPath();
  ctx.ellipse(0, -97, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -99, 28, 4);
  // He waves a little when he is glad — after Mira lights the lantern.
  if (mood === 'grateful') {
    ctx.strokeStyle = '#d9a62e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(12, -66);
    ctx.quadraticCurveTo(30, -84, 26, -100 + Math.sin(t * 0.008) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCharacters(ctx, mira, bramMood, t) {
  drawBram(ctx, t, bramMood);
  drawMira(ctx, mira);
}
