import {
  DURATION_24H_MS,
  PARTNER_LOGOS,
  formatCountdownParts,
  isSubmissionWarningActive,
  resolveThemePalette,
} from '../lib/stageConfig';

interface CountdownViewProps {
  remainingMs: number;
}

export function CountdownView({ remainingMs }: CountdownViewProps) {
  const isFinished = remainingMs <= 0;
  const showSubmissionWarning = isSubmissionWarningActive(remainingMs);
  const theme = resolveThemePalette(remainingMs, isFinished);
  const { hours, minutes, seconds } = formatCountdownParts(remainingMs);

  const elapsedRatio = Math.min(1, Math.max(0, (DURATION_24H_MS - remainingMs) / DURATION_24H_MS));
  const elapsedPercent = Math.round(elapsedRatio * 1000) / 10;
  const isCrimsonUrgent = theme.tier === 'CRIMSON';

  return (
    <main className="relative z-10 flex h-screen w-screen flex-col items-center justify-between px-6 sm:px-10 pt-5 pb-4 sm:pt-6 sm:pb-5 overflow-hidden">
      {/* Dynamic Ambient Halo behind Center Clock */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed left-1/2 top-1/2 -z-10 h-[min(78vw,680px)] w-[min(78vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-1000 ${
          isCrimsonUrgent ? 'animate-crimson-pulse' : 'opacity-45'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.glowRgba} 0%, rgba(5,7,14,0) 70%)`,
        }}
      />

      {/* Top Header: Docked AVISHKAR 2026 Title & Dynamic Phase Status */}
      <header className="w-full px-20 sm:px-24 flex flex-col items-center gap-2 text-center shrink-0">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 transition-colors duration-700"
            style={{ color: theme.primary }}
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="16,2 30,26 22,26 16,15 10,26 2,26"
              stroke="currentColor"
              strokeWidth="2.2"
              fill={theme.subtleBgRgba}
            />
            <circle cx="16" cy="23" r="2.2" fill="currentColor" />
          </svg>
          <h1
            className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[0.24em] text-white whitespace-nowrap"
            style={{
              fontFamily: 'var(--font-display)',
              textShadow: `0 0 24px ${theme.glowRgba}`,
            }}
          >
            AVISHKAAR{' '}
            <span className="transition-colors duration-700" style={{ color: theme.primary }}>
              2026
            </span>
          </h1>
        </div>

        {/* Explicit Text-First Dynamic Phase Indicator (Never Hue-Only) */}
        <div className="flex items-center gap-2.5 font-mono text-xs sm:text-sm tracking-[0.26em] text-slate-200/90">
          <span
            className={`inline-block h-2 w-2 rounded-full transition-colors duration-700 ${
              isCrimsonUrgent && !isFinished ? 'animate-standby-blink' : ''
            }`}
            style={{
              backgroundColor: theme.primary,
              boxShadow: `0 0 12px ${theme.primary}`,
            }}
            aria-hidden="true"
          />
          <span>{theme.phaseStatusLabel}</span>
        </div>
      </header>

      {/* Center Stage: Massive Auditorium-Readable HH:MM:SS Countdown Clock */}
      <section
        aria-label="24-Hour Hackathon Countdown"
        aria-live="off"
        className="relative flex flex-col items-center justify-center my-auto w-full max-w-6xl"
      >
        {/* Zero-Hour Dramatic Completion Banner */}
        {isFinished && (
          <div className="mb-3 sm:mb-5 flex flex-col items-center text-center">
            <p
              className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-[0.22em] text-white uppercase"
              style={{
                fontFamily: 'var(--font-display)',
                textShadow: '0 0 32px rgba(255, 42, 85, 0.85), 0 0 64px rgba(255, 215, 0, 0.4)',
              }}
            >
              TIME&apos;S UP <span className="text-[#ffd700]">//</span> HACKING CONCLUDED
            </p>
            <p className="mt-2 font-mono text-xs sm:text-sm tracking-[0.28em] text-slate-200/90 uppercase">
              HANDS OFF KEYBOARDS · PREPARE FOR FINAL JUDGING
            </p>
          </div>
        )}

        {/* Final 15-Minute Participant-Facing Submission Warning */}
        {!isFinished && showSubmissionWarning && (
          <div
            role="status"
            aria-live="polite"
            className="animate-submission-pulse mb-3 sm:mb-5 flex flex-col items-center rounded-2xl border border-[#ff2a55]/65 bg-[#ff2a55]/14 px-6 py-2.5 sm:px-9 sm:py-3 text-center backdrop-blur-sm shadow-[0_0_36px_rgba(255,42,85,0.45)]"
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff2a55] shadow-[0_0_12px_#ff2a55]"
                aria-hidden="true"
              />
              <p
                className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-[0.22em] text-white uppercase"
                style={{
                  fontFamily: 'var(--font-display)',
                  textShadow: '0 0 28px rgba(255, 42, 85, 0.9), 0 0 56px rgba(255, 107, 53, 0.4)',
                }}
              >
                TIME FOR SUBMISSION
              </p>
              <span
                className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff2a55] shadow-[0_0_12px_#ff2a55]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1 font-mono text-[11px] sm:text-xs tracking-[0.28em] text-[#ffd700]/95 uppercase">
              FINAL 15 MINUTES · PREPARE &amp; SUBMIT YOUR PROJECTS
            </p>
          </div>
        )}

        {/* Giant Tabular Monospace Clock */}
        <div
          className={`flex items-baseline justify-center font-mono tabular-clock font-extrabold leading-none tracking-[-0.03em] text-white transition-all duration-700 ${
            isCrimsonUrgent && !isFinished ? 'scale-[1.01]' : ''
          }`}
          style={{
            fontSize: 'clamp(4.4rem, 15.5vw, 14.5rem)',
            textShadow: `0 0 38px ${theme.glowRgba}, 0 0 88px ${theme.subtleBgRgba}`,
          }}
        >
          {/* Hours */}
          <div className="flex flex-col items-center">
            <span>{hours}</span>
            <span className="mt-2 sm:mt-3 font-mono text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.34em] text-slate-400">
              HOURS
            </span>
          </div>

          <span
            aria-hidden="true"
            className="mx-1 sm:mx-3 -translate-y-[0.06em] transition-colors duration-700"
            style={{ color: theme.primary }}
          >
            :
          </span>

          {/* Minutes */}
          <div className="flex flex-col items-center">
            <span>{minutes}</span>
            <span className="mt-2 sm:mt-3 font-mono text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.34em] text-slate-400">
              MINUTES
            </span>
          </div>

          <span
            aria-hidden="true"
            className="mx-1 sm:mx-3 -translate-y-[0.06em] transition-colors duration-700"
            style={{ color: theme.primary }}
          >
            :
          </span>

          {/* Seconds */}
          <div className="flex flex-col items-center">
            <span
              className="transition-colors duration-700"
              style={{ color: isCrimsonUrgent ? theme.primary : '#ffffff' }}
            >
              {seconds}
            </span>
            <span className="mt-2 sm:mt-3 font-mono text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.34em] text-slate-400">
              SECONDS
            </span>
          </div>
        </div>

        {/* Precision 24-Hour Progress Track */}
        <div className="mt-6 sm:mt-8 w-full max-w-3xl px-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-[width,background-color] duration-700 ease-out"
              style={{
                width: `${isFinished ? 100 : elapsedPercent}%`,
                backgroundColor: theme.primary,
                boxShadow: `0 0 18px ${theme.primary}`,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[11px] sm:text-xs tracking-[0.18em] text-slate-400">
            <span>ELAPSED {elapsedPercent.toFixed(1)}%</span>
            <span>24H MARATHON WINDOW</span>
          </div>
        </div>
      </section>

      {/* Persistent Partners & Sponsors Dock (Visible throughout countdown & at zero) */}
      <footer
        aria-label="Partners and Sponsors"
        className="w-full max-w-6xl shrink-0 flex flex-col items-center gap-1.5"
      >
        <div
          className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 lg:gap-7 rounded-2xl border bg-[#070b16]/75 backdrop-blur-md px-4 sm:px-7 py-2 sm:py-2.5 transition-colors duration-700"
          style={{
            borderColor: theme.borderRgba,
            boxShadow: `0 0 24px ${theme.subtleBgRgba}`,
          }}
        >
          {PARTNER_LOGOS.map((logo) => {
            if (logo.treatment === 'black-badge') {
              return (
                <div
                  key={logo.id}
                  className="flex items-center justify-center rounded-xl bg-black p-1 border border-white/10"
                >
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    className="h-9 sm:h-11 lg:h-12 w-auto object-contain"
                  />
                </div>
              );
            }

            if (logo.treatment === 'white-wide') {
              return (
                <div
                  key={logo.id}
                  className="flex items-center justify-center rounded-lg bg-white px-2.5 py-1.5 shadow-sm"
                >
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    className="h-7 sm:h-8 lg:h-10 w-auto object-contain"
                  />
                </div>
              );
            }

            return (
              <div key={logo.id} className="flex items-center justify-center">
                <img
                  src={logo.src}
                  alt={logo.alt}
                  className="h-10 sm:h-12 lg:h-14 w-auto object-contain"
                />
              </div>
            );
          })}
        </div>
      </footer>
    </main>
  );
}
