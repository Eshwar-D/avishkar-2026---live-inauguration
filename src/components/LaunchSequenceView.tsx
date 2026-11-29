import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  GitBranch,
  Maximize2,
  Plus,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { fireLaunchConfetti } from '../lib/stageConfig';
import { InaugurationFinaleCard } from './InaugurationFinaleCard';

interface LaunchSequenceViewProps {
  warpIntensityRef: React.MutableRefObject<number>;
  endTime: number | null;
  onComplete: () => void;
}

type LogLineKind =
  | 'path'
  | 'cmd'
  | 'ok'
  | 'info'
  | 'progress'
  | 'muted'
  | 'sha'
  | 'remote-sep'
  | 'remote-deploy'
  | 'ref'
  | 'success'
  | 'success-big';

interface GitLogLine {
  kind: LogLineKind;
  text: string;
  delay: number;
}

const TYPEWRITER_CHAR_MS = 40;

/* ─── Realistic Git Push Sequence ─────────────────────────────────────── */
const GIT_LOG_LINES: readonly GitLogLine[] = [
  { kind: 'path', text: 'chief-guest@avishkaar-2026 ~/projects/avishkaar-2026 (main)', delay: 0 },
  { kind: 'cmd', text: 'git status', delay: 0 },
  { kind: 'ok', text: 'On branch main', delay: 400 },
  { kind: 'ok', text: "Your branch is up to date with 'origin/main'.", delay: 200 },
  { kind: 'muted', text: '', delay: 100 },
  { kind: 'ok', text: 'nothing to commit, working tree clean', delay: 200 },
  { kind: 'muted', text: '', delay: 100 },
  { kind: 'path', text: 'chief-guest@avishkaar-2026 ~/projects/avishkaar-2026 (main)', delay: 120 },
  { kind: 'cmd', text: 'git log --oneline -3', delay: 600 },
  { kind: 'sha', text: 'a4f8c2e (HEAD -> main) feat: add problem statements & judging criteria', delay: 400 },
  { kind: 'sha', text: '7d3b1f9 feat: add participant registration & team formation', delay: 200 },
  { kind: 'sha', text: 'c2e8a44 init: bootstrap avishkaar-2026 project', delay: 200 },
  { kind: 'muted', text: '', delay: 100 },
  { kind: 'path', text: 'chief-guest@avishkaar-2026 ~/projects/avishkaar-2026 (main)', delay: 120 },
  { kind: 'cmd', text: 'git push origin main --force-with-lease', delay: 600 },
  { kind: 'info', text: 'Enumerating objects: 42, done.', delay: 600 },
  { kind: 'info', text: 'Counting objects: 100% (42/42), done.', delay: 300 },
  { kind: 'info', text: 'Delta compression using up to 16 threads', delay: 250 },
  { kind: 'info', text: 'Compressing objects: 100% (28/28), done.', delay: 400 },
  { kind: 'progress', text: 'Writing objects:   0% (0/42)', delay: 300 },
  { kind: 'progress', text: 'Writing objects:  17% (7/42), 12.4 KiB', delay: 300 },
  { kind: 'progress', text: 'Writing objects:  33% (14/42), 28.1 KiB | 1.2 MiB/s', delay: 300 },
  { kind: 'progress', text: 'Writing objects:  50% (21/42), 44.8 KiB | 2.1 MiB/s', delay: 300 },
  { kind: 'progress', text: 'Writing objects:  67% (28/42), 61.5 KiB | 2.6 MiB/s', delay: 300 },
  { kind: 'progress', text: 'Writing objects:  83% (35/42), 78.2 KiB | 2.8 MiB/s', delay: 300 },
  { kind: 'progress', text: 'Writing objects: 100% (42/42), 94.7 KiB | 3.1 MiB/s, done.', delay: 300 },
  { kind: 'info', text: 'Total 42 (delta 11), reused 0 (delta 0), pack-reused 0', delay: 350 },
  { kind: 'info', text: 'remote: Resolving deltas: 100% (11/11), done.', delay: 400 },
  { kind: 'muted', text: '', delay: 200 },
  { kind: 'remote-sep', text: 'remote: ──────────────────────────────────────────────────────', delay: 100 },
  { kind: 'remote-deploy', text: 'remote: 🚀  GitHub Actions triggered: deploy-inauguration.yml', delay: 200 },
  { kind: 'remote-deploy', text: 'remote: ✓   Build matrix: ubuntu-latest / node-20 / passed', delay: 300 },
  { kind: 'remote-deploy', text: 'remote: ✓   Security scan: 0 vulnerabilities detected', delay: 300 },
  { kind: 'remote-deploy', text: 'remote: ✓   Deployment target: AVISHKAAR-2026-PROD @ edge', delay: 300 },
  { kind: 'remote-sep', text: 'remote: ──────────────────────────────────────────────────────', delay: 100 },
  { kind: 'muted', text: '', delay: 200 },
  { kind: 'ref', text: 'To https://github.com/jnnce-cse/avishkaar-2026.git', delay: 100 },
  { kind: 'ref', text: '   7d3b1f9..a4f8c2e  main -> main', delay: 200 },
  { kind: 'muted', text: '', delay: 150 },
  { kind: 'success', text: "✓  branch 'main' set up to track 'origin/main'.", delay: 200 },
  { kind: 'muted', text: '', delay: 200 },
  { kind: 'success-big', text: '>> PUSH ACCEPTED — AVISHKAAR 2026 IS NOW LIVE <<', delay: 300 },
];

