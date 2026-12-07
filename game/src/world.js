// The game's rules and state, with no drawing and no browser in it:
// the puzzle chain (chart -> oil the lantern -> unlock the door -> light
// the lamp), the inventory, the dialogue line, and what a click does.
// step() only advances the clock (beam sweep, hotspot pulse, timer).

import { FIELD, HOTSPOTS, INVENTORY } from './config.js';
import { LINES } from './story.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WON = 2;

export const EVENT_NONE = 0;
export const EVENT_GOOD = 1;
export const EVENT_WRONG = 2;
export const EVENT_WON = 4;

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    clicks: 0,
    startedAt: 0,
    seconds: 0,
    selected: 'oil',
    mapRead: false,
    lanternOiled: false,
    doorUnlocked: false,
    lampLit: false,
    dialogue: LINES.intro,
    hover: null,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.clicks = 0;
    state.startedAt = 0;
    state.seconds = 0;
    state.selected = 'oil';
    state.mapRead = false;
    state.lanternOiled = false;
    state.doorUnlocked = false;
    state.lampLit = false;
    state.dialogue = LINES.intro;
    state.hover = null;
  }

  function start() {
    state.screen = SCREEN_PLAY;
    state.startedAt = state.time;
    state.dialogue = LINES.intro;
  }

  function step(dt) {
    state.time += dt;
    if (state.screen === SCREEN_PLAY) state.seconds = state.time - state.startedAt;
  }

  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      const dx = x - spot.x;
      const dy = y - spot.y;
      if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
    }
    return null;
  }

  function inventoryAt(x, y) {
    // Inventory slots live in the bottom-right panel; see render.js for the
    // exact geometry, kept in step with these numbers.
    const slotW = 150;
    const slotH = 76;
    const x0 = FIELD.width - 40 - slotW * 2 - 12;
    const y0 = 608;
    for (let i = 0; i < INVENTORY.length; i += 1) {
      const sx = x0 + i * (slotW + 12);
      if (x >= sx && x <= sx + slotW && y >= y0 && y <= y0 + slotH) return INVENTORY[i];
    }
    return null;
  }

  function useSelectedOn(spot) {
    // Returns [event, dialogue]: the puzzle chain, in order.
    if (spot.id === 'map') {
      if (!state.mapRead) {
        state.mapRead = true;
        return [EVENT_GOOD, LINES.mapFirst];
      }
      return [EVENT_NONE, LINES.mapAgain];
    }
    if (spot.id === 'lantern') {
      if (state.lampLit) return [EVENT_NONE, LINES.lampLit];
      if (!state.lanternOiled) {
        if (state.selected === 'oil') {
          state.lanternOiled = true;
          return [EVENT_GOOD, LINES.lanternOiled];
        }
        return [EVENT_WRONG, state.selected === 'key' ? LINES.wrongTool : LINES.lanternDry];
      }
      if (!state.doorUnlocked) return [EVENT_NONE, LINES.lanternReady];
      state.lampLit = true;
      state.screen = SCREEN_WON;
      return [EVENT_WON, LINES.lampLit];
    }
    // door
    if (!state.doorUnlocked) {
      if (state.selected === 'key') {
        state.doorUnlocked = true;
        return [EVENT_GOOD, LINES.doorUnlocked];
      }
      return [EVENT_WRONG, state.selected === 'oil' ? LINES.wrongTool : LINES.doorLocked];
    }
    return [EVENT_NONE, LINES.doorOpen];
  }

  function click(x, y) {
    if (state.screen === SCREEN_TITLE) {
      start();
      return EVENT_GOOD;
    }
    if (state.screen === SCREEN_WON) return EVENT_NONE;
    state.clicks += 1;
    const item = inventoryAt(x, y);
    if (item) {
      state.selected = item.id;
      state.dialogue = {
        speaker: 'Mara',
        text: item.id === 'oil'
          ? 'The oil can — heavy, and full. Good for a dry lantern.'
          : 'The brass key — warm from my pocket. It fits the oak door.',
      };
      return EVENT_NONE;
    }
    const spot = hotspotAt(x, y);
    if (!spot) return EVENT_NONE;
    const [event, line] = useSelectedOn(spot);
    state.dialogue = line;
    return event;
  }

  function selectItem(id) {
    if (INVENTORY.some((item) => item.id === id)) state.selected = id;
  }

  function clickHotspotById(id) {
    const spot = HOTSPOTS.find((s) => s.id === id);
    if (!spot || state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.clicks += 1;
    const [event, line] = useSelectedOn(spot);
    state.dialogue = line;
    return event;
  }

  return { state, reset, start, step, click, clickHotspotById, selectItem, hotspotAt, inventoryAt };
}
