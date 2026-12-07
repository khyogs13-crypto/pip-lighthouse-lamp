// audio.js — every sound is synthesised with WebAudio. No audio files,
// no network. M mutes everything, music included.

const AudioBox = {
  ctx: null,
  master: null,
  musicTimer: null,
  musicStep: 0,

  // Lazily created on the first user gesture (browsers block audio before it).
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  },

  setMuted(muted, state) {
    if (state) state.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  },

  tone(freq, dur, type, vol, when, slideTo) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.25, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  },

  noise(dur, vol, filterFreq, when) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filterFreq || 1200;
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.2;
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t0);
  },

  // --- the game's own sounds ---
  click() { this.tone(660, 0.07, 'triangle', 0.18); },
  pickup() {
    this.tone(523, 0.1, 'sine', 0.22);
    this.tone(784, 0.14, 'sine', 0.22, 0.08);
  },
  pour() {
    this.noise(0.7, 0.16, 900);
    this.tone(300, 0.5, 'sine', 0.08, 0.1, 180);
  },
  strike() {
    this.noise(0.12, 0.3, 4000);
    this.tone(1800, 0.05, 'square', 0.06, 0.02);
  },
  whoosh() {
    this.noise(0.9, 0.2, 600);
    this.tone(220, 0.9, 'sine', 0.12, 0, 440);
  },
  meow() {
    this.tone(620, 0.28, 'sine', 0.2, 0, 880);
    this.tone(880, 0.2, 'sine', 0.14, 0.24, 640);
  },
  tick() { this.tone(1200, 0.03, 'square', 0.05); },
  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.35, 'triangle', 0.22, i * 0.14));
    this.tone(1319, 0.6, 'triangle', 0.2, 0.6);
  },

  // --- a quiet music-box loop over a slow lullaby line ---
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const line = [392, 440, 523, 587, 523, 440, 392, 330];
    this.musicTimer = setInterval(() => {
      if (!this.ctx) return;
      const n = line[this.musicStep % line.length];
      this.musicStep++;
      this.tone(n, 0.9, 'sine', 0.05);
      this.tone(n / 2, 1.2, 'sine', 0.03);
    }, 620);
  },
};