const TOTAL_LOG_DURATION_MS = GIT_LOG_LINES.reduce(
  (acc, line) => acc + line.delay + (line.kind === 'cmd' ? line.text.length * TYPEWRITER_CHAR_MS : 0),
  0
);

// Wait ~3s after the last line before transitioning to the Inauguration Finale reveal
const REVEAL_DELAY_MS = TOTAL_LOG_DURATION_MS + 3000;
// Total sequence duration before handing over to the persistent live stage view
const SEQUENCE_DURATION_MS = REVEAL_DELAY_MS + 3200;

function BlinkingCursor({ inline = false }: { inline?: boolean }) {
  return (
    <span
      className={`inline-block w-[8px] h-[1.15em] bg-[#58a6ff] align-middle ${inline ? 'ml-0.5' : ''}`}
      style={{ animation: 'blink 1s step-end infinite' }}
    />
  );
}

function renderLogLine(
  line: GitLogLine,
  lineIndex: number,
  typedChars: Record<number, number>,
  activeTypingLine: number | null
) {
  switch (line.kind) {
    case 'path': {
      return (
        <div className="pt-0.5 text-[13px] leading-6 font-medium">
          <span className="text-[#3fb950]">chief-guest@avishkaar-2026</span>
          <span className="text-[#e6edf3]">:</span>
          <span className="text-[#58a6ff]">~/projects/avishkaar-2026</span>{' '}
          <span className="text-[#bc8cff]">(main)</span>
        </div>
      );
    }

    case 'cmd': {
      const charCount = typedChars[lineIndex] ?? 0;
      const isTyping = activeTypingLine === lineIndex;
      return (
        <div className="text-[13px] sm:text-sm leading-6">
          <span className="text-[#3fb950] font-bold select-none">$ </span>
          <span className="text-[#e6edf3] font-semibold">{line.text.slice(0, charCount)}</span>
          {isTyping && <BlinkingCursor inline />}
        </div>
      );
    }

    case 'ok':
      return <div className="text-[13px] sm:text-sm leading-6 text-[#3fb950]">{line.text}</div>;

    case 'info':
      return <div className="text-[13px] sm:text-sm leading-6 text-[#8b949e]">{line.text}</div>;

    case 'progress': {
      const match = line.text.match(/^(Writing objects:\s*)(\d+%)(.*)$/);
      if (!match) {
        return <div className="text-[13px] sm:text-sm leading-6 text-[#e6edf3] tabular-nums">{line.text}</div>;
      }
      return (
        <div className="text-[13px] sm:text-sm leading-6 text-[#e6edf3] tabular-nums">
          <span>{match[1]}</span>
          <span className="font-bold text-[#58a6ff]">{match[2]}</span>
          <span>{match[3]}</span>
        </div>
      );
    }

    case 'sha': {
      const match = line.text.match(/^([0-9a-f]+)(\s+.*)$/);
      if (!match) {
        return <div className="text-[13px] sm:text-sm leading-6 text-[#e6edf3]">{line.text}</div>;
      }
      return (
        <div className="text-[13px] sm:text-sm leading-6">
          <span className="font-semibold text-[#ffa116]">{match[1]}</span>
          <span className="text-[#e6edf3]">{match[2]}</span>
        </div>
      );
    }

    case 'remote-sep': {
      const sep = line.text.replace(/^remote:\s*/, '');
      return (
        <div className="text-[13px] sm:text-sm leading-6">
          <span className="text-[#8b949e]">remote: </span>
          <span className="text-[#30363d] select-none">{sep}</span>
        </div>
      );
    }

    case 'remote-deploy': {
      const rest = line.text.replace(/^remote:/, '');
      return (
        <div className="text-[13px] sm:text-sm leading-6">
          <span className="text-[#8b949e]">remote:</span>
          <span className="text-[#e3b341]">{rest}</span>
        </div>
      );
    }

    case 'ref': {
      if (line.text.startsWith('To ')) {
        return (
          <div className="text-[13px] sm:text-sm leading-6 text-[#8b949e]">
            {line.text}
          </div>
        );
      }
      return (
        <div className="text-[13px] sm:text-sm leading-6 text-[#3fb950] font-medium whitespace-pre">
          {line.text}
        </div>
      );
    }

    case 'success':
      return (
        <div className="text-[13px] sm:text-sm leading-6 text-[#3fb950] font-semibold">
          {line.text}
        </div>
      );

    case 'success-big':
      return (
        <div
          className="my-2 py-2.5 px-4 rounded-lg text-center font-bold text-sm sm:text-base md:text-lg tracking-wider text-[#3fb950] border"
          style={{
            borderColor: 'rgba(63, 185, 80, 0.35)',
            background: 'rgba(63, 185, 80, 0.08)',
            textShadow: '0 0 22px rgba(63, 185, 80, 0.85), 0 0 44px rgba(63, 185, 80, 0.4)',
            boxShadow: '0 0 28px rgba(63, 185, 80, 0.14)',
          }}
        >
          {line.text}
        </div>
      );

    case 'muted':
    default:
      return <div className="h-3 leading-3 select-none">&nbsp;</div>;
  }
}

