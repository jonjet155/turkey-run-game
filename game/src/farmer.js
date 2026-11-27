// farmer.js — the farmer's chase AI for TURKEY RUN.
// One job: decide what the farmer is doing (patrol, search, chase,
// corner) and where he is, from the gap and the turkey's state.
// The farmer never teleports: his screen position follows the gap,
// so the player can always read how close dinner-time is.

import { TURKEY_X, BUBBLES, START_GAP_METRES } from './config.js';

// Gap (metres) at which the farmer switches behaviour.
export const CHASE_GAP = 10;   // closer than this: he runs at the turkey
export const SEARCH_GAP = 16;  // farther than this: he loses the trail
export const CORNER_GAP = 4;   // closer than this: he sprints to corner

export function makeFarmer() {
  return {
    mode: 'patrol',       // patrol | search | chase | corner
    bubble: '',
    bubbleTimer: 0,
    runFrame: 0,
    x: TURKEY_X - START_GAP_METRES * 14,
  };
}

export function updateFarmer(state, dt, audio) {
  const farmer = state.farmer;
  const turkey = state.turkey;
  const prevMode = farmer.mode;

  if (state.gap <= CORNER_GAP) farmer.mode = 'corner';
  else if (state.gap <= CHASE_GAP) farmer.mode = 'chase';
  else if (state.gap >= SEARCH_GAP) farmer.mode = 'search';
  else farmer.mode = 'patrol';

  // Speech bubbles on mode changes and while cornered.
  if (farmer.mode !== prevMode) {
    if (farmer.mode === 'chase') {
      farmer.bubble = BUBBLES.farmerChase;
      farmer.bubbleTimer = 1.6;
    } else if (farmer.mode === 'search') {
      farmer.bubble = BUBBLES.farmerSearch;
      farmer.bubbleTimer = 1.8;
    } else if (farmer.mode === 'corner') {
      farmer.bubble = BUBBLES.caught;
      farmer.bubbleTimer = 1.2;
    }
  }
  // The turkey shouts while hiding behind hay.
  if (turkey.ducking && farmer.mode === 'search' && farmer.bubbleTimer <= 0) {
    farmer.bubble = BUBBLES.hide;
    farmer.bubbleTimer = 1.0;
  }
  if (farmer.bubbleTimer > 0) farmer.bubbleTimer -= dt;
  else farmer.bubble = '';

  // Farmer screen position: 14 px per metre of gap behind the turkey.
  // Corner mode lunges him visibly closer than the gap alone says.
  const lunge = farmer.mode === 'corner' ? 26 : farmer.mode === 'chase' ? 10 : 0;
  const targetX = TURKEY_X - state.gap * 14 + lunge;
  farmer.x += (targetX - farmer.x) * Math.min(1, dt * 6);
  farmer.runFrame += dt * (farmer.mode === 'chase' || farmer.mode === 'corner' ? 14 : 7);

  // Alarm sting as he closes in on the turkey.
  if ((farmer.mode === 'chase' || farmer.mode === 'corner') && audio) {
    farmer.alarmIn = (farmer.alarmIn || 0) - dt;
    if (farmer.alarmIn <= 0) {
      audio.alarmSting();
      farmer.alarmIn = farmer.mode === 'corner' ? 0.7 : 1.4;
    }
  }
  return farmer.mode;
}
