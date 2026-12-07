// state.js — the whole game state in one plain object, plus the small
// helpers that change it. render.js only reads it; main.js writes it.

function freshState() {
  return {
    // Puzzle progress, in story order.
    hasOil: false,    // Pip picked up the oil can
    oilPoured: false, // oil is in the lamp
    hasMatch: false,  // Pip picked up the matchbox
    lit: false,       // the lamp is burning
    won: false,       // the ship saw the light and is coming home
    // Pip.
    pipX: CONFIG.pipStartX,
    pipTarget: CONFIG.pipStartX,
    walking: false,
    facing: 1,        // 1 = right, -1 = left
    stepPhase: 0,     // leg swing while walking
    // Beam sweep (only while lit) and the ship sailing in (only when won).
    beamTime: 0,
    shipX: -160,
    // What the dialogue bar shows right now.
    speaker: 'Pip',
    dialogue: '',
    // Pointer / keyboard focus.
    hover: null,      // hotspot id under the mouse, or null
    focusIndex: 0,    // hotspot index Tab has selected
    muted: false,
    // Win overlay button, drawn when won.
    playAgain: null,  // {x, y, w, h} once the button is on screen
  };
}

// The current puzzle stage, as a number the cat's lines key off:
// 0 nothing yet, 1 oil in hand, 2 oil poured, 3 match in hand, 4 lit/won.
function puzzleStage(s) {
  if (s.lit) return 4;
  if (s.hasMatch) return 3;
  if (s.oilPoured) return 2;
  if (s.hasOil) return 1;
  return 0;
}

function say(s, speaker, text) {
  s.speaker = speaker;
  s.dialogue = text;
}
