// world.js — the running world of TURKEY RUN: stages, obstacles,
// pickups, scrolling, scoring and collisions.
// One job: own the moving parts of the run and answer "what did the
// turkey touch?" The farmer's brain lives in farmer.js, drawing in
// render.js, the loop in main.js.

import {
  GROUND_Y, TURKEY_X, TURKEY_W, STAND_HEIGHT, DUCK_HEIGHT,
  BASE_SPEED, MAX_SPEED, SPEED_PER_METRE, PX_PER_METRE,
  GRAVITY, JUMP_VELOCITY, FARM_END, ESCAPE_DISTANCE,
  SCORE_PER_METRE, CORN_SCORE, GOLDEN_CORN_SCORE,
  GOLDEN_BOOST_SECONDS, HIT_GAP_LOSS, SLOW_GAP_LOSS,
  PUDDLE_SLOW, INVULN_SECONDS, MAX_LIVES,
  OBSTACLE, SPAWN_MIN_GAP, SPAWN_MAX_GAP,
  PICKUP_CHANCE, GOLDEN_CHANCE, BUBBLES,
} from './config.js';

// Deterministic little RNG so staged screenshots never wobble.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stageFor(distance) {
  return distance < FARM_END ? 'FARMYARD' : 'KITCHEN';
}

export function makeTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - STAND_HEIGHT,
    vy: 0,
    jumping: false,
    ducking: false,
    invuln: 0,
    runFrame: 0,
    inPuddle: false,
    boost: 0,
  };
}

export function resetWorld(state) {
  state.distance = 0;
  state.score = 0;
  state.lives = MAX_LIVES;
  state.gap = 18;
  state.speed = BASE_SPEED;
  state.obstacles = [];
  state.pickups = [];
  state.particles = [];
  state.scroll = 0;
  state.spawnIn = 500;
  state.rng = mulberry32(20261127);
  state.turkey = makeTurkey();
  state.stage = 'FARMYARD';
  state.message = '';
  state.messageTimer = 0;
  state.flash = 0;
  state.shake = 0;
  state.escapedAt = null;
  state.caughtAt = null;
}

function obstacleKindsFor(stage) {
  if (stage === 'FARMYARD') return ['fence', 'hay', 'puddle', 'fence', 'hay'];
  return ['oven', 'knife', 'pin', 'pot', 'oven', 'knife'];
}

function makeObstacle(kind, x, rng) {
  const size = OBSTACLE[kind];
  const ob = { kind, x, w: size.w, h: size.h, passed: false, seed: rng() };
  if (kind === 'knife') {
    ob.pivotY = 120;
    ob.angle = -0.9 + rng() * 0.4;
    ob.swingSpeed = 1.6 + rng() * 0.9;
    ob.swingPhase = rng() * 6.28;
  }
  if (kind === 'oven') {
    ob.flamePhase = rng() * 6.28;
  }
  if (kind === 'pin') {
    ob.roll = rng() * 6.28;
  }
  return ob;
}

function spawnGroup(state) {
  const stage = stageFor(state.distance);
  const kinds = obstacleKindsFor(stage);
  const kind = kinds[Math.floor(state.rng() * kinds.length)];
  const x = 1280 + 80;
  state.obstacles.push(makeObstacle(kind, x, state.rng));
  // Sometimes a second obstacle trails the first in the kitchen.
  if (stage === 'KITCHEN' && state.rng() < 0.4) {
    const kind2 = kinds[Math.floor(state.rng() * kinds.length)];
    state.obstacles.push(makeObstacle(kind2, x + 260 + state.rng() * 160, state.rng));
  }
  // Corn between groups.
  if (state.rng() < PICKUP_CHANCE) {
    const golden = state.rng() < GOLDEN_CHANCE;
    const n = 1 + Math.floor(state.rng() * 3);
    for (let i = 0; i < n; i++) {
      state.pickups.push({
        x: x + 180 + i * 64,
        y: GROUND_Y - 120 - (i % 2) * 46,
        golden,
        taken: false,
        bob: state.rng() * 6.28,
      });
    }
  }
  state.spawnIn = SPAWN_MIN_GAP + state.rng() * (SPAWN_MAX_GAP - SPAWN_MIN_GAP);
}

