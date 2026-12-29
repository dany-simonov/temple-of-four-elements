export class TempleAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playNoise(dur, filterFreq, gainVal = 0.06, filterType = 'bandpass') {
    if (this.muted || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  consume(events) {
    if (!events || events.length === 0) return;
    for (const ev of events) {
      switch (ev.type) {
        case 'jump':
          if (ev.double) {
            this.playTone(460, 740, 0.14, 'triangle', 0.07);
            this.playNoise(0.12, 1800, 0.03, 'highpass');
          } else {
            const base = ev.element === 'earth' ? 160 : ev.element === 'air' ? 320 : ev.element === 'water' ? 270 : 230;
            this.playTone(base, base * 1.9, 0.12, 'triangle', 0.06);
          }
          break;
        case 'switch':
          this.playTone(340, 520, 0.09, 'sine', 0.06);
          break;
        case 'gem': {
          const base = { fire: 587, water: 659, earth: 523, air: 784 }[ev.element] || 600;
          this.playTone(base, base * 1.02, 0.16, 'sine', 0.08);
          this.playTone(base * 1.5, base * 1.52, 0.22, 'triangle', 0.05, 0.05);
          break;
        }
        case 'ability':
          if (ev.element === 'fire') {
            this.playNoise(0.22, 650, 0.08, 'bandpass');
            this.playTone(220, 90, 0.18, 'sawtooth', 0.04);
          } else if (ev.element === 'water') {
            this.playNoise(0.2, 1200, 0.06, 'bandpass');
            this.playTone(380, 620, 0.16, 'sine', 0.05);
          } else if (ev.element === 'earth') {
            this.playTone(110, 48, 0.28, 'triangle', 0.12);
            this.playNoise(0.24, 240, 0.09, 'lowpass');
          } else if (ev.element === 'air') {
            this.playNoise(0.28, 1600, 0.07, 'bandpass');
            this.playTone(540, 880, 0.2, 'sine', 0.04);
          }
          break;
        case 'plate':
          this.playTone(260, 210, 0.08, 'square', 0.035);
          break;
        case 'lever':
          this.playTone(220, 310, 0.09, 'triangle', 0.07);
          this.playTone(360, 420, 0.08, 'triangle', 0.04, 0.04);
          break;
        case 'activate':
        case 'melt':
          this.playTone(440, 660, 0.16, 'triangle', 0.06);
          this.playTone(660, 880, 0.22, 'sine', 0.05, 0.06);
          break;
        case 'dead':
          this.playTone(200, 75, 0.35, 'sawtooth', 0.06);
          this.playNoise(0.25, 420, 0.06, 'lowpass');
          break;
        case 'win': {
          const notes = [392, 494, 587, 784];
          notes.forEach((n, i) => {
            this.playTone(n, n, 0.42, 'triangle', 0.07, i * 0.09);
            this.playTone(n * 2, n * 2, 0.35, 'sine', 0.03, i * 0.09 + 0.02);
          });
          break;
        }
      }
    }
    events.length = 0;
  }
}
