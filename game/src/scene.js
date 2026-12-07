// scene.js — paints the dusk harbour: sky, sun, sea, lighthouse, pier, ferry.
// Every shape is drawn by hand on the canvas; no image files, no network.
export const W = 1280;
export const H = 720;
export const HORIZON = 380;
export const WALK_Y = 622;

const SKY_TOP = '#2b1d4e';
const SKY_MID = '#7a3b6e';
const SKY_LOW = '#e0784a';

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, SKY_TOP);
  g.addColorStop(0.55, SKY_MID);
  g.addColorStop(1, SKY_LOW);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON + 2);
  // Setting sun, low over the water.
  const sg = ctx.createRadialGradient(950, 305, 8, 950, 305, 130);
  sg.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sg.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sg.addColorStop(1, 'rgba(255, 140, 70, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(800, 150, 320, 320);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(950, 305, 44, 0, Math.PI * 2);
  ctx.fill();
  // Soft dusk clouds.
  ctx.fillStyle = 'rgba(58, 32, 84, 0.55)';
  for (const [x, y, w] of [[120, 90, 260], [420, 60, 200], [700, 130, 240], [1050, 70, 180]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 170, 110, 0.35)';
  for (const [x, y, w] of [[200, 150, 220], [560, 110, 180], [900, 170, 200]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // First stars, twinkling in the upper sky.
  for (let i = 0; i < 22; i++) {
    const sx = (i * 197) % W;
    const sy = 12 + ((i * 89) % 120);
    const tw = 0.35 + 0.3 * Math.sin(t * 0.0016 + i * 2.1);
    ctx.fillStyle = `rgba(255, 244, 214, ${tw.toFixed(2)})`;
    ctx.fillRect(sx, sy, 2, 2);
  }
}

function lighthouse(ctx) {
  // Distant headland with the old lighthouse — the scene's background focal point.
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.lineTo(0, 300);
  ctx.quadraticCurveTo(120, 260, 260, 300);
  ctx.lineTo(330, HORIZON);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1430';
  ctx.fillRect(128, 196, 34, 108);
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.moveTo(122, 196);
  ctx.lineTo(168, 196);
  ctx.lineTo(160, 178);
  ctx.lineTo(130, 178);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(136, 182, 18, 12);
  // Its beam sweeps faintly across the dusk.
  const bg = ctx.createLinearGradient(160, 188, 700, 240);
  bg.addColorStop(0, 'rgba(255, 233, 168, 0.28)');
  bg.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(154, 186);
  ctx.lineTo(700, 250);
  ctx.lineTo(700, 300);
  ctx.lineTo(154, 194);
  ctx.closePath();
  ctx.fill();
}

function sea(ctx, t) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, 560);
  g.addColorStop(0, '#c96a4e');
  g.addColorStop(0.4, '#5a3a63');
  g.addColorStop(1, '#33264f');
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, 182);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.5)';
  for (let i = 0; i < 26; i++) {
    const y = HORIZON + 12 + ((i * 37) % 150);
    const wob = Math.sin(t * 0.0012 + i * 1.7) * 8;
    const w = 26 + ((i * 53) % 60);
    ctx.fillRect(905 + wob - w / 2, y, w, 3);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  for (let i = 0; i < 18; i++) {
    const y = HORIZON + 8 + ((i * 61) % 160);
    const x = (i * 173) % W;
    ctx.fillRect(x, y, 40 + ((i * 29) % 50), 2);
  }
  // Slow ripples drifting across the water.
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const rx = 240 + i * 190;
    const ry = HORIZON + 30 + ((i * 53) % 120);
    const rr = 18 + ((t * 0.02 + i * 40) % 46);
    ctx.beginPath();
    ctx.ellipse(rx, ry, rr, rr * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function ferry(ctx, t, sail, untied) {
  // The last ferry, moored at the pier's end, waiting for its light.
  // Once untied she sails away to the right, easing out over the sail.
  const bob = Math.sin(t * 0.0009) * 2;
  const ease = sail * sail;
  const dx = ease * 560;
  ctx.save();
  ctx.translate(dx, bob);
  ctx.fillStyle = '#3a2b4d';
  ctx.beginPath();
  ctx.moveTo(1010, 470);
  ctx.lineTo(1250, 470);
  ctx.lineTo(1225, 520);
  ctx.lineTo(1035, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a7a';
  ctx.fillRect(1060, 420, 140, 52);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 4; i++) ctx.fillRect(1072 + i * 32, 434, 20, 24);
  ctx.fillStyle = '#3a2b4d';
  ctx.fillRect(1115, 392, 26, 30);
  ctx.fillStyle = '#e0784a';
  ctx.beginPath();
  ctx.moveTo(1115, 392);
  ctx.lineTo(1141, 392);
  ctx.lineTo(1141, 378);
  ctx.closePath();
  ctx.fill();
  // Rope to the pier — gone once Mira unties her.
  if (!untied) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1010, 478);
    ctx.quadraticCurveTo(985, 500, 975, 540);
    ctx.stroke();
  }
  ctx.restore();
}

