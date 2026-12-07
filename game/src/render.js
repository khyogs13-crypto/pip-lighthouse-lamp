// render.js — everything the eye sees, drawn in code on one canvas.
// Characters are single connected shapes: a body drawn as one closed
// bezier blob, legs drawn first so they emerge from inside the body,
// heads joined by a neck. No rectangles floating above boxy legs.

function rr(ctx, x, y, w, h, r) {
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

function pill(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, h / 2);
}

function drawScene(ctx, s, t) {
  const P = CONFIG.palette;
  const W = CONFIG.width;

  // --- wall and floor ---
  const wall = ctx.createLinearGradient(0, 0, 0, CONFIG.floorY);
  wall.addColorStop(0, P.wallTop);
  wall.addColorStop(1, P.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, CONFIG.floorY);
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, CONFIG.floorY, W, 4);
  ctx.fillStyle = P.floorDark;
  ctx.fillRect(0, CONFIG.floorY + 4, W, 8);

  // a framed painting of the lighthouse, to give the wall a focal point
  ctx.fillStyle = P.woodDark;
  rr(ctx, 428, 148, 132, 108, 6);
  ctx.fill();
  ctx.fillStyle = '#2e3a6e';
  ctx.fillRect(438, 158, 112, 88);
  ctx.fillStyle = '#e08a5a';
  ctx.fillRect(438, 210, 112, 36);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(438, 226, 112, 20);
  // lighthouse tower: wide white tower with dark bands, red roof, gold light
  ctx.fillStyle = '#f6e8c8';
  ctx.fillRect(484, 176, 20, 54);
  ctx.fillStyle = '#31456b';
  ctx.fillRect(484, 192, 20, 8);
  ctx.fillRect(484, 210, 20, 8);
  ctx.fillStyle = '#a33b3b';
  ctx.beginPath();
  ctx.moveTo(480, 176);
  ctx.lineTo(508, 176);
  ctx.lineTo(494, 160);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(494, 166, 4, 0, Math.PI * 2);
  ctx.fill();

  drawWindow(ctx, s, t);
  drawShelf(ctx, s);
  drawClock(ctx, s, t);
  drawTable(ctx, s, t);
  drawRugAndCat(ctx, s, t);
  drawPip(ctx, s, t);
  drawDialogue(ctx, s);
  drawInventory(ctx, s);
  drawHover(ctx, s, t);
  if (s.won) drawWin(ctx, s, t);
}

