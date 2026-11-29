import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { audioEngine } from '../lib/audioEngine';
import {
  DURATION_24H_MS,
  fireLaunchConfetti,
  formatCountdownParts,
} from '../lib/stageConfig';
import { DustLogoCanvas, type DustAnimationState } from './DustLogoCanvas';
import { NeuralNetworkCanvas, type NeuralAnimationState } from './NeuralNetworkCanvas';

interface LaunchSequenceViewProps {
  warpIntensityRef: React.MutableRefObject<number>;
  endTime: number | null;
  onComplete: () => void;
}

const TECH_LABELS: ReadonlyArray<{
  label: string;
  positionClass: string;
  accentClass: string;
}> = [
  { label: 'AI', positionClass: 'left-[18%] top-[27%]', accentClass: 'border-[#00f0ff]/45 text-[#00f0ff]' },
  { label: 'CODE', positionClass: 'right-[18%] top-[27%]', accentClass: 'border-[#a855f7]/45 text-[#d8b4fe]' },
  { label: 'CLOUD', positionClass: 'left-[14%] bottom-[30%]', accentClass: 'border-[#a855f7]/45 text-[#d8b4fe]' },
  { label: 'ENGINEERING', positionClass: 'right-[13%] bottom-[30%]', accentClass: 'border-[#00f0ff]/45 text-[#00f0ff]' },
  { label: 'CREATIVITY', positionClass: 'left-1/2 -translate-x-1/2 top-[19%]', accentClass: 'border-[#00f0ff]/45 text-white' },
];

/**
 * 28.8-Second 5-Act Synchronized Keynote Experience:
 * PROJECT AVISHAAR: NEURAL NETWORK ACTIVATION
 *
 * Act 1 (0.0s – 5.0s):  The Awakening
 * Act 2 (5.0s – 12.0s): The Connection
 * Act 3 (12.0s – 20.0s): The Convergence
 * Act 4 (20.0s – 27.0s): The Activation (Avishkaar 2026 Reveal)
 * Act 5 (27.0s – 28.8s): Countdown Reveal
 */
