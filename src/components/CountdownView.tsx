import { PARTNER_LOGOS } from '../lib/stageConfig';
import { InaugurationFinaleCard } from './InaugurationFinaleCard';

interface CountdownViewProps {
  remainingMs?: number;
}

export function CountdownView(_props: CountdownViewProps) {
  return (
    <main className="relative z-10 flex h-screen w-screen flex-col items-center justify-between px-6 sm:px-10 pt-5 pb-4 sm:pt-6 sm:pb-5 overflow-hidden">
      {/* Subtle Ambient Halo behind Center Finale Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 -z-10 h-[min(78vw,680px)] w-[min(78vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(88, 166, 255, 0.28) 0%, rgba(188, 140, 255, 0.14) 45%, rgba(13, 17, 23, 0) 70%)',
        }}
      />

      {/* Top Spacer for Fixed Institutional Corner Logos */}
      <div className="h-10 sm:h-12 shrink-0" aria-hidden="true" />

      {/* Center Stage: Persistent Inauguration Finale Card (No Counting) */}
      <section
        aria-label="Avishkaar 2026 Inauguration Live"
        className="relative flex flex-col items-center justify-center my-auto w-full max-w-5xl"
      >
        <InaugurationFinaleCard animateEntrance={false} />
      </section>

      {/* Persistent Partners & Sponsors Dock */}
      <footer
        aria-label="Partners and Sponsors"
        className="w-full max-w-6xl shrink-0 flex flex-col items-center gap-1.5"
        style={{ animation: 'dockFadeIn 0.6s ease-out forwards' }}
      >
        <div
          className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 lg:gap-7 rounded-2xl border bg-[#161b22]/90 backdrop-blur-md px-4 sm:px-7 py-2 sm:py-2.5"
          style={{
            borderColor: 'rgba(88, 166, 255, 0.34)',
            boxShadow: '0 0 24px rgba(88, 166, 255, 0.09)',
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

      <style>{`
        @keyframes dockFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
