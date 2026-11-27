// render.js — every pixel of TURKEY RUN: turkey, farmer, farm,
// kitchen, HUD, title and end screens.
// One job: draw the current state. It never changes state, never
// plays sound, never reads input — it only paints what it is given.

import {
  VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, TURKEY_W,
  STAND_HEIGHT, DUCK_HEIGHT, PALETTE, ESCAPE_DISTANCE,
  MAX_LIVES, BUBBLES,
} from './config.js';

const P = PALETTE;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, fill, stroke, align = 'center') {
  ctx.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = Math.max(4, size / 9);
  ctx.strokeStyle = stroke;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(s, x, y);
}

function speechBubble(ctx, x, y, s, maxW = 260) {
  ctx.font = '900 20px "Arial Black", Arial, sans-serif';
  const w = Math.min(maxW, ctx.measureText(s).width + 28);
  // Keep the whole bubble on screen no matter where the speaker stands.
  const cx = Math.max(w / 2 + 8, Math.min(VIEW_W - w / 2 - 8, x));
  const h = 38;
  ctx.save();
  ctx.fillStyle = P.bubbleBg;
  ctx.strokeStyle = P.brownDark;
  ctx.lineWidth = 3;
  rr(ctx, cx - w / 2, y - h, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 8, y);
  ctx.lineTo(cx + 8, y);
  ctx.lineTo(cx, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = P.bubbleText;
  ctx.textAlign = 'center';
  ctx.fillText(s, cx, y - 12);
  ctx.restore();
}

// ---------- background ----------

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.55, P.skyMid);
  g.addColorStop(1, P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  // Sun
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(1080, 110, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 84, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift with the scroll.
  ctx.fillStyle = P.cloud;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - state.scroll * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + state.scroll * 0.3) * 0.004) * 36);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + state.scroll * 0.6) * 0.006 + 2) * 20);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmProps(ctx, state) {
  // Autumn trees, spaced by scroll so they parallax past.
  for (let i = 0; i < 6; i++) {
    const spacing = 260;
    const tx = ((i * spacing - state.scroll * 0.7) % 1700 + 1700) % 1700 - 200;
    const ty = GROUND_Y - 8;
    const leaf = [P.leafRed, P.leafGold, P.orange][i % 3];
    ctx.fillStyle = P.brownDark;
    ctx.fillRect(tx - 7, ty - 120, 14, 120);
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.arc(tx, ty - 150, 52, 0, Math.PI * 2);
    ctx.arc(tx - 38, ty - 122, 36, 0, Math.PI * 2);
    ctx.arc(tx + 38, ty - 122, 36, 0, Math.PI * 2);
    ctx.fill();
  }
  // The barn stands at the start of the run.
  const bx = 900 - state.scroll * 0.9;
  if (bx > -260 && bx < VIEW_W + 60) {
    ctx.fillStyle = P.barnRed;
    ctx.fillRect(bx, GROUND_Y - 220, 240, 220);
    ctx.fillStyle = P.barnDark;
    ctx.beginPath();
    ctx.moveTo(bx - 14, GROUND_Y - 220);
    ctx.lineTo(bx + 120, GROUND_Y - 300);
    ctx.lineTo(bx + 254, GROUND_Y - 220);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.cream;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(bx + 120, GROUND_Y - 220);
    ctx.lineTo(bx + 120, GROUND_Y - 296);
    ctx.moveTo(bx, GROUND_Y - 220);
    ctx.lineTo(bx + 240, GROUND_Y - 220);
    ctx.stroke();
    ctx.fillStyle = P.barnDark;
    ctx.fillRect(bx + 88, GROUND_Y - 150, 64, 150);
    ctx.strokeStyle = P.cream;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 88, GROUND_Y - 150);
    ctx.lineTo(bx + 152, GROUND_Y);
    ctx.moveTo(bx + 152, GROUND_Y - 150);
    ctx.lineTo(bx + 88, GROUND_Y);
    ctx.stroke();
  }
  // Scarecrow watches from a mid field.
  const sx = 620 - state.scroll * 0.85;
  if (sx > -80 && sx < VIEW_W + 80) {
    ctx.fillStyle = P.brownDark;
    ctx.fillRect(sx - 3, GROUND_Y - 130, 6, 130);
    ctx.strokeStyle = P.brownDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx - 34, GROUND_Y - 104);
    ctx.lineTo(sx + 34, GROUND_Y - 104);
    ctx.stroke();
    ctx.fillStyle = P.mustard;
    ctx.beginPath();
    ctx.arc(sx, GROUND_Y - 148, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.barnRed;
    ctx.beginPath();
    ctx.moveTo(sx - 26, GROUND_Y - 164);
    ctx.lineTo(sx + 26, GROUND_Y - 164);
    ctx.lineTo(sx, GROUND_Y - 182);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKitchenProps(ctx, state) {
  // Warm kitchen wall + hanging pots + tiled floor band.
  ctx.fillStyle = '#e8b06a';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = P.tile;
  for (let x = -((state.scroll * 0.5) % 96); x < VIEW_W; x += 96) {
    for (let y = 0; y < GROUND_Y; y += 96) {
      ctx.fillRect(x + 2, y + 2, 92, 92);
    }
  }
  ctx.fillStyle = 'rgba(122,74,33,0.25)';
  ctx.fillRect(0, 0, VIEW_W, 26);
  // Hanging pots and pans.
  for (let i = 0; i < 5; i++) {
    const px = ((i * 300 - state.scroll * 0.4) % 1500 + 1500) % 1500 - 100;
    ctx.strokeStyle = P.brownDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 26);
    ctx.lineTo(px, 92);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? P.pot : P.barnRed;
    ctx.beginPath();
    ctx.arc(px, 118, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brownDark;
    ctx.beginPath();
    ctx.arc(px, 118, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window with the farm outside, reminding the turkey what it left.
  const wx = 980 - state.scroll * 0.2;
  if (wx > -220 && wx < VIEW_W) {
    ctx.fillStyle = P.cream;
    ctx.fillRect(wx, 120, 180, 150);
    ctx.fillStyle = '#9ecff2';
    ctx.fillRect(wx + 10, 130, 160, 130);
    ctx.fillStyle = P.leafGreen;
    ctx.beginPath();
    ctx.arc(wx + 50, 240, 34, 0, Math.PI * 2);
    ctx.arc(wx + 120, 246, 28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWoods(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#7fae5a');
  g.addColorStop(1, '#3f6b2f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(180, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const tx = 60 + i * 180 + (i % 2) * 40;
    ctx.fillStyle = '#2e4d22';
    ctx.beginPath();
    ctx.moveTo(tx - 46, GROUND_Y);
    ctx.lineTo(tx, GROUND_Y - 300 - (i % 3) * 40);
    ctx.lineTo(tx + 46, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3f6b2f';
    ctx.beginPath();
    ctx.moveTo(tx - 36, GROUND_Y - 90);
    ctx.lineTo(tx, GROUND_Y - 330 - (i % 3) * 40);
    ctx.lineTo(tx + 36, GROUND_Y - 90);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(tx - 8, GROUND_Y - 90, 16, 90);
  }
}

function drawGround(ctx, state) {
  if (state.stage === 'KITCHEN') {
    ctx.fillStyle = '#c98d4e';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#b57a3c';
    for (let x = -((state.scroll) % 120); x < VIEW_W; x += 120) {
      ctx.fillRect(x, GROUND_Y + 60, 60, 8);
    }
    ctx.fillStyle = P.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    return;
  }
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = P.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 16);
  // Grass tufts scrolling past.
  ctx.strokeStyle = P.grass;
  ctx.lineWidth = 4;
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 110 - state.scroll) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 16);
    ctx.lineTo(gx - 6, GROUND_Y + 2);
    ctx.moveTo(gx + 6, GROUND_Y + 16);
    ctx.lineTo(gx + 10, GROUND_Y + 2);
    ctx.stroke();
  }
}

// ---------- obstacles & pickups ----------

function drawFence(ctx, ob) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(ob.x, GROUND_Y - ob.h, 8, ob.h);
  ctx.fillRect(ob.x + ob.w - 8, GROUND_Y - ob.h, 8, ob.h);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(ob.x - 6, GROUND_Y - ob.h + 8, ob.w + 12, 12);
  ctx.fillRect(ob.x - 6, GROUND_Y - ob.h + 38, ob.w + 12, 12);
}

function drawHay(ctx, ob) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57a1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2 - 12, ob.h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(ob.x + 20, GROUND_Y - ob.h + 14);
  ctx.lineTo(ob.x + 34, GROUND_Y - 10);
  ctx.moveTo(ob.x + ob.w - 24, GROUND_Y - ob.h + 12);
  ctx.lineTo(ob.x + ob.w - 40, GROUND_Y - 12);
  ctx.stroke();
}

function drawPuddle(ctx, ob) {
  ctx.fillStyle = '#5aa7d6';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - 4, ob.w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2 - 26, GROUND_Y - 6, 26, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRollingPin(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x + ob.w / 2, GROUND_Y - ob.h / 2);
  ctx.rotate(ob.roll || 0);
  ctx.fillStyle = '#d9b380';
  rr(ctx, -ob.w / 2, -14, ob.w, 28, 12);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-ob.w / 2 - 16, -8, 16, 16);
  ctx.fillRect(ob.w / 2, -8, 16, 16);
  ctx.restore();
}

