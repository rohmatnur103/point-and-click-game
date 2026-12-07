// Mouse and keyboard input, translated into game coordinates: the canvas
// scales to the window, so a click is mapped back to the 1280x720 field.

import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;

export function createInput(canvas, onClick, onHover) {
  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('click', (event) => {
    const p = toField(event);
    onClick(p.x, p.y);
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event);
    onHover(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => onHover(-1, -1));

  // Keyboard: 1/2/3 use the three hotspots, O/K pick a satchel object.
  const keyHandlers = new Map();
  function onKey(key, fn) {
    keyHandlers.set(key, fn);
  }
  window.addEventListener('keydown', (event) => {
    const fn = keyHandlers.get(event.key.toLowerCase());
    if (fn) {
      event.preventDefault();
      fn();
    }
  });
  return { onKey };
}
