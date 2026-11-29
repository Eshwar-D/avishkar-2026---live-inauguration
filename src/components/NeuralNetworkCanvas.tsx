import { useEffect, useRef } from 'react';

export interface NeuralAnimationState {
  veilOpacity: number;
  coreAlpha: number;
  corePulse: number;
  networkGrowth: number;
  pulseActivity: number;
  complexity: number;
  convergence: number;
  activationWave: number;
  canvasOpacity: number;
}

interface NeuralNetworkCanvasProps {
  neuralStateRef: React.MutableRefObject<NeuralAnimationState>;
}

interface NetworkNode {
  rx: number; // Normalized offset from center (-0.48..0.48)
  ry: number; // Normalized offset from center (-0.44..0.44)
  radius: number;
  ring: number; // 0 = seed, 1 = inner/anchor, 2 = mid, 3 = outer
  revealAt: number;
  phase: number;
  isViolet: boolean;
}

interface NetworkEdge {
  from: number;
  to: number;
  revealAt: number;
  isViolet: boolean;
  complexityOnly: boolean;
}

interface DataPacket {
  edgeIndex: number;
  offset: number;
  speed: number;
  reverse: boolean;
  size: number;
  isViolet: boolean;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTopology(): {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  packets: DataPacket[];
} {
  const rand = mulberry32(202604);
  const nodes: NetworkNode[] = [];

  // 0: Central seed node
  nodes.push({
    rx: 0,
    ry: 0,
    radius: 6.5,
    ring: 0,
    revealAt: 0,
    phase: 0,
    isViolet: false,
  });

  // 1..5: Five constellation anchor nodes matching technology label zones
  const anchors: Array<[number, number, boolean]> = [
    [-0.24, -0.22, false],
    [0.24, -0.21, true],
    [-0.3, 0.14, true],
    [0.29, 0.15, false],
    [0.0, -0.31, false],
  ];

  anchors.forEach(([rx, ry, isViolet], idx) => {
    nodes.push({
      rx,
      ry,
      radius: 4.5,
      ring: 1,
      revealAt: 0.04 + idx * 0.04,
      phase: rand() * Math.PI * 2,
      isViolet,
    });
  });

  // 6..25: Mid-ring nodes
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.24;
    const dist = 0.14 + rand() * 0.14;
    nodes.push({
      rx: Math.cos(angle) * dist * 1.15,
      ry: Math.sin(angle) * dist * 0.88,
      radius: 2.6 + rand() * 1.6,
      ring: 2,
      revealAt: 0.14 + (dist - 0.14) * 1.8,
      phase: rand() * Math.PI * 2,
      isViolet: rand() > 0.62,
    });
  }

  // 26..64: Outer complexity web nodes
  for (let i = 0; i < 39; i++) {
    const angle = (i / 39) * Math.PI * 2 + (rand() - 0.5) * 0.22;
    const dist = 0.27 + rand() * 0.2;
    nodes.push({
      rx: Math.cos(angle) * dist * 1.12,
      ry: Math.sin(angle) * dist * 0.84,
      radius: 1.8 + rand() * 1.5,
      ring: 3,
      revealAt: 0.45 + ((dist - 0.27) / 0.2) * 0.45,
      phase: rand() * Math.PI * 2,
      isViolet: rand() > 0.55,
    });
  }

  const edges: NetworkEdge[] = [];
  const edgeKeys = new Set<string>();

