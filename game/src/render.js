// The painted scene: every line the player sees is drawn here, on one canvas,
// with no images and no files. The room is a lighthouse keeper's cottage at
// dusk; the round window is the focal point, and the brass lamp is the second.

import { DIALOGUE, HOTSPOTS, INVENTORY, PALETTE as P, STAGE } from './config.js';
import { inventoryItems } from './state.js';
import { hotspotHint } from './story.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** A fixed set of stars, so the sky never twinkles differently each frame. */
const STARS = [
  [120, 90, 1.6], [210, 60, 1.2], [300, 120, 1.8], [390, 70, 1.1], [470, 140, 1.5],
  [90, 200, 1.3], [180, 170, 1.0], [430, 210, 1.2], [520, 90, 1.4], [260, 220, 1.0],
  [150, 280, 1.1], [350, 280, 1.3], [500, 250, 1.0], [60, 140, 1.2], [480, 180, 1.6],
];

function drawWindow(ctx, state) {
  const cx = 330, cy = 250, r = 150;
  // The glow of the lamp, when lit, spills out of the window.
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 330, cy - 330, 660, 660);
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyBottom);
  sky.addColorStop(0.56, P.sea);
  sky.addColorStop(1, P.seaLight);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars and the moon.
  ctx.fillStyle = '#fff8e0';
  for (const [sx, sy, sr] of STARS) {
    const tw = 0.6 + 0.4 * Math.sin(state.time * 1.5 + sx);
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(cx - r + sx * (2 * r / 560), cy - r + sy * (2 * r / 380), sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.moon;
  ctx.beginPath();
  ctx.arc(cx + 78, cy - 82, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 200, 160, 0.5)';
  ctx.beginPath();
  ctx.arc(cx + 70, cy - 88, 6, 0, Math.PI * 2);
  ctx.arc(cx + 86, cy - 74, 4, 0, Math.PI * 2);
  ctx.fill();
  // The sea, with a slow swell.
  ctx.strokeStyle = 'rgba(180, 215, 245, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const wy = cy + 38 + i * 26;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const y = wy + Math.sin(x * 0.02 + state.time * 0.9 + i * 2) * 4;
      if (x === cx - r) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The ship, creeping in through the dark.
  const shipX = cx - 40 + Math.sin(state.time * 0.08) * 6;
  const shipY = cy + 62;
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.moveTo(shipX - 52, shipY);
  ctx.lineTo(shipX + 52, shipY);
  ctx.lineTo(shipX + 38, shipY + 16);
  ctx.lineTo(shipX - 38, shipY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 8, shipY - 34, 5, 34);
  ctx.fillRect(shipX + 12, shipY - 24, 4, 24);
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.arc(shipX - 30, shipY - 8, 3, 0, Math.PI * 2);
  ctx.arc(shipX + 5, shipY - 8, 3, 0, Math.PI * 2);
  ctx.arc(shipX + 28, shipY - 8, 3, 0, Math.PI * 2);
  ctx.fill();
  // The beam, once the lamp is lit: it sweeps the sea.
  if (state.flags.lampLit) {
    const sweep = Math.sin(state.time * 0.5) * 0.5;
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.rotate(sweep * 0.35);
    const beam = ctx.createLinearGradient(0, 0, 300, 0);
    beam.addColorStop(0, 'rgba(255, 226, 140, 0.75)');
    beam.addColorStop(1, 'rgba(255, 226, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(300, -52);
    ctx.lineTo(300, 52);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // The frame and the crossbars.
  ctx.strokeStyle = P.windowFrame;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoom(ctx, state) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, P.wallTop);
  wall.addColorStop(1, P.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE.width, 470);
  ctx.fillStyle = P.wainscot;
  ctx.fillRect(0, 430, STAGE.width, 40);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 430, STAGE.width, 4);
  const floor = ctx.createLinearGradient(0, 470, 0, 720);
  floor.addColorStop(0, P.floor);
  floor.addColorStop(1, P.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, STAGE.width, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 500; y < 720; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE.width, y);
    ctx.stroke();
  }
  // The rug, where Pip stands.
  ctx.fillStyle = P.rug;
  ellipse(ctx, 640, 585, 330, 62);
  ctx.fill();
  ctx.strokeStyle = P.rugTrim;
  ctx.lineWidth = 5;
  ellipse(ctx, 640, 585, 300, 50);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 176, 75, 0.6)';
  ctx.lineWidth = 2;
  ellipse(ctx, 640, 585, 250, 38);
  ctx.stroke();

  drawWindow(ctx, state);

  // The shelf with the oil can and books.
  ctx.fillStyle = P.shelf;
  ctx.fillRect(1020, 210, 220, 14);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(1030, 224, 10, 26);
  ctx.fillRect(1220, 224, 10, 26);
  drawBooks(ctx, 1040, 150);
  drawOilCan(ctx, 1120, 178, 1);
  // The grandfather clock.
  drawClock(ctx, 1205, 300, state);
  // The table with the lamp and the matchbox.
  ctx.fillStyle = P.table;
  ctx.fillRect(850, 420, 300, 16);
  ctx.fillRect(870, 436, 16, 90);
  ctx.fillRect(1114, 436, 16, 90);
  ctx.fillStyle = P.tableTop;
  ctx.fillRect(850, 420, 300, 8);
  drawLamp(ctx, 1010, 400, state.flags.lampLit, state.flags.lampOiled);
  drawMatchbox(ctx, 880, 408);
  // Miso's cushion.
  ctx.fillStyle = '#7a4a6b';
  ellipse(ctx, 250, 505, 110, 28);
  ctx.fill();
  ctx.fillStyle = '#8f5a80';
  ellipse(ctx, 250, 498, 95, 22);
  ctx.fill();
  drawCat(ctx, 250, 478, state);
}

