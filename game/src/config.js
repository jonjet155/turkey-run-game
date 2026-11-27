// config.js — constants, autumn palette and tuning for TURKEY RUN.
// One job: every number and colour the game uses lives here, so tuning
// never means hunting through the draw or update code.

// Canvas
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 640;
export const TURKEY_X = 300;

// Autumn palette (warm browns, orange, mustard, cream, deep red)
export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyLow: '#e07840',
  sun: '#ffe9a8',
  cloud: '#fff3d6',
  hillFar: '#c98a4b',
  hillNear: '#a8642f',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  grass: '#d9a441',
  barnRed: '#a83226',
  barnDark: '#7c241b',
  cream: '#fff6e0',
  mustard: '#e0a32e',
  orange: '#e8702a',
  deepRed: '#8f1d1d',
  brownDark: '#4a2c14',
  brown: '#6b4423',
  feather: '#7a4a21',
  featherLight: '#a06a35',
  featherDark: '#4e2e12',
  beak: '#e8912d',
  wattle: '#c22e2e',
  leafGreen: '#7d8c3f',
  leafRed: '#b23a2a',
  leafGold: '#e0a32e',
  tile: '#f3e2c2',
  tileDark: '#dcc096',
  oven: '#3d3d46',
  ovenDoor: '#23232b',
  flame: '#ffb03a',
  flameCore: '#ffe066',
  flameBlue: '#5aa7ff',
  knife: '#dfe6ee',
  knifeHandle: '#5b3a1e',
  pot: '#7d7d8a',
  hudBg: 'rgba(74, 44, 20, 0.82)',
  hudText: '#fff6e0',
  hudAccent: '#ffd34d',
  bubbleBg: '#fff6e0',
  bubbleText: '#4a2c14',
};

// Physics and pacing
export const GRAVITY = 2600;          // px / s^2
export const JUMP_VELOCITY = 980;     // px / s
export const BASE_SPEED = 380;        // px / s at the start
export const MAX_SPEED = 760;         // px / s at full tilt
export const SPEED_PER_METRE = 0.32;  // speed gain per metre run
export const PX_PER_METRE = 40;       // world scale for distance
export const DUCK_HEIGHT = 52;
export const STAND_HEIGHT = 92;
export const TURKEY_W = 96;

// Stages (distance in metres)
export const FARM_END = 500;          // farmyard ends, kitchen begins
export const ESCAPE_DISTANCE = 1000;  // reach the woods: ESCAPED

// Lives, scoring, farmer gap
export const MAX_LIVES = 3;
export const SCORE_PER_METRE = 10;
export const CORN_SCORE = 50;
export const GOLDEN_CORN_SCORE = 150;
export const GOLDEN_BOOST_SECONDS = 2.5;
export const START_GAP_METRES = 18;   // farmer starts this far behind
export const CAUGHT_GAP_METRES = 0;   // gap hits zero: caught
export const HIT_GAP_LOSS = 5;        // metres the farmer gains on a hit
export const SLOW_GAP_LOSS = 2;       // metres lost while wading a puddle
export const PUDDLE_SLOW = 0.55;      // speed multiplier in a puddle
export const INVULN_SECONDS = 1.6;

// Obstacle sizes (width x height, px)
export const OBSTACLE = {
  fence: { w: 46, h: 74 },
  hay: { w: 110, h: 64 },
  puddle: { w: 150, h: 18 },
  pin: { w: 120, h: 34 },
  oven: { w: 190, h: 190 },
  knife: { w: 26, h: 150 },
  pot: { w: 120, h: 70 },
};

// Spawn pacing
export const SPAWN_MIN_GAP = 300;     // px between obstacle groups
export const SPAWN_MAX_GAP = 620;
export const PICKUP_CHANCE = 0.55;    // chance a gap holds corn
export const GOLDEN_CHANCE = 0.16;    // chance that corn is golden

// Speech bubbles the turkey and farmer shout
export const BUBBLES = {
  gobble: 'GOBBLE!',
  farmerChase: 'HEY! COME BACK HERE!',
  farmerSearch: 'Where did that bird go?',
  tooHot: 'TOO HOT!',
  swish: 'SWISH!',
  caught: 'GOTCHA, DINNER!',
  escaped: 'FREEDOM!',
  hide: 'Shhh...',
};
