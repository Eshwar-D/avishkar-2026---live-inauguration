import { forwardRef } from 'react';

interface ReactorCoreRingsProps {
  idleAnimations?: boolean;
  outerRingRef?: React.Ref<SVGSVGElement>;
  middleRingRef?: React.Ref<SVGSVGElement>;
  innerRingRef?: React.Ref<SVGSVGElement>;
}

/**
 * Multi-ringed precision SVG Reactor Energy Core shared between STANDBY and LAUNCHING
 * for a zero-jump theatrical handoff.
 */
export const ReactorCoreRings = forwardRef<HTMLDivElement, ReactorCoreRingsProps>(
  function ReactorCoreRings({ idleAnimations = true, outerRingRef, middleRingRef, innerRingRef }, ref) {
    return (
      <div
        ref={ref}
        className="relative flex items-center justify-center w-[min(74vw,430px)] h-[min(74vw,430px)] pointer-events-none select-none"
      >
        {/* Soft radial reactor aura */}
        <div
          className={`absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(88,166,255,0.22)_0%,rgba(188,140,255,0.16)_46%,rgba(13,17,23,0)_74%)] blur-xl ${
            idleAnimations ? 'animate-core-breathe' : ''
          }`}
        />

        {/* Ring 1: Outer Calibration Arc & Tick Marks */}
        <svg
          ref={outerRingRef}
          viewBox="0 0 420 420"
          className={`absolute inset-0 w-full h-full ${idleAnimations ? 'animate-core-cw-slow' : ''}`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coreOuterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#58a6ff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#bc8cff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#58a6ff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <circle
            cx="210"
            cy="210"
            r="200"
            fill="none"
            stroke="url(#coreOuterGrad)"
            strokeWidth="1.5"
            strokeDasharray="64 20 12 20"
          />
          <circle
            cx="210"
            cy="210"
            r="190"
            fill="none"
            stroke="rgba(88, 166, 255, 0.22)"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          {/* Four cardinal precision notches */}
          <path d="M210 4 L210 18 M210 402 L210 416 M4 210 L18 210 M402 210 L416 210" stroke="#58a6ff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        {/* Ring 2: Counter-Rotating Reactor Containment Segments */}
        <svg
          ref={middleRingRef}
          viewBox="0 0 420 420"
          className={`absolute inset-0 w-full h-full ${idleAnimations ? 'animate-core-ccw-med' : ''}`}
          aria-hidden="true"
        >
          <circle
            cx="210"
            cy="210"
            r="164"
            fill="none"
            stroke="#bc8cff"
            strokeWidth="4"
            strokeOpacity="0.65"
            strokeDasharray="78 52 30 52"
            strokeLinecap="round"
          />
          <circle
            cx="210"
            cy="210"
            r="152"
            fill="none"
            stroke="#58a6ff"
            strokeWidth="1.5"
            strokeOpacity="0.55"
            strokeDasharray="110 24"
          />
          {/* 12 Precision radial energy nodes */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 210 + Math.cos(angle) * 157;
            const y1 = 210 + Math.sin(angle) * 157;
            const x2 = 210 + Math.cos(angle) * 171;
            const y2 = 210 + Math.sin(angle) * 171;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 3 === 0 ? '#58a6ff' : 'rgba(248,250,252,0.35)'}
                strokeWidth={i % 3 === 0 ? 2 : 1}
              />
            );
          })}
        </svg>

        {/* Ring 3: Inner High-Speed Plasma Turbine Ring */}
        <svg
          ref={innerRingRef}
          viewBox="0 0 420 420"
          className={`absolute inset-0 w-full h-full ${idleAnimations ? 'animate-core-cw-fast' : ''}`}
          aria-hidden="true"
        >
          <circle
            cx="210"
            cy="210"
            r="128"
            fill="none"
            stroke="#58a6ff"
            strokeWidth="2.5"
            strokeOpacity="0.88"
            strokeDasharray="46 18 8 18"
            strokeLinecap="round"
          />
          <circle
            cx="210"
            cy="210"
            r="116"
            fill="none"
            stroke="rgba(188, 140, 255, 0.72)"
            strokeWidth="1.5"
            strokeDasharray="16 14"
          />
        </svg>
      </div>
    );
  }
);
