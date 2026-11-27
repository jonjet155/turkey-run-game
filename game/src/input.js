// input.js — keyboard, mouse and touch input for TURKEY RUN.
// One job: turn raw events into the few questions the game asks:
// jump pressed? duck held? restart pressed? any key at all?

export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.duckHeld = false;
    this.restartQueued = false;
    this.anyQueued = false;
    this.keys = new Set();
    this.canvas = canvas;
    this.onFirstGesture = null; // set by main.js: resume audio on input

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.jumpQueued = true;
        this.anyQueued = true;
        e.preventDefault();
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.duckHeld = true;
        this.anyQueued = true;
        e.preventDefault();
      }
      if (e.code === 'KeyR' || e.code === 'Enter') {
        this.restartQueued = true;
        this.anyQueued = true;
      }
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.duckHeld = false;
    });
    // Mouse / touch: click (or tap) jumps; click also starts and restarts.
    const press = (e) => {
      this.jumpQueued = true;
      this.anyQueued = true;
      if (this.onFirstGesture) this.onFirstGesture();
      e.preventDefault();
    };
    canvas.addEventListener('pointerdown', press);
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.duckHeld = false;
    });
  }

  // Edge-triggered: true once per press, then cleared.
  consumeJump() {
    const j = this.jumpQueued;
    this.jumpQueued = false;
    return j;
  }

  consumeRestart() {
    const r = this.restartQueued;
    this.restartQueued = false;
    return r;
  }

  consumeAny() {
    const a = this.anyQueued;
    this.anyQueued = false;
    return a;
  }

  // Duck is held down while the key is down; touch users duck with a
  // second finger is not needed: holding the pointer ducks instead when
  // the game asks for it via setPointerDucks.
  isDucking() {
    return this.duckHeld;
  }
}
