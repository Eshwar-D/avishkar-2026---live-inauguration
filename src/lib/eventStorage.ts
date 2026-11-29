import {
  DURATION_24H_MS,
  STORAGE_END_TIME_KEY,
  type StageState,
} from './stageConfig';

export const STORAGE_EVENT_STATE_KEY = 'avishkar_2026_event_state';
export const RESET_ARM_MIN_DELAY_MS = 300;
export const RESET_ARM_WINDOW_MS = 3000;
export const MAX_EXTENSION_MS = 168 * 60 * 60 * 1000;

export interface PersistedEventState {
  version: 1;
  phase: 'LAUNCHING' | 'COUNTDOWN';
  startedAt: number;
  endTime: number;
  finalePlayed: boolean;
}

export interface ResolvedInitialStage {
  stageState: StageState;
  startedAt: number | null;
  endTime: number | null;
  remainingMs: number;
  finaleAlreadyPlayed: boolean;
  recoveredFromLaunch: boolean;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createLiveEventState(startedAt: number): PersistedEventState {
  return {
    version: 1,
    phase: 'LAUNCHING',
    startedAt,
    endTime: startedAt + DURATION_24H_MS,
    finalePlayed: false,
  };
}

export function isValidPersistedEventState(value: unknown): value is PersistedEventState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== 1) return false;
  if (candidate.phase !== 'LAUNCHING' && candidate.phase !== 'COUNTDOWN') return false;
  if (
    typeof candidate.startedAt !== 'number' ||
    !Number.isFinite(candidate.startedAt) ||
    candidate.startedAt <= 0
  ) {
    return false;
  }
  if (
    typeof candidate.endTime !== 'number' ||
    !Number.isFinite(candidate.endTime) ||
    candidate.endTime <= candidate.startedAt
  ) {
    return false;
  }
  if (typeof candidate.finalePlayed !== 'boolean') {
    return false;
  }

  return true;
}

export function readPersistedEventState(
  storage: StorageLike | null = getDefaultStorage(),
  now = Date.now()
): PersistedEventState | null {
  if (!storage) return null;

  try {
    const raw = storage.getItem(STORAGE_EVENT_STATE_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      return isValidPersistedEventState(parsed) ? parsed : null;
    }

    const legacyRaw = storage.getItem(STORAGE_END_TIME_KEY);
    if (legacyRaw !== null && legacyRaw.trim().length > 0) {
      const parsedLegacy = Number(legacyRaw);
      if (Number.isFinite(parsedLegacy) && parsedLegacy > 0) {
        return {
          version: 1,
          phase: 'COUNTDOWN',
          startedAt: parsedLegacy - DURATION_24H_MS,
          endTime: parsedLegacy,
          finalePlayed: parsedLegacy <= now,
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function writePersistedEventState(
  state: PersistedEventState,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_EVENT_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function clearPersistedEventState(
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_EVENT_STATE_KEY);
    storage.removeItem(STORAGE_END_TIME_KEY);
  } catch {
    // Ignore storage failures
  }
}

export function resolveInitialStage(
  persisted: PersistedEventState | null,
  now = Date.now()
): ResolvedInitialStage {
  if (persisted === null) {
    return {
      stageState: 'STANDBY',
      startedAt: null,
      endTime: null,
      remainingMs: DURATION_24H_MS,
      finaleAlreadyPlayed: false,
      recoveredFromLaunch: false,
    };
  }

  const remainingMs = Math.max(0, persisted.endTime - now);
  return {
    stageState: 'COUNTDOWN',
    startedAt: persisted.startedAt,
    endTime: persisted.endTime,
    remainingMs,
    finaleAlreadyPlayed: persisted.finalePlayed,
    recoveredFromLaunch: persisted.phase === 'LAUNCHING',
  };
}

export function evaluateResetConfirmation(
  armedAt: number | null,
  now: number
): 'ARM' | 'DEBOUNCE' | 'CONFIRM' {
  if (armedAt === null || now - armedAt > RESET_ARM_WINDOW_MS) {
    return 'ARM';
  }
  if (now - armedAt < RESET_ARM_MIN_DELAY_MS) {
    return 'DEBOUNCE';
  }
  return 'CONFIRM';
}

export type TimeExtensionParseResult =
  | { ok: true; addedMs: number; hours: number; minutes: number; seconds: number }
  | { ok: false; error: string };

const WHOLE_NUMBER_RE = /^\d+$/;

function parseNonNegativeWholePart(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return 0;
  if (!WHOLE_NUMBER_RE.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 0) return null;
  return value;
}

export function parseTimeExtensionInput(
  hoursRaw: string,
  minutesRaw: string,
  secondsRaw: string
): TimeExtensionParseResult {
  const hours = parseNonNegativeWholePart(hoursRaw);
  const minutes = parseNonNegativeWholePart(minutesRaw);
  const seconds = parseNonNegativeWholePart(secondsRaw);

  if (hours === null || minutes === null || seconds === null) {
    return {
      ok: false,
      error: 'Enter non-negative whole numbers only for hours, minutes, and seconds.',
    };
  }

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  if (!Number.isSafeInteger(totalSeconds) || totalSeconds <= 0) {
    return {
      ok: false,
      error: 'Enter a duration greater than 0 seconds.',
    };
  }

  const addedMs = totalSeconds * 1000;
  if (!Number.isSafeInteger(addedMs) || addedMs > MAX_EXTENSION_MS) {
    return {
      ok: false,
      error: 'Extension cannot exceed 168 hours.',
    };
  }

  return { ok: true, addedMs, hours, minutes, seconds };
}

export function extendLiveEventState(
  current: PersistedEventState,
  addedMs: number,
  now = Date.now()
): PersistedEventState | null {
  if (!Number.isFinite(addedMs) || addedMs <= 0) {
    return null;
  }
  if (current.endTime <= now || current.finalePlayed) {
    return null;
  }
  const nextEndTime = current.endTime + addedMs;
  if (!Number.isFinite(nextEndTime) || nextEndTime <= current.startedAt) {
    return null;
  }

  return {
    version: 1,
    phase: current.phase,
    startedAt: current.startedAt,
    endTime: nextEndTime,
    finalePlayed: false,
  };
}
