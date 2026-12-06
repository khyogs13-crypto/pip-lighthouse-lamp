// The story: what happens when Pip uses a hotspot, and what everybody says.
// Every line is original. The cat remembers what Pip has done, so her lines
// change as the evening goes on; the puzzles are solved from the story, not
// by combining everything with everything.

import { giveItem, hasItem, say } from './state.js';

export const INTRO_LINE =
  'The lamp is out, and the ship comes in at eight. Oil, then a flame — that is the whole job, Pip.';

function lampLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'The lamp burns bright. The beam turns over the sea, steady as a heartbeat.';
  if (f.lampOiled) {
    if (hasItem(state, 'matches')) {
      return 'The wick is oiled and ready. Strike a match, Pip!';
    }
    return 'The wick is oiled and waiting. It needs a flame now — where are the matches?';
  }
  if (hasItem(state, 'oil')) {
    return 'The lamp is dry as a bone. Pour the oil in first.';
  }
  return 'The lamp is dry as a bone. It needs oil before anything will burn.';
}

function catLine(state) {
  const f = state.flags;
  f.catMet = true;
  if (f.lampLit) return 'Miso: Purrr. The ship is safe, and you smell of lamp oil. Good human.';
  if (f.lampOiled) return 'Miso: You smell of oil, Pip. One spark and the night is ours.';
  if (f.oilTaken && f.matchesTaken) return 'Miso: Oil in one hand, matches in the other. You are almost a keeper, Pip.';
  if (f.oilTaken) return 'Miso: You smell of oil. The matches are on the table, if your paws can reach.';
  if (f.matchesTaken) return 'Miso: Matches! Careful with those. The oil can is up on the shelf.';
  return 'Miso: Mrrp? The lamp is out, Pip. A keeper does not sleep on a dark night.';
}

function windowLine(state) {
  const f = state.flags;
  f.shipSeen = true;
  if (f.lampLit) return 'The ship turns toward the light, slow and safe. She saw it. She is coming home.';
  return 'Out on the water, the ship creeps closer through the dark. She needs the light, Pip.';
}

function clockLine(state) {
  const f = state.flags;
  f.clockSeen = true;
  if (f.lampLit) return 'Half past seven, and the lamp is lit. The clock can tick all it likes now.';
  return 'Half past seven. The ship comes at eight — one hour to bring the light back.';
}

/** What happens when Pip reaches a hotspot. Returns the sound to play. */
export function useHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'oilcan': {
      if (f.oilTaken) {
        say(state, 'Pip', 'The shelf is empty now. The oil is in my pocket — well, in my hand.');
        return 'talk';
      }
      f.oilTaken = true;
      giveItem(state, 'oil');
      say(state, 'Pip', 'Got it! A full can of lamp oil. Heavy, and it smells of summer lightning.');
      return 'pickup';
    }
    case 'matches': {
      if (f.matchesTaken) {
        say(state, 'Pip', 'The matchbox is already in my pocket. One box, plenty of sparks.');
        return 'talk';
      }
      f.matchesTaken = true;
      giveItem(state, 'matches');
      say(state, 'Pip', 'Matches! Dry as toast. One spark is all the lamp needs.');
      return 'pickup';
    }
    case 'lamp': {
      if (f.lampLit) {
        say(state, 'Pip', lampLine(state));
        return 'talk';
      }
      if (!f.lampOiled) {
        if (hasItem(state, 'oil')) {
          f.lampOiled = true;
          say(state, 'Pip', 'Pip pours the oil in, slow and steady. The wick drinks it up, dark and ready.');
          return 'pour';
        }
        say(state, 'Pip', lampLine(state));
        return 'talk';
      }
      if (hasItem(state, 'matches')) {
        f.lampLit = true;
        f.won = true;
        state.screen = 'win';
        say(state, 'Pip', 'The match catches — and the lamp wakes up! Light pours out over the sea!');
        return 'win';
      }
      say(state, 'Pip', lampLine(state));
      return 'talk';
    }
    case 'cat':
      say(state, 'Miso', catLine(state));
      return 'talk';
    case 'window':
      say(state, 'Pip', windowLine(state));
      return 'look';
    case 'clock':
      say(state, 'Pip', clockLine(state));
      return 'talk';
    default:
      return 'talk';
  }
}

/** The hint line for a hotspot, shown when the cursor rests on it. */
export function hotspotHint(id) {
  const hints = {
    lamp: 'Dark, dry, waiting.',
    oilcan: 'Lamp oil, up on the shelf.',
    matches: 'A box of matches.',
    cat: 'Keeper of the cushion.',
    window: 'The sea, the ship, and the dark.',
    clock: 'Ticking toward eight.',
  };
  return hints[id] ?? '';
}

/** Start the game over from the title screen's beginning. */
export function startGame(state) {
  state.screen = 'play';
  say(state, 'Pip', INTRO_LINE);
}
