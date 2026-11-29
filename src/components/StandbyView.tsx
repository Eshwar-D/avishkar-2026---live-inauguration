import { ReactorCoreRings } from './ReactorCoreRings';

interface StandbyViewProps {
  onIgnite: () => void;
}

export function StandbyView({ onIgnite }: StandbyViewProps) {
  return (
    <main className="relative z-10 flex h-screen w-screen flex-col items-center justify-between px-6 py-10 overflow-hidden">
      {/* Top Subtle AVISHKAR 2026 Branding & Standby Status */}
      <header className="flex flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 32 32"
            className="h-6 w-6 text-[#58a6ff]"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="16,2 30,26 22,26 16,15 10,26 2,26"
              stroke="currentColor"
              strokeWidth="2"
              fill="rgba(88, 166, 255, 0.14)"
            />
            <circle cx="16" cy="23" r="2.2" fill="#58a6ff" />
          </svg>
          <h1
            className="font-display text-2xl sm:text-3xl font-bold tracking-[0.28em] text-white/90 whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            AVISHKAAR <span className="text-[#58a6ff]">2026</span>
          </h1>
        </div>

        {/* Status line explicitly requested: SYSTEM STANDBY // AWAITING AUTHORIZATION with blinking dot */}
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-mono tracking-[0.2em] text-slate-300/90">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#58a6ff] shadow-[0_0_12px_#58a6ff] animate-standby-blink"
            aria-hidden="true"
          />
          <span>SYSTEM STANDBY // AWAITING AUTHORIZATION</span>
        </div>
      </header>

      {/* Centerpiece: Pulsing Multi-Ringed Energy Core + Prominent Circular IGNITE / LAUNCH Button */}
      <section
        aria-label="Reactor Core Ignition Trigger"
        className="relative flex items-center justify-center my-auto"
      >
        <ReactorCoreRings idleAnimations={true} />

        {/* Prominent Circular Ignite Trigger centered inside the core */}
        <button
          type="button"
          onClick={onIgnite}
          className="group absolute flex flex-col items-center justify-center h-44 w-44 sm:h-48 sm:w-48 rounded-full border-2 border-[#58a6ff]/80 bg-[radial-gradient(circle_at_50%_35%,rgba(88,166,255,0.22),rgba(12,18,38,0.92)_68%,rgba(13,17,23,0.98)_100%)] text-white shadow-[0_0_40px_rgba(88,166,255,0.34),inset_0_0_26px_rgba(88,166,255,0.22)] transition-all duration-200 ease-out hover:scale-105 hover:border-[#58a6ff] hover:shadow-[0_0_64px_rgba(88,166,255,0.58),inset_0_0_34px_rgba(88,166,255,0.35)] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#58a6ff]/60 cursor-pointer"
        >
          {/* Inner technical ring */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full border border-white/15 transition-colors duration-200 group-hover:border-[#58a6ff]/60"
          />

          {/* Subtle power chevron icon */}
          <svg
            viewBox="0 0 24 24"
            className="mb-1.5 h-6 w-6 text-[#58a6ff] transition-transform duration-200 group-hover:-translate-y-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2v8" />
            <path d="M6.4 6.4a8 8 0 1 0 11.2 0" />
          </svg>

          <span
            className="font-display text-xl sm:text-2xl font-bold tracking-[0.22em] text-white drop-shadow-[0_0_12px_rgba(88,166,255,0.75)] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            IGNITE
          </span>
          <span className="mt-0.5 text-[11px] font-mono tracking-[0.26em] text-[#58a6ff]/90 whitespace-nowrap">
            LAUNCH
          </span>
        </button>
      </section>

      {/* Quiet Stage Projection Cue (No Pills, Minimal Low-Glare Typography) */}
      <footer className="flex flex-col items-center gap-1 text-center">
        <p className="text-xs sm:text-sm tracking-[0.18em] text-slate-400/75 uppercase">
          Click Core or Press <span className="font-mono text-slate-200/90">SPACE</span> /{' '}
          <span className="font-mono text-slate-200/90">ENTER</span> to Initiate 24-Hour Sequence
        </p>
      </footer>
    </main>
  );
}
