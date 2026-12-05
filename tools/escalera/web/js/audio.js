// The bard: original music and effects synthesised with Web Audio. Nothing plays until the user
// turns sound on (a gesture). Every voice starts and ends on a gain ramp, so notes never click.

const MIDI = (m) => 440 * 2 ** ((m - 69) / 12);
// D dorian, degrees 0..13 over two octaves from D4 (62).
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const deg = (d, root = 62) => root + DORIAN[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
// A aeolian for the mage theme.
const AEOLIAN = [0, 2, 3, 5, 7, 8, 10];
const degA = (d, root = 57) => root + AEOLIAN[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

// Original motifs (scale degrees per eighth note, null = rest/hold), 6/8 bars.
const MOTIFS = [
  [4, null, 3, 2, 3, 4],
  [5, 4, 3, 4, null, null],
  [2, 3, 4, 7, 6, 4],
  [3, null, 2, 1, 0, null],
  [0, 2, 4, 3, 2, null],
  [6, 5, 4, 5, 3, null],
  [4, 4, 5, 6, 7, null],
  [1, 2, 3, 2, 1, 0],
];
// Chord roots per bar (scale degree) for the builder theme: i VII i IV i v VII i
const PROG = [0, -1, 0, 3, 0, 4, -1, 0];
const PHRASE = [0, 1, 2, 3, 4, 5, 6, 3];

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Bard {
  constructor() {
    this.ctx = null;
    this.on = false;
    this.volume = 0.6;
    this.theme = 'builder';
    this.bar = 0;
    this.loop = 0;
    this.nextBarTime = 0;
    this.timer = null;
    this.rnd = mulberry32(20261205);
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain();
    this.music.gain.value = 0.55;
    this.music.connect(this.master);
    this.fx = this.ctx.createGain();
    this.fx.gain.value = 0.9;
    this.fx.connect(this.master);
    // A short, soft room so the synths feel like a hall.
    this.verb = this.ctx.createConvolver();
    this.verb.buffer = this.impulse(1.8);
    const wet = this.ctx.createGain();
    wet.gain.value = 0.22;
    this.verb.connect(wet).connect(this.master);
    this.noiseBuf = this.makeNoise();
  }

  get supported() {
    return !!(window.AudioContext || window.webkitAudioContext);
  }

  async setOn(on) {
    this.on = on;
    if (on) {
      this.ensure();
      if (!this.ctx) return;
      if (this.ctx.state !== 'running') await this.ctx.resume().catch(() => {});
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(this.volume, t + 0.6);
      this.nextBarTime = t + 0.15;
      if (!this.timer) this.timer = setInterval(() => this.schedule(), 120);
    } else if (this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(0, t + 0.3);
      clearInterval(this.timer);
      this.timer = null;
      setTimeout(() => { if (!this.on) this.ctx.suspend(); }, 400);
    }
  }

  setVolume(v) {
    this.volume = v;
    if (this.ctx && this.on) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(v, t + 0.1);
    }
  }

  /**
   * Cross-fades the music bed to another theme. Resolves when the old theme has faded out and the new
   * one starts (the director calls it in the gap between two events, never over one).
   */
  setTheme(theme) {
    if (theme === this.theme) return Promise.resolve();
    if (!this.ready()) { this.theme = theme; return Promise.resolve(); }
    const t = this.ctx.currentTime;
    const g = this.music.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.0001, t + 0.6);
    return this.wait(0.62).then(() => {
      this.theme = theme;
      this.bar = 0;
      const now = this.ctx.currentTime;
      this.nextBarTime = now + 0.05;
      g.cancelScheduledValues(now);
      g.setValueAtTime(0.0001, now);
      g.linearRampToValueAtTime(0.55, now + 0.9);
    });
  }

  /** Waits on the audio clock, so a suspended context (pause) also pauses the wait. */
  wait(seconds) {
    if (!this.ctx) return new Promise((r) => setTimeout(r, seconds * 1000));
    const end = this.ctx.currentTime + seconds;
    return new Promise((resolve) => {
      const tick = () => (!this.ctx || this.ctx.currentTime >= end || !this.on ? resolve() : setTimeout(tick, 40));
      tick();
    });
  }

  /** Every event gets its own gain bus, so skipping it fades its sounds out instead of cutting them. */
  beginEvent() {
    if (!this.ctx) return;
    this.fxOut = this.ctx.createGain();
    this.fxOut.gain.value = 1;
    this.fxOut.connect(this.fx);
  }

  fadeEvent() {
    if (!this.ctx || !this.fxOut) return;
    const t = this.ctx.currentTime;
    const g = this.fxOut.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.0001, t + 0.18);
  }

  async pause() {
    if (this.ctx && this.ctx.state === 'running') await this.ctx.suspend();
  }

  async resume() {
    if (this.ctx && this.on && this.ctx.state !== 'running') await this.ctx.resume();
  }

  // ---------- scheduler ----------
  schedule() {
    if (!this.on || !this.ctx) return;
    while (this.nextBarTime < this.ctx.currentTime + 0.5) {
      const dur = this.theme === 'mago' ? this.mageBar(this.nextBarTime) : this.builderBar(this.nextBarTime);
      this.nextBarTime += dur;
      this.bar++;
      if (this.bar % 8 === 0) this.loop++;
    }
  }

  builderBar(t) {
    const eighth = 60 / 100 / 2; // 100 bpm dotted-quarter feel, 6 eighths per bar
    const i = this.bar % 8;
    const loop = this.loop;
    const root = deg(PROG[i], 50); // D3 dorian
    // Lute: broken chord, pattern varies per loop.
    const pat = [[0, 2, 4, 7, 4, 2], [0, 4, 7, 4, 2, 4], [0, 2, 4, 2, 7, 4]][loop % 3];
    pat.forEach((d, k) => this.lute(t + k * eighth, MIDI(deg(PROG[i] + d, 50)), eighth * 2.2, k === 0 ? 0.24 : 0.16));
    // Drone on the root, every bar.
    this.drone(t, MIDI(root - 12), eighth * 6, 0.07);
    // Drum: 1 and 4, with a pickup on some bars.
    this.drum(t, 0.5);
    this.drum(t + eighth * 3, 0.32);
    if (i === 3 || i === 7) this.drum(t + eighth * 5, 0.2, true);
    // Flute: rests every third loop so it does not tire; varies the motif otherwise.
    if (loop % 3 !== 2) {
      const motif = MOTIFS[(PHRASE[i] + (loop % 2 ? 4 : 0)) % MOTIFS.length];
      const lift = loop % 4 === 3 ? 2 : 0;
      motif.forEach((d, k) => {
        if (d == null) return;
        let len = 1;
        while (k + len < motif.length && motif[k + len] == null) len++;
        const ornament = this.rnd() < 0.12 ? 1 : 0;
        this.flute(t + k * eighth, MIDI(deg(d + lift + ornament)), eighth * len * 0.95, 0.12);
      });
    }
    return eighth * 6;
  }

  mageBar(t) {
    const beat = 60 / 64;
    const i = this.bar % 4;
    const roots = [0, 5, 6, 0]; // i VI VII i in A aeolian
    const r = roots[i];
    this.drone(t, MIDI(degA(r, 45)), beat * 4, 0.09);
    this.drone(t, MIDI(degA(r + 4, 45)), beat * 4, 0.05);
    // Bells: sparse, from the chord, rhythm varies with the loop.
    const hits = [[0, 2.5], [0, 1.5, 3], [1, 3]][this.loop % 3];
    hits.forEach((b, k) => this.bell(t + b * beat, MIDI(degA(r + [7, 9, 11, 4][(k + i) % 4], 57)), 0.06));
    if (this.loop % 2 === 0 && i % 2 === 0) {
      const line = [[4, 3, 2], [2, 1, 0], [5, 4, 2], [0, -1, 0]][(i + this.loop) % 4];
      line.forEach((d, k) => this.flute(t + (k * 1.3 + 0.5) * beat, MIDI(degA(d, 69)), beat * 1.2, 0.08));
    }
    return beat * 4;
  }

  // ---------- instruments ----------
  env(g, t, peak, a, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
    return t + a + hold + rel + 0.05;
  }

  lute(t, f, dur, peak, dest = this.music) {
    const c = this.ctx;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 1.003;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(600, t + Math.min(dur, 0.8));
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.004, 0, Math.max(0.25, dur));
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(dest); g.connect(this.verb);
    [o1, o2].forEach((o) => { o.start(t); o.stop(end); });
  }

  flute(t, f, dur, peak, dest = this.music) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = c.createGain(); g2.gain.value = 0.08;
    const lfo = c.createOscillator(); lfo.frequency.value = 5.2;
    const lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.25);
    lfo.connect(lg); lg.connect(o.frequency);
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.06, Math.max(0, dur - 0.12), 0.14);
    o.connect(g); o2.connect(g2).connect(g); g.connect(dest); g.connect(this.verb);
    [o, o2, lfo].forEach((x) => { x.start(t); x.stop(end); });
  }

  drone(t, f, dur, peak) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.25, Math.max(0, dur - 0.4), 0.4);
    o.connect(lp).connect(g).connect(this.music);
    o.start(t); o.stop(end);
  }

  bell(t, f, peak) {
    const c = this.ctx;
    [[1, 1], [2.76, 0.4], [5.4, 0.18]].forEach(([m, a]) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m;
      const g = c.createGain();
      const end = this.env(g, t, peak * a, 0.003, 0, 2.2 / m);
      o.connect(g); g.connect(this.music); g.connect(this.verb);
      o.start(t); o.stop(end);
    });
  }

  drum(t, peak, light = false, dest = this.music) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(light ? 160 : 115, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.003, 0, 0.28);
    o.connect(g).connect(dest);
    o.start(t); o.stop(end);
    this.noise(t, 0.05, peak * 0.25, 'bandpass', 1800, dest);
  }

  noise(t, dur, peak, type = 'bandpass', freq = 1000, dest = this.out(), q = 1) {
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.004, Math.max(0, dur - 0.02), 0.06);
    s.connect(f).connect(g).connect(dest);
    s.start(t, Math.random() * 1.5); s.stop(end);
    return { f, g };
  }

  brass(t, f, dur, peak, vibrato = 0) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1;
    lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(2200, t + 0.08); lp.frequency.linearRampToValueAtTime(1400, t + dur);
    const g = c.createGain();
    const end = this.env(g, t, peak, 0.04, Math.max(0, dur - 0.1), 0.18);
    if (vibrato) {
      const lfo = c.createOscillator(); lfo.frequency.value = 5.5;
      const lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vibrato, t + dur * 0.6);
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(end);
    }
    o.connect(lp).connect(g); g.connect(this.out()); g.connect(this.verb);
    o.start(t); o.stop(end);
  }

  out() {
    return this.fxOut || this.fx;
  }

  // ---------- effects ----------
  ready() {
    return this.on && this.ctx && this.ctx.state === 'running';
  }

  /** Returns how long the effect lasts, in seconds (0 if sound is off). */
  sfx(name) {
    if (!this.ready()) return 0;
    const t = this.ctx.currentTime + 0.01;
    if (name === 'tick') {
      const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 1320;
      const g = this.ctx.createGain();
      const end = this.env(g, t, 0.08, 0.002, 0, 0.05);
      o.connect(g).connect(this.out()); o.start(t); o.stop(end);
    }
    if (name === 'page') {
      const { f } = this.noise(t, 0.28, 0.12, 'bandpass', 900, this.out(), 0.8);
      f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3400, t + 0.25);
    }
    if (name === 'seal') {
      const o = this.ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.2);
      const g = this.ctx.createGain();
      const end = this.env(g, t, 0.5, 0.002, 0, 0.3);
      o.connect(g).connect(this.out()); o.start(t); o.stop(end);
      this.noise(t, 0.03, 0.2, 'highpass', 2500);
    }
    return { tick: 0.08, page: 0.35, seal: 0.4 }[name] || 0;
  }

  /** Short fanfare: size 1..3 by grade; 4 for the final boss. */
  fanfare(size = 1) {
    if (!this.ready()) return 0;
    const t = this.ctx.currentTime + 0.05;
    const s = 0.16;
    const notes = size >= 3 ? [62, 66, 69, 74, 69, 74] : size === 2 ? [62, 66, 69, 74] : [62, 69, 74];
    notes.forEach((m, k) => this.brass(t + k * s, MIDI(m), s * (k === notes.length - 1 ? 3 : 0.9), 0.16));
    const end = t + notes.length * s;
    [62, 66, 69].forEach((m) => this.brass(end, MIDI(m - 12), 1.4, 0.08));
    for (let k = 0; k < 3; k++) this.drum(t + k * s * 2, 0.4, false, this.out());
    let total = end - this.ctx.currentTime + 1.6;
    if (size >= 2) total = Math.max(total, end - this.ctx.currentTime + this.ovation(end, size));
    return total;
  }

  /** Crowd: filtered noise swell, scattered claps and a couple of formant "hurrahs". */
  ovation(t, size = 2) {
    const len = 1.2 + size * 0.8;
    const crowd = this.noise(t, len, 0.05 * size, 'bandpass', 1100, this.out(), 0.6);
    crowd.g.gain.cancelScheduledValues(t);
    crowd.g.gain.setValueAtTime(0.0001, t);
    crowd.g.gain.linearRampToValueAtTime(0.05 * size, t + 0.5);
    crowd.g.gain.linearRampToValueAtTime(0.0001, t + len);
    const claps = 14 * size;
    for (let k = 0; k < claps; k++) this.noise(t + Math.random() * len * 0.9, 0.015, 0.09 + Math.random() * 0.06, 'bandpass', 1200 + Math.random() * 1400, this.out(), 1.5);
    const hurrahs = size >= 3 ? 3 : size - 1;
    for (let k = 0; k < hurrahs; k++) this.hurrah(t + 0.3 + k * 0.45 + Math.random() * 0.2, 190 + Math.random() * 120);
    return len + 0.2;
  }

  /** A vowel glide "u-ah" through two formant filters on a buzzy source. */
  hurrah(t, f0) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * 0.9, t); o.frequency.linearRampToValueAtTime(f0 * 1.25, t + 0.35); o.frequency.linearRampToValueAtTime(f0 * 1.1, t + 0.6);
    const mix = c.createGain(); mix.gain.value = 1;
    const formants = [[300, 800], [870, 1200]]; // "u" → "a": F1 and F2 glide
    formants.forEach(([from, to], k) => {
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 8;
      f.frequency.setValueAtTime(k ? 870 : 300, t); f.frequency.linearRampToValueAtTime(k ? 1200 : 750, t + 0.3);
      const fg = c.createGain(); fg.gain.value = k ? 0.6 : 1;
      o.connect(f).connect(fg).connect(mix);
    });
    const g = c.createGain();
    const end = this.env(g, t, 0.12, 0.06, 0.4, 0.2);
    mix.connect(g); g.connect(this.out()); g.connect(this.verb);
    o.start(t); o.stop(end);
  }

  /** Sad trombone-ish trumpet: four falling notes, the last one long with a wobble. Original line. */
  sadTrumpet(delay = 0) {
    if (!this.ready()) return 0;
    const t = this.ctx.currentTime + 0.05 + delay;
    const line = [[65, 0.32], [64, 0.32], [63, 0.32], [62, 1.3]];
    let at = t;
    line.forEach(([m, d], k) => {
      this.brass(at, MIDI(m - 12), d, 0.15, k === line.length - 1 ? 0.03 : 0.006);
      at += d + 0.04;
    });
    return at - this.ctx.currentTime + 0.25;
  }

  /** Low, heavy chord for a hard fail. */
  doom() {
    if (!this.ready()) return 0;
    const t = this.ctx.currentTime + 0.05;
    [38, 41, 44].forEach((m) => this.brass(t, MIDI(m), 2.2, 0.1));
    this.drum(t, 0.6, false, this.out());
    return 2.5;
  }

  // ---------- buffers ----------
  makeNoise() {
    const len = this.ctx.sampleRate * 2;
    const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  impulse(seconds) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const b = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    return b;
  }
}
