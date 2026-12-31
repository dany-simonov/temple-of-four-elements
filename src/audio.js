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
    this.reverbNode = null;
    this.reverbGain = null;
  }

  getHallReverb() {
    if (!this.ctx || !this.sfxGain) return null;
    if (!this.reverbNode) {
      const reverbLen = Math.floor(this.ctx.sampleRate * 1.6);
      const ir = this.ctx.createBuffer(2, reverbLen, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < reverbLen; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.6);
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = ir;
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.34;
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.sfxGain);
    }
    return this.reverbNode;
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
        case 'socket':
          this.playTone(ev.heavy ? 120 : 160, ev.heavy ? 58 : 78, 0.16, 'triangle', 0.1);
          this.playNoise(0.1, 320, 0.06, 'lowpass');
          this.playTone(ev.heavy ? 392 : 494, ev.heavy ? 523 : 659, 0.2, 'sine', 0.045, 0.05);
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
        case 'enemyKill':
          this.playTone(ev.element === 'fire' ? 300 : 420, 95, 0.24, 'sawtooth', 0.06);
          this.playTone(580, 880, 0.14, 'triangle', 0.05, 0.05);
          this.playNoise(0.18, ev.element === 'fire' ? 750 : 1500, 0.07, 'bandpass');
          break;
        case 'golemHit':
          this.playTone(135, 58, 0.22, 'triangle', 0.11);
          this.playNoise(0.18, 280, 0.09, 'lowpass');
          break;
        case 'bossSpawn':
          this.playTone(180, 95, 0.2, 'sawtooth', 0.045);
          this.playTone(90, 140, 0.16, 'triangle', 0.04, 0.05);
          break;
        case 'bossHit':
          this.playTone(220, 72, 0.28, 'sawtooth', 0.09);
          this.playTone(440, 220, 0.18, 'triangle', 0.06, 0.04);
          this.playNoise(0.22, 460, 0.09, 'bandpass');
          break;
        case 'bossDie':
          this.playTone(220, 55, 0.65, 'sawtooth', 0.11);
          this.playNoise(0.6, 520, 0.12, 'lowpass');
          [392, 523, 659, 784].forEach((n, i) => {
            this.playTone(n, n, 0.35, 'triangle', 0.075, 0.15 + i * 0.08);
          });
          break;
        case 'enemyStun':
          this.playTone(ev.element === 'earth' ? 140 : 480, ev.element === 'earth' ? 60 : 290, 0.2, 'triangle', 0.08);
          this.playTone(620, 740, 0.12, 'sine', 0.045, 0.08);
          this.playTone(760, 620, 0.14, 'sine', 0.04, 0.16);
          break;
        case 'portal':
          this.playTone(320, 860, 0.22, 'sine', 0.07);
          this.playTone(480, 1120, 0.18, 'triangle', 0.04, 0.04);
          break;
        case 'spring':
          this.playTone(180, 620, 0.18, 'triangle', 0.08);
          this.playTone(260, 780, 0.14, 'sine', 0.04, 0.03);
          break;
        case 'bumper':
          this.playTone(380, 820, 0.13, 'triangle', 0.085);
          this.playTone(760, 1080, 0.11, 'sine', 0.05, 0.025);
          break;
        case 'spikeKill':
          this.playNoise(0.18, 900, 0.08, 'highpass');
          this.playTone(240, 85, 0.22, 'sawtooth', 0.07);
          break;
        case 'key':
          this.playTone(587, 587, 0.14, 'triangle', 0.08, 0);
          this.playTone(880, 880, 0.18, 'triangle', 0.08, 0.07);
          this.playTone(1174, 1200, 0.3, 'sine', 0.06, 0.14);
          break;
        case 'crumble':
          this.playNoise(0.22, 320, 0.07, 'lowpass');
          this.playTone(130, 55, 0.18, 'triangle', 0.05);
          break;
        case 'shoot':
          this.playTone(340, 150, 0.11, 'square', 0.025);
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
        case 'finale': {
          // Reuse cached warm royal hall reverb bus for rich orchestral trumpets!
          const convolver = this.getHallReverb();

          const toHall = (node) => {
            node.connect(this.sfxGain);
            if (convolver) node.connect(convolver);
          };

          // Confetti cannon boom + warm timpani hits
          const playTimpani = (freq, delay, vol = 0.24) => {
            if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
            const t0 = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq * 1.35, t0);
            osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.07);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
            osc.connect(g);
            toHall(g);
            osc.start(t0);
            osc.stop(t0 + 0.6);
          };

          // Opening boom & cannon pops
          playTimpani(65.41, 0, 0.32); // C2
          this.playNoise(0.55, 420, 0.16, 'lowpass');
          this.playNoise(0.32, 2000, 0.1, 'bandpass');

          // Crisp timpani / snare roll crescendo leading into the trumpets
          for (let i = 0; i < 12; i++) {
            const t = 0.06 + i * 0.048;
            playTimpani(130.81, t, 0.05 + i * 0.012);
          }

          // Multi-voice brass ensemble note (trumpet + horn + trombone octave warmth + vibrato)
          const playBrass = (freq, dur, delay, vol = 0.11, bright = 1.0) => {
            if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
            const t0 = this.ctx.currentTime + delay;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(480 * bright, t0);
            filter.frequency.exponentialRampToValueAtTime(3000 * bright, t0 + 0.065);
            filter.frequency.exponentialRampToValueAtTime(1650 * bright, t0 + dur);
            filter.Q.value = 1.4;

            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(vol, t0 + 0.045);
            g.gain.setValueAtTime(vol * 0.9, t0 + Math.max(0.08, dur - 0.12));
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            // Subtle lip vibrato for sustained notes
            let lfo = null;
            let lfoGain = null;
            if (dur > 0.35) {
              lfo = this.ctx.createOscillator();
              lfoGain = this.ctx.createGain();
              lfo.frequency.value = 5.4;
              lfoGain.gain.value = 4.5;
              lfo.connect(lfoGain);
              lfo.start(t0 + 0.12);
              lfo.stop(t0 + dur + 0.04);
            }

            const voices = [
              { type: 'sawtooth', detune: -6, mult: 1.0 },
              { type: 'sawtooth', detune: 6, mult: 1.0 },
              { type: 'triangle', detune: 0, mult: 1.0 },
              { type: 'sawtooth', detune: 0, mult: 0.5 }, // trombone foundation
            ];
            for (const vc of voices) {
              const osc = this.ctx.createOscillator();
              osc.type = vc.type;
              osc.frequency.setValueAtTime(freq * vc.mult, t0);
              osc.detune.value = vc.detune;
              if (lfoGain) lfoGain.connect(osc.detune);
              osc.connect(filter);
              osc.start(t0);
              osc.stop(t0 + dur + 0.04);
            }
            filter.connect(g);
            toHall(g);
          };

          const playChord = (notes, dur, delay, vol = 0.085, bright = 1.0) => {
            notes.forEach((f, idx) => playBrass(f, dur, delay, idx === 0 ? vol : vol * 0.72, bright));
          };

          // Grand Royal Fanfare (heroic triplet call → soaring majestic cadence!)
          // Bar 1: G4-G4-G4 -> C5!
          playChord([392.0, 293.66], 0.15, 0.58, 0.10, 0.95);
          playChord([392.0, 293.66], 0.15, 0.75, 0.10, 1.0);
          playChord([392.0, 293.66], 0.15, 0.92, 0.11, 1.05);
          playChord([523.25, 392.0, 329.63], 0.58, 1.10, 0.11, 1.1);
          playTimpani(65.41, 1.10, 0.28);

          // Bar 2: A4 -> B4 -> C5 -> D5 climbing fanfare
          playChord([440.0, 329.63], 0.18, 1.72, 0.095, 1.0);
          playChord([493.88, 392.0], 0.18, 1.92, 0.10, 1.05);
          playChord([523.25, 392.0], 0.18, 2.12, 0.105, 1.1);
          playChord([587.33, 440.0, 293.66], 0.44, 2.32, 0.11, 1.15);
          playTimpani(73.42, 2.32, 0.24); // D2

          // Bar 3: Glorious royal triplet G4-G4-G4 -> HUGE C-major cathedral finale!
          playChord([587.33, 392.0], 0.14, 2.80, 0.10, 1.1);
          playChord([587.33, 392.0], 0.14, 2.96, 0.105, 1.12);
          playChord([659.25, 493.88], 0.14, 3.12, 0.11, 1.15);
          playChord([783.99, 523.25, 659.25, 1046.5], 1.65, 3.30, 0.095, 1.25);
          playTimpani(65.41, 3.30, 0.36); // C2 final boom
          this.playNoise(1.45, 5200, 0.065, 'highpass'); // shimmering crash cymbal
          break;
        }
      }
    }
    events.length = 0;
  }
}
