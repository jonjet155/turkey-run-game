// audio.js — WebAudio bleeps and jingles for TURKEY RUN.
// One job: every sound the game makes, built from oscillators only
// (no audio files). Never crashes the game: AudioContext creation and
// every play call are guarded, and sound resumes on first user input.

export class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.alarmTimer = 0;
  }

  // Create (or resume) the context. Called on first user gesture.
  ensure() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.22;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch (_e) {
      this.ctx = null; // sound stays off; the game plays on silently
    }
  }

  tone(freq, dur, type = 'sine', vol = 1, slideTo = null, delay = 0) {
    if (!this.ctx || !this.master || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (_e) {
      // A failed blip must never break the frame.
    }
  }

  jumpBlip() {
    this.tone(320, 0.16, 'square', 0.5, 720);
  }

  cornChirp() {
    this.tone(880, 0.09, 'sine', 0.7);
    this.tone(1318, 0.12, 'sine', 0.6, null, 0.07);
  }

  goldenChirp() {
    this.tone(660, 0.1, 'triangle', 0.7);
    this.tone(880, 0.1, 'triangle', 0.7, null, 0.08);
    this.tone(1320, 0.18, 'triangle', 0.7, null, 0.16);
  }

  thud() {
    this.tone(140, 0.18, 'sawtooth', 0.8, 60);
  }

  // Short alarm sting while the farmer closes in. Rate-limited by caller.
  alarmSting() {
    this.tone(520, 0.12, 'square', 0.45, 380);
    this.tone(520, 0.12, 'square', 0.45, 380, 0.16);
  }

  caughtJingle() {
    // Descending, gloomy: dinner is served (not for the turkey).
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.7, null, i * 0.22));
  }

  escapedFanfare() {
    // Rising, bright: freedom in the woods.
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.7, null, i * 0.13));
    this.tone(1319, 0.4, 'sine', 0.5, null, 0.55);
  }

  clickBlip() {
    this.tone(600, 0.06, 'sine', 0.5);
  }
}
