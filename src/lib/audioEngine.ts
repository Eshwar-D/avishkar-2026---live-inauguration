/**
 * Procedural Web Audio API synthesizer for AVISHKAR 2026.
 * 100% offline — zero external audio file dependencies.
 */

class StageAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private activeNodes: Set<AudioScheduledSourceNode> = new Set();
  private activeTimers: Set<number> = new Set();
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.82, this.ctx.currentTime);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.006, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.82, now, 0.02);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private trackSource(node: AudioScheduledSourceNode): void {
    this.activeNodes.add(node);
    node.onended = () => {
      this.activeNodes.delete(node);
    };
  }

  /**
   * Stops all running Web Audio oscillators, buffers, and scheduled cues.
   * Invoked on Shift + R reset so rehearsals abort cleanly.
   */
  public stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers.clear();

    this.activeNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes.clear();
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Act 1 (0s - 3s): Sci-fi reactor turbine power-up hum rising in pitch and harmonic intensity.
   */
  public playPowerUpHum(durationSec = 3.1): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const end = now + durationSec;

    // Primary turbine sawtooth through resonant sweeping lowpass
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(52, now);
    osc1.frequency.exponentialRampToValueAtTime(340, end);

    // Detuned harmonic fifth for cinematic richness
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(78, now);
    osc2.frequency.exponentialRampToValueAtTime(510, end);

    // Sub-bass foundation pulse
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(36, now);
    subOsc.frequency.exponentialRampToValueAtTime(110, end);

    // LFO tremolo accelerating with spin speed
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4, now);
    lfo.frequency.exponentialRampToValueAtTime(22, end);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.14, now);
    lfo.connect(lfoGain);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(6.5, now);
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(3400, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.45, now + 0.5);
    env.gain.linearRampToValueAtTime(0.62, end - 0.15);
    env.gain.exponentialRampToValueAtTime(0.001, end + 0.08);

    lfoGain.connect(env.gain);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    subOsc.connect(env);
    env.connect(this.masterGain);

    // Initial ignition shockwave thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(32, now + 0.35);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.65, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    thump.connect(thumpGain);
    thumpGain.connect(this.masterGain);

    [osc1, osc2, subOsc, lfo, thump].forEach((node) => this.trackSource(node));

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    lfo.start(now);
    thump.start(now);

    osc1.stop(end + 0.1);
    osc2.stop(end + 0.1);
    subOsc.stop(end + 0.1);
    lfo.stop(end + 0.1);
    thump.stop(now + 0.4);
  }

  /**
   * Act 2 (3s - 6s): Cyber-glitch static bursts, data-stream digital chirps, and blinding flash riser.
   */
  public playGlitchStatic(durationSec = 2.95): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const end = now + durationSec;

    // Bandpass noise bursts chopped into glitch pulses
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.createNoiseBuffer(ctx, durationSec);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(2.4, now);
    bandpass.frequency.setValueAtTime(900, now);
    bandpass.frequency.exponentialRampToValueAtTime(5200, end);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);

    // Staggered glitch stutter envelope
    const glitchSteps = [
      { t: 0.0, v: 0.34 },
      { t: 0.18, v: 0.04 },
      { t: 0.28, v: 0.42 },
      { t: 0.45, v: 0.06 },
      { t: 0.62, v: 0.38 },
      { t: 0.85, v: 0.05 },
      { t: 1.05, v: 0.48 },
      { t: 1.35, v: 0.12 },
      { t: 1.65, v: 0.52 },
      { t: 2.1, v: 0.62 },
      { t: 2.68, v: 0.78 },
      { t: durationSec, v: 0.001 },
    ];
    for (const step of glitchSteps) {
      if (step.t <= durationSec) {
        noiseGain.gain.linearRampToValueAtTime(step.v, now + step.t);
      }
    }

    noiseSource.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    this.trackSource(noiseSource);
    noiseSource.start(now);
    noiseSource.stop(end + 0.05);

    // High-tech digital override chirps
    const chirpOffsets = [0.05, 0.25, 0.48, 0.72, 0.96, 1.18, 1.42, 1.68, 1.92, 2.15, 2.38];
    chirpOffsets.forEach((offset, idx) => {
      if (offset >= durationSec - 0.15) return;
      const chirp = ctx.createOscillator();
      chirp.type = idx % 2 === 0 ? 'square' : 'sawtooth';
      const baseFreq = 420 + ((idx * 317) % 1400);
      chirp.frequency.setValueAtTime(baseFreq, now + offset);
      chirp.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + offset + 0.09);

      const chirpGain = ctx.createGain();
      chirpGain.gain.setValueAtTime(0.14, now + offset);
      chirpGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

      chirp.connect(chirpGain);
      chirpGain.connect(this.masterGain!);
      this.trackSource(chirp);
      chirp.start(now + offset);
      chirp.stop(now + offset + 0.12);
    });

    // High tension riser into the white-cyan flash
    const riser = ctx.createOscillator();
    riser.type = 'sawtooth';
    riser.frequency.setValueAtTime(220, now + 1.4);
    riser.frequency.exponentialRampToValueAtTime(1760, end);

    const riserFilter = ctx.createBiquadFilter();
    riserFilter.type = 'highpass';
    riserFilter.frequency.setValueAtTime(400, now + 1.4);

    const riserGain = ctx.createGain();
    riserGain.gain.setValueAtTime(0.001, now + 1.4);
    riserGain.gain.exponentialRampToValueAtTime(0.32, end - 0.05);
    riserGain.gain.exponentialRampToValueAtTime(0.001, end + 0.05);

    riser.connect(riserFilter);
    riserFilter.connect(riserGain);
    riserGain.connect(this.masterGain);
    this.trackSource(riser);
    riser.start(now + 1.4);
    riser.stop(end + 0.06);
  }

  /**
   * Act 3A (6.0s - 8.3s): Cosmic dust swirl shimmering magnetic-pull sweep leading into the bass drop.
   */
  public playDustCoalesce(durationSec = 2.35): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const end = now + durationSec;

    // Airy swirling stellar dust noise sweep
    const dustNoise = ctx.createBufferSource();
    dustNoise.buffer = this.createNoiseBuffer(ctx, durationSec + 0.1);

    const dustFilter = ctx.createBiquadFilter();
    dustFilter.type = 'bandpass';
    dustFilter.Q.setValueAtTime(3.2, now);
    dustFilter.frequency.setValueAtTime(520, now);
    dustFilter.frequency.exponentialRampToValueAtTime(3900, end);

    const dustGain = ctx.createGain();
    dustGain.gain.setValueAtTime(0.001, now);
    dustGain.gain.exponentialRampToValueAtTime(0.26, now + 0.7);
    dustGain.gain.linearRampToValueAtTime(0.36, end - 0.12);
    dustGain.gain.exponentialRampToValueAtTime(0.001, end + 0.04);

    dustNoise.connect(dustFilter);
    dustFilter.connect(dustGain);
    dustGain.connect(this.masterGain);
    this.trackSource(dustNoise);
    dustNoise.start(now);
    dustNoise.stop(end + 0.06);

    // Rising crystalline harmonic shimmer cluster converging toward the bass drop
    const shimmerFreqs = [293.66, 440.0, 587.33, 880.0, 1174.66];
    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = 'lowpass';
    shimmerFilter.Q.setValueAtTime(4.5, now);
    shimmerFilter.frequency.setValueAtTime(420, now);
    shimmerFilter.frequency.exponentialRampToValueAtTime(5600, end);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.001, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.18, now + 0.9);
    shimmerGain.gain.linearRampToValueAtTime(0.28, end - 0.08);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, end + 0.03);

    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(this.masterGain);

    shimmerFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      // Gently bend upward into harmonic alignment as dust locks
      osc.frequency.setValueAtTime(freq * 0.86, now);
      osc.frequency.exponentialRampToValueAtTime(freq, end);
      osc.detune.setValueAtTime((idx - 2) * 9, now);
      osc.connect(shimmerFilter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(end + 0.05);
    });
  }

  /**
   * Act 3B (8.3s): Massive cinematic keynote bass drop + harmonic shimmer chord on AVISHKAR 2026 lock-in.
   */
  public playBassDrop(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Deep sub-bass impact sweep (115Hz -> 30Hz)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(31, now + 1.45);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.exponentialRampToValueAtTime(0.5, now + 0.7);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    this.trackSource(sub);
    sub.start(now);
    sub.stop(now + 3.3);

    // Punch transient crunch
    const punchNoise = ctx.createBufferSource();
    punchNoise.buffer = this.createNoiseBuffer(ctx, 0.35);
    const punchFilter = ctx.createBiquadFilter();
    punchFilter.type = 'lowpass';
    punchFilter.frequency.setValueAtTime(1400, now);
    punchFilter.frequency.exponentialRampToValueAtTime(120, now + 0.32);

    const punchGain = ctx.createGain();
    punchGain.gain.setValueAtTime(0.6, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    punchNoise.connect(punchFilter);
    punchFilter.connect(punchGain);
    punchGain.connect(this.masterGain);
    this.trackSource(punchNoise);
    punchNoise.start(now);
    punchNoise.stop(now + 0.35);

    // Wide cinematic synth brass/pad chord (D minor / power fifth shimmer)
    const chordFreqs = [146.83, 220.0, 293.66, 440.0, 587.33];
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(3200, now);
    padFilter.frequency.exponentialRampToValueAtTime(650, now + 4.2);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.001, now);
    padGain.gain.linearRampToValueAtTime(0.24, now + 0.14);
    padGain.gain.exponentialRampToValueAtTime(0.001, now + 4.5);

    padFilter.connect(padGain);
    padGain.connect(this.masterGain);

    chordFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 7, now);
      osc.connect(padFilter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(now + 4.6);
    });
  }

  /**
   * Act 4 (12.2s): Heavy mechanical slam when 24:00:00 locks into center stage.
   */
  public playTimerSlam(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    const impact = ctx.createOscillator();
    impact.type = 'sine';
    impact.frequency.setValueAtTime(160, now);
    impact.frequency.exponentialRampToValueAtTime(38, now + 0.45);

    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.75, now);
    impactGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    impact.connect(impactGain);
    impactGain.connect(this.masterGain);
    this.trackSource(impact);
    impact.start(now);
    impact.stop(now + 0.6);

    // Metallic high confirmation ping
    const ping = ctx.createOscillator();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(880, now);
    ping.frequency.exponentialRampToValueAtTime(1320, now + 0.12);

    const pingGain = ctx.createGain();
    pingGain.gain.setValueAtTime(0.22, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    ping.connect(pingGain);
    pingGain.connect(this.masterGain);
    this.trackSource(ping);
    ping.start(now);
    ping.stop(now + 0.42);
  }

  /**
   * Act 1-5 Bed (0s - 28s): Smooth atmospheric D-drone ambience with gentle fade-in (no abrupt start).
   */
  public playNeuralAmbience(durationSec = 28): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const end = now + durationSec;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(1.4, now);
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.linearRampToValueAtTime(620, now + durationSec * 0.68);
    filter.frequency.linearRampToValueAtTime(320, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 2.5);
    env.gain.setValueAtTime(0.15, now + Math.max(3, durationSec - 3.2));
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    filter.connect(env);
    env.connect(this.masterGain);

    const droneFreqs = [73.42, 110.0, 146.83]; // D2, A2, D3
    droneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1) * 5, now);
      osc.connect(filter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(end + 0.05);
    });
  }

  /**
   * Act 1 (0s - 5s): Subtle double-beat electronic heartbeat pulse for the awakening node.
   */
  public playHeartbeatPulse(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const scheduleBeat = (offset: number, peakGain: number) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(62, t);
      osc.frequency.exponentialRampToValueAtTime(44, t + 0.22);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      this.trackSource(osc);
      osc.start(t);
      osc.stop(t + 0.3);
    };

    scheduleBeat(0, 0.22);
    scheduleBeat(0.24, 0.14);

    // Subtle crystalline overtone shimmer on the primary beat
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(293.66, now); // D4
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.linearRampToValueAtTime(0.045, now + 0.04);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.masterGain);
    this.trackSource(shimmer);
    shimmer.start(now);
    shimmer.stop(now + 0.48);
  }

  /**
   * Act 2 (5s - 12s): Gentle crystalline pentatonic digital connection pings.
   */
  public playNeuralConnections(durationSec = 7.0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    // D minor pentatonic / suspended notes: D4, F4, A4, C5, D5, E5, A5
    const notes = [293.66, 349.23, 440.0, 523.25, 587.33, 659.25, 880.0];
    const offsets = [0.15, 0.65, 1.15, 1.75, 2.25, 2.85, 3.4, 4.0, 4.55, 5.15, 5.75, 6.25];

    offsets.forEach((offset, idx) => {
      if (offset >= durationSec) return;
      const t = now + offset;
      const freq = notes[idx % notes.length];

      const osc = ctx.createOscillator();
      osc.type = idx % 3 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      this.trackSource(osc);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  /**
   * Act 3 (12s - 20s): Gradually rising synth harmonic layers and deeper bass swelling into activation.
   */
  public playConvergenceBuild(durationSec = 8.0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const end = now + durationSec;

    // Deepening warm sub-bass swell (55Hz -> 73.42Hz)
    const bass = ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(55.0, now);
    bass.frequency.exponentialRampToValueAtTime(73.42, end - 0.2);

    const bassGain = ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.18, now + 2.2);
    bassGain.gain.linearRampToValueAtTime(0.32, end - 0.15);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.08);

    bass.connect(bassGain);
    bassGain.connect(this.masterGain);
    this.trackSource(bass);
    bass.start(now);
    bass.stop(end + 0.1);

    // Rising filtered chord shimmer (D3, A3, D4, E4, A4)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.Q.setValueAtTime(2.0, now);
    padFilter.frequency.setValueAtTime(320, now);
    padFilter.frequency.exponentialRampToValueAtTime(2400, end);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.12, now + 2.5);
    padGain.gain.linearRampToValueAtTime(0.24, end - 0.15);
    padGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.08);

    padFilter.connect(padGain);
    padGain.connect(this.masterGain);

    const chord = [146.83, 220.0, 293.66, 329.63, 440.0];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 6, now);
      osc.connect(padFilter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(end + 0.1);
    });
  }

  /**
   * Act 4 (20s): Powerful, clean, peak-controlled cinematic activation impact + warm Dadd9 sustain.
   */
  public playActivationImpact(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Clean deep sub drop (98Hz -> 34Hz) with smooth 12ms attack
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(98, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 1.4);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.55, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.22, now + 1.1);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    this.trackSource(sub);
    sub.start(now);
    sub.stop(now + 3.5);

    // Wide warm Dadd9 keynote harmonic chord (D3, A3, D4, E4, F#4, A4)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(2800, now);
    padFilter.frequency.exponentialRampToValueAtTime(750, now + 5.5);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.22, now + 0.12);
    padGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.8);

    padFilter.connect(padGain);
    padGain.connect(this.masterGain);

    const freqs = [146.83, 220.0, 293.66, 329.63, 369.99, 440.0];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2.5) * 5, now);
      osc.connect(padFilter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(now + 5.9);
    });
  }

  /**
   * Act 5 (27s): Controlled, clean finishing confirmation cue as the live countdown locks in.
   */
  public playCountdownReveal(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Soft low lock pulse
    const lockOsc = ctx.createOscillator();
    lockOsc.type = 'sine';
    lockOsc.frequency.setValueAtTime(110, now);
    lockOsc.frequency.exponentialRampToValueAtTime(55, now + 0.45);

    const lockGain = ctx.createGain();
    lockGain.gain.setValueAtTime(0.0001, now);
    lockGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
    lockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    lockOsc.connect(lockGain);
    lockGain.connect(this.masterGain);
    this.trackSource(lockOsc);
    lockOsc.start(now);
    lockOsc.stop(now + 0.7);

    // Warm two-note harmonic confirmation chime (D5 -> A5)
    [587.33, 880.0].forEach((freq, idx) => {
      const t = now + idx * 0.11;
      const chime = ctx.createOscillator();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(freq, t);

      const chimeGain = ctx.createGain();
      chimeGain.gain.setValueAtTime(0.0001, t);
      chimeGain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

      chime.connect(chimeGain);
      chimeGain.connect(this.masterGain!);
      this.trackSource(chime);
      chime.start(t);
      chime.stop(t + 0.9);
    });
  }

  /**
   * Final 60 seconds: Subtle crisp precision clock tick (double emphasis in final 10s).
   */
  public playTick(urgent = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 1280 : 920, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 640 : 480, now + 0.045);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(urgent ? 0.24 : 0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);
    this.trackSource(osc);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /**
   * Zero-hour (00:00:00) completion: Triumphant synthesized keynote finish horn & harmonic chord.
   */
  public playFinishHorn(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Deep resonant brassy horn stack (C major 9 fanfare)
    const freqs = [130.81, 196.0, 261.63, 329.63, 392.0, 523.25];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(2.5, now);
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(3600, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 3.6);

    const hornGain = ctx.createGain();
    hornGain.gain.setValueAtTime(0.001, now);
    hornGain.gain.linearRampToValueAtTime(0.32, now + 0.16);
    hornGain.gain.setValueAtTime(0.3, now + 1.8);
    hornGain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);

    filter.connect(hornGain);
    hornGain.connect(this.masterGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 2.5) * 6, now);
      osc.connect(filter);
      this.trackSource(osc);
      osc.start(now);
      osc.stop(now + 3.9);
    });

    // Sub impact at 00:00:00
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 1.1);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.85, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

    boom.connect(boomGain);
    boomGain.connect(this.masterGain);
    this.trackSource(boom);
    boom.start(now);
    boom.stop(now + 1.7);
  }
}

export const audioEngine = new StageAudioEngine();
