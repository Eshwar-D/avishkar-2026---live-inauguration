import confetti from 'canvas-confetti';

export type StageState = 'STANDBY' | 'LAUNCHING' | 'COUNTDOWN';
export type ThemeTier = 'CYAN' | 'AMBER' | 'CRIMSON';

export const DURATION_24H_MS = 24 * 60 * 60 * 1000;
export const SUBMISSION_WARNING_MS = 15 * 60 * 1000;
export const STORAGE_END_TIME_KEY = 'avishkar_2026_end_time';

export type PartnerLogoTreatment = 'black-badge' | 'transparent' | 'white-wide';

export interface PartnerLogo {
  id: string;
  src: string;
  alt: string;
  treatment: PartnerLogoTreatment;
}

export interface TopCornerLogo {
  id: string;
  src: string;
  alt: string;
}

const BASE = import.meta.env.BASE_URL;

export const TOP_CORNER_LOGOS: {
  topLeft: TopCornerLogo;
  topRight: TopCornerLogo;
} = {
  topLeft: {
    id: 'jnnce-shimoga',
    src: `${BASE}assets/logos/jnnce-shimoga.jpg`,
    alt: 'J.N.N. College of Engineering, Shimoga',
  },
  topRight: {
    id: 'nes-shivamogga',
    src: `${BASE}assets/logos/nes-shivamogga.jpg`,
    alt: 'National Education Society (R), Shivamogga',
  },
};

export const PARTNER_LOGOS: readonly PartnerLogo[] = [
  {
    id: 'ieee-jnnce',
    src: `${BASE}assets/logos/ieee-jnnce.png`,
    alt: 'IEEE JNNCE Student Branch',
    treatment: 'transparent',
  },
  {
    id: 'ieee-mangalore',
    src: `${BASE}assets/logos/ieee-mangalore-subsection.jpg`,
    alt: 'IEEE Mangalore Subsection',
    treatment: 'white-wide',
  },
  {
    id: 'ieee-wie',
    src: `${BASE}assets/logos/ieee-wie.png`,
    alt: 'IEEE Women in Engineering',
    treatment: 'transparent',
  },
  {
    id: 'ieee-its',
    src: `${BASE}assets/logos/ieee-its.png`,
    alt: 'IEEE Information Theory Society',
    treatment: 'transparent',
  },
  {
    id: 'iic-mhrd',
    src: `${BASE}assets/logos/iic-mhrd.png`,
    alt: "Institution's Innovation Council",
    treatment: 'transparent',
  },
  {
    id: 'xcoder',
    src: `${BASE}assets/logos/xcoder.png`,
    alt: 'X-Coder An Xtreme Debugger',
    treatment: 'transparent',
  },
];

export function isSubmissionWarningActive(remainingMs: number): boolean {
  if (remainingMs <= 0) return false;
  const displaySeconds = Math.ceil(remainingMs / 1000);
  return displaySeconds > 0 && displaySeconds <= SUBMISSION_WARNING_MS / 1000;
}

export interface ThemePalette {
  tier: ThemeTier;
  primary: string;
  secondary: string;
  glowRgba: string;
  subtleBgRgba: string;
  borderRgba: string;
  phaseStatusLabel: string;
}

export function resolveThemePalette(remainingMs: number, isFinished: boolean): ThemePalette {
  const hoursLeft = remainingMs / (1000 * 60 * 60);

  if (isFinished || hoursLeft < 1) {
    return {
      tier: 'CRIMSON',
      primary: '#ff2a55',
      secondary: '#ff6b35',
      glowRgba: 'rgba(255, 42, 85, 0.45)',
      subtleBgRgba: 'rgba(255, 42, 85, 0.12)',
      borderRgba: 'rgba(255, 42, 85, 0.38)',
      phaseStatusLabel: isFinished ? 'FINAL HORN // EVENT CONCLUDED' : 'FINAL HOUR // CRITICAL SPRINT',
    };
  }

  if (hoursLeft <= 12) {
    return {
      tier: 'AMBER',
      primary: '#ff9e00',
      secondary: '#ff5e00',
      glowRgba: 'rgba(255, 158, 0, 0.42)',
      subtleBgRgba: 'rgba(255, 158, 0, 0.10)',
      borderRgba: 'rgba(255, 158, 0, 0.35)',
      phaseStatusLabel: 'MID-STAGE // BUILD ACCELERATION',
    };
  }

  return {
    tier: 'CYAN',
    primary: '#58a6ff',
    secondary: '#bc8cff',
    glowRgba: 'rgba(88, 166, 255, 0.42)',
    subtleBgRgba: 'rgba(88, 166, 255, 0.09)',
    borderRgba: 'rgba(88, 166, 255, 0.34)',
    phaseStatusLabel: 'SYSTEM LIVE // 24-HOUR MARATHON',
  };
}

