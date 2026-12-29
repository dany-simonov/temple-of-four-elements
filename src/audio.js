export class TempleAudio {
  constructor() {
    this.ctx = null;
    this.sfxMuted = false;
    this.musicMuted = false;
    this.musicVolume = 0.35;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.currentTheme = 'forest';
    this.isPlayingMusic = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicMuted ? 0 : this.musicVolume;
        this.sfxGain.gain.value = this.sfxMuted ? 0 : 1;
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  setTheme(theme) {
    this.currentTheme = theme || 'forest';
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.musicMuted ? 0 : this.musicVolume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  toggleMusicMute() {
    this.musicMuted = !this.musicMuted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.musicMuted ? 0 : this.musicVolume,
        this.ctx.currentTime,
        0.04
      );
    }
    return this.musicMuted;
  }

  toggleMute() {
    this.sfxMuted = !this.sfxMuted;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    return this.sfxMuted;
  }

  startMusic() {
    if (this.isPlayingMusic || !this.ctx) return;
    this.isPlayingMusic = true;

    // Warm ancient-temple pentatonic scales by theme (in Hz)
    const scales = {
      forest: {
        bass: [146.83, 130.81, 110.0, 130.81], // D3 C3 A2 C3
        mel:  [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
        tempo: 430,
        wave: 'triangle',
      },
      ember: {
        bass: [110.0, 116.54, 98.0, 110.0], // A2 Bb2 G2 A2
        mel:  [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
        tempo: 400,
        wave: 'sine',
      },
      swamp: {
        bass: [123.47, 110.0, 98.0, 110.0], // B2 A2 G2 A2
        mel:  [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
        tempo: 460,
        wave: 'triangle',
      },
      sky: {
        bass: [164.81, 146.83, 130.81, 146.83], // E3 D3 C3 D3
        mel:  [329.63, 392.0, 493.88, 523.25, 659.25, 783.99],
        tempo: 390,
        wave: 'sine',
      },
    };

    const patterns = [
      [0, 2, 4, 3, 2, 5, 4, 1],
      [0, 4, 2, 5, 3, 1, 2, 0],
      [1, 3, 4, 6, 5, 3, 2, 4],
      [2, 4, 5, 4, 3, 2, 0, -1],
    ];

    const tick = () => {
      if (!this.isPlayingMusic || !this.ctx) return;
      const sc = scales[this.currentTheme] || scales.forest;
      const now = this.ctx.currentTime;

      if (!this.musicMuted && this.musicVolume > 0.005 && this.ctx.state === 'running') {
        const bar = Math.floor(this.musicStep / 8) % 4;
        const beat = this.musicStep % 8;

        // Soft temple drone / bass note on beat 0 & 4
        if (beat === 0 || beat === 4) {
          const bFreq = sc.bass[bar];
          this.playMusicNote(bFreq, 1.55, 'sine', beat === 0 ? 0.19 : 0.13, now);
          // Subtle fifth harmony pad
          this.playMusicNote(bFreq * 1.5, 1.35, 'sine', 0.055, now);
        }

        // Kalimba / harp arpeggio melody
        const pat = patterns[bar];
        const noteIdx = pat[beat];
        if (noteIdx >= 0) {
          const freq = sc.mel[noteIdx % sc.mel.length];
          this.playMusicNote(freq, 0.58, sc.wave, beat % 2 === 0 ? 0.11 : 0.075, now);
          // Occasional soft octave shimmer
          if (beat === 2 || beat === 6) {
            this.playMusicNote(freq * 2, 0.42, 'sine', 0.032, now + 0.03);
          }
        }

        // Soft wooden temple percussion on beat 0, 3, 6
        if (beat === 0 || beat === 3 || beat === 6) {
          this.playMusicNote(beat === 0 ? 96 : 140, 0.08, 'triangle', beat === 0 ? 0.065 : 0.035, now);
        }
      }

      this.musicStep = (this.musicStep + 1) % 32;
      this.musicTimer = setTimeout(tick, sc.tempo);
    };

    tick();
  }

  playMusicNote(freq, dur, type, peakGain, startTime) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);
  }

  playTone(freq, endFreq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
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
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playNoise(dur, filterFreq, gainVal = 0.06, filterType = 'bandpass') {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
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
    g.connect(this.sfxGain);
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
        case 'scratch': {
          this.playNoise(0.11, 1600 + Math.random() * 800, 0.08, 'bandpass');
          this.playTone(220 + Math.random() * 140, 340 + Math.random() * 160, 0.08, 'triangle', 0.06);
          // Soft bubbly fart puff on scratch!
          this.playTone(95 + Math.random() * 25, 52 + Math.random() * 15, 0.24, 'sawtooth', 0.065, 0.02);
          break;
        }
        case 'flybuzz': {
          this.playTone(180 + Math.random() * 60, 145 + Math.random() * 40, 0.14, 'sawtooth', 0.025);
          break;
        }
        case 'finale': {
          // Massive confetti cannon boom + snare roll + SOLEMN ROYAL TRUMPET!
          this.playTone(150, 30, 0.6, 'sawtooth', 0.22, 0);
          this.playTone(92, 22, 0.78, 'sine', 0.28, 0);
          this.playNoise(0.6, 480, 0.18, 'lowpass');
          this.playNoise(0.4, 2100, 0.13, 'bandpass');
          setTimeout(() => {
            this.playTone(142, 34, 0.44, 'sawtooth', 0.16, 0);
            this.playNoise(0.36, 1500, 0.12, 'bandpass');
          }, 260);
          // Snare roll buildup
          for (let i = 0; i < 10; i++) {
            this.playTone(190, 120, 0.045, 'triangle', 0.04 + i * 0.008, 0.04 + i * 0.05);
          }
          // Authentic solemn brass trumpet synthesizer (detuned sawtooth through warm lowpass filter!)
          const playTrumpet = (freq, dur, delay, vol = 0.14) => {
            if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
            const t0 = this.ctx.currentTime + delay;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, t0);
            filter.frequency.exponentialRampToValueAtTime(2400, t0 + 0.06);
            filter.frequency.exponentialRampToValueAtTime(1450, t0 + dur);
            filter.Q.value = 1.6;

            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(vol, t0 + 0.04);
            g.gain.setValueAtTime(vol * 0.88, t0 + Math.max(0.06, dur - 0.09));
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            for (const detune of [-4, 4]) {
              const osc = this.ctx.createOscillator();
              osc.type = 'sawtooth';
              osc.frequency.setValueAtTime(freq, t0);
              osc.detune.value = detune;
              osc.connect(filter);
              osc.start(t0);
              osc.stop(t0 + dur + 0.03);
            }
            filter.connect(g);
            g.connect(this.sfxGain);
          };

          // Solemn royal trumpet call! (G4 G4 G4 | C5 — | D5 E5 | G5 — — | C6 chord!)
          const call = [
            [392.0, 0.16, 0.25, 0.13],
            [392.0, 0.16, 0.43, 0.13],
            [392.0, 0.16, 0.61, 0.13],
            [523.25, 0.56, 0.80, 0.16],
            [587.33, 0.20, 1.40, 0.14],
            [659.25, 0.20, 1.62, 0.14],
            [783.99, 0.90, 1.85, 0.17],
            [523.25, 0.90, 1.85, 0.09],
            [659.25, 0.90, 1.85, 0.08],
            [1046.5, 1.15, 2.78, 0.14],
            [783.99, 1.15, 2.78, 0.10],
            [523.25, 1.15, 2.78, 0.10],
          ];
          for (const [f, d, t, v] of call) playTrumpet(f, d, t, v);
          // Cymbal shimmer on final brass hold
          this.playNoise(1.25, 5000, 0.06, 'highpass');
          break;
        }
      }
    }
    events.length = 0;
  }
}
