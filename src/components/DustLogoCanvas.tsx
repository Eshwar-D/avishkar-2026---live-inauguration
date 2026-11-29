import { useEffect, useRef } from 'react';

export interface DustAnimationState {
  progress: number; // 0 = wide cosmic nebula scatter, 1 = locked into exact logo silhouette
  opacity: number; // 0..1 visibility of the particle layer
  flash: number; // 0..1 crystallization flash burst on bass-drop lock
}

interface DustLogoCanvasProps {
  dustStateRef: React.MutableRefObject<DustAnimationState>;
  crestRef: React.RefObject<SVGSVGElement | null>;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
}

interface DustParticle {
  tx: number;
  ty: number;
  dx: number;
  dy: number;
  extraRadius: number;
  swirlAngle: number;
  delay: number;
  size: number;
  r: number;
  g: number;
  b: number;
  sparklePhase: number;
  wobbleAmp: number;
  prevX: number;
  prevY: number;
  hasPrev: boolean;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  letterSpacingPx: number
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * letterSpacingPx;

  let cursorX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    // Tint "2026" with cyan-purple gradient and "AVISHKAAR " in luminous crisp white
    if (i >= 10) {
      ctx.fillStyle = i >= 12 ? '#a855f7' : '#00f0ff';
    } else {
      ctx.fillStyle = '#f8fafc';
    }
    ctx.fillText(ch, cursorX, centerY);
    cursorX += widths[i] + letterSpacingPx;
  }
}

/**
 * High-density 60fps HTML5 Canvas particle engine that samples the live DOM
 * AVISHKAR 2026 vector crest & typography and reforms it from a swirling
 * cosmic dust vortex synced to the GSAP timeline.
 */
