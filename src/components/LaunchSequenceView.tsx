import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { audioEngine } from '../lib/audioEngine';
import { fireLaunchConfetti } from '../lib/stageConfig';
import { DustLogoCanvas, type DustAnimationState } from './DustLogoCanvas';
import { ReactorCoreRings } from './ReactorCoreRings';

interface LaunchSequenceViewProps {
  warpIntensityRef: React.MutableRefObject<number>;
  onComplete: () => void;
}

/**
 * 14.8-Second Synchronized Keynote Inauguration Choreography (GSAP + Web Audio API + Canvas Dust + Confetti)
 * Act 1 (0.0s – 3.0s): Ignition & Buildup
 * Act 2 (3.0s – 6.0s): System Override, Glitch & Blinding Flash
 * Act 3A (6.0s – 8.3s): Cosmic Dust Swirl Reformation (logo stays hidden until dust coalesces!)
 * Act 3B (8.3s – 11.8s): Bass-Drop Lock + Glowing AVISHKAR 2026 Reveal + Staggered Confetti
 * Act 4 (11.8s – 14.8s): Dock Logo to Top Header + Slam 24:00:00 Clock
 */
export function LaunchSequenceView({ warpIntensityRef, onComplete }: LaunchSequenceViewProps) {
  const stageShakeRef = useRef<HTMLDivElement | null>(null);
  const coreContainerRef = useRef<HTMLDivElement | null>(null);
  const outerRingRef = useRef<SVGSVGElement | null>(null);
  const middleRingRef = useRef<SVGSVGElement | null>(null);
  const innerRingRef = useRef<SVGSVGElement | null>(null);
  const coreButtonRef = useRef<HTMLDivElement | null>(null);
  const shockwave1Ref = useRef<HTMLDivElement | null>(null);
  const shockwave2Ref = useRef<HTMLDivElement | null>(null);
  const overrideOverlayRef = useRef<HTMLDivElement | null>(null);
  const glitchBannerRef = useRef<HTMLDivElement | null>(null);
  const flashOverlayRef = useRef<HTMLDivElement | null>(null);

  const revealGroupRef = useRef<HTMLDivElement | null>(null);
  const revealLogoRef = useRef<HTMLDivElement | null>(null);
  const revealCrestRef = useRef<SVGSVGElement | null>(null);
  const revealTitleRef = useRef<HTMLHeadingElement | null>(null);
  const revealSubtitleRef = useRef<HTMLDivElement | null>(null);
  const revealHaloRef = useRef<HTMLDivElement | null>(null);
  const revealLockRingRef = useRef<HTMLDivElement | null>(null);

  const timerSlamRef = useRef<HTMLDivElement | null>(null);
  const timerImpactRingRef = useRef<HTMLDivElement | null>(null);

  const dustStateRef = useRef<DustAnimationState>({
    progress: 0,
    opacity: 0,
    flash: 0,
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let cancelConfetti: (() => void) | null = null;
    const warpProxy = { value: 0 };
    const dustProxy = { progress: 0, opacity: 0, flash: 0 };

    const updateWarp = () => {
      warpIntensityRef.current = warpProxy.value;
    };

    const syncDust = () => {
      dustStateRef.current.progress = dustProxy.progress;
      dustStateRef.current.opacity = dustProxy.opacity;
      dustStateRef.current.flash = dustProxy.flash;
    };

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        warpIntensityRef.current = 0;
        dustStateRef.current = { progress: 0, opacity: 0, flash: 0 };
        onCompleteRef.current();
      },
    });

    // =========================================================================
    // ACT 1 (0.0s – 3.0s): IGNITION & BUILDUP
    // =========================================================================
    tl.addLabel('ignition', 0);

    tl.call(() => {
      audioEngine.playPowerUpHum(3.15);
    }, undefined, 0);

    tl.to(
      coreButtonRef.current,
      {
        scale: 0,
        opacity: 0,
        duration: 0.55,
        ease: 'back.in(2.2)',
      },
      0
    );

    tl.fromTo(
      shockwave1Ref.current,
      { scale: 0.35, opacity: 0.95 },
      { scale: 3.4, opacity: 0, duration: 1.25, ease: 'power3.out' },
      0.06
    );

    tl.fromTo(
      shockwave2Ref.current,
      { scale: 0.25, opacity: 0.85 },
      { scale: 4.2, opacity: 0, duration: 1.5, ease: 'power2.out' },
      0.24
    );

    tl.to(outerRingRef.current, { rotation: 620, duration: 5.5, ease: 'power3.in' }, 0);
    tl.to(middleRingRef.current, { rotation: -940, duration: 5.5, ease: 'power3.in' }, 0);
    tl.to(innerRingRef.current, { rotation: 1440, duration: 5.5, ease: 'power3.in' }, 0);

    tl.to(
      coreContainerRef.current,
      { scale: 1.24, duration: 2.9, ease: 'power2.in' },
      0.1
    );

    tl.to(warpProxy, { value: 0.45, duration: 2.9, ease: 'power2.in', onUpdate: updateWarp }, 0.1);

    const shakeSteps = 26;
    for (let i = 0; i < shakeSteps; i++) {
      const progress = i / shakeSteps;
      const amp = 2 + progress * 14;
      const dx = (i % 2 === 0 ? 1 : -1) * (amp * (0.65 + (i % 3) * 0.18));
      const dy = (i % 3 === 0 ? 1 : -1) * (amp * 0.72);
      tl.to(
        stageShakeRef.current,
        { x: dx, y: dy, duration: 0.1, ease: 'none' },
        0.3 + i * 0.1
      );
    }

    // =========================================================================
    // ACT 2 (3.0s – 6.0s): SYSTEM OVERRIDE & GLITCH
    // =========================================================================
    tl.addLabel('override', 3.0);

    tl.call(() => {
      audioEngine.playGlitchStatic(2.95);
    }, undefined, 3.0);

    tl.to(warpProxy, { value: 1.0, duration: 0.5, ease: 'power2.out', onUpdate: updateWarp }, 3.0);
    tl.set(overrideOverlayRef.current, { opacity: 1 }, 3.0);

    const glitchTimings = [3.05, 3.35, 3.72, 4.05, 4.42, 4.82, 5.15, 5.42];
    glitchTimings.forEach((t, idx) => {
      const shiftX = (idx % 2 === 0 ? 1 : -1) * (12 + (idx % 3) * 8);
      const skew = (idx % 2 === 0 ? 1 : -1) * 4;
      tl.to(
        glitchBannerRef.current,
        {
          x: shiftX,
          skewX: skew,
          opacity: 1,
          duration: 0.08,
          ease: 'steps(1)',
        },
        t
      );
      tl.to(
        glitchBannerRef.current,
        {
          x: 0,
          skewX: 0,
          opacity: idx >= 5 ? 0.95 : 0.6,
          duration: 0.1,
          ease: 'steps(1)',
        },
        t + 0.09
      );
      tl.to(
        stageShakeRef.current,
        {
          x: (idx % 2 === 0 ? -1 : 1) * 16,
          y: (idx % 3 === 0 ? 1 : -1) * 11,
          duration: 0.07,
          ease: 'none',
        },
        t
      );
    });

    tl.to(
      coreContainerRef.current,
      {
        scale: 0.12,
        opacity: 0,
        duration: 0.45,
        ease: 'power4.in',
      },
      5.35
    );

    tl.set(stageShakeRef.current, { x: 0, y: 0 }, 5.85);

    tl.to(
      flashOverlayRef.current,
      {
        opacity: 1,
        duration: 0.32,
        ease: 'power3.in',
      },
      5.65
    );

    tl.set(overrideOverlayRef.current, { opacity: 0 }, 5.98);

    // =========================================================================
    // ACT 3A (6.0s – 8.3s): COSMIC DUST SWIRL REFORMATION
    // Logo stays hidden while scattered luminous dust spirals into the silhouette
    // =========================================================================
    tl.addLabel('dustSwirl', 6.0);

    tl.call(() => {
      audioEngine.playDustCoalesce(2.35);
    }, undefined, 6.0);

    // Calm radial streaks so the swirling dust nebula commands full attention
    tl.to(warpProxy, { value: 0.06, duration: 1.0, ease: 'power3.out', onUpdate: updateWarp }, 6.0);

    // Clear blinding flash to reveal the swirling cosmic dust field (NOT the logo yet)
    tl.to(
      flashOverlayRef.current,
      {
        opacity: 0,
        duration: 0.72,
        ease: 'power2.out',
      },
      6.02
    );

    // Fade dust particle canvas in and swirl particles inward into exact logo silhouette
    tl.to(
      dustProxy,
      {
        opacity: 1,
        duration: 0.38,
        ease: 'power2.out',
        onUpdate: syncDust,
      },
      6.02
    );

    tl.to(
      dustProxy,
      {
        progress: 1,
        duration: 2.3,
        ease: 'power2.inOut',
        onUpdate: syncDust,
      },
      6.0
    );

    // =========================================================================
    // ACT 3B (8.3s – 11.8s): BASS-DROP LOCK + GRAND REVEAL + CONFETTI
    // =========================================================================
    tl.addLabel('revealLock', 8.3);

    tl.call(() => {
      audioEngine.playBassDrop();
      cancelConfetti = fireLaunchConfetti();
    }, undefined, 8.3);

    // Crystallization brightness flash on dust right at lock-in
    tl.to(
      dustProxy,
      {
        flash: 1,
        duration: 0.14,
        ease: 'power2.out',
        onUpdate: syncDust,
      },
      8.26
    );

    // Seamless cross-fade: crisp vector AVISHKAR 2026 logo emerges cleanly over locked dust (exact 1:1 scale)
    tl.set(revealGroupRef.current, { opacity: 1 }, 8.28);
    tl.to(
      revealLogoRef.current,
      { opacity: 1, duration: 0.32, ease: 'power2.out' },
      8.3
    );

    // Dissolve particle canvas smoothly once crisp vector logo has taken over
    tl.to(
      dustProxy,
      {
        opacity: 0,
        flash: 0,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: syncDust,
      },
      8.44
    );

    // Impact shockwave ring & subtle stage punch on bass-drop lock
    tl.fromTo(
      revealLockRingRef.current,
      { scale: 0.35, opacity: 0.9 },
      { scale: 3.1, opacity: 0, duration: 1.1, ease: 'power3.out' },
      8.3
    );
    tl.to(stageShakeRef.current, { y: 5, duration: 0.05, ease: 'power2.out' }, 8.3);
    tl.to(stageShakeRef.current, { y: 0, duration: 0.25, ease: 'elastic.out(1, 0.5)' }, 8.35);

    // Ambient halo blooms behind the locked vector emblem
    tl.fromTo(
      revealHaloRef.current,
      { scale: 0.55, opacity: 0 },
      { scale: 1.18, opacity: 0.9, duration: 1.1, ease: 'power2.out' },
      8.3
    );

    // Subtitle reveal: INNOVATION UNLEASHED // 24 HOURS BEGINS NOW
    tl.fromTo(
      revealSubtitleRef.current,
      { y: 24, opacity: 0, letterSpacing: '0.44em' },
      { y: 0, opacity: 1, letterSpacing: '0.26em', duration: 0.95, ease: 'power3.out' },
      8.68
    );

    // Subtle heroic hold until 11.8s
    tl.to(revealHaloRef.current, { scale: 1.28, opacity: 0.65, duration: 2.3, ease: 'sine.inOut' }, 9.4);

    // =========================================================================
    // ACT 4 (11.8s – 14.8s): DOCK LOGO TO TOP HEADER & SLAM 24:00:00 CLOCK
    // =========================================================================
    tl.addLabel('dock', 11.8);

    tl.to(
      [revealSubtitleRef.current, revealHaloRef.current],
      {
        opacity: 0,
        y: -14,
        duration: 0.46,
        ease: 'power2.in',
      },
      11.8
    );

    tl.to(
      revealLogoRef.current,
      {
        y: '-40vh',
        scale: 0.38,
        duration: 1.1,
        ease: 'power3.inOut',
      },
      11.96
    );

    tl.to(warpProxy, { value: 0, duration: 0.85, ease: 'power2.out', onUpdate: updateWarp }, 12.1);

    tl.call(() => {
      audioEngine.playTimerSlam();
    }, undefined, 13.0);

    tl.fromTo(
      timerSlamRef.current,
      { scale: 1.65, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.58, ease: 'expo.out' },
      13.0
    );

    tl.fromTo(
      timerImpactRingRef.current,
      { scale: 0.5, opacity: 0.9 },
      { scale: 2.8, opacity: 0, duration: 0.95, ease: 'power3.out' },
      13.02
    );

    tl.to(stageShakeRef.current, { y: 6, duration: 0.06, ease: 'power2.out' }, 13.02);
    tl.to(stageShakeRef.current, { y: 0, duration: 0.25, ease: 'elastic.out(1, 0.5)' }, 13.08);

    // Hold cleanly at 24:00:00 until 14.8s handoff into live COUNTDOWN
    tl.to({}, { duration: 1.0 }, 13.8);

    return () => {
      tl.kill();
      if (cancelConfetti) {
        cancelConfetti();
      }
      warpIntensityRef.current = 0;
      dustStateRef.current = { progress: 0, opacity: 0, flash: 0 };
    };
  }, [warpIntensityRef]);

  return (
    <div className="relative z-10 h-screen w-screen overflow-hidden">
      {/* Dedicated Cosmic Swirl Dust Reformation Canvas */}
      <DustLogoCanvas
        dustStateRef={dustStateRef}
        crestRef={revealCrestRef}
        titleRef={revealTitleRef}
      />

      {/* GPU-accelerated Shake Wrapper */}
      <div
        ref={stageShakeRef}
        className="relative flex h-full w-full items-center justify-center will-change-transform"
      >
        {/* ACT 1: Reactor Energy Core + Collapsing Button + Dual Shockwaves */}
        <div
          ref={coreContainerRef}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          <ReactorCoreRings
            idleAnimations={false}
            outerRingRef={outerRingRef}
            middleRingRef={middleRingRef}
            innerRingRef={innerRingRef}
          />

          <div
            ref={coreButtonRef}
            className="absolute flex flex-col items-center justify-center h-44 w-44 sm:h-48 sm:w-48 rounded-full border-2 border-[#00f0ff] bg-[radial-gradient(circle_at_50%_35%,rgba(0,240,255,0.4),rgba(12,18,38,0.95)_70%)] shadow-[0_0_65px_rgba(0,240,255,0.75)] will-change-transform"
          >
            <span
              className="font-display text-xl sm:text-2xl font-bold tracking-[0.22em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              IGNITING
            </span>
          </div>

          <div
            ref={shockwave1Ref}
            className="pointer-events-none absolute h-52 w-52 rounded-full border-4 border-[#00f0ff] opacity-0 shadow-[0_0_50px_#00f0ff] will-change-transform"
          />
          <div
            ref={shockwave2Ref}
            className="pointer-events-none absolute h-52 w-52 rounded-full border-2 border-[#7b2cbf] opacity-0 shadow-[0_0_50px_#7b2cbf] will-change-transform"
          />
        </div>

        {/* ACT 2: RGB-Split Cyber-Glitch Override Overlay */}
        <div
          ref={overrideOverlayRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-0 glitch-active"
        >
          <div
            ref={glitchBannerRef}
            className="relative flex flex-col items-center text-center will-change-transform"
          >
            <div className="relative">
              <span
                aria-hidden="true"
                className="glitch-layer-r pointer-events-none absolute inset-0 font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.26em] text-[#ff2a55] mix-blend-screen"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                SYSTEM OVERRIDE
              </span>
              <span
                aria-hidden="true"
                className="glitch-layer-b pointer-events-none absolute inset-0 font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.26em] text-[#00f0ff] mix-blend-screen"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                SYSTEM OVERRIDE
              </span>
              <span
                className="relative font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.26em] text-white drop-shadow-[0_0_24px_rgba(0,240,255,0.85)]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                SYSTEM OVERRIDE
              </span>
            </div>

            <p className="mt-4 font-mono text-xs sm:text-base tracking-[0.36em] text-[#00f0ff]">
              CORE IGNITION AT 100% // DEPLOYING STAGE CLOCK
            </p>
          </div>
        </div>

        {/* ACT 3B & ACT 4: Reformed AVISHKAR 2026 Vector Crest + Typography -> Docks to Top Header */}
        <div
          ref={revealGroupRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-0 px-6 text-center"
        >
          {/* Radiant Halo Behind Reveal */}
          <div
            ref={revealHaloRef}
            className="absolute h-[min(65vw,520px)] w-[min(65vw,520px)] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.34)_0%,rgba(123,44,191,0.22)_46%,rgba(5,7,14,0)_74%)] blur-2xl will-change-transform"
          />

          {/* Bass-Drop Lock Shockwave Ring */}
          <div
            ref={revealLockRingRef}
            className="pointer-events-none absolute h-60 w-60 rounded-full border-2 border-[#00f0ff] opacity-0 shadow-[0_0_45px_rgba(0,240,255,0.7)] will-change-transform"
          />

          {/* Official Glowing AVISHKAR 2026 Emblem + Wordmark (Measured by DustLogoCanvas) */}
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
              className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] font-bold tracking-[0.18em] leading-none text-white drop-shadow-[0_0_42px_rgba(0,240,255,0.68)] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              AVISHKAAR{' '}
              <span className="bg-gradient-to-r from-[#00f0ff] via-white to-[#a855f7] bg-clip-text text-transparent">
                2026
              </span>
            </h1>
          </div>

          {/* Subtitle Reveal */}
          <div
            ref={revealSubtitleRef}
            className="relative mt-6 flex flex-col items-center gap-3 opacity-0 will-change-transform"
          >
            <div className="h-[1px] w-48 sm:w-80 bg-gradient-to-r from-transparent via-[#00f0ff] to-transparent" />
            <p className="font-mono text-xs sm:text-lg md:text-xl font-semibold tracking-[0.26em] text-slate-100 drop-shadow-[0_0_16px_rgba(0,240,255,0.55)]">
              INNOVATION UNLEASHED // 24 HOURS BEGINS NOW
            </p>
          </div>
        </div>

        {/* ACT 4: Massive 24:00:00 Clock Slam */}
        <div
          ref={timerSlamRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-0 will-change-transform"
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
            24:00:00
          </div>
          <p className="mt-4 font-mono text-xs sm:text-sm tracking-[0.34em] text-[#00f0ff]/90 uppercase">
            SYSTEM LIVE // 24-HOUR MARATHON
          </p>
        </div>
      </div>

      {/* Blinding White-Cyan Flash Transition Veil */}
      <div
        ref={flashOverlayRef}
        className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle,#ffffff_0%,#b8fbff_55%,#00f0ff_100%)] opacity-0 will-change-opacity"
      />
    </div>
  );
}