function drawBooks(ctx, x, y) {
  const colours = ['#b3563f', '#4a7a5c', '#3f6ea6', '#c99a3f'];
  let bx = x;
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = colours[i];
    ctx.fillRect(bx, y + 8 + i * 2, 16, 52 - i * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(bx + 3, y + 12 + i * 2, 10, 3);
    bx += 20;
  }
}

function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(-26, -18, 52, 36);
  ctx.fillStyle = P.brass;
  ctx.fillRect(-26, -18, 52, 10);
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(-26, -18, 8, 36);
  // Spout and handle.
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(26, -8);
  ctx.lineTo(44, -26);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, -10);
  ctx.quadraticCurveTo(-44, -14, -40, 6);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(-8, -26, 16, 8);
  ctx.restore();
}

function drawMatchbox(ctx, x, y) {
  ctx.fillStyle = '#a63d40';
  roundRect(ctx, x - 26, y - 12, 52, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(x - 26, y - 12, 52, 6);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', x, y + 7);
  // One match leaning on the box.
  ctx.strokeStyle = '#e8c890';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 10);
  ctx.lineTo(x + 42, y - 14);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x + 42, y - 15, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(ctx, x, y, lit, oiled) {
  // The lamp's own glow, when lit.
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 30, 8, x, y - 30, 130);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.8)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 140, y - 170, 280, 280);
  }
  ctx.fillStyle = P.brassDark;
  ellipse(ctx, x, y + 18, 42, 10);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(x - 30, y - 6, 60, 24);
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(x - 30, y - 6, 60, 7);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x - 5, y - 34, 10, 28);
  ctx.fillStyle = lit ? '#ffe9a8' : '#c9b896';
  ellipse(ctx, x, y - 38, 20, 26);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ellipse(ctx, x, y - 38, 20, 26);
  ctx.stroke();
  if (lit) {
    // The flame.
    const flick = Math.sin(Date.now() / 90) * 2;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(x, y - 78 + flick);
    ctx.quadraticCurveTo(x + 10, y - 58, x, y - 48);
    ctx.quadraticCurveTo(x - 10, y - 58, x, y - 78 + flick);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(x, y - 66 + flick);
    ctx.quadraticCurveTo(x + 5, y - 54, x, y - 50);
    ctx.quadraticCurveTo(x - 5, y - 54, x, y - 66 + flick);
    ctx.fill();
  } else if (!oiled) {
    ctx.fillStyle = 'rgba(43, 29, 51, 0.8)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('dry', x, y - 58);
  }
}

