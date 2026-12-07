// story.js — every word in the game, and what each hotspot does.
// lineFor(id, state) answers a click: the words to show, and one effect
// for main.js to carry out ('takeOil', 'pourOil', 'takeMatch', 'light',
// or null when the click only talks). Nothing here touches the canvas.

const STORY = {
  intro: {
    speaker: 'Pip',
    text: 'Dusk is falling. The lamp has gone out, and the ship comes at eight. I have to light it.',
  },
  lamp: {
    dark: {
      speaker: 'Pip',
      text: 'The brass lamp is cold and dark. It needs oil first.',
    },
    oiled: {
      speaker: 'Pip',
      text: 'The lamp is full of oil now. It only needs a flame.',
    },
    lit: {
      speaker: 'Pip',
      text: 'The lamp is burning bright! The beam is sweeping the sea!',
    },
  },
  oil: {
    take: {
      speaker: 'Pip',
      text: 'The oil can! I lift it down from the shelf, careful not to spill a drop.',
    },
    gone: {
      speaker: 'Pip',
      text: 'The shelf is empty now. The oil is in my pocket.',
    },
  },
  match: {
    take: {
      speaker: 'Pip',
      text: 'Matches. Just one will do — the rest stay dry in the box.',
    },
    gone: {
      speaker: 'Pip',
      text: 'The matchbox is light now. I have what I need.',
    },
  },
  window: {
    dark: {
      speaker: 'Pip',
      text: 'Beyond the glass the sea is turning purple. Somewhere out there, the ship is coming.',
    },
    lit: {
      speaker: 'Pip',
      text: 'The beam reaches across the water — and there she is! The ship sees us!',
    },
  },
  clock: {
    speaker: 'Pip',
    text: 'Half past seven. Thirty minutes before the ship comes in. No time to dawdle.',
  },
  win: {
    speaker: 'Pip',
    text: 'She is coming home! The light brought her back safe. We did it, Miso!',
  },
  // Miso the cat: her lines change as the puzzle moves on.
  cat: [
    { speaker: 'Miso', text: 'Mrrp. The dark is coming, Pip. Hurry, hurry.' },
    { speaker: 'Miso', text: 'Mrrp! That smells like lamp oil. You are doing it, Pip.' },
    { speaker: 'Miso', text: 'Mrrp. Oil in the lamp! Now, a little spark, yes?' },
    { speaker: 'Miso', text: 'Mrrp! A match! Careful with the flame, little keeper.' },
    { speaker: 'Miso', text: 'Mrrrr! The light is back. The ship will see us now.' },
  ],
};

function lineFor(id, s) {
  switch (id) {
    case 'lamp':
      if (s.lit) return { line: STORY.lamp.lit, effect: null };
      if (s.oilPoured && s.hasMatch) return { line: null, effect: 'light' };
      if (s.oilPoured) return { line: STORY.lamp.oiled, effect: null };
      if (s.hasOil) return { line: null, effect: 'pourOil' };
      return { line: STORY.lamp.dark, effect: null };
    case 'oil':
      if (s.hasOil) return { line: STORY.oil.gone, effect: null };
      return { line: STORY.oil.take, effect: 'takeOil' };
    case 'match':
      if (s.hasMatch) return { line: STORY.match.gone, effect: null };
      return { line: STORY.match.take, effect: 'takeMatch' };
    case 'cat':
      return { line: STORY.cat[puzzleStage(s)], effect: null };
    case 'window':
      return { line: s.lit ? STORY.window.lit : STORY.window.dark, effect: null };
    case 'clock':
      return { line: STORY.clock, effect: null };
    default:
      return { line: null, effect: null };
  }
}

// The special lines the effects themselves speak (after the action lands).
const EFFECT_LINES = {
  pourOil: {
    speaker: 'Pip',
    text: 'I pour the oil in, slow and steady. Now it needs a flame.',
  },
  light: {
    speaker: 'Pip',
    text: 'I strike the match... the wick catches! The lamp is lit!',
  },
};