function drawOven(ctx, ob) {
  const x = ob.x;
  const top = GROUND_Y - ob.h;
  ctx.fillStyle = P.oven;
  rr(ctx, x, top, ob.w, ob.h, 10);
  ctx.fill();
  ctx.fillStyle = P.ovenDoor;
  rr(ctx, x + 18, top + 60, ob.w - 36, 110, 8);
  ctx.fill();
  ctx.strokeStyle = P.knife;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 34, top + 26);
  ctx.lineTo(x + ob.w - 34, top + 26);
  ctx.stroke();
  ctx.fillStyle = P.flame;
  for (let i = 0; i < 3; i++) {
    const fx = x + 34 + i * 52;
    const fl = 26 + Math.sin(ob.flamePhase + i * 2.1) * 12;
    ctx.beginPath();
    ctx.moveTo(fx - 16, top);
    ctx.quadraticCurveTo(fx - 6, top - fl - 18, fx, top - fl);
    ctx.quadraticCurveTo(fx + 6, top - fl - 18, fx + 16, top);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.flameCore;
    ctx.beginPath();
    ctx.moveTo(fx - 8, top);
    ctx.quadraticCurveTo(fx - 3, top - fl * 0.6, fx, top - fl * 0.7);
    ctx.quadraticCurveTo(fx + 3, top - fl * 0.6, fx + 8, top);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.flame;
  }
  // Heat shimmer marks above the vents.
  ctx.fillStyle = 'rgba(255,176,58,0.5)';
  ctx.font = '900 20px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + ob.w / 2, top - 52);
}

