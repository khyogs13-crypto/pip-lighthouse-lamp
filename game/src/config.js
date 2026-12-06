// Every tuning number, colour and hotspot in one place. The scene is a fixed
// 1280x720 logical stage; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const STAGE = { width: 1280, height: 720 };

/** Where the dialogue box and the inventory strip sit on the stage. */
export const DIALOGUE = { x: 40, y: 540, width: 1200, height: 92 };
export const INVENTORY = { x: 40, y: 646, width: 1200, height: 58, slot: 54, gap: 12 };

export const WALK = { speed: 300, bob: 3 };

/** Pip's home position, standing on the rug in front of the window. */
export const PIP_HOME = { x: 640, y: 520 };

export const PALETTE = {
  wallTop: '#3a2b4d',
  wallBottom: '#5c3a54',
  wainscot: '#2e2138',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  rug: '#a63d40',
  rugTrim: '#e8b04b',
  windowFrame: '#2b1d33',
  skyTop: '#0d1230',
  skyBottom: '#274b7a',
  sea: '#16324f',
  seaLight: '#2a5a86',
  moon: '#f4e9c8',
  table: '#7a5230',
  tableTop: '#8f6238',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  brassLight: '#f2cd7e',
  shelf: '#5d3d24',
  cat: '#3f3a44',
  catLight: '#6b6572',
  pipCoat: '#2e7d6b',
  pipSkin: '#f2c9a0',
  pipHair: '#4a2f1d',
  pipCap: '#c96f2e',
  dialogue: '#fff8e7',
  dialogueInk: '#2b1d33',
  ink: '#efe6d0',
  gold: '#e8b04b',
  glow: '#ffd977',
};

/**
 * The clickable things in the room. `shape` is a circle ({x, y, r}) or a
 * rectangle ({x, y, w, h}); `walkTo` is where Pip stands to use it.
 */
export const HOTSPOTS = [
  {
    id: 'lamp', label: 'Brass lamp', kind: 'circle',
    shape: { x: 1010, y: 380, r: 62 }, walkTo: 930,
    hint: 'The lighthouse lamp. It has gone out.',
  },
  {
    id: 'oilcan', label: 'Oil can', kind: 'circle',
    shape: { x: 1120, y: 180, r: 44 }, walkTo: 1000,
    hint: 'A can of lamp oil on the shelf.',
  },
  {
    id: 'matches', label: 'Matchbox', kind: 'circle',
    shape: { x: 880, y: 400, r: 36 }, walkTo: 860,
    hint: 'A box of matches on the table.',
  },
  {
    id: 'cat', label: 'Miso the cat', kind: 'circle',
    shape: { x: 250, y: 480, r: 65 }, walkTo: 380,
    hint: 'Miso, the keeper cat, asleep on her cushion.',
  },
  {
    id: 'window', label: 'Round window', kind: 'circle',
    shape: { x: 330, y: 250, r: 150 }, walkTo: 430,
    hint: 'The round window looks out over the sea.',
  },
  {
    id: 'clock', label: 'Grandfather clock', kind: 'rect',
    shape: { x: 1160, y: 300, w: 90, h: 220 }, walkTo: 1080,
    hint: 'The old clock ticks away the evening.',
  },
];

/** The two things Pip can carry. The inventory strip shows both at once. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil' },
  matches: { id: 'matches', name: 'Matchbox', short: 'Matches' },
};
