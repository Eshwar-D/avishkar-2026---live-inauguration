import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientCanvas } from './components/AmbientCanvas';
import { CountdownView } from './components/CountdownView';
import { LaunchSequenceView } from './components/LaunchSequenceView';
import { StandbyView } from './components/StandbyView';
import { TimeExtendModal } from './components/TimeExtendModal';
import { audioEngine } from './lib/audioEngine';
import {
  type PersistedEventState,
  RESET_ARM_WINDOW_MS,
  type ResolvedInitialStage,
  clearPersistedEventState,
  createLiveEventState,
  evaluateResetConfirmation,
  extendLiveEventState,
  readPersistedEventState,
  resolveInitialStage,
  writePersistedEventState,
} from './lib/eventStorage';
import {
  DURATION_24H_MS,
  TOP_CORNER_LOGOS,
  type StageState,
  fireFinaleConfetti,
  resolveThemePalette,
} from './lib/stageConfig';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tagName = target.tagName;
  return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT';
}

export default function App() {
  const [initialStage] = useState<ResolvedInitialStage>(() =>
    resolveInitialStage(readPersistedEventState())
  );

  const [stageState, setStageState] = useState<StageState>(initialStage.stageState);
  const [endTime, setEndTime] = useState<number | null>(initialStage.endTime);
  const [remainingMs, setRemainingMs] = useState<number>(initialStage.remainingMs);
  const [operatorNotice, setOperatorNotice] = useState<string | null>(null);
  const [isExtendModalOpen, setIsExtendModalOpen] = useState<boolean>(false);

  const warpIntensityRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(initialStage.startedAt);
  const endTimeRef = useRef<number | null>(initialStage.endTime);
  const isTestSessionRef = useRef<boolean>(false);
  const lastTickSecondRef = useRef<number | null>(null);
  const finaleTriggeredRef = useRef<boolean>(initialStage.finaleAlreadyPlayed);
  const cancelFinaleConfettiRef = useRef<(() => void) | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const resetArmedAtRef = useRef<number | null>(null);
  const resetArmTimerRef = useRef<number | null>(null);

  const showOperatorNotice = useCallback((message: string, durationMs = 1500) => {
    setOperatorNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setOperatorNotice(null);
      noticeTimerRef.current = null;
    }, durationMs);
  }, []);

  const clearFinaleConfetti = useCallback(() => {
    if (cancelFinaleConfettiRef.current) {
      cancelFinaleConfettiRef.current();
      cancelFinaleConfettiRef.current = null;
    }
  }, []);

  const disarmReset = useCallback(() => {
    resetArmedAtRef.current = null;
    if (resetArmTimerRef.current !== null) {
      window.clearTimeout(resetArmTimerRef.current);
      resetArmTimerRef.current = null;
    }
  }, []);

  // Persist recovered countdown state if page refreshed during LAUNCHING
  useEffect(() => {
    if (
      initialStage.recoveredFromLaunch &&
      initialStage.startedAt !== null &&
      initialStage.endTime !== null
    ) {
      writePersistedEventState({
        version: 1,
        phase: 'COUNTDOWN',
        startedAt: initialStage.startedAt,
        endTime: initialStage.endTime,
        finalePlayed: initialStage.finaleAlreadyPlayed,
      });
    }
  }, [initialStage]);

  // Trigger launch from STANDBY (Click, Space, or Enter)
  const handleIgnite = useCallback(() => {
    if (stageState !== 'STANDBY') return;
    audioEngine.unlock();
    clearFinaleConfetti();
    disarmReset();

    const startedAt = Date.now();
    const liveState = createLiveEventState(startedAt);
    writePersistedEventState(liveState);

    isTestSessionRef.current = false;
    startedAtRef.current = liveState.startedAt;
    endTimeRef.current = liveState.endTime;
    finaleTriggeredRef.current = false;
    lastTickSecondRef.current = null;

    setEndTime(liveState.endTime);
    setRemainingMs(DURATION_24H_MS);
    setStageState('LAUNCHING');
  }, [stageState, clearFinaleConfetti, disarmReset]);

  // Invoked cleanly at the end of the GSAP choreography
  const handleLaunchComplete = useCallback(() => {
    const now = Date.now();
    const startedAt = startedAtRef.current ?? now;
    const targetEnd = endTimeRef.current ?? startedAt + DURATION_24H_MS;

    startedAtRef.current = startedAt;
    endTimeRef.current = targetEnd;

    if (!isTestSessionRef.current) {
      writePersistedEventState({
        version: 1,
        phase: 'COUNTDOWN',
        startedAt,
        endTime: targetEnd,
        finalePlayed: false,
      });
    }

    finaleTriggeredRef.current = false;
    lastTickSecondRef.current = null;
    setEndTime(targetEnd);
    setRemainingMs(Math.max(0, targetEnd - now));
    setStageState('COUNTDOWN');
  }, []);

  // Clean abort & return to STANDBY
  const handleHardReset = useCallback(() => {
    audioEngine.stopAll();
    clearFinaleConfetti();
    disarmReset();
    warpIntensityRef.current = 0;
    finaleTriggeredRef.current = false;
    lastTickSecondRef.current = null;
    startedAtRef.current = null;
    endTimeRef.current = null;
    isTestSessionRef.current = false;

    clearPersistedEventState();

    setIsExtendModalOpen(false);
    setEndTime(null);
    setRemainingMs(DURATION_24H_MS);
    setStageState('STANDBY');
  }, [clearFinaleConfetti, disarmReset]);

  // Hidden Reset Shortcut (Shift + R): Double-press confirmation during live event
  const handleResetRequest = useCallback(() => {
    if (stageState === 'STANDBY') return;

    if (isTestSessionRef.current) {
      handleHardReset();
      showOperatorNotice('TEST PREVIEW ENDED');
      return;
    }

    const now = Date.now();
    const decision = evaluateResetConfirmation(resetArmedAtRef.current, now);
    if (decision === 'DEBOUNCE') return;

    if (decision === 'ARM') {
      disarmReset();
      resetArmedAtRef.current = now;
      resetArmTimerRef.current = window.setTimeout(() => {
        resetArmedAtRef.current = null;
        resetArmTimerRef.current = null;
      }, RESET_ARM_WINDOW_MS);
      showOperatorNotice('PRESS SHIFT+R AGAIN TO RESET LIVE EVENT', RESET_ARM_WINDOW_MS);
      return;
    }

    handleHardReset();
    showOperatorNotice('STAGE RESET TO STANDBY');
  }, [stageState, handleHardReset, disarmReset, showOperatorNotice]);

  // Hidden Fast-Forward Test Mode (Shift + T): Ephemeral 10s preview in STANDBY only
  const handleFastForwardTest = useCallback(() => {
    if (stageState !== 'STANDBY' && !isTestSessionRef.current) {
      showOperatorNotice('TEST BLOCKED — LIVE EVENT ACTIVE', 2000);
      return;
    }

    audioEngine.unlock();
    audioEngine.stopAll();
    clearFinaleConfetti();
    disarmReset();
    warpIntensityRef.current = 0;

    const testEnd = Date.now() + 10_000;
    isTestSessionRef.current = true;
    startedAtRef.current = null;
    endTimeRef.current = testEnd;
    finaleTriggeredRef.current = false;
    lastTickSecondRef.current = null;

    setEndTime(testEnd);
    setRemainingMs(10_000);
    setStageState('COUNTDOWN');
    showOperatorNotice('TEST PREVIEW (10S) — NOT SAVED', 2000);
  }, [stageState, clearFinaleConfetti, disarmReset, showOperatorNotice]);

  // Hidden Time Extension Shortcut (Shift + E): Operator-only modal during active live countdown
  const handleOpenExtendModal = useCallback(() => {
    if (isTestSessionRef.current) {
      showOperatorNotice('EXTEND BLOCKED — TEST PREVIEW ACTIVE', 2000);
      return;
    }
    if (stageState === 'STANDBY') {
      showOperatorNotice('NO ACTIVE EVENT TO EXTEND', 2000);
      return;
    }
    if (stageState === 'LAUNCHING') {
      showOperatorNotice('WAIT FOR LAUNCH TO COMPLETE', 2000);
      return;
    }
    if (
      endTimeRef.current === null ||
      endTimeRef.current <= Date.now() ||
      finaleTriggeredRef.current
    ) {
      showOperatorNotice('EVENT ALREADY CONCLUDED — CANNOT EXTEND', 2500);
      return;
    }

    disarmReset();
    setIsExtendModalOpen(true);
  }, [stageState, disarmReset, showOperatorNotice]);

  const handleApplyTimeExtension = useCallback(
    (addedMs: number, formattedLabel: string) => {
      const now = Date.now();
      if (
        isTestSessionRef.current ||
        stageState !== 'COUNTDOWN' ||
        startedAtRef.current === null ||
        endTimeRef.current === null
      ) {
        setIsExtendModalOpen(false);
        showOperatorNotice('EXTEND BLOCKED — NO LIVE COUNTDOWN', 2000);
        return;
      }

      const currentState: PersistedEventState = {
        version: 1,
        phase: 'COUNTDOWN',
        startedAt: startedAtRef.current,
        endTime: endTimeRef.current,
        finalePlayed: finaleTriggeredRef.current,
      };

      const updatedState = extendLiveEventState(currentState, addedMs, now);
      if (!updatedState) {
        setIsExtendModalOpen(false);
        showOperatorNotice('EVENT ALREADY CONCLUDED — CANNOT EXTEND', 2500);
        return;
      }

      writePersistedEventState(updatedState);
      endTimeRef.current = updatedState.endTime;
      lastTickSecondRef.current = null;

      setEndTime(updatedState.endTime);
      setRemainingMs(Math.max(0, updatedState.endTime - now));
      setIsExtendModalOpen(false);
      showOperatorNotice(`EXTENDED BY ${formattedLabel}`, 2000);
    },
    [stageState, showOperatorNotice]
  );

  // High-precision wall-clock countdown loop + visibility recovery + single-fire completion
  useEffect(() => {
    if (stageState !== 'COUNTDOWN' || endTime === null) return;

    let rafId = 0;
    let intervalId: number | null = null;
    let lastRenderedSecond = -1;

    const syncCountdown = (): number => {
      const now = Date.now();
      const delta = Math.max(0, endTime - now);
      const displaySeconds = Math.ceil(delta / 1000);

      if (displaySeconds !== lastRenderedSecond) {
        lastRenderedSecond = displaySeconds;
        setRemainingMs(delta);

        // Silent until final 60 seconds, then subtle synthesized clock ticks
        if (displaySeconds >= 1 && displaySeconds <= 60) {
          if (lastTickSecondRef.current !== displaySeconds) {
            lastTickSecondRef.current = displaySeconds;
            audioEngine.playTick(displaySeconds <= 10);
          }
        }
      }

      // Zero-Hour Finale: Finish horn + celebratory confetti barrage (single-fire)
      if (delta <= 0 && !finaleTriggeredRef.current) {
        finaleTriggeredRef.current = true;
        if (!isTestSessionRef.current && startedAtRef.current !== null) {
          writePersistedEventState({
            version: 1,
            phase: 'COUNTDOWN',
            startedAt: startedAtRef.current,
            endTime,
            finalePlayed: true,
          });
        }
        audioEngine.playFinishHorn();
        clearFinaleConfetti();
        cancelFinaleConfettiRef.current = fireFinaleConfetti();
      }

      return delta;
    };

    const scheduleFrame = () => {
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const delta = syncCountdown();
        if (delta > 0) {
          scheduleFrame();
        }
      });
    };

    const initialDelta = syncCountdown();

    if (initialDelta > 0) {
      scheduleFrame();
      intervalId = window.setInterval(() => {
        const delta = syncCountdown();
        if (delta <= 0 && intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
      }, 500);
    }

    const handleResume = () => {
      if (document.visibilityState === 'hidden') return;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      const delta = syncCountdown();
      if (delta > 0) {
        scheduleFrame();
      } else if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
    };
  }, [stageState, endTime, clearFinaleConfetti]);

  // Global Stage Operator Keyboard Controller
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (isExtendModalOpen || isEditableTarget(event.target)) return;

      const key = event.key;
      const isShiftReset =
        event.shiftKey && !event.ctrlKey && !event.metaKey && key.toLowerCase() === 'r';

      if (!isShiftReset && resetArmedAtRef.current !== null) {
        disarmReset();
      }

      // Shift + R: Hidden Reset to STANDBY (double-press armed during live event)
      if (isShiftReset) {
        event.preventDefault();
        handleResetRequest();
        return;
      }

      // Shift + T: Hidden Fast-Forward to 10s remaining (blocked during live event)
      if (event.shiftKey && !event.ctrlKey && !event.metaKey && key.toLowerCase() === 't') {
        event.preventDefault();
        handleFastForwardTest();
        return;
      }

      // Shift + E: Hidden Operator Time Extension (live countdown only)
      if (
        event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        key.toLowerCase() === 'e'
      ) {
        event.preventDefault();
        handleOpenExtendModal();
        return;
      }

      // Space or Enter in STANDBY: Support USB Big Red Button launch trigger
      if (stageState === 'STANDBY' && (event.code === 'Space' || key === 'Enter')) {
        event.preventDefault();
        handleIgnite();
        return;
      }

      // Keyboard-only stage operator shortcuts (no modifier keys)
      if (!event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
        // F: Toggle Fullscreen Projection
        if (key.toLowerCase() === 'f') {
          event.preventDefault();
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
          } else {
            void document.documentElement.requestFullscreen?.().catch(() => {});
          }
          return;
        }

        // M: Toggle Audio Mute
        if (key.toLowerCase() === 'm') {
          event.preventDefault();
          const nowMuted = audioEngine.toggleMute();
          showOperatorNotice(nowMuted ? 'AUDIO MUTED' : 'AUDIO ACTIVE');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    stageState,
    isExtendModalOpen,
    handleIgnite,
    handleResetRequest,
    handleFastForwardTest,
    handleOpenExtendModal,
    showOperatorNotice,
    disarmReset,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioEngine.stopAll();
      clearFinaleConfetti();
      disarmReset();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, [clearFinaleConfetti, disarmReset]);

  const theme = resolveThemePalette(remainingMs, stageState === 'COUNTDOWN' && remainingMs <= 0);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#05070e] text-[#f8fafc]">
      {/* Layer 0: 60fps Starfield, Cyber-Grid, Ambient Particles & Launch Warp Streaks */}
      <AmbientCanvas
        stageState={stageState}
        themeTier={theme.tier}
        warpIntensityRef={warpIntensityRef}
      />

      {/* Subtle auditorium scanline texture */}
      <div
        aria-hidden="true"
        className="stage-scanlines pointer-events-none fixed inset-0 z-[1] opacity-40"
      />

      {/* Layer 1: Deterministic 3-State Stage Views */}
      {stageState === 'STANDBY' && <StandbyView onIgnite={handleIgnite} />}

      {stageState === 'LAUNCHING' && (
        <LaunchSequenceView
          warpIntensityRef={warpIntensityRef}
          endTime={endTime}
          onComplete={handleLaunchComplete}
        />
      )}

      {stageState === 'COUNTDOWN' && <CountdownView remainingMs={remainingMs} />}

      {/* Fixed Institutional Corner Logos during Launch & Countdown */}
      {(stageState === 'LAUNCHING' || stageState === 'COUNTDOWN') && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between px-6 pt-5 sm:px-8 sm:pt-6">
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20 items-center justify-center rounded-2xl border border-white/15 bg-black p-1.5 shadow-[0_0_24px_rgba(0,0,0,0.65)]">
            <img
              src={TOP_CORNER_LOGOS.topLeft.src}
              alt={TOP_CORNER_LOGOS.topLeft.alt}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20 items-center justify-center rounded-2xl border border-white/15 bg-black p-1.5 shadow-[0_0_24px_rgba(0,0,0,0.65)]">
            <img
              src={TOP_CORNER_LOGOS.topRight.src}
              alt={TOP_CORNER_LOGOS.topRight.alt}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      )}

      {isExtendModalOpen && (
        <TimeExtendModal
          onApply={handleApplyTimeExtension}
          onCancel={() => setIsExtendModalOpen(false)}
        />
      )}

      {/* Fleeting 1.5s Silent Operator Verification Toast (Only on M mute toggle) */}
      {operatorNotice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed right-6 bottom-6 z-50 font-mono text-[11px] tracking-[0.22em] text-slate-300/80 uppercase"
        >
          {operatorNotice}
        </div>
      )}
    </div>
  );
}
