// Mouse and keyboard: what the player points at, what they click, and the
// keys that do the same jobs. Pip walks to a hotspot before using it, so a
// click answers at once (he sets off) and the action lands when he arrives.

import { HOTSPOTS, INVENTORY, STAGE } from './config.js';
import { useHotspot } from './story.js';
import { playSound, setMuted, unlockAudio } from './audio.js';

function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const s = spot.shape;
    if (spot.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return spot;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return spot;
    }
  }
  return null;
}

function inventorySlotAt(x, y) {
  for (let i = 0; i < 2; i += 1) {
    const sx = INVENTORY.x + 110 + i * (INVENTORY.slot + INVENTORY.gap);
    if (x >= sx && x <= sx + INVENTORY.slot && y >= INVENTORY.y + 2 && y <= INVENTORY.y + 2 + INVENTORY.slot) return i;
  }
  return -1;
}

/** Ask Pip to walk to a hotspot and use it when he gets there. */
export function walkToHotspot(state, spot) {
  state.pending = spot.id;
  state.pip.targetX = spot.walkTo;
  state.pip.facing = spot.walkTo >= state.pip.x ? 1 : -1;
  state.pip.walking = true;
}

/** Run the pending action once Pip has arrived. Returns the sound to play. */
export function arrive(state) {
  const id = state.pending;
  state.pending = null;
  state.pip.walking = false;
  state.pip.targetX = null;
  if (id === null) return null;
  // Using the lamp with a selected item is the same as using it bare-handed:
  // the story picks the right item from the pockets.
  const sound = useHotspot(state, id);
  state.selected = null;
  return sound === 'win' ? 'win' : sound;
}

function useFocusedOrHovered(state) {
  const id = state.focused ?? state.hovered;
  if (id === null) return;
  const spot = HOTSPOTS.find((s) => s.id === id);
  if (spot) walkToHotspot(state, spot);
}

/**
 * Wire the canvas up. `toStage` converts a pointer event to stage pixels,
 * and `actions` carries the two things input alone cannot do: start the game
 * from the title screen and restart it after the win.
 */
export function wireInput(canvas, state, toStage, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toStage(event);
    const spot = hotspotAt(x, y);
    state.hovered = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const { x, y } = toStage(event);
    if (state.screen === 'title') {
      playSound('click');
      actions.onStart();
      return;
    }
    if (state.screen === 'win') {
      playSound('click');
      actions.onRestart();
      return;
    }
    // The mute note, top right.
    if (x >= STAGE.width - 92 && x <= STAGE.width - 12 && y >= 12 && y <= 42) {
      state.muted = !state.muted;
      setMuted(state.muted);
      playSound('click');
      return null;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      if (item !== undefined) {
        state.selected = state.selected === item ? null : item;
        playSound('click');
      }
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      playSound('click');
      walkToHotspot(state, spot);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const order = HOTSPOTS.map((s) => s.id);
      const current = order.indexOf(state.focused ?? state.hovered ?? '');
      state.focused = order[(current + 1) % order.length];
      state.hovered = null;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (state.screen === 'title') {
        actions.onStart();
        return;
      }
      if (state.screen === 'win') {
        actions.onRestart();
        return;
      }
      event.preventDefault();
      useFocusedOrHovered(state);
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const item = state.inventory[Number(event.key) - 1];
      if (item !== undefined) state.selected = state.selected === item ? null : item;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      state.focused = null;
    }
  });
}
