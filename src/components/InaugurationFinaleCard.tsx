import { Check, Cpu, GitMerge, Rocket, Sparkles, Terminal } from 'lucide-react';

interface InaugurationFinaleCardProps {
  /** Whether to play the dramatic entrance animations (true during launch reveal, false in steady state) */
  animateEntrance?: boolean;
}

const CONTRIB_ROWS = 3;
const CONTRIB_COLS = 28;

// Deterministic intensity pattern for the GitHub-style contribution wave
function getCellColor(row: number, col: number): string {
  const hash = (row * 31 + col * 17) % 19;
  if (hash === 0) return '#ffa116'; // LeetCode orange spark
  if (hash === 7) return '#58a6ff'; // VS Code blue spark
  if (hash === 13) return '#bc8cff'; // GitHub purple spark
  if (hash % 4 === 0) return '#39d353';
  if (hash % 3 === 0) return '#26a641';
  if (hash % 2 === 0) return '#006d32';
  return '#0e4429';
}

export function InaugurationFinaleCard({ animateEntrance = true }: InaugurationFinaleCardProps) {
  return (
    <div
      className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#161b22]/95 border border-[#30363d] backdrop-blur-md"
      style={{
        animation: animateEntrance
          ? 'finaleCardEnter 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          : undefined,
        boxShadow:
          '0 28px 90px rgba(0, 0, 0, 0.85), 0 0 70px rgba(88, 166, 255, 0.16), 0 0 30px rgba(63, 185, 80, 0.14)',
      }}
    >
      {/* Animated top border shimmer */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{
          background:
            'linear-gradient(90deg, #3fb950 0%, #58a6ff 33%, #bc8cff 66%, #ffa116 100%)',
          backgroundSize: '200% 100%',
          animation: 'gradientSweep 4s linear infinite',
        }}
      />

      {/* GitHub PR + LeetCode Accepted Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#0d1117]/95 border-b border-[#30363d] font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold text-[#e6edf3]"
            style={{
              background: '#8957e5',
              boxShadow: '0 0 18px rgba(188, 140, 255, 0.35)',
            }}
          >
            <GitMerge className="w-3.5 h-3.5" />
            Merged
          </span>
          <span className="text-[#8b949e]">
            <span className="text-[#e6edf3] font-semibold">chief-guest</span> merged{' '}
            <span className="text-[#ffa116]">a4f8c2e</span> into{' '}
            <span className="px-1.5 py-0.5 rounded bg-[#58a6ff]/15 text-[#58a6ff]">main</span>
          </span>
        </div>

        {/* LeetCode-inspired Accepted pill */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#3fb950]/40 bg-[#3fb950]/10 text-[#3fb950] font-semibold">
            <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
            Accepted
          </span>
          <span className="hidden sm:inline text-[#8b949e]">Runtime: 0 ms</span>
        </div>
      </div>

      {/* Main Card Body */}
      <div className="relative px-5 py-5 sm:px-8 sm:py-6 flex flex-col items-center text-center gap-3.5 sm:gap-4">
        {/* Animated Git Branch Merge Crest */}
        <div className="relative flex items-center justify-center">
          {/* Expanding pulse rings */}
          <span
            aria-hidden="true"
            className="absolute w-20 h-20 rounded-full border border-[#3fb950]/40"
            style={{ animation: 'crestPulseRing 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite' }}
          />
          <span
            aria-hidden="true"
            className="absolute w-20 h-20 rounded-full border border-[#58a6ff]/30"
            style={{
              animation: 'crestPulseRing 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 1.4s',
            }}
          />

          <svg
            viewBox="0 0 120 84"
            className="w-24 h-16 sm:w-28 sm:h-18 overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            {/* Left branch (feature/inauguration -> main) */}
            <path
              d="M 16 68 C 36 68, 42 42, 60 42"
              stroke="#bc8cff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="80"
              strokeDashoffset="0"
              style={
                animateEntrance
                  ? { animation: 'drawStroke 0.8s ease-out forwards' }
                  : undefined
              }
            />
            {/* Right branch (origin/main) */}
            <path
              d="M 104 68 C 84 68, 78 42, 60 42"
              stroke="#58a6ff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="80"
              strokeDashoffset="0"
              style={
                animateEntrance
                  ? { animation: 'drawStroke 0.8s ease-out forwards' }
                  : undefined
              }
            />
            {/* Commit nodes on branches */}
            <circle cx="16" cy="68" r="4.5" fill="#161b22" stroke="#bc8cff" strokeWidth="2.5" />
            <circle cx="104" cy="68" r="4.5" fill="#161b22" stroke="#58a6ff" strokeWidth="2.5" />

            {/* Central merged node */}
            <circle
              cx="60"
              cy="42"
              r="22"
              fill="rgba(63, 185, 80, 0.14)"
              stroke="#3fb950"
              strokeWidth="2.5"
              style={{ filter: 'drop-shadow(0 0 16px rgba(63, 185, 80, 0.55))' }}
            />
            <path
              d="M 50 42 L 57 49 L 71 34"
              stroke="#3fb950"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="40"
              strokeDashoffset="0"
              style={
                animateEntrance
                  ? { animation: 'drawStroke 0.6s 0.35s ease-out both' }
                  : undefined
              }
            />
          </svg>
        </div>

        {/* Officially Inaugurated Pill */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#3fb950]/45 bg-[#3fb950]/10 font-mono text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#3fb950]"
          style={{ boxShadow: '0 0 24px rgba(63, 185, 80, 0.18)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Officially Inaugurated · Production Live</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-1.5">
          <h1
            className="font-mono font-extrabold leading-none tracking-[0.06em] uppercase"
            style={{
              fontSize: 'clamp(2rem, 5.4vw, 4.25rem)',
              background:
                'linear-gradient(90deg, #e6edf3 0%, #58a6ff 35%, #bc8cff 65%, #e6edf3 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 28px rgba(88, 166, 255, 0.32))',
              animation: 'gradientSweep 6s linear infinite',
            }}
          >
            AVISHKAAR 2026
          </h1>
          <p className="font-mono text-[11px] sm:text-xs tracking-[0.2em] text-[#8b949e] uppercase">
            J.N.N. College of Engineering, Shimoga · Let the Hacking Begin
          </p>
        </div>

        {/* Animated GitHub Contribution / Build Pulse Matrix */}
        <div
          aria-hidden="true"
          className="w-full max-w-xl rounded-xl border border-[#30363d] bg-[#0d1117]/90 px-4 py-2.5 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#8b949e] uppercase">
            <span>Commit Pulse · main</span>
            <span className="text-[#3fb950]">2026 Contributions Active</span>
          </div>
          <div
            className="grid gap-1 sm:gap-1.5"
            style={{ gridTemplateColumns: `repeat(${CONTRIB_COLS}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: CONTRIB_ROWS * CONTRIB_COLS }).map((_, idx) => {
              const row = Math.floor(idx / CONTRIB_COLS);
              const col = idx % CONTRIB_COLS;
              const color = getCellColor(row, col);
              const waveDelay = (col * 0.07 + row * 0.12).toFixed(2);
              return (
                <span
                  key={idx}
                  className="aspect-square rounded-[2px] sm:rounded-[3px]"
                  style={{
                    backgroundColor: color,
                    animation: `contribWave 3.2s ease-in-out ${waveDelay}s infinite`,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* 3 Developer Status Telemetry Cards (Replaces Countdown) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-left">
          <div className="rounded-xl border border-[#30363d] bg-[#0d1117]/90 px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3fb950]/15 border border-[#3fb950]/30 text-[#3fb950]">
              <Rocket className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.18em] text-[#8b949e] uppercase">Deployment</p>
              <p className="text-xs font-bold text-[#e6edf3] flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-full bg-[#3fb950] animate-pulse shrink-0" />
                LIVE ON STAGE
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#30363d] bg-[#0d1117]/90 px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#58a6ff]/15 border border-[#58a6ff]/30 text-[#58a6ff]">
              <Terminal className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.18em] text-[#8b949e] uppercase">Pipeline</p>
              <p className="text-xs font-bold text-[#58a6ff] whitespace-nowrap">
                ALL CHECKS PASSED
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#30363d] bg-[#0d1117]/90 px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ffa116]/15 border border-[#ffa116]/30 text-[#ffa116]">
              <Cpu className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.18em] text-[#8b949e] uppercase">Mission</p>
              <p className="text-xs font-bold text-[#ffa116] whitespace-nowrap">
                HACK · BUILD · SHIP
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes finaleCardEnter {
          from { opacity: 0; transform: scale(0.94) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes gradientSweep {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes crestPulseRing {
          0%   { transform: scale(0.75); opacity: 0.75; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        @keyframes drawStroke {
          from { stroke-dashoffset: 80; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes contribWave {
          0%, 100% { opacity: 0.25; transform: scale(0.92); }
          50%      { opacity: 1;    transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
