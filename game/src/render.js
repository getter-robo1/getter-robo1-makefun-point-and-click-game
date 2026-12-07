// Every pixel of the game: a dusk harbour painted fresh each frame on one canvas.
// The renderer never decides anything — it reads the world's state and paints what is true.
import { createRandom, range } from './random.js';
import {
  DEEDS,
  HOTSPOTS,
  ITEM_NAMES,
  ITEM_OIL,
  SLOT_HEIGHT,
  SLOT_WIDTH,
  SLOT_X,
  SLOT_Y,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { PLAY_AGAIN } from './world.js';

const GOLD = '#f2c14e';
const INK = '#0d1526';

/** Word-wrap a line to a maximum width, at most two lines for the dialogue bar. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const seed = createRandom(20261207);
  const stars = [];
  for (let i = 0; i < 80; i += 1) {
    stars.push({ x: range(seed, 0, VIEW_WIDTH), y: range(seed, 0, 400), r: range(seed, 0.5, 1.8), speed: range(seed, 0.6, 2.2), phase: range(seed, 0, Math.PI * 2) });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({ x: range(seed, 100, 1200), y: range(seed, 200, 560), dx: range(seed, 8, 22), dy: range(seed, 6, 16), speed: range(seed, 0.4, 1.1), phase: range(seed, 0, Math.PI * 2) });
  }
  const ripples = [];
  for (let i = 0; i < 9; i += 1) {
    ripples.push({ x: range(seed, 0, VIEW_WIDTH), y: range(seed, 450, 700), w: range(seed, 40, 110), speed: range(seed, 6, 16) });
  }

  function drawSky(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, '#10182c');
    sky.addColorStop(0.55, '#2a3350');
    sky.addColorStop(0.8, '#5c3a3c');
    sky.addColorStop(1, '#8a4a2e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_WIDTH, 430);
    for (const star of stars) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * star.speed + star.phase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A pale moon over the water.
    const moonGlow = ctx.createRadialGradient(1120, 90, 8, 1120, 90, 70);
    moonGlow.addColorStop(0, 'rgba(235, 230, 200, 0.5)');
    moonGlow.addColorStop(1, 'rgba(235, 230, 200, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(1040, 10, 160, 160);
    ctx.fillStyle = '#e9e2c4';
    ctx.beginPath();
    ctx.arc(1120, 90, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(time) {
    const sea = ctx.createLinearGradient(0, 430, 0, VIEW_HEIGHT);
    sea.addColorStop(0, '#1b2f4a');
    sea.addColorStop(1, '#0b1727');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 430, VIEW_WIDTH, VIEW_HEIGHT - 430);
    ctx.strokeStyle = 'rgba(160, 190, 220, 0.14)';
    ctx.lineWidth = 2;
    for (const ripple of ripples) {
      const x = ((ripple.x + time * ripple.speed) % (VIEW_WIDTH + 120)) - 60;
      ctx.beginPath();
      ctx.ellipse(x, ripple.y, ripple.w, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawLighthouse() {
    // A dark headland, then the tower that has stood dark for twenty years.
    ctx.fillStyle = '#131c2c';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(90, 390, 210, 420);
    ctx.quadraticCurveTo(280, 440, 300, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#232f45';
    ctx.beginPath();
    ctx.moveTo(86, 420);
    ctx.lineTo(98, 196);
    ctx.lineTo(152, 196);
    ctx.lineTo(164, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e3d57';
    ctx.fillRect(76, 182, 98, 16);
    ctx.fillStyle = '#1a2436';
    ctx.fillRect(88, 152, 74, 30);
    ctx.fillStyle = '#0c1424';
    ctx.fillRect(96, 158, 58, 18);
    ctx.fillStyle = '#2e3d57';
    ctx.beginPath();
    ctx.moveTo(84, 152);
    ctx.lineTo(125, 132);
    ctx.lineTo(166, 152);
    ctx.closePath();
    ctx.fill();
  }

  function drawDock() {
    const tones = ['#6b4a2f', '#7a5636', '#64452c'];
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = tones[i % 3];
      ctx.fillRect(0, 540 + i * 17, 880, 15);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(0, 540 + i * 17 + 13, 880, 2);
    }
    ctx.fillStyle = '#4a3420';
    for (const postX of [120, 420, 760]) {
      ctx.fillRect(postX, 600, 18, 70);
    }
    // Nails along the planks.
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    for (let x = 40; x < 880; x += 80) {
      ctx.beginPath();
      ctx.arc(x, 548, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFerry(state) {
    const bob = Math.sin(state.time * 1.8) * 3;
    const sailX = state.sailT * 300;
    const x0 = 940 + sailX;
    const y0 = 545 + bob;
    ctx.save();
    ctx.translate(x0, y0);
    // Hull.
    ctx.fillStyle = '#7a2e22';
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(300, 0);
    ctx.lineTo(280, 42);
    ctx.quadraticCurveTo(140, 58, -20, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-40, 0, 340, 6);
    // Cabin.
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(20, -72, 200, 72);
    ctx.fillStyle = '#8a2f23';
    ctx.fillRect(20, -72, 200, 8);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = state.lit ? '#ffd27a' : '#22303f';
      ctx.fillRect(36 + i * 48, -58, 30, 30);
    }
    // Funnel and mast.
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(238, -118, 34, 48);
    ctx.fillStyle = GOLD;
    ctx.fillRect(238, -118, 34, 8);
    ctx.strokeStyle = '#3a2e22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(60, -72);
    ctx.lineTo(60, -128);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(60, -128);
    ctx.lineTo(92, -120);
    ctx.lineTo(60, -110);
    ctx.closePath();
    ctx.fill();
    // Railing.
    ctx.strokeStyle = 'rgba(232, 217, 176, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -6);
    ctx.lineTo(290, -6);
    ctx.stroke();
    ctx.restore();
  }

  function drawRope(state) {
    ctx.strokeStyle = '#c9b18a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (state.sailing || state.won) {
      // The knot is undone: a loose end dangles from the cleat into the water.
      ctx.moveTo(825, 560);
      ctx.quadraticCurveTo(838, 585, 830, 606);
    } else {
      ctx.moveTo(825, 560);
      ctx.quadraticCurveTo(865, 572, 905, 548);
    }
    ctx.stroke();
  }

  function drawCrate(state) {
    ctx.fillStyle = '#8a6a3e';
    ctx.fillRect(205, 500, 130, 80);
    ctx.fillStyle = '#75572f';
    ctx.fillRect(205, 500, 130, 10);
    ctx.fillRect(205, 536, 130, 8);
    ctx.strokeStyle = '#5a4122';
    ctx.lineWidth = 3;
    ctx.strokeRect(205, 500, 130, 80);
    if (state.hasOil) {
      // Lid ajar, straw showing: the oil can is gone.
      ctx.save();
      ctx.translate(205, 500);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#9a7a48';
      ctx.fillRect(0, -12, 130, 12);
      ctx.restore();
      ctx.fillStyle = '#d9c078';
      ctx.fillRect(235, 492, 70, 10);
    } else {
      ctx.fillStyle = '#9a7a48';
      ctx.fillRect(205, 488, 130, 12);
    }
  }

  function drawLanternPost(state) {
    const headX = 710;
    const headY = 350;
    ctx.fillStyle = '#3a2e22';
    ctx.fillRect(702, 368, 16, 212);
    ctx.fillStyle = '#4a3c2a';
    ctx.fillRect(688, 566, 44, 14);
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(684, 330, 52, 12);
    ctx.fillStyle = state.lit ? '#ffd27a' : '#1a2436';
    ctx.fillRect(690, 342, 40, 26);
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 3;
    ctx.strokeRect(690, 342, 40, 26);
    if (state.lit) {
      // The flame, the glow, and the warm spill on the dock and the water.
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(headX, 355, 7, 0, Math.PI * 2);
      ctx.fill();
      const glow = ctx.createRadialGradient(headX, headY, 10, headX, headY, 280);
      glow.addColorStop(0, 'rgba(255, 184, 77, 0.4)');
      glow.addColorStop(1, 'rgba(255, 184, 77, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(headX - 280, headY - 280, 560, 560);
      ctx.fillStyle = 'rgba(255, 184, 77, 0.22)';
      ctx.beginPath();
      ctx.ellipse(headX, 592, 170, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      const streak = ctx.createLinearGradient(0, 600, 0, 720);
      streak.addColorStop(0, 'rgba(255, 184, 77, 0.25)');
      streak.addColorStop(1, 'rgba(255, 184, 77, 0)');
      ctx.fillStyle = streak;
      ctx.fillRect(headX - 26, 600, 52, 120);
    }
  }

  function drawMira(state) {
    const x = 540;
    const feet = 580;
    // Coat.
    ctx.fillStyle = '#2e7f7a';
    ctx.beginPath();
    ctx.moveTo(x - 17, 486);
    ctx.lineTo(x + 17, 486);
    ctx.lineTo(x + 24, 560);
    ctx.lineTo(x - 24, 560);
    ctx.closePath();
    ctx.fill();
    // Legs and boots.
    ctx.fillStyle = '#22303f';
    ctx.fillRect(x - 14, 556, 11, 24);
    ctx.fillRect(x + 3, 556, 11, 24);
    ctx.fillStyle = '#1a1410';
    ctx.fillRect(x - 16, 574, 15, 6);
    ctx.fillRect(x + 1, 574, 15, 6);
    // Head, hair and bun.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(x, 462, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1f16';
    ctx.beginPath();
    ctx.arc(x, 456, 15, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 2, 442, 7, 0, Math.PI * 2);
    ctx.fill();
    // A red scarf, fluttering toward the sea.
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 12, 478, 24, 8);
    ctx.beginPath();
    ctx.moveTo(x + 10, 480);
    ctx.lineTo(x + 26, 476 + Math.sin(state.time * 3) * 3);
    ctx.lineTo(x + 10, 488);
    ctx.closePath();
    ctx.fill();
  }

  function drawBram(state) {
    const x = 905;
    // Coat.
    ctx.fillStyle = '#2c3e5a';
    ctx.beginPath();
    ctx.moveTo(x - 19, 478);
    ctx.lineTo(x + 19, 478);
    ctx.lineTo(x + 26, 560);
    ctx.lineTo(x - 26, 560);
    ctx.closePath();
    ctx.fill();
    // Legs and boots.
    ctx.fillStyle = '#1c2733';
    ctx.fillRect(x - 15, 556, 11, 24);
    ctx.fillRect(x + 4, 556, 11, 24);
    ctx.fillStyle = '#1a1410';
    ctx.fillRect(x - 17, 574, 15, 6);
    ctx.fillRect(x + 2, 574, 15, 6);
    // Head, white beard, captain's cap.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x, 452, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(x - 14, 458);
    ctx.lineTo(x + 14, 458);
    ctx.lineTo(x, 482);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22303f';
    ctx.beginPath();
    ctx.arc(x, 446, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 18, 440, 36, 6);
    // The waving arm: still while the lantern is dark, waving once it burns.
    const wave = state.lit ? -0.9 + Math.sin(state.time * 5) * 0.3 : -0.15;
    ctx.strokeStyle = '#2c3e5a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x + 16, 490);
    ctx.lineTo(x + 16 + Math.cos(wave) * 34, 490 + Math.sin(wave) * 34);
    ctx.stroke();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x + 16 + Math.cos(wave) * 34, 490 + Math.sin(wave) * 34, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFireflies(state) {
    for (const fly of fireflies) {
      const fx = fly.x + Math.sin(state.time * fly.speed + fly.phase) * fly.dx;
      const fy = fly.y + Math.cos(state.time * fly.speed * 0.8 + fly.phase) * fly.dy;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.time * fly.speed * 2 + fly.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glow * 0.25;
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawOilCanIcon(x, y) {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.arc(x + 20, y + 24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 28, y + 12, 16, 6);
    ctx.fillStyle = '#8a6a3e';
    ctx.fillRect(x + 12, y + 8, 8, 10);
  }

  function drawMatchesIcon(x, y) {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(x + 10, y + 12, 44, 22);
    ctx.fillStyle = '#f2e6c8';
    ctx.fillRect(x + 10, y + 12, 44, 8);
    ctx.fillStyle = '#e8b98a';
    ctx.fillRect(x + 16, y + 24, 4, 8);
    ctx.fillRect(x + 28, y + 24, 4, 8);
    ctx.fillRect(x + 40, y + 24, 4, 8);
  }

  function drawHud(state, screen, objective) {
    // Objective bar.
    ctx.fillStyle = 'rgba(10, 14, 24, 0.72)';
    roundRect(ctx, 12, 12, VIEW_WIDTH - 24, 40, 10);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(34, 32, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e9d8';
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(objective, 52, 33);
    // Dialogue bar.
    ctx.fillStyle = 'rgba(10, 14, 24, 0.78)';
    roundRect(ctx, 12, 596, VIEW_WIDTH - 24, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#f2e9d8';
    ctx.font = '19px system-ui, sans-serif';
    const lines = wrapText(ctx, state.dialogue, VIEW_WIDTH - 60);
    lines.forEach((line, i) => ctx.fillText(line, 28, 618 + i * 24));
    // Inventory strip.
    ctx.fillStyle = 'rgba(10, 14, 24, 0.85)';
    ctx.fillRect(0, 660, VIEW_WIDTH, 60);
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('INVENTORY', 180, 690);
    // The two inventory slots, in order: oil can, then matches.
    const held = [state.hasOil ? ITEM_OIL : null, state.hasMatches ? 'matches' : null];
    for (let i = 0; i < 2; i += 1) {
      const slotX = SLOT_X[i];
      ctx.fillStyle = state.selected === held[i] && held[i] ? 'rgba(242, 193, 78, 0.25)' : 'rgba(255, 255, 255, 0.06)';
      roundRect(ctx, slotX, SLOT_Y, SLOT_WIDTH, SLOT_HEIGHT, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === held[i] && held[i] ? GOLD : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = state.selected === held[i] && held[i] ? 3 : 1;
      roundRect(ctx, slotX, SLOT_Y, SLOT_WIDTH, SLOT_HEIGHT, 8);
      ctx.stroke();
      if (held[i] === ITEM_OIL) drawOilCanIcon(slotX, SLOT_Y);
      else if (held[i]) drawMatchesIcon(slotX, SLOT_Y);
      else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.font = '20px system-ui, sans-serif';
        ctx.fillText('–', slotX + 28, SLOT_Y + 24);
      }
    }
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then a hotspot · 1/2 select · Esc cancel', VIEW_WIDTH - 20, 690);
    ctx.textAlign = 'left';
    // Hover highlight and tooltip — never over the win panel.
    if (screen === 'play' && state.hover && state.mouse.inside) {
      const spot = HOTSPOTS.find((s) => s.id === state.hover);
      if (spot) {
        ctx.strokeStyle = 'rgba(242, 193, 78, 0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 10);
        ctx.stroke();
        ctx.setLineDash([]);
        const label = state.selected
          ? `Use ${ITEM_NAMES[state.selected]} on ${spot.name}`
          : spot.name;
        ctx.font = '16px system-ui, sans-serif';
        const labelWidth = ctx.measureText(label).width + 20;
        const tipX = Math.min(state.mouse.x + 16, VIEW_WIDTH - labelWidth - 8);
        const tipY = Math.max(state.mouse.y - 36, 60);
        ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
        roundRect(ctx, tipX, tipY, labelWidth, 30, 8);
        ctx.fill();
        ctx.fillStyle = GOLD;
        ctx.fillText(label, tipX + 10, tipY + 16);
      }
    }
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(8, 10, 20, 0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD;
    ctx.font = '64px Georgia, serif';
    ctx.fillText('Lantern of the Last Ferry', VIEW_WIDTH / 2, 300);
    ctx.fillStyle = '#f2e9d8';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('A point-and-click tale of one last crossing', VIEW_WIDTH / 2, 350);
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(state.time * 2.5);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Click to begin', VIEW_WIDTH / 2, 430);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawWinPanel(state) {
    ctx.fillStyle = 'rgba(8, 10, 20, 0.6)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#101828';
    roundRect(ctx, 330, 140, 620, 440, 16);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    roundRect(ctx, 330, 140, 620, 440, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD;
    ctx.font = '34px Georgia, serif';
    ctx.fillText('The Last Ferry Sails Home', VIEW_WIDTH / 2, 200);
    ctx.fillStyle = '#c9d2de';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Mira lit the lantern, and the ferry carried the light home.', VIEW_WIDTH / 2, 236);
    ctx.textAlign = 'left';
    const deeds = state.deeds;
    DEEDS.forEach((label, i) => {
      const y = 280 + i * 40;
      ctx.fillStyle = deeds[i] ? GOLD : '#5a6a80';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText(deeds[i] ? '✓' : '○', 420, y);
      ctx.fillStyle = deeds[i] ? '#f2e9d8' : '#5a6a80';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(label, 460, y);
    });
    ctx.fillStyle = GOLD;
    roundRect(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 10);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Play again', PLAY_AGAIN.x + PLAY_AGAIN.w / 2, PLAY_AGAIN.y + 27);
    ctx.fillStyle = '#9aa5b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('or press R', PLAY_AGAIN.x + PLAY_AGAIN.w / 2, PLAY_AGAIN.y + PLAY_AGAIN.h + 22);
    ctx.textAlign = 'left';
  }

  function draw(state, objective) {
    const screen = state.screen;
    drawSky(state.time);
    drawSea(state.time);
    drawLighthouse();
    drawDock();
    drawFerry(state);
    drawRope(state);
    drawCrate(state);
    drawLanternPost(state);
    drawMira(state);
    drawBram(state);
    drawFireflies(state);
    if (screen !== 'title') drawHud(state, screen, objective);
    if (screen === 'title') drawTitle(state);
    if (screen === 'won') drawWinPanel(state);
  }

  return { draw };
}