// --- the round window: dusk sky, sea, and (when won) the ship ---
function drawWindow(ctx, s, t) {
  const P = CONFIG.palette;
  const cx = 210, cy = 240, r = 120;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + 20);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // stars
  ctx.fillStyle = 'rgba(255,244,200,0.9)';
  const stars = [[150, 150], [190, 130], [250, 160], [290, 140], [170, 185], [270, 200]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + Math.sin(t * 2 + sx) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // sun going down
  ctx.fillStyle = '#ffb36b';
  ctx.beginPath();
  ctx.arc(265, 205, 20, 0, Math.PI * 2);
  ctx.fill();

  // sea
  ctx.fillStyle = P.sea;
  ctx.fillRect(cx - r, cy + 30, r * 2, r);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wy = cy + 55 + i * 22;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const y = wy + Math.sin(x * 0.05 + t * 1.5 + i * 2) * 3;
      if (x === cx - r) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // the ship, sailing in once the lamp is lit and the win lands
  if (s.lit) {
    const sx = s.shipX;
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.moveTo(sx - 42, cy + 62);
    ctx.lineTo(sx + 42, cy + 62);
    ctx.lineTo(sx + 30, cy + 78);
    ctx.lineTo(sx - 30, cy + 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 3, cy + 8, 5, 56);
    ctx.fillStyle = '#f6e8c8';
    ctx.beginPath();
    ctx.moveTo(sx + 2, cy + 12);
    ctx.lineTo(sx + 34, cy + 34);
    ctx.lineTo(sx + 2, cy + 52);
    ctx.closePath();
    ctx.fill();
    // the lamp's beam catches her sail
    if (s.won) {
      ctx.fillStyle = 'rgba(255,215,106,0.55)';
      ctx.beginPath();
      ctx.moveTo(sx + 2, cy + 12);
      ctx.lineTo(sx + 34, cy + 34);
      ctx.lineTo(sx + 2, cy + 52);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // window frame: thick brass ring, crossbars, sill
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = P.wood;
  rr(ctx, cx - 90, cy + r - 6, 180, 16, 6);
  ctx.fill();
}

// --- shelf with the oil can (until Pip takes it) ---
function drawShelf(ctx, s) {
  const P = CONFIG.palette;
  ctx.fillStyle = P.woodDark;
  rr(ctx, 920, 140, 170, 14, 5);
  ctx.fill();
  if (!s.hasOil) drawOilCan(ctx, 1005, 138, 1.15);
}

function drawOilCan(ctx, x, yBottom, scale) {
  const P = CONFIG.palette;
  ctx.save();
  ctx.translate(x, yBottom);
  ctx.scale(scale, scale);
  // body: one rounded can, spout rising from its shoulder, handle loop
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -26);
  ctx.quadraticCurveTo(-24, -42, -8, -42);
  ctx.lineTo(8, -42);
  ctx.quadraticCurveTo(24, -42, 24, -26);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(0, 7, -24, 0);
  ctx.closePath();
  ctx.fill();
  // spout: a thick pouring beak, not a stick
  ctx.beginPath();
  ctx.moveTo(12, -40);
  ctx.quadraticCurveTo(34, -52, 40, -72);
  ctx.lineTo(30, -76);
  ctx.quadraticCurveTo(22, -56, 2, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassDark;
  ellipse(ctx, 35, -74, 7, 4);
  ctx.fill();
  // handle loop on the far side
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-26, -22, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ellipse(ctx, 0, -42, 9, 4);
  ctx.fill();
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(-19, -36, 5, 30);
  ctx.restore();
}

// --- grandfather clock, hands at half past seven ---
function drawClock(ctx, s, t) {
  const P = CONFIG.palette;
  const x = 1108, y = 190, w = 116, h = CONFIG.floorY - y;
  // case: one tall shape, waist narrower than head and base
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + 60);
  ctx.lineTo(x + w - 14, y + 90);
  ctx.lineTo(x + w - 14, y + h - 40);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + 14, y + h - 40);
  ctx.lineTo(x + 14, y + 90);
  ctx.lineTo(x, y + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.wood;
  ctx.fillRect(x + 8, y + 8, w - 16, 44);
  // face
  ctx.fillStyle = P.cream;
  ellipse(ctx, x + w / 2, y + 92, 42, 42);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 92, 42, 0, Math.PI * 2);
  ctx.stroke();
  // ticks
  ctx.fillStyle = P.ink;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.sin(a) * 35, y + 92 - Math.cos(a) * 35, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // hands: half past seven — hour hand near 7.5, minute hand at 6
  const cxp = x + w / 2, cyp = y + 92;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cxp, cyp);
  ctx.lineTo(cxp + Math.sin(3.93) * 24, cyp - Math.cos(3.93) * 24);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cxp, cyp);
  ctx.lineTo(cxp, cyp + 32);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(cxp, cyp, 4, 0, Math.PI * 2);
  ctx.fill();
  // pendulum behind glass, gently swinging
  const swing = Math.sin(t * 1.2) * 0.12;
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cxp, y + 150);
  ctx.lineTo(cxp + Math.sin(swing) * 26, y + 230);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ellipse(ctx, cxp + Math.sin(swing) * 26, y + 234, 12, 16);
  ctx.fill();
}

// --- table and the brass lamp ---
function drawTable(ctx, s, t) {
  const P = CONFIG.palette;
  // top
  ctx.fillStyle = P.wood;
  rr(ctx, 560, 462, 330, 20, 8);
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(575, 482, 14, CONFIG.floorY - 482);
  ctx.fillRect(861, 482, 14, CONFIG.floorY - 482);
  // cloth runner
  ctx.fillStyle = '#7e2c2c';
  ctx.fillRect(640, 462, 170, 20);
  // matchbox on the left end of the table
  if (!s.hasMatch) drawMatchbox(ctx, 598, 460);
  drawLamp(ctx, s, t);
}

