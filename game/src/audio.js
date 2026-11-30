// Procedural WebAudio effects: no samples, just oscillators and noise.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
  }
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }
  resume() {
    this.unlock();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.32;
    return this.muted;
  }
  tone(freq, dur, type = "square", vol = 0.5, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + dur);
  }
  noise(dur, vol = 0.4) {
    if (!this.ctx || this.muted) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(gain); gain.connect(this.master);
    src.start();
  }
  hit() { this.noise(0.09, 0.5); this.tone(180, 0.08, "square", 0.35, -90); }
  block() { this.tone(320, 0.07, "triangle", 0.4, -60); this.noise(0.05, 0.2); }
  jump() { this.tone(280, 0.14, "sine", 0.3, 260); }
  whiff() { this.noise(0.06, 0.14); }
  special() { this.tone(520, 0.22, "sawtooth", 0.35, 420); }
  ko() { this.tone(140, 0.55, "sawtooth", 0.55, -100); this.noise(0.4, 0.45); }
  count() { this.tone(660, 0.09, "square", 0.3); }
  land() { this.noise(0.05, 0.18); }
  bell() { this.tone(880, 0.3, "sine", 0.4, -120); }
}
