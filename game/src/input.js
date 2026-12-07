// input.js — mouse and keyboard, translated into game calls.
// The page's canvas is scaled by CSS, so every pointer position is
// mapped back into the 1280x720 game space before the game sees it.

function attachInput(canvas, game) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (CONFIG.width / r.width),
      y: (e.clientY - r.top) * (CONFIG.height / r.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    game.hoverAt(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    game.hoverAt(-1, -1);
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    AudioBox.ensure();
    AudioBox.startMusic();
    game.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      game.cycleFocus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      AudioBox.ensure();
      AudioBox.startMusic();
      game.useFocused();
    } else if (e.key === '1' || e.key === '2') {
      AudioBox.ensure();
      game.useInventory(e.key);
    } else if (e.key === 'm' || e.key === 'M') {
      game.toggleMute();
    }
  });
}

// Which hotspot, if any, is under a game-space point (null if none).
function hotspotAt(x, y) {
  for (const h of CONFIG.hotspots) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}