export function LaunchSequenceView({
  warpIntensityRef,
  onComplete,
}: LaunchSequenceViewProps) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [typedChars, setTypedChars] = useState<Record<number, number>>({});
  const [activeTypingLine, setActiveTypingLine] = useState<number | null>(null);
  const [showReveal, setShowReveal] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const cancelConfettiRef = useRef<(() => void) | null>(null);

  /* ── Auto-scroll terminal body to bottom as lines or typed characters appear ── */
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [visibleLines, typedChars]);

  /* ── Main sequence orchestrator ── */
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;

    // Drive warp intensity gently during sequence
    const warpStep = () => {
      warpIntensityRef.current = Math.min(warpIntensityRef.current + 0.004, 0.18);
    };
    const warpInterval = setInterval(warpStep, 80);

    // Track a stable slot for progress lines so they update in-place
    let progressSlotLineIndex: number | null = null;

    GIT_LOG_LINES.forEach((line, lineIndex) => {
      elapsed += line.delay;
      const lineStartElapsed = elapsed;
      const isProgress = line.kind === 'progress';

      if (isProgress && progressSlotLineIndex === null) {
        progressSlotLineIndex = lineIndex;
      }
      const slotAtScheduleTime = progressSlotLineIndex;

      if (line.kind === 'cmd') {
        // Show the $ prompt and begin typing character-by-character
        timers.push(
          setTimeout(() => {
            setVisibleLines((prev) => [...prev, lineIndex]);
            setTypedChars((prev) => ({ ...prev, [lineIndex]: 0 }));
            setActiveTypingLine(lineIndex);
            audioEngine.playTick(false);
          }, lineStartElapsed)
        );

        for (let charIdx = 1; charIdx <= line.text.length; charIdx++) {
          const isLastChar = charIdx === line.text.length;
          timers.push(
            setTimeout(() => {
              setTypedChars((prev) => ({ ...prev, [lineIndex]: charIdx }));
              if (isLastChar) {
                setActiveTypingLine((curr) => (curr === lineIndex ? null : curr));
              }
            }, lineStartElapsed + charIdx * TYPEWRITER_CHAR_MS)
          );
        }

        elapsed += line.text.length * TYPEWRITER_CHAR_MS;
      } else {
        timers.push(
          setTimeout(() => {
            if (isProgress) {
              setVisibleLines((prev) => {
                const slotIdx = slotAtScheduleTime !== null ? prev.indexOf(slotAtScheduleTime) : -1;
                if (slotIdx !== -1) {
                  const copy = [...prev];
                  copy[slotIdx] = lineIndex;
                  return copy;
                }
                return [...prev, lineIndex];
              });
            } else {
              setVisibleLines((prev) => [...prev, lineIndex]);
            }
            audioEngine.playTick(false);
          }, lineStartElapsed)
        );
      }
    });

    // Transition to Inauguration Finale reveal
    timers.push(
      setTimeout(() => {
        setShowReveal(true);
        audioEngine.playActivationImpact();
        cancelConfettiRef.current = fireLaunchConfetti();
        warpIntensityRef.current = 0;
        clearInterval(warpInterval);
      }, REVEAL_DELAY_MS)
    );

    // Hand off seamlessly to the persistent live stage view
    timers.push(
      setTimeout(() => {
        warpIntensityRef.current = 0;
        onCompleteRef.current();
      }, SEQUENCE_DURATION_MS)
    );

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(warpInterval);
      warpIntensityRef.current = 0;
      if (cancelConfettiRef.current) {
        cancelConfettiRef.current();
        cancelConfettiRef.current = null;
      }
    };
  }, [warpIntensityRef]);

  return (
    <div className="relative z-20 h-screen w-screen flex items-center justify-center overflow-hidden px-4 bg-[#0d1117]/85">
      {/* ── VS Code / GitHub Dark Terminal Window ── */}
      {!showReveal && (
        <div
          className="relative w-full max-w-4xl rounded-xl overflow-hidden flex flex-col bg-[#161b22] border border-[#30363d]"
          style={{
            maxHeight: '80vh',
            boxShadow:
              '0 24px 70px rgba(0, 0, 0, 0.78), 0 0 54px rgba(88, 166, 255, 0.16), 0 0 18px rgba(88, 166, 255, 0.1)',
          }}
        >
          {/* 1. VS Code-style title bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#0d1117] border-b border-[#30363d] shrink-0 select-none">
            {/* Activity bar window dots */}
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#f85149]" />
              <span className="h-3 w-3 rounded-full bg-[#e3b341]" />
              <span className="h-3 w-3 rounded-full bg-[#3fb950]" />
            </div>

            {/* Center title */}
            <div className="font-mono text-xs tracking-wide text-[#8b949e] truncate px-2">
              <span className="text-[#e6edf3]">bash</span>
              <span className="mx-2 text-[#30363d]">·</span>
              <span className="text-[#58a6ff] font-semibold">INAUGURATING</span>
              <span className="mx-2 text-[#30363d]">·</span>
              <span>jnnce-cse/avishkaar-2026</span>
            </div>

            {/* Right git branch indicator */}
            <div className="flex items-center gap-1.5 font-mono text-xs text-[#e6edf3] bg-[#161b22] border border-[#30363d] rounded-md px-2 py-0.5">
              <GitBranch className="w-3.5 h-3.5 text-[#bc8cff]" />
              <span>main</span>
            </div>
          </div>

          {/* 2. Tabbed terminal header (VS Code terminal panel style) */}
          <div className="flex items-center justify-between bg-[#0d1117] border-b border-[#30363d] px-2 shrink-0 select-none">
            <div className="flex items-center">
              {/* Active TERMINAL tab */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#161b22] border-r border-[#30363d] border-t-2 border-t-[#58a6ff] text-[#e6edf3] font-mono text-[11px] tracking-wider uppercase">
                <Terminal className="w-3.5 h-3.5 text-[#58a6ff]" />
                <span className="font-semibold">TERMINAL</span>
                <X className="w-3 h-3 text-[#8b949e] ml-1" />
              </div>

              {/* Subtle inactive VS Code panel tabs */}
              <div className="hidden sm:flex items-center gap-4 px-4 font-mono text-[11px] tracking-wider text-[#8b949e]">
                <span>OUTPUT</span>
                <span>PROBLEMS</span>
              </div>
            </div>

            {/* Panel action icons */}
            <div className="flex items-center gap-2.5 pr-2 text-[#8b949e]">
              <Plus className="w-3.5 h-3.5" />
              <Trash2 className="w-3.5 h-3.5" />
              <Maximize2 className="w-3 h-3" />
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Terminal body */}
          <div
            ref={bodyRef}
            className="flex-1 overflow-y-auto font-mono px-5 sm:px-6 pt-4 pb-6 bg-[#161b22]"
            style={{ scrollbarWidth: 'none' }}
          >
            {visibleLines.map((lineIndex, renderIdx) => {
              const line = GIT_LOG_LINES[lineIndex];
              return (
                <div
                  key={`${renderIdx}-${lineIndex}`}
                  className={line.kind === 'cmd' || line.kind === 'progress' ? '' : 'animate-fadeInLine'}
                  style={
                    line.kind === 'cmd' || line.kind === 'progress'
                      ? undefined
                      : { animationDuration: '0.16s', animationFillMode: 'both' }
                  }
                >
                  {renderLogLine(line, lineIndex, typedChars, activeTypingLine)}
                </div>
              );
            })}

            {/* Resting blinking cursor when not actively typing inside a cmd line */}
            {activeTypingLine === null && (
              <div className="mt-1">
                <BlinkingCursor />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Inauguration Finale Reveal Card ── */}
      {showReveal && <InaugurationFinaleCard animateEntrance={true} />}

      {/* Inline keyframe styles */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes fadeInLine {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0);   }
        }
        @keyframes revealZoom {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1);    }
        }
        .animate-fadeInLine {
          animation-name: fadeInLine;
        }
      `}</style>
    </div>
  );
}