  const addEdge = (a: number, b: number, complexityOnly: boolean) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    if (lo === hi) return;
    const key = `${lo}:${hi}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);

    const revealAt = Math.max(nodes[lo].revealAt, nodes[hi].revealAt);
    edges.push({
      from: lo,
      to: hi,
      revealAt,
      isViolet: nodes[lo].isViolet || nodes[hi].isViolet,
      complexityOnly,
    });
  };

  // Connect central seed to anchors and inner mid-ring nodes
  for (let i = 1; i <= 5; i++) {
    addEdge(0, i, false);
  }
  for (let i = 6; i < 14; i++) {
    addEdge(0, i, false);
  }

  // Connect each node to nearest neighbors to form organic neural mesh
  for (let i = 1; i < nodes.length; i++) {
    const distances: Array<{ idx: number; dist: number }> = [];
    for (let j = 1; j < nodes.length; j++) {
      if (i === j) continue;
      const dx = nodes[i].rx - nodes[j].rx;
      const dy = nodes[i].ry - nodes[j].ry;
      distances.push({ idx: j, dist: Math.hypot(dx, dy) });
    }
    distances.sort((a, b) => a.dist - b.dist);

    const linkCount = nodes[i].ring === 1 ? 4 : nodes[i].ring === 2 ? 3 : 2;
    for (let k = 0; k < linkCount && edges.length < 126; k++) {
      const target = distances[k];
      if (target && target.dist < 0.28) {
        const isComplex = nodes[i].ring === 3 || nodes[target.idx].ring === 3;
        addEdge(i, target.idx, isComplex);
      }
    }
  }

  const packets: DataPacket[] = Array.from({ length: 55 }, (_, idx) => ({
    edgeIndex: idx % Math.max(1, edges.length),
    offset: rand(),
    speed: 0.28 + rand() * 0.42,
    reverse: rand() > 0.5,
    size: 1.8 + rand() * 1.4,
    isViolet: rand() > 0.58,
  }));

  return { nodes, edges, packets };
}

/**
 * 60fps HTML5 Canvas Neural Network Awakening, Connection, Convergence & Activation engine.
 */
export function NeuralNetworkCanvas({ neuralStateRef }: NeuralNetworkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { nodes, edges, packets } = buildTopology();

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

    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const state = neuralStateRef.current;
      ctx.clearRect(0, 0, width, height);

      if (state.canvasOpacity <= 0.005) {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const conv = Math.max(0, Math.min(1, state.convergence));
      const growth = Math.max(0, Math.min(1, state.networkGrowth));
      const complexity = Math.max(0, Math.min(1, state.complexity));
      const pulseAct = Math.max(0, Math.min(1, state.pulseActivity));
      const alphaScale = Math.max(0, Math.min(1, state.canvasOpacity));

      // 1. Deep dark awakening veil (transitions cleanly from near-black into ambient canvas)
      if (state.veilOpacity > 0.005) {
        ctx.fillStyle = `rgba(3, 5, 11, ${Math.min(0.98, state.veilOpacity) * alphaScale})`;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Helper to resolve current node screen position (pulls inward gently during convergence)
      const pull = 1 - conv * 0.42;
      const getPos = (idx: number): [number, number] => {
        const n = nodes[idx];
        const drift = Math.sin(now * 0.0012 + n.phase) * 3 * (1 - conv * 0.7);
        return [cx + n.rx * width * pull + drift, cy + n.ry * height * pull + drift * 0.6];
      };

      // 2. Synaptic Connections
      if (growth > 0.01) {
        ctx.lineCap = 'round';
        for (let i = 0; i < edges.length; i++) {
          const edge = edges[i];
          if (edge.complexityOnly && complexity < 0.05) continue;

          const localProgress = Math.max(
            0,
            Math.min(1, (growth - edge.revealAt) / 0.18)
          );
          if (localProgress <= 0.01) continue;

          const [x1, y1] = getPos(edge.from);
          const [x2, y2] = getPos(edge.to);
          const ex = x1 + (x2 - x1) * localProgress;
          const ey = y1 + (y2 - y1) * localProgress;

          const baseAlpha =
            (edge.complexityOnly ? 0.14 + complexity * 0.2 : 0.22 + growth * 0.18) *
            (1 + conv * 0.45) *
            alphaScale;

          ctx.strokeStyle = edge.isViolet
            ? `rgba(168, 85, 247, ${Math.min(0.65, baseAlpha)})`
            : `rgba(0, 240, 255, ${Math.min(0.65, baseAlpha)})`;
          ctx.lineWidth = edge.complexityOnly ? 0.9 : 1.25;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      }

      // 3. Glowing Data Pulses & Inward Convergence Streams
      if (pulseAct > 0.02 && growth > 0.08) {
        const speedBoost = 1 + conv * 2.2;
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          const edge = edges[pkt.edgeIndex];
          if (!edge || growth < edge.revealAt + 0.08) continue;
          if (edge.complexityOnly && complexity < 0.2) continue;

          pkt.offset = (pkt.offset + pkt.speed * speedBoost * dt) % 1;

          // During convergence, bias streams inward toward lower-index (closer to center) nodes
          const dirToCenter = edge.from < edge.to;
          const t =
            conv > 0.35
              ? dirToCenter
                ? 1 - pkt.offset
                : pkt.offset
              : pkt.reverse
                ? 1 - pkt.offset
                : pkt.offset;

          const [x1, y1] = getPos(edge.from);
          const [x2, y2] = getPos(edge.to);
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t;

          const glowAlpha = Math.min(1, (0.55 + conv * 0.45) * pulseAct * alphaScale);
          ctx.fillStyle = pkt.isViolet
            ? `rgba(192, 132, 252, ${glowAlpha})`
            : `rgba(0, 240, 255, ${glowAlpha})`;
          ctx.beginPath();
          ctx.arc(px, py, pkt.size * (1 + conv * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Outer & Constellation Nodes
      if (growth > 0.02) {
        for (let i = 1; i < nodes.length; i++) {
          const n = nodes[i];
          const nodeAlpha = Math.max(0, Math.min(1, (growth - n.revealAt) / 0.15));
          if (nodeAlpha <= 0.01) continue;

          const [nx, ny] = getPos(i);
          const pulse = 0.78 + 0.22 * Math.sin(now * 0.004 + n.phase);
          const a = nodeAlpha * pulse * alphaScale;

          // Soft halo
          ctx.fillStyle = n.isViolet
            ? `rgba(168, 85, 247, ${a * 0.26})`
            : `rgba(0, 240, 255, ${a * 0.28})`;
          ctx.beginPath();
          ctx.arc(nx, ny, n.radius * 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Crisp core
          ctx.fillStyle = n.isViolet
            ? `rgba(224, 195, 255, ${a * 0.92})`
            : `rgba(205, 252, 255, ${a * 0.95})`;
          ctx.beginPath();
          ctx.arc(nx, ny, n.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Central Awakening & Convergence Node
      if (state.coreAlpha > 0.01) {
        const cAlpha = Math.min(1, state.coreAlpha) * alphaScale;
        const beat = Math.max(0, state.corePulse);
        const coreRadius = 6 + beat * 8 + conv * 14;
        const haloRadius = 38 + beat * 54 + conv * 110;

        const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, haloRadius);
        coreGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * cAlpha})`);
        coreGrad.addColorStop(0.28, `rgba(0, 240, 255, ${(0.55 + conv * 0.3) * cAlpha})`);
        coreGrad.addColorStop(0.65, `rgba(123, 44, 191, ${(0.22 + conv * 0.25) * cAlpha})`);
        coreGrad.addColorStop(1, 'rgba(5, 7, 14, 0)');

        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle heartbeat ripple ring
        if (beat > 0.04) {
          const ringR = 16 + (1 - beat) * 78;
          ctx.strokeStyle = `rgba(0, 240, 255, ${beat * 0.55 * cAlpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${cAlpha})`;
        ctx.beginPath();
        ctx.arc(cx, cy, coreRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Act 4 Elegant Concentric Energy Activation Wave
      if (state.activationWave > 0.01 && state.activationWave < 0.99) {
        const w = state.activationWave;
        const maxR = Math.hypot(cx, cy) * 1.05;
        const waveR = 18 + w * maxR;
        const waveAlpha = (1 - w) * 0.85 * alphaScale;

        ctx.strokeStyle = `rgba(0, 240, 255, ${waveAlpha})`;
        ctx.lineWidth = 3.2 * (1 - w * 0.6);
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.stroke();

        if (w > 0.08) {
          const innerR = Math.max(10, waveR * 0.76);
          ctx.strokeStyle = `rgba(168, 85, 247, ${waveAlpha * 0.65})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [neuralStateRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