function drawKnife(ctx, ob) {
  const px = ob.x;
  const py = ob.pivotY;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(ob.angle);
  // Handle above the pivot, blade below.
  ctx.fillStyle = P.knifeHandle;
  rr(ctx, -11, -58, 22, 58, 8);
  ctx.fill();
  ctx.fillStyle = P.knife;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.lineTo(8, 132);
  ctx.quadraticCurveTo(0, 152, -8, 132);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-3, 128);
  ctx.stroke();
  ctx.restore();
  // Ceiling mount.
  ctx.fillStyle = P.brownDark;
  ctx.fillRect(px - 26, 0, 52, 14);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(px - 4, 14, 8, py - 44);
}

function drawPot(ctx, ob) {
  const x = ob.x;
  ctx.fillStyle = P.pot;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - ob.h + 12);
  ctx.lineTo(x + ob.w, GROUND_Y - ob.h + 12);
  ctx.lineTo(x + ob.w - 10, GROUND_Y);
  ctx.lineTo(x + 10, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d5d68';
  ctx.beginPath();
  ctx.ellipse(x + ob.w / 2, GROUND_Y - ob.h + 12, ob.w / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,246,224,0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30, GROUND_Y - ob.h - 6);
  ctx.quadraticCurveTo(x + 22, GROUND_Y - ob.h - 30, x + 32, GROUND_Y - ob.h - 48);
  ctx.moveTo(x + ob.w - 30, GROUND_Y - ob.h - 6);
  ctx.quadraticCurveTo(x + ob.w - 22, GROUND_Y - ob.h - 30, x + ob.w - 32, GROUND_Y - ob.h - 48);
  ctx.stroke();
}

