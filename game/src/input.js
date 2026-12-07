// Mouse and keyboard: turn browser events into scene coordinates and world calls.
// The cursor also answers at once — pointer over a hotspot, a slot or the win button.
import { HOTSPOTS, SLOT_HEIGHT, SLOT_WIDTH, SLOT_X, SLOT_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { PLAY_AGAIN } from './world.js';

/** Map a client point to the 1280x720 scene, given how the canvas is fitted to the window. */
export function clientToScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_WIDTH, rect.height / VIEW_HEIGHT);
  const offsetX = (rect.width - VIEW_WIDTH * scale) / 2;
  const offsetY = (rect.height - VIEW_HEIGHT * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

export function createInput(canvas, world) {
  function overAnything(x, y) {
    if (world.state.screen === 'won') {
      return x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w && y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h;
    }
    if (world.state.screen !== 'play') return true;
    if (y >= SLOT_Y && y <= SLOT_Y + SLOT_HEIGHT) {
      for (const slotX of SLOT_X) {
        if (x >= slotX && x <= slotX + SLOT_WIDTH) return true;
      }
    }
    return HOTSPOTS.some((spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h);
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = clientToScene(canvas, event.clientX, event.clientY);
    world.hoverAt(point.x, point.y, true);
    canvas.style.cursor = overAnything(point.x, point.y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    world.hoverAt(0, 0, false);
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = clientToScene(canvas, event.clientX, event.clientY);
    world.clickAt(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1' || event.key === '2' || event.key === 'Escape' || event.key === 'r' || event.key === 'R' || event.key === 'Enter' || event.key === ' ') {
      world.key(event.key);
      event.preventDefault();
    }
  });
}