function drawClock(ctx, x, y, state) {
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, x - 45, y - 110, 90, 220, 10);
  ctx.fill();
  ctx.fillStyle = '#efe6d0';
  ctx.beginPath();
  ctx.arc(x, y - 62, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1d33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 62, 32, 0, Math.PI * 2);
  ctx.stroke();
  // Half past seven.
  const hourAngle = ((7.5 / 12) * Math.PI * 2) - Math.PI / 2;
  const minAngle = ((30 / 60) * Math.PI * 2) - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 62);
  ctx.lineTo(x + Math.cos(hourAngle) * 16, y - 62 + Math.sin(hourAngle) * 16);
  ctx.moveTo(x, y - 62);
  ctx.lineTo(x + Math.cos(minAngle) * 24, y - 62 + Math.sin(minAngle) * 24);
  ctx.stroke();
  // The pendulum, swinging.
  const swing = Math.sin(state.time * 1.8) * 0.35;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x + Math.sin(swing) * 34, y + 52);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(x + Math.sin(swing) * 34, y + 56, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawCat(ctx, x, y, state) {
  const breathing = Math.sin(state.time * 1.2) * 2;
  // Body, curled on the cushion.
  ctx.fillStyle = P.cat;
  ellipse(ctx, x, y + 8 + breathing * 0.3, 62, 30);
  ctx.fill();
  ctx.fillStyle = P.catLight;
  ellipse(ctx, x - 8, y + 12, 34, 16);
  ctx.fill();
  // Tail curled around.
  ctx.strokeStyle = P.cat;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(x + 40, y + 14, 26, -0.6, 1.4);
  ctx.stroke();
  // Head with ears.
  ctx.fillStyle = P.cat;
  ctx.beginPath();
  ctx.arc(x - 48, y - 12, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 28);
  ctx.lineTo(x - 60, y - 46);
  ctx.lineTo(x - 48, y - 30);
  ctx.closePath();
  ctx.moveTo(x - 38, y - 32);
  ctx.lineTo(x - 30, y - 48);
  ctx.lineTo(x - 26, y - 28);
  ctx.closePath();
  ctx.fill();
  // Closed, sleeping eyes and a pink nose.
  ctx.strokeStyle = '#1d1420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 56, y - 12, 5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.arc(x - 40, y - 12, 5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = '#c96f7a';
  ctx.beginPath();
  ctx.moveTo(x - 50, y - 2);
  ctx.lineTo(x - 44, y - 2);
  ctx.lineTo(x - 47, y + 3);
  ctx.closePath();
  ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(239, 230, 208, 0.7)';
  ctx.lineWidth = 1;
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(x - 52, y + dy);
    ctx.lineTo(x - 78, y + dy - 3);
    ctx.moveTo(x - 44, y + dy);
    ctx.lineTo(x - 22, y + dy - 3);
    ctx.stroke();
  }
}