function drawObstacles(ctx, state) {
  for (const ob of state.obstacles) {
    if (ob.x < -240 || ob.x > VIEW_W + 240) continue;
    if (ob.kind === 'fence') drawFence(ctx, ob);
    else if (ob.kind === 'hay') drawHay(ctx, ob);
    else if (ob.kind === 'puddle') drawPuddle(ctx, ob);
    else if (ob.kind === 'pin') drawRollingPin(ctx, ob);
    else if (ob.kind === 'oven') drawOven(ctx, ob);
    else if (ob.kind === 'knife') drawKnife(ctx, ob);
    else if (ob.kind === 'pot') drawPot(ctx, ob);
  }
}

function drawCorn(ctx, pk, time) {
  const bobY = Math.sin(time * 3 + pk.bob) * 5;
  const x = pk.x;
  const y = pk.y + bobY;
  ctx.save();
  ctx.translate(x, y);
  if (pk.golden) {
    ctx.fillStyle = 'rgba(255,211,77,0.4)';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = pk.golden ? '#ffd34d' : '#f2b63d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pk.golden ? '#b57a1e' : '#c98a1e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -14);
    ctx.lineTo(i * 6, 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d8c3f';
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.quadraticCurveTo(-22, 26, -26, 8);
  ctx.quadraticCurveTo(-14, 8, -10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------- turkey & farmer ----------

export function drawTurkey(ctx, x, y, opts = {}) {
  const ducking = !!opts.ducking;
  const frame = opts.frame || 0;
  const invuln = opts.invuln || 0;
  const big = opts.big || 1;
  const flip = !!opts.flip;
  if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) return; // blink while hurt
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -big : big, big);
  const legSwing = Math.sin(frame) * 10;
  const bodyY = ducking ? 26 : 0;
  // Legs
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 78 + bodyY * 0.4);
  ctx.lineTo(-8 + legSwing, 96);
  ctx.moveTo(10, 78 + bodyY * 0.4);
  ctx.lineTo(10 - legSwing, 96);
  ctx.stroke();
  // Tail feathers fanned behind.
  const tailColors = [P.featherDark, P.feather, P.featherLight, P.orange, P.deepRed];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-34, 30 + bodyY * 0.5);
    ctx.rotate(a);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-26, 0, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body
  ctx.fillStyle = P.feather;
  ctx.beginPath();
  ctx.ellipse(0, 44 + bodyY * 0.5, 46, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.featherLight;
  ctx.beginPath();
  ctx.ellipse(6, 52 + bodyY * 0.5, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = P.featherDark;
  ctx.beginPath();
  ctx.ellipse(-4, 40 + bodyY * 0.5, 24, 16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head + neck
  ctx.fillStyle = P.feather;
  ctx.beginPath();
  ctx.ellipse(34, -2 + bodyY, 20, 26, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = P.beak;
  ctx.beginPath();
  ctx.moveTo(50, -8 + bodyY);
  ctx.lineTo(70, -1 + bodyY);
  ctx.lineTo(50, 6 + bodyY);
  ctx.closePath();
  ctx.fill();
  // Wattle
  ctx.fillStyle = P.wattle;
  ctx.beginPath();
  ctx.ellipse(48, 12 + bodyY, 7, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(38, -10 + bodyY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(40, -10 + bodyY, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, opts = {}) {
  const frame = opts.frame || 0;
  const mode = opts.mode || 'patrol';
  const scale = opts.scale || 1;
  const silhouette = !!opts.silhouette;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(frame) * 12;
  const bob = Math.abs(Math.sin(frame)) * 4;
  const shirt = silhouette ? '#2a1a10' : '#3f6fb5';
  const overalls = silhouette ? '#241408' : '#4a6b2f';
  const skin = silhouette ? '#2a1a10' : '#e8b88a';
  const hat = silhouette ? '#1d1108' : '#d9a441';
  // Legs (overalls)
  ctx.fillStyle = overalls;
  ctx.fillRect(-14, 96 - bob, 12, 46 + bob);
  ctx.fillRect(4, 96 - bob, 12, 46 + bob);
  ctx.fillStyle = silhouette ? '#1d1108' : '#5b3a1e';
  ctx.fillRect(-16 + legSwing * 0.4, 138, 16, 10);
  ctx.fillRect(2 - legSwing * 0.4, 138, 16, 10);
  // Body
  ctx.fillStyle = shirt;
  rr(ctx, -26, 34 - bob, 54, 66, 12);
  ctx.fill();
  ctx.fillStyle = overalls;
  ctx.fillRect(-24, 66 - bob, 50, 36);
  // Arms: one pumping, one holding the pitchfork.
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 48 - bob);
  ctx.lineTo(-34, 72 - bob - legSwing * 0.5);
  ctx.stroke();
  // Pitchfork
  ctx.save();
  ctx.translate(34, 60 - bob);
  ctx.rotate(0.5);
  ctx.strokeStyle = silhouette ? '#1d1108' : '#8a5a2b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(0, -66);
  ctx.stroke();
  ctx.strokeStyle = silhouette ? '#1d1108' : '#b9c2cc';
  ctx.lineWidth = 4;
  for (const px of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(px, -66);
    ctx.lineTo(px, -88);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-14, -66);
  ctx.lineTo(14, -66);
  ctx.stroke();
  ctx.restore();
  // Head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 8 - bob, 24, 0, Math.PI * 2);
  ctx.fill();
  // Beard
  ctx.fillStyle = silhouette ? '#1d1108' : '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(0, 24 - bob, 18, 12, 0, 0, Math.PI);
  ctx.fill();
  // Hat
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.ellipse(0, -8 - bob, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, -38 - bob, 40, 32);
  ctx.fillStyle = silhouette ? '#1d1108' : P.barnRed;
  ctx.fillRect(-20, -12 - bob, 40, 6);
  // Eyes: angry when chasing.
  if (!silhouette) {
    ctx.fillStyle = '#1a1a1a';
    const angry = mode === 'chase' || mode === 'corner';
    ctx.beginPath();
    ctx.arc(-8, 4 - bob, 3, 0, Math.PI * 2);
    ctx.arc(8, 4 - bob, 3, 0, Math.PI * 2);
    ctx.fill();
    if (angry) {
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-13, -3 - bob);
      ctx.lineTo(-3, 0 - bob);
      ctx.moveTo(13, -3 - bob);
      ctx.lineTo(3, 0 - bob);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- HUD ----------

function drawHUD(ctx, state) {
  const pad = 16;
  ctx.fillStyle = P.hudBg;
  rr(ctx, pad, pad, VIEW_W - pad * 2, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${Math.floor(state.score)}`, pad + 22, pad + 42, 28, P.hudText);
  text(ctx, `${Math.floor(state.distance)} m`, 330, pad + 42, 28, P.hudAccent);
  text(ctx, state.stage, 520, pad + 42, 24, P.hudText);
  // Hearts
  for (let i = 0; i < MAX_LIVES; i++) {
    const hx = 700 + i * 44;
    const hy = pad + 32;
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,246,224,0.3)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 6, hx - 26, hy + 6, hx, hy + 20);
    ctx.bezierCurveTo(hx + 26, hy + 6, hx + 16, hy - 6, hx, hy + 10);
    ctx.fill();
  }
  // Farmer gap bar (right side).
  const barX = 860;
  const barW = 230;
  text(ctx, 'FARMER', barX, pad + 24, 18, P.hudText);
  ctx.fillStyle = 'rgba(255,246,224,0.25)';
  rr(ctx, barX, pad + 34, barW, 14, 7);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, state.gap / 18));
  ctx.fillStyle = frac > 0.5 ? '#7d8c3f' : frac > 0.25 ? '#e0a32e' : '#e63946';
  rr(ctx, barX, pad + 34, barW * frac, 14, 7);
  ctx.fill();
  text(ctx, state.gap <= 0.5 ? 'ON YOU!' : `${Math.floor(state.gap)}m BEHIND`, barX + barW + 8, pad + 48, 18, P.hudAccent);
  // Toast message under the bar (clear of the hanging kitchen pots).
  if (state.message) {
    outlineText(ctx, state.message, VIEW_W / 2, 180, 30, P.hudAccent, P.brownDark);
  }
}

// ---------- screens ----------

function drawTitle(ctx, state) {
  drawSky(ctx, state);
  drawFarmProps(ctx, state);
  drawGround(ctx, state);
  // Big turkey, centre stage, feet on the ground.
  drawTurkey(ctx, 640, 438, { big: 2.1, frame: state.time * 2 });
  speechBubble(ctx, 640, 300, BUBBLES.gobble, 220);
  // Farmer silhouette lurking at the left.
  drawFarmer(ctx, 150, GROUND_Y - 150, { scale: 1.05, silhouette: true, frame: state.time * 2 });
  speechBubble(ctx, 190, 420, 'THAT BIRD IS DINNER!', 300);
  // Title block.
  outlineText(ctx, 'TURKEY RUN', VIEW_W / 2, 168, 96, P.cream, P.deepRed);
  outlineText(ctx, 'Escape Thanksgiving dinner!', VIEW_W / 2, 222, 32, P.hudAccent, P.brownDark);
  // Controls card.
  ctx.fillStyle = P.hudBg;
  rr(ctx, VIEW_W / 2 - 330, 560, 660, 150, 14);
  ctx.fill();
  text(ctx, 'SPACE / CLICK ......... JUMP', VIEW_W / 2 - 300, 606, 24, P.hudText);
  text(ctx, 'DOWN ARROW .......... DUCK & HIDE', VIEW_W / 2 - 300, 646, 24, P.hudText);
  text(ctx, 'R ........................... RUN AGAIN', VIEW_W / 2 - 300, 686, 24, P.hudText);
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) outlineText(ctx, 'PRESS SPACE / CLICK TO START', VIEW_W / 2, 762, 30, P.cream, P.brownDark);
  text(ctx, 'Outrun the farmer. Dodge the oven and the carving knife. Reach the woods at 1000 m!', VIEW_W / 2, 60, 22, P.brownDark, 'center');
}

function drawEnd(ctx, state, escaped) {
  if (escaped) drawWoods(ctx, state);
  else {
    drawKitchenProps(ctx, state);
    drawGround(ctx, state);
  }
  // End card.
  ctx.fillStyle = 'rgba(74, 44, 20, 0.88)';
  rr(ctx, VIEW_W / 2 - 420, 130, 840, 420, 20);
  ctx.fill();
  ctx.strokeStyle = P.hudAccent;
  ctx.lineWidth = 4;
  rr(ctx, VIEW_W / 2 - 420, 130, 840, 420, 20);
  ctx.stroke();
  if (escaped) {
    outlineText(ctx, 'ESCAPED!', VIEW_W / 2, 250, 84, '#b5e48c', '#2e4d22');
    text(ctx, 'The turkey made it to the woods —', VIEW_W / 2, 310, 26, P.hudText, 'center');
    text(ctx, 'no Thanksgiving dinner this year!', VIEW_W / 2, 348, 26, P.hudText, 'center');
    drawTurkey(ctx, VIEW_W / 2 - 60, 430, { big: 1.15, frame: state.time * 2 });
    speechBubble(ctx, VIEW_W / 2 + 130, 400, BUBBLES.escaped, 200);
  } else {
    outlineText(ctx, 'CAUGHT!', VIEW_W / 2, 250, 84, '#ff8a7a', P.deepRed);
    text(ctx, 'The farmer got his dinner after all...', VIEW_W / 2, 310, 26, P.hudText, 'center');
    drawFarmer(ctx, VIEW_W / 2 - 130, 400, { scale: 1.0, frame: state.time });
    drawTurkey(ctx, VIEW_W / 2 + 60, 458, { big: 0.9, frame: 0 });
    speechBubble(ctx, VIEW_W / 2 + 130, 380, BUBBLES.caught, 260);
  }
  const finalScore = Math.floor(escaped ? state.escapedAt : state.caughtAt);
  text(ctx, `FINAL SCORE  ${finalScore}`, VIEW_W / 2, 600, 32, P.hudAccent, 'center');
  text(ctx, `DISTANCE  ${Math.floor(state.distance)} m`, VIEW_W / 2, 640, 24, P.hudText, 'center');
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) outlineText(ctx, 'PRESS R TO RUN AGAIN', VIEW_W / 2, 716, 30, P.cream, P.brownDark);
}

// ---------- main draw ----------

export function drawGame(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 8 * state.shake);
  }
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    ctx.restore();
    return;
  }
  if (state.screen === 'escaped') {
    drawEnd(ctx, state, true);
    ctx.restore();
    return;
  }
  if (state.screen === 'caught') {
    drawEnd(ctx, state, false);
    ctx.restore();
    return;
  }

  // Play screen.
  if (state.stage === 'KITCHEN') drawKitchenProps(ctx, state);
  else {
    drawSky(ctx, state);
    drawFarmProps(ctx, state);
  }
  drawGround(ctx, state);
  for (const pk of state.pickups) drawCorn(ctx, pk, state.time);
  drawObstacles(ctx, state);
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  // Farmer chases from behind (left), turkey runs ahead of him.
  drawFarmer(ctx, state.farmer.x, GROUND_Y - 150, { frame: state.farmer.runFrame, mode: state.farmer.mode });
  const turkey = state.turkey;
  drawTurkey(ctx, turkey.x, turkey.y, {
    ducking: turkey.ducking,
    frame: turkey.runFrame,
    invuln: turkey.invuln,
  });
  // Bubbles last, so the turkey never covers the farmer's shout.
  if (state.farmer.bubble) {
    speechBubble(ctx, state.farmer.x + 20, GROUND_Y - 190, state.farmer.bubble, 300);
  }
  if (turkey.jumping && Math.floor(state.time * 2) % 2 === 0) {
    speechBubble(ctx, turkey.x + 60, turkey.y - 30, BUBBLES.gobble, 180);
  }
  drawHUD(ctx, state);
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(194, 46, 46, ${state.flash * 0.7})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Stage banner when the kitchen begins.
  if (state.stage === 'KITCHEN' && state.distance < FARM_END + 40) {
    outlineText(ctx, 'THE KITCHEN — MIND THE OVEN!', VIEW_W / 2, 200, 40, P.cream, P.deepRed);
  }
  ctx.restore();
}
