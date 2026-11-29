import { type FormEvent, useEffect, useRef, useState } from 'react';
import { parseTimeExtensionInput } from '../lib/eventStorage';

interface TimeExtendModalProps {
  onApply: (addedMs: number, formattedLabel: string) => void;
  onCancel: () => void;
}

export function TimeExtendModal({ onApply, onCancel }: TimeExtendModalProps) {
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');
  const [seconds, setSeconds] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const hoursInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const input = hoursInputRef.current;
    if (input) {
      input.focus();
      input.select();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onCancel]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseTimeExtensionInput(hours, minutes, seconds);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    const totalSec = Math.round(parsed.addedMs / 1000);
    const fmtH = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const fmtM = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const fmtS = String(totalSec % 60).padStart(2, '0');
    onApply(parsed.addedMs, `+${fmtH}:${fmtM}:${fmtS}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="extend-time-title"
        className="w-full max-w-md rounded-2xl border border-[#58a6ff]/45 bg-[#161b22]/95 p-6 text-white shadow-[0_0_48px_rgba(88,166,255,0.22)]"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#58a6ff]/90 uppercase">
              OPERATOR CONTROL
            </p>
            <h2
              id="extend-time-title"
              className="mt-1 font-display text-lg font-bold tracking-[0.14em] text-white uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Extend Event Countdown
            </h2>
          </div>
          <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-slate-300">
            SHIFT + E
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] tracking-[0.2em] text-slate-300 uppercase">
                Hours
              </span>
              <input
                ref={hoursInputRef}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={hours}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  setHours(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-lg border border-white/20 bg-[#0d1117] px-3 py-2 text-center font-mono text-xl font-bold text-white focus:border-[#58a6ff] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] tracking-[0.2em] text-slate-300 uppercase">
                Minutes
              </span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={minutes}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  setMinutes(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-lg border border-white/20 bg-[#0d1117] px-3 py-2 text-center font-mono text-xl font-bold text-white focus:border-[#58a6ff] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] tracking-[0.2em] text-slate-300 uppercase">
                Seconds
              </span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={seconds}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  setSeconds(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-lg border border-white/20 bg-[#0d1117] px-3 py-2 text-center font-mono text-xl font-bold text-white focus:border-[#58a6ff] focus:outline-none"
              />
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#ff2a55]/45 bg-[#ff2a55]/12 px-3 py-2 font-mono text-xs text-[#ff6b8a]"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="font-mono text-[11px] tracking-[0.14em] text-slate-400">
              ENTER TO APPLY · ESC TO CANCEL
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-white/20 px-3.5 py-1.5 font-mono text-xs tracking-[0.16em] text-slate-200 uppercase hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg border border-[#58a6ff]/70 bg-[#58a6ff]/18 px-4 py-1.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#58a6ff] uppercase hover:bg-[#58a6ff]/28 cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