export function LaunchSequenceView({
  warpIntensityRef,
  endTime,
  onComplete,
}: LaunchSequenceViewProps) {
  const [revealClockText, setRevealClockText] = useState<string>('24:00:00');

  const act1TextRef = useRef<HTMLDivElement | null>(null);
  const act2TextRef = useRef<HTMLDivElement | null>(null);
  const act3TextRef = useRef<HTMLDivElement | null>(null);
  const techLabelRefs = useRef<Array<HTMLDivElement | null>>([]);

  const bloomVeilRef = useRef<HTMLDivElement | null>(null);
  const revealGroupRef = useRef<HTMLDivElement | null>(null);
  const revealLogoRef = useRef<HTMLDivElement | null>(null);
  const revealCrestRef = useRef<SVGSVGElement | null>(null);
  const revealTitleRef = useRef<HTMLHeadingElement | null>(null);
  const revealHaloRef = useRef<HTMLDivElement | null>(null);
  const revealLockRingRef = useRef<HTMLDivElement | null>(null);
  const act4Line1Ref = useRef<HTMLParagraphElement | null>(null);
  const act4Line2Ref = useRef<HTMLParagraphElement | null>(null);

  const timerSlamRef = useRef<HTMLDivElement | null>(null);
  const timerImpactRingRef = useRef<HTMLDivElement | null>(null);

  const neuralStateRef = useRef<NeuralAnimationState>({
    veilOpacity: 0.96,
    coreAlpha: 0,
    corePulse: 0,
    networkGrowth: 0,
    pulseActivity: 0,
    complexity: 0,
    convergence: 0,
    activationWave: 0,
    canvasOpacity: 1,
  });

  const dustStateRef = useRef<DustAnimationState>({
    progress: 0,
    opacity: 0,
    flash: 0,
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const endTimeRef = useRef(endTime);
  endTimeRef.current = endTime;

  useEffect(() => {
    let cancelConfetti: (() => void) | null = null;

    const warpProxy = { value: 0 };
    const dustProxy = { progress: 0, opacity: 0, flash: 0 };
    const neuralProxy: NeuralAnimationState = {
      veilOpacity: 0.96,
      coreAlpha: 0,
      corePulse: 0,
      networkGrowth: 0,
      pulseActivity: 0,
      complexity: 0,
      convergence: 0,
      activationWave: 0,
      canvasOpacity: 1,
    };

    const syncWarp = () => {
      warpIntensityRef.current = warpProxy.value;
    };

    const syncDust = () => {
      dustStateRef.current.progress = dustProxy.progress;
      dustStateRef.current.opacity = dustProxy.opacity;
      dustStateRef.current.flash = dustProxy.flash;
    };

    const syncNeural = () => {
      Object.assign(neuralStateRef.current, neuralProxy);
    };
    syncNeural();

    const updateLiveRevealClock = () => {
      const target = endTimeRef.current ?? Date.now() + DURATION_24H_MS;
      const parts = formatCountdownParts(Math.max(0, target - Date.now()));
      setRevealClockText(`${parts.hours}:${parts.minutes}:${parts.seconds}`);
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        warpIntensityRef.current = 0;
        dustStateRef.current = { progress: 0, opacity: 0, flash: 0 };
        onCompleteRef.current();
      },
    });

    if (prefersReducedMotion) {
      // Calm, accessible fade-through preserving all 5 story beats without motion intensity
      tl.call(() => {
        audioEngine.playNeuralAmbience(7.5);
        audioEngine.playHeartbeatPulse();
      }, undefined, 0);
      tl.set(neuralProxy, { veilOpacity: 0.85, coreAlpha: 1, networkGrowth: 0.4, onUpdate: syncNeural }, 0);
      tl.fromTo(act1TextRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.2);
      tl.to(act1TextRef.current, { opacity: 0, duration: 0.4 }, 1.6);

      tl.call(() => audioEngine.playNeuralConnections(1.8), undefined, 1.8);
      tl.fromTo(act2TextRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.9);
      tl.to(act2TextRef.current, { opacity: 0, duration: 0.4 }, 3.2);

      tl.fromTo(act3TextRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 3.4);
      tl.to(act3TextRef.current, { opacity: 0, duration: 0.4 }, 4.6);

      tl.call(() => {
        audioEngine.playActivationImpact();
        updateLiveRevealClock();
      }, undefined, 4.8);
      tl.set(revealGroupRef.current, { opacity: 1 }, 4.8);
      tl.to(revealLogoRef.current, { opacity: 1, duration: 0.6 }, 4.8);
      tl.to(act4Line1Ref.current, { opacity: 1, duration: 0.5 }, 5.0);
      tl.to(act4Line2Ref.current, { opacity: 1, duration: 0.5 }, 5.4);

      tl.call(() => audioEngine.playCountdownReveal(), undefined, 6.4);
      tl.to([revealLogoRef.current, act4Line1Ref.current, act4Line2Ref.current], { opacity: 0, duration: 0.4 }, 6.3);
      tl.to(neuralProxy, { canvasOpacity: 0, veilOpacity: 0, duration: 0.4, onUpdate: syncNeural }, 6.3);
      tl.fromTo(timerSlamRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 6.5);
      tl.to({}, { duration: 0.4 }, 7.1);

      return () => {
        tl.kill();
        audioEngine.stopAll();
        warpIntensityRef.current = 0;
        dustStateRef.current = { progress: 0, opacity: 0, flash: 0 };
      };
    }

    // =========================================================================
    // ACT 1 (0.0s – 5.0s): THE AWAKENING
    // =========================================================================
    tl.addLabel('awakening', 0);

    tl.call(() => {
      audioEngine.playNeuralAmbience(28.5);
    }, undefined, 0);

    tl.to(
      neuralProxy,
      { coreAlpha: 1, duration: 1.4, ease: 'power2.out', onUpdate: syncNeural },
      0.15
    );

    // Three calm heartbeat-like electronic pulses
    [0.6, 2.0, 3.4].forEach((beatAt) => {
      tl.call(() => audioEngine.playHeartbeatPulse(), undefined, beatAt);
      tl.fromTo(
        neuralProxy,
        { corePulse: 0 },
        { corePulse: 1, duration: 0.22, ease: 'power2.out', onUpdate: syncNeural },
        beatAt
      );
      tl.to(
        neuralProxy,
        { corePulse: 0, duration: 0.85, ease: 'power2.out', onUpdate: syncNeural },
        beatAt + 0.24
      );
    });

    tl.fromTo(
      act1TextRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' },
      1.2
    );
    tl.to(
      act1TextRef.current,
      { opacity: 0, y: -8, duration: 0.6, ease: 'power2.in' },
      4.4
    );

    // =========================================================================
    // ACT 2 (5.0s – 12.0s): THE CONNECTION
    // =========================================================================
    tl.addLabel('connection', 5.0);

    tl.call(() => {
      audioEngine.playNeuralConnections(7.0);
    }, undefined, 5.0);

    tl.to(
      neuralProxy,
      {
        veilOpacity: 0.35,
        networkGrowth: 0.58,
        pulseActivity: 0.68,
        duration: 6.5,
        ease: 'power2.inOut',
        onUpdate: syncNeural,
      },
      5.0
    );

    // Brief technology labels staggered cleanly around the network
    TECH_LABELS.forEach((_, idx) => {
      const el = techLabelRefs.current[idx];
      if (!el) return;
      tl.fromTo(
        el,
        { opacity: 0, scale: 0.9, y: 8 },
        { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'power2.out' },
        5.5 + idx * 0.72
      );
    });

    tl.fromTo(
      act2TextRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out' },
      6.0
    );
    tl.to(
      act2TextRef.current,
      { opacity: 0, y: -8, duration: 0.6, ease: 'power2.in' },
      11.3
    );

    // =========================================================================
    // ACT 3 (12.0s – 20.0s): THE CONVERGENCE
    // =========================================================================
    tl.addLabel('convergence', 12.0);

    tl.call(() => {
      audioEngine.playConvergenceBuild(8.0);
    }, undefined, 12.0);

    tl.to(
      neuralProxy,
      {
        networkGrowth: 1,
        complexity: 1,
        pulseActivity: 1,
        veilOpacity: 0.16,
        duration: 3.6,
        ease: 'power2.out',
        onUpdate: syncNeural,
      },
      12.0
    );

    tl.to(
      warpProxy,
      { value: 0.32, duration: 5.5, ease: 'power2.in', onUpdate: syncWarp },
      13.5
    );

    tl.fromTo(
      act3TextRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out' },
      12.6
    );

    // Pull streams inward toward center core
    tl.to(
      neuralProxy,
      {
        convergence: 1,
        duration: 5.4,
        ease: 'power2.in',
        onUpdate: syncNeural,
      },
      14.5
    );

    // Dissolve tech labels smoothly as energy streams converge
    techLabelRefs.current.forEach((el, idx) => {
      if (!el) return;
      tl.to(
        el,
        { opacity: 0, scale: 0.94, duration: 0.8, ease: 'power2.in' },
        15.8 + idx * 0.18
      );
    });

    tl.to(
      act3TextRef.current,
      { opacity: 0, y: -10, duration: 0.65, ease: 'power2.in' },
      19.25
    );

    // =========================================================================
    // ACT 4 (20.0s – 27.0s): THE ACTIVATION
    // =========================================================================
    tl.addLabel('activation', 20.0);

    tl.call(() => {
      audioEngine.playActivationImpact();
    }, undefined, 20.0);

    // Elegant expanding concentric energy wave
    tl.fromTo(
      neuralProxy,
      { activationWave: 0 },
      { activationWave: 1, duration: 2.0, ease: 'power3.out', onUpdate: syncNeural },
      20.0
    );

    // Controlled luminous bloom veil (never harsh flash)
    tl.fromTo(
      bloomVeilRef.current,
      { opacity: 0 },
      { opacity: 0.52, duration: 0.25, ease: 'power2.out' },
      19.95
    );
    tl.to(
      bloomVeilRef.current,
      { opacity: 0, duration: 1.2, ease: 'power2.out' },
      20.2
    );

    // Coalesce cosmic dust cleanly into AVISHKAAR 2026 identity
    tl.to(
      dustProxy,
      { opacity: 1, duration: 0.35, ease: 'power2.out', onUpdate: syncDust },
      19.3
    );
    tl.to(
      dustProxy,
      { progress: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: syncDust },
      19.1
    );
    tl.to(
      dustProxy,
      { flash: 1, duration: 0.18, ease: 'power2.out', onUpdate: syncDust },
      20.32
    );

    tl.set(revealGroupRef.current, { opacity: 1 }, 20.15);
    tl.to(
      revealLogoRef.current,
      { opacity: 1, duration: 0.55, ease: 'power2.out' },
      20.25
    );
    tl.to(
      dustProxy,
      { opacity: 0, flash: 0, duration: 0.55, ease: 'power2.out', onUpdate: syncDust },
      20.55
    );

    tl.call(() => {
      cancelConfetti = fireLaunchConfetti();
    }, undefined, 20.35);

    tl.fromTo(
      revealLockRingRef.current,
      { scale: 0.35, opacity: 0.85 },
      { scale: 3.1, opacity: 0, duration: 1.25, ease: 'power3.out' },
      20.2
    );
    tl.fromTo(
      revealHaloRef.current,
      { scale: 0.55, opacity: 0 },
      { scale: 1.18, opacity: 0.88, duration: 1.2, ease: 'power2.out' },
      20.2
    );

    tl.to(
      neuralProxy,
      { canvasOpacity: 0.32, veilOpacity: 0, duration: 1.4, ease: 'power2.out', onUpdate: syncNeural },
      20.4
    );

    // Reveal Act 4 keynote copy
    tl.fromTo(
      act4Line1Ref.current,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
      21.2
    );
    tl.fromTo(
      act4Line2Ref.current,
      { y: 14, opacity: 0, letterSpacing: '0.38em' },
      { y: 0, opacity: 1, letterSpacing: '0.28em', duration: 0.85, ease: 'power3.out' },
      22.8
    );

    // Subtle heroic hold until Act 5 transition
    tl.to(
      revealHaloRef.current,
      { scale: 1.26, opacity: 0.65, duration: 2.8, ease: 'sine.inOut' },
      23.6
    );

    // =========================================================================
    // ACT 5 (27.0s – 28.8s): COUNTDOWN REVEAL
    // =========================================================================
    tl.addLabel('countdownReveal', 27.0);

    tl.call(() => {
      updateLiveRevealClock();
    }, undefined, 26.85);

    tl.to(
      [act4Line1Ref.current, act4Line2Ref.current, revealHaloRef.current],
      { opacity: 0, y: -12, duration: 0.45, ease: 'power2.in' },
      26.85
    );
    tl.to(
      neuralProxy,
      { canvasOpacity: 0, duration: 0.6, ease: 'power2.out', onUpdate: syncNeural },
      26.85
    );
    tl.to(
      warpProxy,
      { value: 0, duration: 0.7, ease: 'power2.out', onUpdate: syncWarp },
      26.85
    );

    tl.to(
      revealLogoRef.current,
      { y: '-39vh', scale: 0.4, duration: 0.95, ease: 'power3.inOut' },
      26.95
    );

    tl.call(() => {
      audioEngine.playCountdownReveal();
    }, undefined, 27.3);

    tl.fromTo(
      timerSlamRef.current,
      { scale: 1.24, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.65, ease: 'expo.out' },
      27.3
    );
    tl.fromTo(
      timerImpactRingRef.current,
      { scale: 0.5, opacity: 0.75 },
      { scale: 2.5, opacity: 0, duration: 0.9, ease: 'power3.out' },
      27.32
    );

    // Smoothly fade out docked reveal logo right as CountdownView takes over at 28.8s
    tl.to({}, { duration: 0.85 }, 27.95);

    return () => {
      tl.kill();
      audioEngine.stopAll();
      if (cancelConfetti) {
        cancelConfetti();
      }
      warpIntensityRef.current = 0;
      dustStateRef.current = { progress: 0, opacity: 0, flash: 0 };
    };
  }, [warpIntensityRef]);

  return (
    <div className="relative z-20 h-screen w-screen overflow-hidden">
      {/* Neural Network Storytelling Canvas */}
      <NeuralNetworkCanvas neuralStateRef={neuralStateRef} />

      {/* Cosmic Swirl Dust Reformation Canvas (Act 4) */}
      <DustLogoCanvas
        dustStateRef={dustStateRef}
        crestRef={revealCrestRef}
        titleRef={revealTitleRef}
      />

      {/* Act 1 Story Copy */}
      <div
        ref={act1TextRef}
        className="pointer-events-none fixed inset-x-0 bottom-[18%] z-20 flex justify-center px-6 text-center opacity-0"
      >
        <p
          className="font-display text-lg sm:text-2xl md:text-3xl font-semibold tracking-[0.26em] text-slate-100 uppercase drop-shadow-[0_0_24px_rgba(0,240,255,0.45)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          EVERY INNOVATION BEGINS WITH AN IDEA.
        </p>
      </div>

      {/* Act 2 Brief Technology Labels */}
      {TECH_LABELS.map((item, idx) => (
        <div
          key={item.label}
          ref={(el) => {
            techLabelRefs.current[idx] = el;
          }}
          className={`pointer-events-none fixed z-20 rounded-full border bg-[#070b16]/80 px-3.5 py-1 font-mono text-[11px] sm:text-xs font-semibold tracking-[0.28em] backdrop-blur-sm shadow-[0_0_20px_rgba(0,240,255,0.18)] opacity-0 ${item.positionClass} ${item.accentClass}`}
        >
          {item.label}
        </div>
      ))}

      {/* Act 2 Story Copy */}
      <div
        ref={act2TextRef}
        className="pointer-events-none fixed inset-x-0 bottom-[16%] z-20 flex justify-center px-6 text-center opacity-0"
      >
        <p
          className="font-display text-lg sm:text-2xl md:text-3xl font-semibold tracking-[0.24em] text-white uppercase drop-shadow-[0_0_24px_rgba(0,240,255,0.5)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          IDEAS CONNECT.{' '}
          <span className="text-[#00f0ff]">POSSIBILITIES EXPAND.</span>
        </p>
      </div>

      {/* Act 3 Story Copy */}
      <div
        ref={act3TextRef}
        className="pointer-events-none fixed inset-x-0 bottom-[16%] z-20 flex justify-center px-6 text-center opacity-0"
      >
        <p
          className="font-display text-lg sm:text-2xl md:text-3xl font-semibold tracking-[0.24em] text-white uppercase drop-shadow-[0_0_28px_rgba(168,85,247,0.55)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          THOUSANDS OF POSSIBILITIES.{' '}
          <span className="text-[#00f0ff]">ONE SHARED VISION.</span>
        </p>
      </div>

      {/* Act 4 & Act 5: AVISHKAAR 2026 Identity Reveal & Keynote Copy */}
      <div
        ref={revealGroupRef}
        className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center opacity-0"
      >
        <div
          ref={revealHaloRef}
          className="absolute h-[min(65vw,520px)] w-[min(65vw,520px)] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.34)_0%,rgba(123,44,191,0.22)_46%,rgba(5,7,14,0)_74%)] blur-2xl will-change-transform"
        />

        <div
          ref={revealLockRingRef}
          className="pointer-events-none absolute h-60 w-60 rounded-full border-2 border-[#00f0ff] opacity-0 shadow-[0_0_45px_rgba(0,240,255,0.7)] will-change-transform"
        />

        <div
          ref={revealLogoRef}
          className="relative flex flex-col items-center opacity-0 will-change-transform"
        >
          <svg
            ref={revealCrestRef}
            viewBox="0 0 120 100"
            className="mb-4 h-16 w-20 sm:h-24 sm:w-28 drop-shadow-[0_0_24px_rgba(0,240,255,0.8)]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="avishkarCrestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00f0ff" />
                <stop offset="55%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#7b2cbf" />
              </linearGradient>
            </defs>
            <polygon
              points="60,6 112,92 84,92 60,48 36,92 8,92"
              stroke="url(#avishkarCrestGrad)"
              strokeWidth="4.5"
              fill="rgba(0, 240, 255, 0.12)"
            />
            <polygon
              points="60,26 84,68 36,68"
              stroke="#00f0ff"
              strokeWidth="2"
              strokeOpacity="0.8"
              fill="rgba(123, 44, 191, 0.28)"
            />
            <circle cx="60" cy="79" r="5.5" fill="#00f0ff" />
          </svg>

          <h1
            ref={revealTitleRef}
            className="font-display font-bold tracking-[0.18em] leading-none text-white drop-shadow-[0_0_42px_rgba(0,240,255,0.68)] whitespace-nowrap"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.35rem, 6.8vw, 6.8rem)',
            }}
          >
            AVISHKAAR{' '}
            <span className="bg-gradient-to-r from-[#00f0ff] via-white to-[#a855f7] bg-clip-text text-transparent">
              2026
            </span>
          </h1>
        </div>

        <div className="relative mt-7 flex flex-col items-center gap-2.5">
          <p
            ref={act4Line1Ref}
            className="font-mono text-xs sm:text-base md:text-lg font-semibold tracking-[0.26em] text-slate-100 uppercase opacity-0 drop-shadow-[0_0_16px_rgba(0,240,255,0.45)]"
          >
            INNOVATION IS NO LONGER AN IDEA.
          </p>
          <p
            ref={act4Line2Ref}
            className="font-display text-lg sm:text-2xl md:text-3xl font-bold tracking-[0.28em] text-[#00f0ff] uppercase opacity-0 drop-shadow-[0_0_24px_rgba(0,240,255,0.75)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            IT STARTS NOW.
          </p>
        </div>
      </div>

      {/* Act 5: Smooth Live Countdown Reveal */}
      <div
        ref={timerSlamRef}
        className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center opacity-0 will-change-transform"
      >
        <div
          ref={timerImpactRingRef}
          className="absolute h-64 w-64 rounded-full border-2 border-[#00f0ff] opacity-0 shadow-[0_0_40px_rgba(0,240,255,0.65)] will-change-transform"
        />
        <div
          className="font-mono tabular-clock font-extrabold leading-none tracking-[-0.03em] text-white"
          style={{
            fontSize: 'clamp(4.4rem, 15.5vw, 14.5rem)',
            textShadow: '0 0 42px rgba(0, 240, 255, 0.55), 0 0 90px rgba(0, 240, 255, 0.25)',
          }}
        >
          {revealClockText}
        </div>
        <p className="mt-4 font-mono text-xs sm:text-sm tracking-[0.34em] text-[#00f0ff]/90 uppercase">
          SYSTEM LIVE // 24-HOUR MARATHON
        </p>
      </div>

      {/* Controlled Soft Luminous Bloom Veil */}
      <div
        ref={bloomVeilRef}
        className="pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(circle,rgba(224,252,255,0.92)_0%,rgba(0,240,255,0.45)_55%,rgba(5,7,14,0)_100%)] opacity-0 will-change-opacity"
      />
    </div>
  );
}