function pier(ctx) {
  // Wooden pier deck, planks running toward the viewer.
  const g = ctx.createLinearGradient(0, 545, 0, H);
  g.addColorStop(0, '#6a4a33');
  g.addColorStop(1, '#4a3222');
  ctx.fillStyle = g;
  ctx.fillRect(0, 545, W, H - 545);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 545);
    ctx.lineTo(x - 40, H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(W, 600);
  ctx.moveTo(0, 660);
  ctx.lineTo(W, 660);
  ctx.stroke();
  // Deck edge and posts.
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(0, 545, W, 10);
  ctx.fillStyle = '#54402c';
  for (const x of [60, 420, 780, 1140]) {
    ctx.fillRect(x, 520, 26, 60);
    ctx.beginPath();
    ctx.arc(x + 13, 520, 15, Math.PI, 0);
    ctx.fill();
  }
}

function lanternPost(ctx, lit) {
  // The lantern post — the puzzle's heart and the scene's foreground focal point.
  const x = 1080;
  ctx.strokeStyle = '#241a30';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, 560);
  ctx.lineTo(x, 330);
  ctx.stroke();
  ctx.strokeStyle = '#241a30';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, 330);
  ctx.quadraticCurveTo(x - 26, 300, x - 52, 306);
  ctx.stroke();
  const lx = x - 52;
  if (lit) {
    // A wide golden glow, and warm light spilling onto the pier and water.
    const glow = ctx.createRadialGradient(lx, 330, 6, lx, 330, 200);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.9)');
    glow.addColorStop(0.4, 'rgba(255, 180, 80, 0.38)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 200, 130, 400, 400);
    const spill = ctx.createRadialGradient(lx, 620, 10, lx, 620, 260);
    spill.addColorStop(0, 'rgba(255, 200, 110, 0.30)');
    spill.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = spill;
    ctx.fillRect(lx - 260, 380, 520, 340);
  }
  ctx.fillStyle = '#241a30';
  ctx.fillRect(lx - 20, 306, 40, 8);
  ctx.fillStyle = lit ? '#ffe9a8' : '#4a4458';
  ctx.beginPath();
  ctx.moveTo(lx - 16, 314);
  ctx.lineTo(lx + 16, 314);
  ctx.lineTo(lx + 11, 348);
  ctx.lineTo(lx - 11, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.fillRect(lx - 18, 348, 36, 6);
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(lx, 331, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function crate(ctx) {
  // The supply crate, half-open, where the oil can waits.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(120, 486, 96, 74);
  ctx.fillStyle = '#7a5a36';
  ctx.fillRect(120, 486, 96, 12);
  ctx.strokeStyle = '#5a4026';
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 486, 96, 74);
  ctx.beginPath();
  ctx.moveTo(120, 486);
  ctx.lineTo(216, 560);
  ctx.moveTo(216, 486);
  ctx.lineTo(120, 560);
  ctx.stroke();
  ctx.fillStyle = '#a8845a';
  ctx.fillRect(132, 474, 72, 14);
  ctx.save();
  ctx.translate(168, 480);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#a8845a';
  ctx.fillRect(-36, -7, 72, 14);
  ctx.restore();
  // Coiled rope beside the crate.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(262, 548, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(262, 548, 9, 0, Math.PI * 2);
  ctx.stroke();
}

function fireflies(ctx, t) {
  // Fireflies drifting over the pier at dusk — the scene's ambient life.
  for (let i = 0; i < 14; i++) {
    const fx = 60 + ((i * 173) % 1160) + Math.sin(t * 0.0006 + i * 1.9) * 26;
    const fy = 470 + ((i * 67) % 150) + Math.cos(t * 0.0008 + i * 2.7) * 14;
    const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0022 + i * 3.3));
    ctx.fillStyle = `rgba(255, 233, 150, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawScene(ctx, t, lit, sail = 0, untied = false) {
  sky(ctx, t);
  lighthouse(ctx);
  sea(ctx, t);
  ferry(ctx, t, sail, untied);
  pier(ctx);
  crate(ctx);
  lanternPost(ctx, lit);
  fireflies(ctx, t);
}
