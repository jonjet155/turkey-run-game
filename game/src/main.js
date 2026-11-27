// main.js — game loop, state machine and HUD wiring for TURKEY RUN.
// One job: own the screen state (title / play / caught / escaped),
// run the loop, and hand the state to world.js, farmer.js and
// render.js. All game rules live in world.js; all drawing in render.js.

import { VIEW_W, VIEW_H } from './config.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';
import { resetWorld, updateWorld } from './world.js';
import { makeFarmer, updateFarmer } from './farmer.js';
import { drawGame } from './render.js';
import { parseShot, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const audio = new AudioSys();
const input = new Input(canvas);
input.onFirstGesture = () => audio.ensure();

const state = {
  screen: 'title', // title | play | caught | escaped
  time: 0,
  distance: 0,
  score: 0,
  lives: 3,
  gap: 18,
  speed: 380,
  stage: 'FARMYARD',
  obstacles: [],
  pickups: [],
  particles: [],
  scroll: 0,
  spawnIn: 500,
  rng: null,
  turkey: null,
  farmer: makeFarmer(),
  message: '',
  messageTimer: 0,
  flash: 0,
  shake: 0,
  escapedAt: null,
  caughtAt: null,
};

let frozen = false; // staged screenshot mode: render, never advance
let lastNow = 0;

function startRun() {
  resetWorld(state);
  state.farmer = makeFarmer();
  state.screen = 'play';
  audio.clickBlip();
}

function toTitle() {
  resetWorld(state);
  state.farmer = makeFarmer();
  state.screen = 'title';
}

function endRun(escaped) {
  state.screen = escaped ? 'escaped' : 'caught';
  if (escaped) audio.escapedFanfare();
  else audio.caughtJingle();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016);
  lastNow = now;
  if (frozen) {
    drawGame(ctx, state);
    return;
  }
  state.time += dt;

  if (state.screen === 'title') {
    if (input.consumeAny()) startRun();
    drawGame(ctx, state);
    return;
  }

  if (state.screen === 'caught' || state.screen === 'escaped') {
    if (input.consumeRestart() || input.consumeJump()) startRun();
    drawGame(ctx, state);
    return;
  }

  // Playing.
  const result = updateWorld(state, dt, input, audio);
  updateFarmer(state, dt, audio);
  if (result === 'escaped') endRun(true);
  else if (result === 'caught') endRun(false);
  drawGame(ctx, state);
}

// Boot: staged screenshot mode freezes on the requested shot;
// normal play starts on the title screen.
const shot = parseShot();
if (shot) {
  frozen = applyShot(state, shot);
  if (!frozen) toTitle();
} else {
  toTitle();
}
requestAnimationFrame(frame);