export function DustLogoCanvas({ dustStateRef, crestRef, titleRef }: DustLogoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: DustParticle[] = [];
    let centerX = width * 0.5;
    let centerY = height * 0.5;

    const configureCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const buildParticlesFromDom = () => {
      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      const crestRect = crestRef.current?.getBoundingClientRect();
      const titleRect = titleRef.current?.getBoundingClientRect();

      // Fallback geometry if DOM rects are temporarily unavailable
      const fallbackCrestW = Math.min(112, Math.max(80, width * 0.08));
      const fallbackCrestH = fallbackCrestW * (100 / 120);
      const cRect =
        crestRect && crestRect.width > 10
          ? crestRect
          : {
              left: width * 0.5 - fallbackCrestW / 2,
              top: height * 0.5 - fallbackCrestH - 18,
              width: fallbackCrestW,
              height: fallbackCrestH,
            };

      const computedFontSize = titleRef.current
        ? parseFloat(window.getComputedStyle(titleRef.current).fontSize) || 72
        : Math.min(115, Math.max(48, width * 0.075));

      const tRect =
        titleRect && titleRect.width > 10
          ? titleRect
          : {
              left: width * 0.1,
              top: height * 0.5 - computedFontSize * 0.3,
              width: width * 0.8,
              height: computedFontSize * 1.15,
            };

      centerX = width * 0.5;
      centerY = (cRect.top + tRect.top + tRect.height) * 0.5;

      // 1. Render exact geometric AVISHKAR A-reactor crest onto offscreen canvas
      octx.save();
      const sx = cRect.width / 120;
      const sy = cRect.height / 100;
      octx.translate(cRect.left, cRect.top);
      octx.scale(sx, sy);

      const crestGrad = octx.createLinearGradient(0, 0, 120, 100);
      crestGrad.addColorStop(0, '#00f0ff');
      crestGrad.addColorStop(0.55, '#ffffff');
      crestGrad.addColorStop(1, '#a855f7');

      // Outer A-chevron frame
      octx.beginPath();
      octx.moveTo(60, 6);
      octx.lineTo(112, 92);
      octx.lineTo(84, 92);
      octx.lineTo(60, 48);
      octx.lineTo(36, 92);
      octx.lineTo(8, 92);
      octx.closePath();
      octx.fillStyle = 'rgba(0, 240, 255, 0.55)';
      octx.fill();
      octx.lineWidth = 5.5;
      octx.strokeStyle = crestGrad;
      octx.stroke();

      // Inner reactor prism
      octx.beginPath();
      octx.moveTo(60, 26);
      octx.lineTo(84, 68);
      octx.lineTo(36, 68);
      octx.closePath();
      octx.fillStyle = 'rgba(168, 85, 247, 0.72)';
      octx.fill();
      octx.lineWidth = 2.5;
      octx.strokeStyle = '#00f0ff';
      octx.stroke();

      // Core node
      octx.beginPath();
      octx.arc(60, 79, 6.5, 0, Math.PI * 2);
      octx.fillStyle = '#00f0ff';
      octx.fill();
      octx.restore();

      // 2. Render exact AVISHKAAR 2026 display wordmark matching DOM metrics
      octx.save();
      octx.font = `700 ${computedFontSize}px "Chakra Petch", ui-sans-serif, system-ui, sans-serif`;
      const letterSpacingPx = computedFontSize * 0.18;
      drawSpacedText(
        octx,
        'AVISHKAAR 2026',
        tRect.left + tRect.width * 0.5,
        tRect.top + tRect.height * 0.52,
        letterSpacingPx
      );
      octx.restore();

      // 3. Sample opaque pixels inside the union bounding box
      const minX = Math.max(0, Math.floor(Math.min(cRect.left, tRect.left) - 24));
      const maxX = Math.min(width, Math.ceil(Math.max(cRect.left + cRect.width, tRect.left + tRect.width) + 24));
      const minY = Math.max(0, Math.floor(Math.min(cRect.top, tRect.top) - 24));
      const maxY = Math.min(height, Math.ceil(Math.max(cRect.top + cRect.height, tRect.top + tRect.height) + 24));

      const regionW = Math.max(1, maxX - minX);
      const regionH = Math.max(1, maxY - minY);
      const imageData = octx.getImageData(minX, minY, regionW, regionH).data;

      // Adaptive sampling stride so total particles stay in the 2,600 - 3,600 silky-60fps band
      const rawPoints: Array<{ x: number; y: number; r: number; g: number; b: number }> = [];
      const baseStep = Math.max(2, Math.round(Math.min(width, height) / 310));

      for (let py = 0; py < regionH; py += baseStep) {
        for (let px = 0; px < regionW; px += baseStep) {
          const idx = (py * regionW + px) * 4;
          const alpha = imageData[idx + 3];
          if (alpha > 85) {
            rawPoints.push({
              x: minX + px,
              y: minY + py,
              r: imageData[idx],
              g: imageData[idx + 1],
              b: imageData[idx + 2],
            });
          }
        }
      }

      const maxParticles = 3400;
      const stride = rawPoints.length > maxParticles ? rawPoints.length / maxParticles : 1;
      const maxDim = Math.max(width, height);
      const sampled: DustParticle[] = [];

      for (let i = 0; i < rawPoints.length; i += stride) {
        const pt = rawPoints[Math.floor(i)];
        const dx = pt.x - centerX;
        const dy = pt.y - centerY;
        const isSparkAccent = Math.random() > 0.74;

        // Blend subtle cosmic cyan/purple tints onto white pixels so the dust cloud shimmers
        let r = pt.r;
        let g = pt.g;
        let b = pt.b;
        if (isSparkAccent && r > 200 && g > 200 && b > 200) {
          if (Math.random() > 0.35) {
            r = 0;
            g = 240;
            b = 255;
          } else {
            r = 168;
            g = 85;
            b = 247;
          }
        }

        sampled.push({
          tx: pt.x,
          ty: pt.y,
          dx,
          dy,
          extraRadius: maxDim * (0.28 + Math.random() * 0.62),
          swirlAngle: (1.45 + Math.random() * 1.55) * Math.PI,
          delay: Math.random() * 0.24,
          size: 1.05 + Math.random() * 1.85,
          r,
          g,
          b,
          sparklePhase: Math.random() * Math.PI * 2,
          wobbleAmp: 6 + Math.random() * 16,
          prevX: pt.x,
          prevY: pt.y,
          hasPrev: false,
        });
      }

      // Add ~240 ambient outer cosmic dust wisps that spiral in and evaporate right on lock-in
      for (let i = 0; i < 240; i++) {
        const a = Math.random() * Math.PI * 2;
        const rDist = 20 + Math.random() * 120;
        const tx = centerX + Math.cos(a) * rDist;
        const ty = centerY + Math.sin(a) * (rDist * 0.45);
        sampled.push({
          tx,
          ty,
          dx: tx - centerX,
          dy: ty - centerY,
          extraRadius: maxDim * (0.45 + Math.random() * 0.55),
          swirlAngle: (2.1 + Math.random() * 1.8) * Math.PI,
          delay: Math.random() * 0.2,
          size: 0.9 + Math.random() * 1.4,
          r: i % 3 === 0 ? 168 : 0,
          g: i % 3 === 0 ? 85 : 240,
          b: i % 3 === 0 ? 247 : 255,
          sparklePhase: Math.random() * Math.PI * 2,
          wobbleAmp: 12 + Math.random() * 18,
          prevX: tx,
          prevY: ty,
          hasPrev: false,
        });
      }

      particles = sampled;
    };

    configureCanvas();

    // Wait for web fonts (Chakra Petch) to be ready before sampling exact glyph positions
    const initParticles = async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed with system fallback metrics
      }
      if (!cancelled) {
        buildParticlesFromDom();
      }
    };
    void initParticles();

    const handleResize = () => {
      configureCanvas();
      buildParticlesFromDom();
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;

    const render = () => {
      const { progress, opacity, flash } = dustStateRef.current;

      ctx.clearRect(0, 0, width, height);

      if (opacity > 0.005 && particles.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const clampedProgress = Math.max(0, Math.min(1, progress));

        // Subtle swirling cosmic core vortex glow during coalescence
        if (clampedProgress < 0.99) {
          const vortexRadius = Math.max(120, Math.min(width, height) * (0.55 - clampedProgress * 0.34));
          const vortexGlow = ctx.createRadialGradient(
            centerX,
            centerY,
            8,
            centerX,
            centerY,
            vortexRadius
          );
          const glowStrength = (0.14 + clampedProgress * 0.16) * opacity;
          vortexGlow.addColorStop(0, `rgba(0, 240, 255, ${glowStrength})`);
          vortexGlow.addColorStop(0.5, `rgba(123, 44, 191, ${glowStrength * 0.65})`);
          vortexGlow.addColorStop(1, 'rgba(5, 7, 14, 0)');
          ctx.fillStyle = vortexGlow;
          ctx.fillRect(0, 0, width, height);
        }

        const drawTrails = clampedProgress > 0.04 && clampedProgress < 0.94;
        ctx.lineCap = 'round';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localP = Math.max(0, Math.min(1, (clampedProgress - p.delay) / (1 - p.delay)));
          const inv = 1 - localP;

          // Cosmic vortex trajectory: sweeping spiral that tightens sharply onto exact target (tx, ty)
          const radialFactor = Math.pow(inv, 2.9);
          const angle = p.swirlAngle * Math.pow(inv, 2.15);

          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);

          const rotDx = p.dx * cosA - p.dy * sinA;
          const rotDy = p.dx * sinA + p.dy * cosA;

          const baseAngle = Math.atan2(p.dy, p.dx) + angle;
          const swirlPush = p.extraRadius * radialFactor;
          const wobble = Math.sin(localP * 11 + p.sparklePhase) * p.wobbleAmp * Math.pow(inv, 1.8);

          const x = centerX + rotDx + Math.cos(baseAngle) * swirlPush + Math.cos(baseAngle + 1.57) * wobble;
          const y = centerY + rotDy + Math.sin(baseAngle) * swirlPush + Math.sin(baseAngle + 1.57) * wobble;

          // Mix toward pure white-cyan during crystallization flash at bass-drop lock
          const r = Math.min(255, Math.round(p.r + (255 - p.r) * flash * 0.85));
          const g = Math.min(255, Math.round(p.g + (255 - p.g) * flash * 0.9));
          const b = Math.min(255, Math.round(p.b + (255 - p.b) * flash * 0.95));

          const shimmer = 0.68 + 0.32 * Math.sin(clampedProgress * 22 + p.sparklePhase);
          const alpha = Math.min(1, opacity * (0.28 + localP * 0.72) * shimmer + flash * 0.35);

          // Draw subtle glowing swirl tail while particles are sweeping fast
          if (drawTrails && p.hasPrev) {
            const segDist = Math.hypot(x - p.prevX, y - p.prevY);
            if (segDist > 1.2 && segDist < 90) {
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.38})`;
              ctx.lineWidth = Math.max(0.8, p.size * 0.65);
              ctx.beginPath();
              ctx.moveTo(p.prevX, p.prevY);
              ctx.lineTo(x, y);
              ctx.stroke();
            }
          }

          // Particle core dot
          const particleRadius = p.size * (0.72 + localP * 0.32 + flash * 0.45);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, particleRadius, 0, Math.PI * 2);
          ctx.fill();

          p.prevX = x;
          p.prevY = y;
          p.hasPrev = true;
        }

        ctx.restore();
      } else {
        for (let i = 0; i < particles.length; i++) {
          particles[i].hasPrev = false;
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [dustStateRef, crestRef, titleRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