export function formatCountdownParts(remainingMs: number): {
  hours: string;
  minutes: string;
  seconds: string;
  totalSeconds: number;
} {
  const clampedMs = Math.max(0, remainingMs);
  const totalSeconds = Math.ceil(clampedMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    totalSeconds,
  };
}

/**
 * Fires staggered physics-based confetti bursts from left, right, and bottom
 * in Neon Cyan, Electric Purple, and Championship Gold.
 * Returns a cleanup function that cancels pending bursts on Shift + R reset.
 */
export function fireLaunchConfetti(): () => void {
  const colors = ['#58a6ff', '#3fb950', '#ffa116', '#ffffff'];
  const timers: number[] = [];

  const schedule = (delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    timers.push(id);
  };

  // Immediate dual side cannons
  confetti({
    particleCount: 90,
    angle: 60,
    spread: 68,
    origin: { x: 0, y: 0.72 },
    colors,
    startVelocity: 62,
    gravity: 0.9,
    ticks: 260,
  });

  confetti({
    particleCount: 90,
    angle: 120,
    spread: 68,
    origin: { x: 1, y: 0.72 },
    colors,
    startVelocity: 62,
    gravity: 0.9,
    ticks: 260,
  });

  // Bottom center upward fountain
  schedule(350, () => {
    confetti({
      particleCount: 110,
      angle: 90,
      spread: 95,
      origin: { x: 0.5, y: 1.02 },
      colors,
      startVelocity: 68,
      gravity: 0.85,
      ticks: 280,
    });
  });

  // Staggered left & right high-altitude volleys
  schedule(900, () => {
    confetti({
      particleCount: 70,
      angle: 55,
      spread: 60,
      origin: { x: 0, y: 0.52 },
      colors,
      startVelocity: 58,
      ticks: 250,
    });
    confetti({
      particleCount: 70,
      angle: 125,
      spread: 60,
      origin: { x: 1, y: 0.52 },
      colors,
      startVelocity: 58,
      ticks: 250,
    });
  });

  // Bottom dual flank bursts
  schedule(1650, () => {
    confetti({
      particleCount: 75,
      angle: 75,
      spread: 70,
      origin: { x: 0.25, y: 1.0 },
      colors,
      startVelocity: 60,
      ticks: 240,
    });
    confetti({
      particleCount: 75,
      angle: 105,
      spread: 70,
      origin: { x: 0.75, y: 1.0 },
      colors,
      startVelocity: 60,
      ticks: 240,
    });
  });

  // Final crown burst
  schedule(2500, () => {
    confetti({
      particleCount: 95,
      angle: 90,
      spread: 115,
      origin: { x: 0.5, y: 0.96 },
      colors,
      startVelocity: 56,
      ticks: 260,
    });
  });

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    confetti.reset();
  };
}

/**
 * Zero-hour (00:00:00) celebration confetti barrage in gold, crimson, and cyan.
 */
export function fireFinaleConfetti(): () => void {
  const colors = ['#ffd700', '#f85149', '#58a6ff', '#ffffff'];
  const timers: number[] = [];

  const schedule = (delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    timers.push(id);
  };

  confetti({
    particleCount: 120,
    angle: 60,
    spread: 75,
    origin: { x: 0, y: 0.78 },
    colors,
    startVelocity: 66,
    ticks: 300,
  });

  confetti({
    particleCount: 120,
    angle: 120,
    spread: 75,
    origin: { x: 1, y: 0.78 },
    colors,
    startVelocity: 66,
    ticks: 300,
  });

  schedule(450, () => {
    confetti({
      particleCount: 140,
      angle: 90,
      spread: 110,
      origin: { x: 0.5, y: 1.0 },
      colors,
      startVelocity: 70,
      ticks: 300,
    });
  });

  schedule(1200, () => {
    confetti({
      particleCount: 85,
      angle: 65,
      spread: 65,
      origin: { x: 0.15, y: 0.95 },
      colors,
      startVelocity: 60,
      ticks: 260,
    });
    confetti({
      particleCount: 85,
      angle: 115,
      spread: 65,
      origin: { x: 0.85, y: 0.95 },
      colors,
      startVelocity: 60,
      ticks: 260,
    });
  });

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    confetti.reset();
  };
}
