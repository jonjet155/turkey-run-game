// shots.js — deterministic staged screenshot states for TURKEY RUN.
// One job: given ?shot=start|farm|kitchen|end, put the real game into
// that exact state (same code paths the player sees, fixed numbers,
// no randomness) so screenshots are true renders of the game.

import {
  GROUND_Y, TURKEY_X, STAND_HEIGHT, OBSTACLE, FARM_END,
} from './config.js';
import { resetWorld, stageFor } from './world.js';
import { makeFarmer } from './farmer.js';

export function parseShot() {
  try {
    const q = new URLSearchParams(window.location.search);
    return q.get('shot');
  } catch (_e) {
    return null;
  }
}

function fixedObstacle(kind, x, extra = {}) {
  const size = OBSTACLE[kind];
  const ob = { kind, x, w: size.w, h: size.h, passed: false, seed: 0.5, ...extra };
  if (kind === 'knife') {
    ob.pivotY = 120;
    ob.angle = 0.55;
    ob.swingSpeed = 1.8;
    ob.swingPhase = 1.1;
  }
  if (kind === 'oven') ob.flamePhase = 1.3;
  if (kind === 'pin') ob.roll = 0.7;
  return ob;
}

// Title screen: the game as it opens.
function stageStart(state) {
  state.screen = 'title';
  state.time = 0.4; // blink phase ON so the START prompt shows in the shot
  state.scroll = 120;
  state.turkey.y = GROUND_Y - STAND_HEIGHT;
}

// Mid-run farmyard: fence to jump, hay to hide behind, corn ahead,
// farmer close behind, HUD mid-run.
function stageFarm(state) {
  state.screen = 'play';
  state.time = 3.2;
  state.distance = 312;
  state.score = 1240;
  state.lives = 3;
  state.gap = 12;
  state.speed = 480;
  state.stage = 'FARMYARD';
  state.scroll = 312 * 40;
  state.turkey.y = GROUND_Y - STAND_HEIGHT - 150; // mid-jump
  state.turkey.jumping = true;
  state.turkey.vy = -260;
  state.turkey.runFrame = 6;
  state.farmer.mode = 'chase';
  state.farmer.bubble = 'HEY! COME BACK HERE!';
  state.farmer.bubbleTimer = 99;
  state.farmer.runFrame = 4;
  state.farmer.x = TURKEY_X - 12 * 14 + 10;
  state.obstacles = [
    fixedObstacle('fence', 720),
    fixedObstacle('hay', 900),
    fixedObstacle('puddle', 1080),
  ];
  state.pickups = [
    { x: 520, y: GROUND_Y - 150, golden: false, taken: false, bob: 0.4 },
    { x: 584, y: GROUND_Y - 150, golden: false, taken: false, bob: 1.2 },
    { x: 1180, y: GROUND_Y - 170, golden: true, taken: false, bob: 2.0 },
  ];
}

// Mid-run kitchen: oven flames + swinging carving knife in frame,
// farmer visible, HUD mid-run.
function stageKitchen(state) {
  state.screen = 'play';
  state.time = 5.8;
  state.distance = 648;
  state.score = 2310;
  state.lives = 2;
  state.gap = 10;
  state.speed = 560;
  state.stage = 'KITCHEN';
  state.scroll = 648 * 40;
  state.turkey.y = GROUND_Y - STAND_HEIGHT;
  state.turkey.runFrame = 9;
  state.farmer.mode = 'chase';
  state.farmer.bubble = 'HEY! COME BACK HERE!';
  state.farmer.bubbleTimer = 99;
  state.farmer.runFrame = 7;
  state.farmer.x = TURKEY_X - 10 * 14 + 10;
  state.obstacles = [
    fixedObstacle('oven', 700),
    fixedObstacle('knife', 1010),
    fixedObstacle('pot', 1180),
  ];
  state.pickups = [
    { x: 560, y: GROUND_Y - 150, golden: false, taken: false, bob: 0.9 },
    { x: 624, y: GROUND_Y - 196, golden: true, taken: false, bob: 2.4 },
  ];
  state.message = 'TOO HOT!';
  state.messageTimer = 99;
}

// Escaped end screen with a real final score.
function stageEnd(state) {
  state.screen = 'escaped';
  state.time = 1.4;
  state.distance = 1000;
  state.score = 3420;
  state.escapedAt = 3420;
  state.lives = 2;
  state.gap = 14;
  state.stage = 'KITCHEN';
  state.scroll = 1000 * 40;
  state.turkey.y = GROUND_Y - STAND_HEIGHT;
}

// Apply a staged state. Returns true when the game should freeze
// (staged shots never advance: the screenshot is deterministic).
export function applyShot(state, shot) {
  resetWorld(state);
  state.farmer = makeFarmer();
  if (shot === 'start') stageStart(state);
  else if (shot === 'farm') stageFarm(state);
  else if (shot === 'kitchen') stageKitchen(state);
  else if (shot === 'end') stageEnd(state);
  else return false;
  state.stage = stageFor(state.distance);
  if (shot === 'end') state.stage = 'KITCHEN';
  return true;
}
