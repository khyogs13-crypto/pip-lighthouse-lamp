// Pip and the Lighthouse Lamp: the loop that ties the room, the story and the
// player's clicks together. The canvas is a fixed 1280x720 stage scaled to
// the window; the game runs on requestAnimationFrame with a clamped step.

import { STAGE, WALK } from './config.js';
import { SCREEN_PLAY, createGameState } from './state.js';
import { render } from './render.js';
import { arrive, wireInput } from './input.js';
import { playSound } from './audio.js';
import { startGame } from './story.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createGameState();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.width = STAGE.width;
  canvas.height = STAGE.height;
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

function restart() {
  const muted = state.muted;
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.muted = muted;
  startGame(state);
}

wireInput(canvas, state, toStage, {
  onStart: () => startGame(state),
  onRestart: () => restart(),
});

// Screenshot mode: ?shot=start|play|cat|win stages a real game state, so the
// frame is one the game itself shows. Any other value plays from the title.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, state);
  // Freeze the frame: no walk, no clock, one render.
  render(ctx, state);
  window.__shotReady = true;
} else {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    state.time += dt;

    // Pip walks toward his target, then the pending action runs.
    const pip = state.pip;
    if (pip.walking && pip.targetX !== null) {
      const dx = pip.targetX - pip.x;
      const step = WALK.speed * dt;
      if (Math.abs(dx) <= step) {
        pip.x = pip.targetX;
        const sound = arrive(state);
        if (sound) playSound(sound);
      } else {
        pip.x += Math.sign(dx) * step;
        pip.facing = dx > 0 ? 1 : -1;
      }
    }

    render(ctx, state);
    if (state.dialogue) status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Announce the game to automation and screen readers alike.
window.__pipGame = { state, stageShot };
