// Every tuning number and colour for The Last Lamp, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, horizonY: 330, groundY: 560 };

export const PALETTE = {
  skyTop: '#1b1440',
  skyMid: '#4b2a63',
  skyLow: '#c96a3b',
  sea: '#1d3a5c',
  seaDark: '#142a44',
  moon: '#f4e3b2',
  grass: '#2e4d2a',
  grassDark: '#223d20',
  cottage: '#8a6a4b',
  cottageDark: '#6b4f36',
  roof: '#7a3b2e',
  door: '#5a3a22',
  doorLight: '#8a5a34',
  lanternGlow: '#ffc94d',
  mapPaper: '#e8d5a8',
  mapInk: '#5a4632',
  maraCloak: '#2e6f6a',
  maraCloakDark: '#20504c',
  maraScarf: '#e8a13c',
  maraSkin: '#e8b98a',
  maraHair: '#3a2418',
  cat: '#3c3c46',
  panel: '#1c1626',
  panelEdge: '#4a3a5c',
  text: '#f4ead2',
  muted: '#b8a88e',
  hotspot: '#ffd76a',
  winGold: '#ffd76a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// The three usable hotspots of the cliff scene: their centre, radius and label.
export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass Lantern', x: 250, y: 430, r: 62 },
  { id: 'map', label: 'Sea Chart', x: 640, y: 245, r: 66 },
  { id: 'door', label: 'Oak Door', x: 1065, y: 400, r: 70 },
];

// The inventory strip: Mara the keeper starts the night carrying both.
export const INVENTORY = [
  { id: 'oil', name: 'Oil Can', hint: 'for the lantern' },
  { id: 'key', name: 'Brass Key', hint: 'for the door' },
];

export const DIALOGUE_Y = 596;
export const BEST_KEY = 'the-last-lamp.best-seconds';