function drawPip(ctx, state) {
  const pip = state.pip;
  const bob = pip.walking ? Math.abs(Math.sin(state.time * 12)) * WALK_BOB : Math.sin(state.time * 2) * 1;
  const x = pip.x;
  const y = pip.y - bob;
  // Legs.
  ctx.strokeStyle = '#2b1d33';
  ctx.lineWidth = 7;
  const step = pip.walking ? Math.sin(state.time * 12) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 34);
  ctx.lineTo(x - 10 + step, y);
  ctx.moveTo(x + 6, y - 34);
  ctx.lineTo(x + 10 - step, y);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = P.pipCoat;
  roundRect(ctx, x - 17, y - 78, 34, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.fillRect(x - 17, y - 78, 34, 5);
  ctx.fillRect(x - 2, y - 78, 4, 48);
  // Arms.
  ctx.strokeStyle = P.pipCoat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 66);
  ctx.lineTo(x - 24, y - 44 + (pip.walking ? step * 0.5 : 0));
  ctx.moveTo(x + 15, y - 66);
  ctx.lineTo(x + 24, y - 44 - (pip.walking ? step * 0.5 : 0));
  ctx.stroke();
  // Head, cap and face.
  ctx.fillStyle = P.pipSkin;
  ctx.beginPath();
  ctx.arc(x, y - 92, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.pipCap;
  ctx.beginPath();
  ctx.arc(x, y - 97, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 17, y - 99, 34, 5);
  ctx.fillStyle = P.pipCap;
  ellipse(ctx, x + 14 * pip.facing, y - 96, 10, 4);
  ctx.fill();
  // Hair tuft and eyes.
  ctx.fillStyle = P.pipHair;
  ctx.beginPath();
  ctx.arc(x - 6, y - 104, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1420';
  ctx.beginPath();
  ctx.arc(x - 6 + 4 * pip.facing, y - 92, 2, 0, Math.PI * 2);
  ctx.arc(x + 6 + 4 * pip.facing, y - 92, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d1420';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 3 * pip.facing, y - 84, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A little brass lantern on his belt, the keeper's mark.
  ctx.fillStyle = P.brass;
  ctx.fillRect(x + 12, y - 52, 8, 12);
}

const WALK_BOB = 3;

function drawHotspotHints(ctx, state) {
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.4);
  for (const spot of HOTSPOTS) {
    const active = state.hovered === spot.id || state.focused === spot.id;
    const s = spot.shape;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : 0.35 + pulse * 0.3;
    ctx.strokeStyle = active ? P.glow : '#fff8e7';
    ctx.lineWidth = active ? 4 : 2;
    ctx.setLineDash([8, 6]);
    if (spot.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + (active ? 6 : 2), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(ctx, s.x - 6, s.y - 6, s.w + 12, s.h + 12, 10);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // A sparkle that says "click me".
    const sx = s.x + (s.r ?? s.w / 2) * 0.6;
    const sy = s.y - (s.r ?? s.h / 2) * 0.7;
    ctx.fillStyle = P.glow;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 7, sy);
    ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 7);
    ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 7, sy);
    ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 7);
    ctx.fill();
    ctx.restore();
  }
  // The hovered hotspot's label, floating above the cursor's target.
  const active = HOTSPOTS.find((s) => s.id === state.hovered || s.id === state.focused);
  if (active && state.screen === 'play') {
    const label = `${active.label} — ${hotspotHint(active.id)}`;
    ctx.font = '15px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const s = active.shape;
    const lx = Math.min(Math.max(20, s.x - w / 2), STAGE.width - w - 20);
    const ly = (s.y - (s.r ?? s.h / 2)) - 44;
    ctx.fillStyle = 'rgba(43, 29, 51, 0.92)';
    roundRect(ctx, lx, ly, w, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 12, ly + 20);
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
  ctx.stroke();
  ctx.fillStyle = '#7a3b2e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, DIALOGUE.x + 20, DIALOGUE.y + 26);
  ctx.fillStyle = P.dialogueInk;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, d.text, DIALOGUE.x + 20, DIALOGUE.y + 52, DIALOGUE.width - 40, 24);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(43, 29, 51, 0.9)';
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 10);
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', INVENTORY.x + 16, INVENTORY.y + 36);
  const items = inventoryItems(state);
  for (let i = 0; i < 2; i += 1) {
    const sx = INVENTORY.x + 110 + i * (INVENTORY.slot + INVENTORY.gap);
    const sy = INVENTORY.y + 2;
    const item = items[i];
    const isSelected = item !== undefined && state.selected === item.id;
    ctx.fillStyle = isSelected ? '#3a5a4a' : '#5c3a54';
    roundRect(ctx, sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? P.glow : 'rgba(232, 176, 75, 0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item.id, sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2);
    } else {
      ctx.fillStyle = 'rgba(239, 230, 208, 0.35)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2 + 4);
    }
  }
  // The goal reminder, at the strip's right end.
  ctx.fillStyle = '#efe6d0';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  const goal = state.flags.lampLit
    ? 'The light is back — the ship is safe!'
    : state.flags.lampOiled
      ? 'The wick is oiled. Find a flame!'
      : 'Goal: light the lamp before eight.';
  ctx.fillText(goal, INVENTORY.x + INVENTORY.width - 16, INVENTORY.y + 36);
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'oil') drawOilCan(ctx, x, y + 4, 0.55);
  else if (id === 'matches') {
    ctx.save();
    ctx.translate(x, y + 2);
    ctx.scale(0.8, 0.8);
    drawMatchbox(ctx, 0, 0);
    ctx.restore();
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(13, 18, 48, 0.72)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pip and the', 640, 240);
  ctx.fillText('Lighthouse Lamp', 640, 315);
  ctx.fillStyle = '#efe6d0';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A tiny point-and-click tale of oil, matches and one very dark night.', 640, 365);
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd977';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click anywhere to begin', 640, 450);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(239, 230, 208, 0.8)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click things to look, talk and pick them up. Tab cycles, Enter uses, 1 and 2 pick pockets.', 640, 500);
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(13, 18, 48, 0.45)';
  ctx.fillRect(0, 0, STAGE.width, 300);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back!', 640, 130);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam turns over the sea, and the ship comes safely home.', 640, 175);
  ctx.fillText('Miso purrs. Pip is a keeper now.', 640, 208);
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd977';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click to play again', 640, 260);
  ctx.globalAlpha = 1;
}

/** Draw the whole game, one frame. */
export function render(ctx, state) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawRoom(ctx, state);
  drawPip(ctx, state);
  if (state.screen !== 'title') drawHotspotHints(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  // The mute note, top right.
  ctx.fillStyle = 'rgba(43, 29, 51, 0.75)';
  roundRect(ctx, STAGE.width - 92, 12, 80, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#efe6d0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '♪ muted (M)' : '♪ sound (M)', STAGE.width - 52, 32);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
}
