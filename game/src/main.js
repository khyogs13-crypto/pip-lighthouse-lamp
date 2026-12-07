// main.js — the controller: game loop, walking, using hotspots, winning.
// Everything the player does funnels through here; render.js only draws
// and story.js only supplies the words.

let state = freshState();
say(state, STORY.intro.speaker, STORY.intro.text);
let pendingUse = null;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resetGame() {
  state = freshState();
  pendingUse = null;
  say(state, STORY.intro.speaker, STORY.intro.text);
}

function useHotspot(id) {
  const { line, effect } = lineFor(id, state);
  if (id === 'cat') AudioBox.meow();
  if (id === 'clock') AudioBox.tick();
  if (line) say(state, line.speaker, line.text);
  if (!effect) {
    if (!line) AudioBox.click();
    return;
  }
  if (effect === 'takeOil') {
    state.hasOil = true;
    AudioBox.pickup();
  } else if (effect === 'pourOil') {
    state.oilPoured = true;
    AudioBox.pour();
    const l = EFFECT_LINES.pourOil;
    say(state, l.speaker, l.text);
  } else if (effect === 'takeMatch') {
    state.hasMatch = true;
    AudioBox.pickup();
  } else if (effect === 'light') {
    state.lit = true;
    AudioBox.whoosh();
    const l = EFFECT_LINES.light;
    say(state, l.speaker, l.text);
  }
}

function walkToHotspot(id) {
  state.pipTarget = CONFIG.walkTo[id];
  state.facing = state.pipTarget >= state.pipX ? 1 : -1;
  state.walking = true;
  pendingUse = id;
}

function useInventory(key) {
  const item = key === '1' ? 'oil' : 'match';
  if (item === 'oil' && state.hasOil && !state.oilPoured) {
    walkToHotspot('lamp');
    return;
  }
  if (item === 'match' && state.hasMatch && state.oilPoured && !state.lit) {
    walkToHotspot('lamp');
    return;
  }
  if (item === 'oil' && !state.hasOil) {
    say(state, 'Pip', 'My pocket is empty. The oil can is up on the shelf.');
  } else if (item === 'match' && !state.hasMatch) {
    say(state, 'Pip', 'No matches yet. The matchbox is on the table.');
  } else if (state.lit) {
    say(state, 'Pip', 'The lamp is already burning. Look at that light!');
  } else {
    say(state, 'Pip', 'Not yet — the lamp needs oil before a flame.');
  }
}

const game = {
  hoverAt(x, y) {
    if (state.won && state.playAgain) {
      const b = state.playAgain;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        canvas.style.cursor = 'pointer';
        state.hover = null;
        return;
      }
    }
    const h = x < 0 ? null : hotspotAt(x, y);
    state.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  },

  clickAt(x, y) {
    if (state.won && state.playAgain) {
      const b = state.playAgain;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        AudioBox.click();
        resetGame();
        return;
      }
    }
    const h = hotspotAt(x, y);
    if (!h) return;
    AudioBox.click();
    walkToHotspot(h.id);
  },

  cycleFocus() {
    state.focusIndex = (state.focusIndex + 1) % CONFIG.hotspots.length;
    AudioBox.tick();
  },

  useFocused() {
    const h = CONFIG.hotspots[state.focusIndex];
    walkToHotspot(h.id);
  },

  useInventory(key) {
    useInventory(key);
  },

  toggleMute() {
    AudioBox.ensure();
    AudioBox.setMuted(!state.muted, state);
    say(state, 'Pip', state.muted ? 'Shh — quiet now.' : 'Sound is back on.');
  },
};

attachInput(canvas, game);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // Pip walks toward his target, legs swinging.
  if (state.walking) {
    const dir = Math.sign(state.pipTarget - state.pipX);
    state.pipX += dir * CONFIG.walkSpeed * dt;
    state.stepPhase += dt * 9;
    if (Math.abs(state.pipTarget - state.pipX) < 5) {
      state.pipX = state.pipTarget;
      state.walking = false;
      if (pendingUse) {
        const id = pendingUse;
        pendingUse = null;
        useHotspot(id);
      }
    }
  }

  // The beam sweeps while the lamp burns; the ship sails in after it.
  if (state.lit) {
    state.beamTime += dt;
    if (!state.won) {
      state.shipX = Math.min(state.shipX + 55 * dt, 210);
      if (state.shipX >= 150) {
        state.won = true;
        AudioBox.fanfare();
        say(state, STORY.win.speaker, STORY.win.text);
      }
    }
  }

  drawScene(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

// A staged moment for screenshots: ?shot=start|play|cat|win
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) {
  applyShot(state, shotName);
  state.pipTarget = state.pipX;
  state.walking = false;
}
requestAnimationFrame(frame);

// Handles the play-test script uses (and nothing the player sees).
window.__game = {
  get state() { return state; },
  useHotspot,
  reset: resetGame,
  walkToHotspot,
};
window.__shotReady = true;
