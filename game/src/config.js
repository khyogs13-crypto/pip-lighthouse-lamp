// config.js — the one place that knows the stage: canvas size, palette,
// hotspot spots, and where everything in the cottage stands.
// Nothing here runs the game; main.js reads it.

const CONFIG = {
  width: 1280,
  height: 720,
  floorY: 600,          // the floor line Pip walks on
  walkSpeed: 260,       // pixels per second
  palette: {
    wallTop: '#5d4a6b',     // dusk mauve at the top of the wall
    wallBottom: '#8a6a72',  // warmer rose where the wall meets the floor
    floor: '#6b4a2f',
    floorDark: '#54371f',
    wood: '#7a5230',
    woodDark: '#5e3d22',
    brass: '#d9a441',
    brassDark: '#a67c2e',
    brassLight: '#f4c95d',
    glass: '#cfe8ef',
    ink: '#2b1d16',
    cream: '#f6e8c8',
    rug: '#a33b3b',
    rugDark: '#7e2c2c',
    gold: '#ffd76a',
    skyTop: '#2e3a6e',
    skyBottom: '#e08a5a',
    sea: '#274b63',
    seaDark: '#1b3547',
  },
  // Hotspots: id, centre, radius, label shown on hover.
  hotspots: [
    { id: 'lamp',   x: 720,  y: 400, r: 78, label: 'Brass lamp' },
    { id: 'oil',    x: 990,  y: 112, r: 58, label: 'Oil can' },
    { id: 'match',  x: 598,  y: 452, r: 46, label: 'Matchbox' },
    { id: 'cat',    x: 300,  y: 585, r: 78, label: 'Miso the cat' },
    { id: 'window', x: 210,  y: 240, r: 122, label: 'Round window' },
    { id: 'clock',  x: 1165, y: 340, r: 92, label: 'Grandfather clock' },
  ],
  // Where Pip stands when the game opens, and where he walks to for each spot.
  pipStartX: 640,
  walkTo: {
    lamp: 720, oil: 990, match: 600, cat: 340, window: 300, clock: 1060,
  },
  // The two inventory slots, drawn in the strip at the bottom.
  inventory: [
    { id: 'oil',   label: 'Oil can' },
    { id: 'match', label: 'Matches' },
  ],
};