function drawMatchbox(ctx, x, yBottom) {
  ctx.save();
  ctx.translate(x, yBottom);
  ctx.fillStyle = '#31456b';
  rr(ctx, -26, -22, 52, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.fillRect(-26, -22, 52, 8);
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath();
  ctx.arc(0, -11, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 15);
  ctx.restore();
}

function drawLamp(ctx, s, t) {
  const P = CONFIG.palette;
  const x = 720, baseY = 462;
  // glow while lit
  if (s.lit) {
    const flick = 0.75 + Math.sin(t * 7) * 0.08 + Math.sin(t * 13) * 0.05;
    const glow = ctx.createRadialGradient(x, baseY - 78, 8, x, baseY - 78, 190 * flick);
    glow.addColorStop(0, 'rgba(255,205,90,0.55)');
    glow.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 200, baseY - 280, 400, 340);
  }
  // brass base: one flowing shape, foot to stem
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY);
  ctx.quadraticCurveTo(x - 30, baseY - 14, x - 12, baseY - 18);
  ctx.quadraticCurveTo(x - 6, baseY - 34, x - 4, baseY - 44);
  ctx.lineTo(x + 4, baseY - 44);
  ctx.quadraticCurveTo(x + 6, baseY - 34, x + 12, baseY - 18);
  ctx.quadraticCurveTo(x + 30, baseY - 14, x + 34, baseY);
  ctx.quadraticCurveTo(x, baseY + 6, x - 34, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(x - 26, baseY - 12, 6, 8);
  // glass chimney
  ctx.fillStyle = s.lit ? 'rgba(255,236,170,0.92)' : 'rgba(207,232,239,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 44);
  ctx.quadraticCurveTo(x - 20, baseY - 84, x - 10, baseY - 104);
  ctx.lineTo(x + 10, baseY - 104);
  ctx.quadraticCurveTo(x + 20, baseY - 84, x + 16, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // flame
  if (s.lit) {
    const f = 1 + Math.sin(t * 9) * 0.12;
    ctx.fillStyle = '#ffb62e';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 96);
    ctx.quadraticCurveTo(x + 10 * f, baseY - 74, x, baseY - 58);
    ctx.quadraticCurveTo(x - 10 * f, baseY - 74, x, baseY - 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 86);
    ctx.quadraticCurveTo(x + 5, baseY - 70, x, baseY - 62);
    ctx.quadraticCurveTo(x - 5, baseY - 70, x, baseY - 86);
    ctx.closePath();
    ctx.fill();
    // beam sweeping out of the window: the window sits up-left of the
    // lamp, at about -2.86 rad, so the cone is drawn along +x and the
    // whole drawing is rotated to that bearing, sweeping +-0.45 rad.
    const ang = Math.sin(s.beamTime * 0.7) * 0.45;
    ctx.save();
    ctx.translate(x, baseY - 78);
    ctx.rotate(-2.86 + ang);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, 'rgba(255,220,120,0.5)');
    beam.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(420, -90);
    ctx.lineTo(420, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// --- rug and Miso the cat, sitting as one connected shape ---
function drawRugAndCat(ctx, s, t) {
  const P = CONFIG.palette;
  ctx.fillStyle = P.rug;
  ellipse(ctx, 300, 592, 120, 18);
  ctx.fill();
  ctx.strokeStyle = P.rugDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(300, 592, 96, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  const x = 300, baseY = 592;
  const breathe = Math.sin(t * 1.8) * 1.5;
  ctx.save();
  ctx.translate(x, baseY);
  // tail: one long curve sweeping out behind her
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, -8);
  ctx.quadraticCurveTo(-78, -6, -84, -34 + Math.sin(t * 1.3) * 5);
  ctx.stroke();
  // body: a single sitting blob — haunch, chest and back in one outline
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-46, -52, -18, -62);
  ctx.quadraticCurveTo(4, -70, 22, -56);
  ctx.quadraticCurveTo(38, -40, 36, -12);
  ctx.quadraticCurveTo(34, 0, 20, 0);
  ctx.quadraticCurveTo(0, 4, -40, 0);
  ctx.closePath();
  ctx.fill();
  // stripes on her back
  ctx.strokeStyle = '#c97e2e';
  ctx.lineWidth = 4;
  for (const [sx, sy] of [[-22, -44], [-8, -52], [8, -50]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 4, sy + 12, sx - 2, sy + 20);
    ctx.stroke();
  }
  // head, joined to the chest by a neck that overlaps the body
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(16, -72 + breathe * 0.3, 24, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.lineTo(6, -106);
  ctx.lineTo(14, -90);
  ctx.closePath();
  ctx.moveTo(22, -92);
  ctx.lineTo(30, -108);
  ctx.lineTo(38, -90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6c8c8';
  ctx.beginPath();
  ctx.moveTo(5, -90);
  ctx.lineTo(7, -100);
  ctx.lineTo(11, -91);
  ctx.closePath();
  ctx.moveTo(26, -93);
  ctx.lineTo(29, -101);
  ctx.lineTo(33, -91);
  ctx.closePath();
  ctx.fill();
  // face
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.arc(8, -74, 2.6, 0, Math.PI * 2);
  ctx.arc(24, -74, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // closed happy eyes when the lamp is lit
  if (s.lit) {
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, -74, 5, Math.PI, 0);
    ctx.arc(24, -74, 5, Math.PI, 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath();
  ctx.moveTo(13, -66);
  ctx.lineTo(19, -66);
  ctx.lineTo(16, -62);
  ctx.closePath();
  ctx.fill();
  // front paws tucked under her chest
  ctx.fillStyle = '#f0b26a';
  ellipse(ctx, 6, -4, 12, 6);
  ctx.fill();
  ellipse(ctx, 26, -4, 12, 6);
  ctx.fill();
  ctx.restore();
}

// --- Pip: one connected little keeper ---
function drawPip(ctx, s, t) {
  const P = CONFIG.palette;
  const x = s.pipX;
  const feetY = CONFIG.floorY;
  const walking = s.walking;
  const bob = walking ? Math.abs(Math.sin(s.stepPhase)) * 4 : Math.sin(t * 1.5) * 1.2;
  const swing = walking ? Math.sin(s.stepPhase) * 10 : 0;
  const f = s.facing;

  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.scale(f, 1);

  // legs first: they start inside the body and step out below it
  ctx.fillStyle = '#3a3f5c';
  rr(ctx, -14 + swing, -46, 12, 46, 6);
  ctx.fill();
  rr(ctx, 2 - swing, -46, 12, 46, 6);
  ctx.fill();
  // boots
  ctx.fillStyle = '#5e3d22';
  rr(ctx, -16 + swing, -8, 16, 9, 4);
  ctx.fill();
  rr(ctx, 0 - swing, -8, 16, 9, 4);
  ctx.fill();

  // body: one coat blob, shoulders to hem, no separate boxes
  ctx.fillStyle = '#4a7a5c';
  ctx.beginPath();
  ctx.moveTo(-26, -40);
  ctx.quadraticCurveTo(-30, -92, -12, -102);
  ctx.quadraticCurveTo(0, -108, 12, -102);
  ctx.quadraticCurveTo(30, -92, 26, -40);
  ctx.quadraticCurveTo(14, -30, 0, -30);
  ctx.quadraticCurveTo(-14, -30, -26, -40);
  ctx.closePath();
  ctx.fill();
  // belt and buttons
  ctx.fillStyle = '#2b1d16';
  ctx.fillRect(-24, -58, 48, 7);
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(-3, -58, 6, 7);
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(0, -76, 3, 0, Math.PI * 2);
  ctx.arc(0, -88, 3, 0, Math.PI * 2);
  ctx.fill();

  // arms: sleeves that hang from the shoulders, hands at the ends
  ctx.strokeStyle = '#4a7a5c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const armSwing = walking ? Math.sin(s.stepPhase) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(-20, -94);
  ctx.quadraticCurveTo(-30, -70, -24 + armSwing * 0.4, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -94);
  ctx.quadraticCurveTo(30, -70, 24 - armSwing * 0.4, -52);
  ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(-24 + armSwing * 0.4, -50, 5, 0, Math.PI * 2);
  ctx.arc(24 - armSwing * 0.4, -50, 5, 0, Math.PI * 2);
  ctx.fill();

  // neck, then head sitting on it
  ctx.fillStyle = '#f0c8a0';
  ctx.fillRect(-7, -112, 14, 14);
  ctx.beginPath();
  ctx.arc(0, -128, 21, 0, Math.PI * 2);
  ctx.fill();
  // hair and cap
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.arc(0, -132, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#31456b';
  ctx.beginPath();
  ctx.arc(0, -134, 21, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(0, -152, 0, -134);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31456b';
  ellipse(ctx, 8, -146, 16, 5);
  ctx.fill();
  // face
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.arc(-7, -128, 2.4, 0, Math.PI * 2);
  ctx.arc(7, -128, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -120, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // cheeks
  ctx.fillStyle = 'rgba(220,110,90,0.55)';
  ctx.beginPath();
  ctx.arc(-13, -121, 4, 0, Math.PI * 2);
  ctx.arc(13, -121, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // soft contact shadow under his boots
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x, feetY + 2, 30, 5);
  ctx.fill();
}

// --- dialogue bar ---
function drawDialogue(ctx, s) {
  ctx.fillStyle = 'rgba(20,14,24,0.82)';
  rr(ctx, 20, 606, 1240, 52, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, 20, 606, 1240, 52, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.speaker + ':', 40, 628);
  ctx.fillStyle = '#f6e8c8';
  ctx.font = '16px sans-serif';
  wrapText(ctx, s.dialogue, 40, 648, 1200, 20);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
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

// --- inventory strip: two slots, items appear as Pip collects them ---
function drawInventory(ctx, s) {
  ctx.fillStyle = 'rgba(20,14,24,0.82)';
  rr(ctx, 20, 664, 1240, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', 40, 693);
  CONFIG.inventory.forEach((item, i) => {
    const sx = 130 + i * 120;
    ctx.fillStyle = 'rgba(246,232,200,0.12)';
    rr(ctx, sx, 672, 104, 32, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,232,200,0.4)';
    ctx.lineWidth = 1.5;
    rr(ctx, sx, 672, 104, 32, 8);
    ctx.stroke();
    const held = item.id === 'oil' ? s.hasOil : s.hasMatch;
    if (held) {
      if (item.id === 'oil') drawOilCan(ctx, sx + 26, 700, 0.62);
      else drawMatchbox(ctx, sx + 26, 700);
      ctx.fillStyle = '#f6e8c8';
      ctx.font = '13px sans-serif';
      ctx.fillText(item.label, sx + 48, 693);
    } else {
      ctx.fillStyle = 'rgba(246,232,200,0.45)';
      ctx.font = 'italic 12px sans-serif';
      ctx.fillText('— empty —', sx + 14, 693);
    }
  });
  ctx.fillStyle = 'rgba(246,232,200,0.6)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing spot  •  Tab to choose  •  Enter to use  •  M mutes', 1240, 693);
  ctx.textAlign = 'left';
}

// --- hover ring + floating label, and the Tab focus ring ---
function drawHover(ctx, s, t) {
  const P = CONFIG.palette;
  const pulse = 1 + Math.sin(t * 3) * 0.06;
  for (const h of CONFIG.hotspots) {
    const isHover = s.hover === h.id;
    const isFocus = CONFIG.hotspots[s.focusIndex].id === h.id;
    if (!isHover && !isFocus) {
      // a faint gold shimmer so every hotspot reads as usable
      ctx.fillStyle = 'rgba(255,215,106,0.35)';
      ctx.beginPath();
      ctx.arc(h.x, h.y - h.r * 0.55, 3 + Math.sin(t * 2 + h.x) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = isHover ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    // floating label above the ring
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(h.label).width + 24;
    const lx = Math.max(12, Math.min(CONFIG.width - w - 12, h.x - w / 2));
    const ly = h.y - h.r - 34;
    ctx.fillStyle = 'rgba(20,14,24,0.9)';
    pill(ctx, lx, ly, w, 26);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 1.5;
    pill(ctx, lx, ly, w, 26);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.textAlign = 'center';
    ctx.fillText(h.label, lx + w / 2, ly + 18);
    ctx.textAlign = 'left';
  }
}

// --- win overlay: kept high on the wall so the lit lamp, the beam
// and the ship in the window all stay visible behind it ---
function drawWin(ctx, s, t) {
  ctx.fillStyle = 'rgba(16,10,28,0.45)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  const w = 560, h = 190;
  const x = (CONFIG.width - w) / 2, y = 36;
  ctx.fillStyle = 'rgba(246,232,200,0.96)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.fillStyle = '#2b1d16';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The ship is coming home!', CONFIG.width / 2, y + 56);
  ctx.font = '17px sans-serif';
  ctx.fillText('The light brought her back safe.', CONFIG.width / 2, y + 92);
  ctx.fillText('Pip and Miso did it — together.', CONFIG.width / 2, y + 118);
  // play again button
  const bw = 190, bh = 46;
  const bx = CONFIG.width / 2 - bw / 2, by = y + h - 62;
  ctx.fillStyle = '#31456b';
  rr(ctx, bx, by, bw, bh, 10);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Play again', CONFIG.width / 2, by + 29);
  ctx.textAlign = 'left';
  s.playAgain = { x: bx, y: by, w: bw, h: bh };
}
