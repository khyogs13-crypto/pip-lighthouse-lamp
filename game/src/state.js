// The game's state, with no drawing and no browser in it: where Pip stands,
// what he carries, what he has done, and what is being said. The story module
// changes this state; the renderer only reads it.

import { ITEMS, PIP_HOME } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createGameState() {
  return {
    screen: SCREEN_TITLE,
    /** Pip's position and walk target; null when he is standing still. */
    pip: { x: PIP_HOME.x, y: PIP_HOME.y, facing: 1, walking: false, targetX: null, bob: 0 },
    /** Item ids in the inventory strip, in the order they were picked up. */
    inventory: [],
    /** The inventory item the player picked to use, or null. */
    selected: null,
    /** The hotspot Pip is walking to use, or null. */
    pending: null,
    /** What Pip has done. The cat's lines read these, so she remembers. */
    flags: {
      oilTaken: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
      shipSeen: false,
      clockSeen: false,
      catMet: false,
      won: false,
    },
    /** The dialogue line on screen: { speaker, text } or null. */
    dialogue: null,
    /** Hovered hotspot id, or null. Set by input, read by the renderer. */
    hovered: null,
    /** Keyboard-cycled hotspot id, or null. */
    focused: null,
    muted: false,
    /** Seconds since the game started; drives the glow pulse and the sea. */
    time: 0,
  };
}

/** The two objects the inventory strip can hold, as item records. */
export function inventoryItems(state) {
  return state.inventory.map((id) => ITEMS[id]);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}