function turkeyRect(turkey) {
  const h = turkey.ducking ? DUCK_HEIGHT : STAND_HEIGHT;
  return { x: turkey.x - 8, y: turkey.y, w: TURKEY_W - 16, h };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleRect(ob) {
  if (ob.kind === 'puddle') {
    return { x: ob.x, y: GROUND_Y - 10, w: ob.w, h: 10 };
  }
  if (ob.kind === 'knife') {
    // Blade hangs from its pivot; its danger zone is the swinging blade.
    const len = 150;
    const tipX = ob.x + Math.sin(ob.angle) * len;
    const tipY = ob.pivotY + Math.cos(ob.angle) * len;
    const minX = Math.min(ob.x, tipX) - 14;
    const maxX = Math.max(ob.x, tipX) + 14;
    const minY = Math.min(ob.pivotY, tipY);
    const maxY = Math.max(ob.pivotY, tipY) + 10;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }
  return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
}

export function updateWorld(state, dt, input, audio) {
  const turkey = state.turkey;

  // Speed grows with distance; golden corn gives a short boost.
  let target = Math.min(MAX_SPEED, BASE_SPEED + state.distance * SPEED_PER_METRE);
  if (turkey.boost > 0) {
    turkey.boost -= dt;
    target *= 1.35;
  }
  if (turkey.inPuddle) target *= PUDDLE_SLOW;
  state.speed = target;

  // Jump / duck from input.
  if (input.consumeJump() && !turkey.jumping) {
    turkey.vy = -JUMP_VELOCITY;
    turkey.jumping = true;
    turkey.ducking = false;
    audio.jumpBlip();
  }
  turkey.ducking = !turkey.jumping && input.isDucking();

  // Turkey physics.
  if (turkey.jumping) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - STAND_HEIGHT) {
      turkey.y = GROUND_Y - STAND_HEIGHT;
      turkey.vy = 0;
      turkey.jumping = false;
    }
  }
  turkey.runFrame += dt * (state.speed / 40);
  if (turkey.invuln > 0) turkey.invuln -= dt;

  // World scrolls; distance and score grow with it.
  const moved = state.speed * dt;
  state.scroll += moved;
  const metres = moved / PX_PER_METRE;
  state.distance += metres;
  state.score += metres * SCORE_PER_METRE;
  state.stage = stageFor(state.distance);

  // Puddle slow-down: wading costs speed and lets the farmer gain.
  turkey.inPuddle = false;
  for (const ob of state.obstacles) {
    if (ob.kind === 'puddle' && turkey.x + TURKEY_W > ob.x && turkey.x < ob.x + ob.w) {
      turkey.inPuddle = true;
    }
  }

  // Spawn ahead, cull behind.
  state.spawnIn -= moved;
  if (state.spawnIn <= 0) spawnGroup(state);
  for (const ob of state.obstacles) ob.x -= moved;
  for (const pk of state.pickups) pk.x -= moved;
  state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);
  state.pickups = state.pickups.filter((p) => p.x > -60 && !p.taken);

  // Swinging knife animation.
  for (const ob of state.obstacles) {
    if (ob.kind === 'knife') {
      ob.swingPhase += dt * ob.swingSpeed;
      ob.angle = Math.sin(ob.swingPhase) * 0.85;
    }
    if (ob.kind === 'oven') ob.flamePhase += dt * 6;
    if (ob.kind === 'pin') ob.roll += dt * 6;
  }

  // Corn pickups.
  const tr = turkeyRect(turkey);
  for (const pk of state.pickups) {
    if (!pk.taken && rectsOverlap(tr, { x: pk.x - 18, y: pk.y - 18, w: 36, h: 36 })) {
      pk.taken = true;
      if (pk.golden) {
        state.score += GOLDEN_CORN_SCORE;
        turkey.boost = GOLDEN_BOOST_SECONDS;
        audio.goldenChirp();
        state.message = 'GOLDEN CORN! +150  SPEED UP!';
      } else {
        state.score += CORN_SCORE;
        audio.cornChirp();
        state.message = 'CORN! +50';
      }
      state.messageTimer = 1.1;
      burst(state, pk.x, pk.y, pk.golden ? '#ffd34d' : '#e0a32e');
    }
  }

  // Obstacle hits.
  if (turkey.invuln <= 0) {
    for (const ob of state.obstacles) {
      if (ob.passed) continue;
      if (ob.kind === 'puddle') continue; // puddles slow, they never hurt
      if (rectsOverlap(tr, obstacleRect(ob))) {
        ob.passed = true;
        hitObstacle(state, audio, ob.kind);
        break;
      }
    }
  }

  // Puddle penalty ticks while wading.
  if (turkey.inPuddle) {
    state.gap -= (SLOW_GAP_LOSS * dt) / 2;
  }

  // The farmer slowly gains whenever the turkey is hurt or slowed;
  // clean running slowly opens the gap again, up to the start gap.
  if (!turkey.inPuddle && turkey.invuln <= 0) {
    state.gap = Math.min(START_GAP_METRES, state.gap + dt * 0.25);
  }

  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) state.message = '';
  }
  if (state.flash > 0) state.flash -= dt;
  if (state.shake > 0) state.shake -= dt;

  // Particles.
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  // Escape!
  if (state.distance >= ESCAPE_DISTANCE) {
    state.escapedAt = state.score;
    return 'escaped';
  }
  // Caught!
  if (state.gap <= 0) {
    state.caughtAt = state.score;
    return 'caught';
  }
  return 'play';
}

function hitObstacle(state, audio, kind) {
  state.lives -= 1;
  state.gap -= HIT_GAP_LOSS;
  state.turkey.invuln = INVULN_SECONDS;
  state.flash = 0.35;
  state.shake = 0.4;
  audio.thud();
  state.message = kind === 'oven' ? BUBBLES.tooHot : kind === 'knife' ? BUBBLES.swish : 'OUCH!';
  state.messageTimer = 1.2;
  burst(state, state.turkey.x + 40, state.turkey.y + 40, '#c22e2e');
  if (state.lives <= 0) {
    state.gap = 0;
  }
}

function burst(state, x, y, color) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * (120 + (i % 4) * 60),
      vy: Math.sin(a) * (120 + (i % 3) * 50) - 120,
      life: 0.5 + (i % 3) * 0.15,
      color,
      size: 5 + (i % 3) * 3,
    });
  }
}
