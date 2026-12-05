// The director: one queue for everything that is told (dialogue lines, news, the chronicler, endings).
// One event at a time; each waits for the previous one to finish: text written out, reading time,
// its sound and, if on, the spoken reading. Nothing cuts anything except the user (skip, navigation).
//
// An event: {
//   id, kind: 'line' | 'news' | 'chronicle' | 'ending', scene: sceneKey | null,
//   who: 'builder' | 'mago' | 'narrator' | 'chronicler',
//   text: { voice, plain }, speaker: character | null,
//   theme: 'builder' | 'mago' | null,   // music theme, switched in the gap before the event
//   sound: () => seconds,               // effects; returns how long they last
//   onShow, onDone: () => void,         // side effects (HUD drain, seal…)
//   label: string                       // short description for the chronicle
// }

const SPEEDS = { slow: 0.65, normal: 1, fast: 1.8 };
let seq = 0;

export class Director {
  constructor({ bard, display, getMode, onChange, chronicle }) {
    this.bard = bard;
    this.display = display; // (event, ctx) => { typed: Promise } ; ctx.finishTyping() for skip
    this.getMode = getMode;
    this.onChange = onChange; // UI refresh (count, current, paused)
    this.chronicle = chronicle; // () => event | null, filler for silences
    this.queue = [];
    this.timeline = []; // start/end of each event, for checking that nothing overlaps
    this.log = []; // { event, status: 'played' | 'skipped' | 'dropped' | 'playing' | 'pending', at }
    this.current = null;
    this.paused = false;
    this.autoPaused = new Set();
    this.speed = 'normal';
    this.speak = false;
    this.idleSince = performance.now();
    this.loopRunning = false;
    this.ticker = setInterval(() => this.idleTick(), 500);
  }

  get speedFactor() {
    return SPEEDS[this.speed] || 1;
  }

  get pending() {
    return this.queue.length;
  }

  // ---------- queue ----------
  enqueue(events, { front = false } = {}) {
    const list = (Array.isArray(events) ? events : [events]).filter(Boolean).map((e) => ({ ...e, id: ++seq }));
    for (const e of list) this.log.push({ event: e, status: 'pending', at: null });
    if (front) this.queue.unshift(...list);
    else this.queue.push(...list);
    this.onChange();
    this.run();
  }

  /**
   * The user went to another scene: pending scene events are dropped (they stay in the log as
   * "sin contar") and a scene event being told ends cleanly. News and the chronicler are not touched.
   */
  async clearScene() {
    const isScene = (e) => e.kind === 'line' || e.kind === 'ending' || e.kind === 'intro' || e.pos != null;
    for (const e of this.queue) if (isScene(e)) this.mark(e, 'dropped');
    this.queue = this.queue.filter((e) => !isScene(e));
    if (this.current && isScene(this.current.event)) await this.skip({ fade: true });
    this.onChange();
  }

  /** Skip every pending event of a kind (the whole opening), ending the current one cleanly if it is one. */
  skipKind(kind) {
    for (const e of this.queue) if (e.kind === kind) this.mark(e, 'skipped');
    this.queue = this.queue.filter((e) => e.kind !== kind);
    if (this.current?.event.kind === kind) this.skip();
    this.onChange();
  }

  /** A late mage reply: put its events where the "still reading" line was, if it is still pending. */
  replaceWaiting(scene, events) {
    const i = this.queue.findIndex((e) => e.scene === scene && e.label === 'Esperando al mago');
    if (i < 0) return false;
    this.mark(this.queue[i], 'dropped');
    const list = events.map((e) => ({ ...e, id: ++seq }));
    for (const e of list) this.log.push({ event: e, status: 'pending', at: null });
    this.queue.splice(i, 1, ...list);
    this.onChange();
    this.run();
    return true;
  }

  /** Replace the whole queue (replay mode). */
  async replaceAll(events) {
    for (const e of this.queue) this.mark(e, 'dropped');
    this.queue = [];
    if (this.current) await this.skip({ fade: true });
    this.enqueue(events);
  }

  mark(e, status) {
    const entry = this.log.find((l) => l.event.id === e.id);
    if (entry) { entry.status = status; if (status === 'playing') entry.at = new Date(); }
  }

  // ---------- controls ----------
  async setPaused(p) {
    this.paused = p;
    this.applyPause();
  }

  autoPause(reason, on) {
    on ? this.autoPaused.add(reason) : this.autoPaused.delete(reason);
    this.applyPause();
  }

  get isPaused() {
    return this.paused || this.autoPaused.size > 0;
  }

  applyPause() {
    const p = this.isPaused;
    if (p) {
      this.bard.pause();
      if ('speechSynthesis' in window && speechSynthesis.speaking) speechSynthesis.pause();
    } else {
      this.bard.resume();
      if ('speechSynthesis' in window && speechSynthesis.paused) speechSynthesis.resume();
      this.run();
    }
    this.onChange();
  }

  setSpeed(s) {
    this.speed = s;
    this.onChange();
  }

