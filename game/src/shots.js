// The screenshot scenes behind ?shot=start|play|cat|win. Each one sets the
// real game state directly — the same state a player reaches by playing — so
// every screenshot is a frame the game itself really shows, and the same
// shot always gives the same frame.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createGameState, say } from './state.js';
import { useHotspot } from './story.js';

function freshPip(state, x) {
  state.pip.x = x;
  state.pip.targetX = null;
  state.pip.walking = false;
  state.pending = null;
}

export function stageShot(name, state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.time = 3;
  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    useHotspot(state, 'oilcan');
    useHotspot(state, 'matches');
    freshPip(state, 830);
    state.pip.facing = 1;
    say(state, 'Miso', 'Miso: Oil in one hand, matches in the other. You are almost a keeper, Pip.');
    state.hovered = 'lamp';
    return;
  }
  if (name === 'cat') {
    state.screen = SCREEN_PLAY;
    useHotspot(state, 'oilcan');
    freshPip(state, 420);
    state.pip.facing = -1;
    say(state, 'Miso', 'Miso: You smell of oil. The matches are on the table, if your paws can reach.');
    state.hovered = 'cat';
    return;
  }
  if (name === 'win') {
    state.screen = SCREEN_PLAY;
    useHotspot(state, 'oilcan');
    useHotspot(state, 'matches');
    useHotspot(state, 'lamp');
    useHotspot(state, 'lamp');
    freshPip(state, 930);
    state.pip.facing = 1;
    state.screen = SCREEN_WIN;
    say(state, 'Pip', 'The match catches — and the lamp wakes up! Light pours out over the sea!');
    return;
  }
  state.screen = SCREEN_TITLE;
  state.time = 1.5;
}
