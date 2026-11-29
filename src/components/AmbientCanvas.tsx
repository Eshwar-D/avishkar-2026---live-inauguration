import { useEffect, useRef } from 'react';
import type { StageState, ThemeTier } from '../lib/stageConfig';

interface AmbientCanvasProps {
  stageState: StageState;
  themeTier: ThemeTier;
  warpIntensityRef: React.MutableRefObject<number>;
}

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  isSecondary: boolean;
}

interface DataStreak {
  angle: number;
  dist: number;
  speed: number;
  length: number;
  width: number;
  isCyan: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

const TIER_COLORS: Record<ThemeTier, { primary: [number, number, number]; secondary: [number, number, number] }> = {
  CYAN: {
    primary: hexToRgb('#58a6ff'),
    secondary: hexToRgb('#bc8cff'),
  },
  AMBER: {
    primary: hexToRgb('#e3b341'),
    secondary: hexToRgb('#ffa116'),
  },
  CRIMSON: {
    primary: hexToRgb('#f85149'),
    secondary: hexToRgb('#bc8cff'),
  },
};

export function AmbientCanvas({ stageState, themeTier, warpIntensityRef }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ stageState, themeTier });

  useEffect(() => {
    stateRef.current = { stageState, themeTier };
  }, [stageState, themeTier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Initialize stars
    const stars: Star[] = Array.from({ length: 160 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.25 + Math.random() * 0.75,
      size: 0.6 + Math.random() * 1.5,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.008 + Math.random() * 0.02,
    }));

    // Initialize floating ambient particles
    const particles: Particle[] = Array.from({ length: 52 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.18 - Math.random() * 0.42,
      radius: 1.2 + Math.random() * 2.4,
      alpha: 0.16 + Math.random() * 0.42,
      isSecondary: Math.random() > 0.62,
    }));

    // Initialize radial data-stream streaks for LAUNCHING override phase
    const streaks: DataStreak[] = Array.from({ length: 110 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: Math.random() * Math.max(width, height) * 0.55,
      speed: 14 + Math.random() * 26,
      length: 55 + Math.random() * 180,
      width: 1 + Math.random() * 2.2,
      isCyan: Math.random() > 0.28,
    }));

    // Smoothly interpolated RGB values
    const curPrimary: [number, number, number] = [...TIER_COLORS[stateRef.current.themeTier].primary];
    const curSecondary: [number, number, number] = [...TIER_COLORS[stateRef.current.themeTier].secondary];

    let gridOffset = 0;
    let rafId = 0;

    const render = () => {
      const { stageState: currentMode, themeTier: currentTier } = stateRef.current;
      const targetColors =
        currentMode === 'STANDBY' || currentMode === 'LAUNCHING'
          ? TIER_COLORS.CYAN
          : TIER_COLORS[currentTier];

      // Smooth color transition
      for (let i = 0; i < 3; i++) {
        curPrimary[i] += (targetColors.primary[i] - curPrimary[i]) * 0.045;
        curSecondary[i] += (targetColors.secondary[i] - curSecondary[i]) * 0.045;
      }

      const [pr, pg, pb] = curPrimary.map(Math.round);
      const [sr, sg, sb] = curSecondary.map(Math.round);
      const warp = Math.max(0, Math.min(1, warpIntensityRef.current));

      // Clear obsidian base
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric radial nebula wash
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxDim = Math.max(width, height);

      const coreGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxDim * 0.58);
      coreGlow.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, ${0.09 + warp * 0.14})`);
      coreGlow.addColorStop(0.42, `rgba(${sr}, ${sg}, ${sb}, ${0.06 + warp * 0.08})`);
      coreGlow.addColorStop(1, 'rgba(13, 17, 23, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      // Perspective cyber-grid floor (bottom 34% of viewport)
      const horizonY = height * 0.68;
      gridOffset = (gridOffset + 0.35 + warp * 4.2) % 44;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, height - horizonY);
      ctx.clip();

      const gridAlpha = 0.085 + warp * 0.12;
      ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${gridAlpha})`;
      ctx.lineWidth = 1;

      // Horizontal perspective lines
      const numRows = 14;
      for (let r = 0; r < numRows; r++) {
        const progress = (r + gridOffset / 44) / numRows;
        const y = horizonY + Math.pow(progress, 2.15) * (height - horizonY);
        ctx.globalAlpha = Math.min(1, progress * 1.15);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Radiating vertical perspective lines
      const numCols = 20;
      ctx.globalAlpha = 0.7;
      for (let c = -numCols / 2; c <= numCols / 2; c++) {
        const spreadTop = c * (width * 0.055);
        const spreadBottom = c * (width * 0.17);
        ctx.beginPath();
        ctx.moveTo(cx + spreadTop, horizonY);
        ctx.lineTo(cx + spreadBottom, height);
        ctx.stroke();
      }

      // Soft horizon fade mask
      const horizonMask = ctx.createLinearGradient(0, horizonY, 0, horizonY + 80);
      horizonMask.addColorStop(0, 'rgba(13, 17, 23, 1)');
      horizonMask.addColorStop(1, 'rgba(13, 17, 23, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = horizonMask;
      ctx.fillRect(0, horizonY, width, 85);
      ctx.restore();

      // Starfield
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.twinklePhase += s.twinkleSpeed;
        const alpha = 0.22 + (Math.sin(s.twinklePhase) * 0.5 + 0.5) * 0.55;
        ctx.fillStyle = `rgba(240, 248, 255, ${alpha * s.z})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.z, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating ambient particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy * (1 + warp * 3);

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.fillStyle = p.isSecondary
          ? `rgba(${sr}, ${sg}, ${sb}, ${p.alpha})`
          : `rgba(${pr}, ${pg}, ${pb}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // High-velocity radial data-stream streaks during LAUNCHING override
      if (warp > 0.02) {
        const maxRadius = Math.hypot(cx, cy) + 220;
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < streaks.length; i++) {
          const st = streaks[i];
          st.dist += st.speed * (0.45 + warp * 1.9);
          if (st.dist > maxRadius) {
            st.dist = 18 + Math.random() * 65;
            st.angle = Math.random() * Math.PI * 2;
          }

          const len = st.length * (0.35 + warp * 1.15);
          const x1 = cx + Math.cos(st.angle) * st.dist;
          const y1 = cy + Math.sin(st.angle) * st.dist;
          const x2 = cx + Math.cos(st.angle) * (st.dist + len);
          const y2 = cy + Math.sin(st.angle) * (st.dist + len);

          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          if (st.isCyan) {
            grad.addColorStop(0, `rgba(88, 166, 255, 0)`);
            grad.addColorStop(0.65, `rgba(88, 166, 255, ${0.65 * warp})`);
            grad.addColorStop(1, `rgba(255, 255, 255, ${0.95 * warp})`);
          } else {
            grad.addColorStop(0, `rgba(188, 140, 255, 0)`);
            grad.addColorStop(0.7, `rgba(188, 140, 255, ${0.62 * warp})`);
            grad.addColorStop(1, `rgba(88, 166, 255, ${0.85 * warp})`);
          }

          ctx.strokeStyle = grad;
          ctx.lineWidth = st.width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [warpIntensityRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