  setSpeak(on) {
    this.speak = on;
    if (!on && 'speechSynthesis' in window) speechSynthesis.cancel();
    this.onChange();
  }

  /** End the current event cleanly: text shown whole, its sounds faded, speech stopped. */
  skip({ fade = false } = {}) {
    const c = this.current;
    if (!c) return Promise.resolve();
    c.skipped = true;
    c.finishTyping?.();
    this.bard.fadeEvent();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    c.wake?.();
    return fade ? c.done : Promise.resolve();
  }

  // ---------- the loop ----------
  idleTick() {
    if (this.current || this.queue.length || this.isPaused) return;
    if (performance.now() - this.idleSince < 7000 / this.speedFactor) return;
    const e = this.chronicle?.();
    this.idleSince = performance.now();
    if (e) this.enqueue(e);
  }

  async run() {
    if (this.loopRunning) return;
    this.loopRunning = true;
    try {
      while (this.queue.length) {
        await this.untilUnpaused();
        const e = this.queue.shift();
        if (!e) break;
        await this.play(e);
        this.idleSince = performance.now();
      }
    } finally {
      this.loopRunning = false;
      this.onChange();
    }
  }

  untilUnpaused() {
    return new Promise((resolve) => {
      const check = () => (this.isPaused ? setTimeout(check, 100) : resolve());
      check();
    });
  }

  async play(e) {
    let resolveDone;
    const c = { event: e, skipped: false, done: new Promise((r) => (resolveDone = r)) };
    this.current = c;
    this.timeline.push({ id: e.id, label: e.label, start: performance.now(), end: null, speaking: null });
    this.mark(e, 'playing');
    this.onChange();
    try {
      // Music theme changes in the gap, before the event shows.
      if (e.theme && !c.skipped) await this.bard.setTheme(e.theme);
      this.bard.beginEvent();
      const text = this.getMode() === 'plain' ? e.text.plain : e.text.voice;
      const shown = (await this.display(e, c)) || {};
      e.onShow?.();
      const soundSecs = !c.skipped && e.sound ? e.sound() || 0 : 0;
      const waits = [
        shown.typed || Promise.resolve(),
        this.readingTime(c, text, e.hold),
        soundSecs ? this.raceSkip(c, this.bard.wait(soundSecs)) : null,
        this.speak && text && !c.skipped ? this.raceSkip(c, this.say(text, e)) : null,
      ].filter(Boolean);
      await Promise.all(waits);
      e.onDone?.();
      const tl = this.timeline[this.timeline.length - 1];
      tl.end = performance.now();
      tl.speakingAtEnd = 'speechSynthesis' in window && speechSynthesis.speaking;
      tl.skipped = c.skipped;
      this.mark(e, c.skipped ? 'skipped' : 'played');
    } finally {
      this.current = null;
      resolveDone();
      this.onChange();
    }
  }

  /** Reading time that only runs while not paused, scaled by speed; skip ends it. */
  readingTime(c, text, hold = 0) {
    const ms = (1000 + (text || '').length * 45 + hold * 1000) / this.speedFactor;
    let elapsed = 0;
    let last = performance.now();
    return new Promise((resolve) => {
      c.wake = resolve;
      const tick = () => {
        const now = performance.now();
        if (!this.isPaused) elapsed += now - last;
        last = now;
        if (c.skipped || elapsed >= ms) resolve();
        else setTimeout(tick, 50);
      };
      tick();
    });
  }

  raceSkip(c, p) {
    return new Promise((resolve) => {
      p.then(resolve, resolve);
      const poll = () => (c.skipped ? resolve() : this.current === c ? setTimeout(poll, 60) : resolve());
      poll();
    });
  }

  /** Speaks the text with the system voice; resolves on the last sentence's onend. */
  say(text, e) {
    if (!('speechSynthesis' in window)) return Promise.resolve();
    const voices = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('es'));
    const female = e.speaker?.gender === 'f';
    const pickVoice = voices.find((v) => (female ? /mónica|paulina|female|mujer|helena|laura|elvira/i : /jorge|diego|juan|male|hombre|pablo|álvaro/i).test(v.name)) || voices[0];
    const parts = text.match(/[^.!?…]+[.!?…]*\s*/g) || [text];
    return new Promise((resolve) => {
      let left = parts.length;
      // Safety net: some engines never fire onend.
      const guard = setTimeout(resolve, (text.length * 110) / this.speedFactor + 6000);
      for (const part of parts) {
        const u = new SpeechSynthesisUtterance(part.trim());
        if (pickVoice) u.voice = pickVoice;
        u.lang = pickVoice?.lang || 'es-ES';
        u.rate = Math.min(2, 0.95 * this.speedFactor * (e.who === 'mago' ? 0.92 : 1));
        u.pitch = e.who === 'chronicler' || e.who === 'narrator' ? 0.85 : female ? 1.15 : 0.9;
        u.onend = u.onerror = () => { if (--left <= 0) { clearTimeout(guard); resolve(); } };
        speechSynthesis.speak(u);
      }
    });
  }
}
