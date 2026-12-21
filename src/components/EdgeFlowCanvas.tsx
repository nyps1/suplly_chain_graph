import { useReactFlowStoreApi } from '@xyflow/react';
import { memo, useEffect, useRef } from 'react';

export interface FlowEdgeSpec {
  id: string;
  source: string;
  target: string;
  color: string;
  speed: number;
  phaseOffset: number;
}

interface EdgeFlowCanvasProps {
  flowEdges: FlowEdgeSpec[];
}

const CURVATURE = 0.25;

function calculateControlOffset(distance: number, curvature: number): number {
  if (distance >= 0) return 0.5 * distance;
  return curvature * 25 * Math.sqrt(-distance);
}

/**
 * High-performance viewport-sized HTML5 Canvas overlay that renders silky 60fps
 * directional flow pulses along focused/alert supply chain Bezier curves.
 *
 * Reads React Flow's live transform & nodeLookup imperatively via useReactFlowStoreApi()
 * inside requestAnimationFrame so panning and zooming trigger ZERO React re-renders
 * and ZERO SVG stroke-dashoffset main-thread repaints.
 */
export const EdgeFlowCanvas = memo(function EdgeFlowCanvas({ flowEdges }: EdgeFlowCanvasProps) {
  const { viewportStore, nodesStore } = useReactFlowStoreApi();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const edgesRef = useRef<FlowEdgeSpec[]>(flowEdges);

  useEffect(() => {
    edgesRef.current = flowEdges;
  }, [flowEdges]);

  const hasFlowEdges = flowEdges.length > 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Clear immediately when no animated edges are active — idle at 0% CPU
    if (!hasFlowEdges) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let disposed = false;

    const syncCanvasSize = (w: number, h: number) => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.round(w));
      const nextH = Math.max(1, Math.round(h));
      if (nextW === cssWidth && nextH === cssHeight && nextDpr === dpr) return;
      cssWidth = nextW;
      cssHeight = nextH;
      dpr = nextDpr;
      canvas.width = Math.round(nextW * nextDpr);
      canvas.height = Math.round(nextH * nextDpr);
    };

    const drawFrame = (nowMs: number) => {
      if (disposed) return;

      // Pause cleanly when tab is hidden to save battery
      if (document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const activeEdges = edgesRef.current;
      if (activeEdges.length === 0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const vpState = viewportStore.getState();
      const viewW = vpState.width || canvas.clientWidth;
      const viewH = vpState.height || canvas.clientHeight;
      if (viewW <= 0 || viewH <= 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      syncCanvasSize(viewW, viewH);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const [vx, vy, zoom] = vpState.transform;
      const nodeLookup = nodesStore.getState().nodeLookup;
      const nowSec = nowMs * 0.001;

      // Adapt particle visual sizing smoothly across zoom range (0.1x .. 2.5x)
      const zoomScale = Math.max(0.68, Math.min(1.35, Math.sqrt(zoom)));
      const headRadius = 2.6 * zoomScale;
      const coreRadius = 1.15 * zoomScale;
      const tailWidth = 2.4 * zoomScale;
      const particleCount = activeEdges.length > 18 ? 2 : 3;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < activeEdges.length; i++) {
        const edge = activeEdges[i];
        const srcNode = nodeLookup.get(edge.source);
        const tgtNode = nodeLookup.get(edge.target);
        if (!srcNode || !tgtNode) continue;

        const srcPos = srcNode.internals.positionAbsolute;
        const tgtPos = tgtNode.internals.positionAbsolute;
        const srcHandle = srcNode.internals.handleBounds?.source?.[0];
        const tgtHandle = tgtNode.internals.handleBounds?.target?.[0];

        const srcW = srcNode.measured.width ?? (typeof srcNode.style?.width === 'number' ? srcNode.style.width : 280);
        const srcH = srcNode.measured.height ?? (typeof srcNode.style?.height === 'number' ? srcNode.style.height : 92);
        const tgtH = tgtNode.measured.height ?? (typeof tgtNode.style?.height === 'number' ? tgtNode.style.height : 92);

        // Exact Right-handle -> Left-handle world coordinates matching React Flow BezierEdge
        const sx = srcHandle ? srcPos.x + srcHandle.x + srcHandle.width : srcPos.x + srcW;
        const sy = srcHandle ? srcPos.y + srcHandle.y + srcHandle.height * 0.5 : srcPos.y + srcH * 0.5;
        const tx = tgtHandle ? tgtPos.x + tgtHandle.x : tgtPos.x;
        const ty = tgtHandle ? tgtPos.y + tgtHandle.y + tgtHandle.height * 0.5 : tgtPos.y + tgtH * 0.5;

        // Exact cubic Bezier control points matching @xyflow/system getBezierPath (curvature = 0.25)
        const c1x = sx + calculateControlOffset(tx - sx, CURVATURE);
        const c1y = sy;
        const c2x = tx - calculateControlOffset(tx - sx, CURVATURE);
        const c2y = ty;

        // Project curve points to screen space
        const p0x = sx * zoom + vx;
        const p0y = sy * zoom + vy;
        const p1x = c1x * zoom + vx;
        const p1y = c1y * zoom + vy;
        const p2x = c2x * zoom + vx;
        const p2y = c2y * zoom + vy;
        const p3x = tx * zoom + vx;
        const p3y = ty * zoom + vy;

        // Fast AABB frustum cull: skip curves completely outside viewport
        const minX = Math.min(p0x, p1x, p2x, p3x);
        const maxX = Math.max(p0x, p1x, p2x, p3x);
        const minY = Math.min(p0y, p1y, p2y, p3y);
        const maxY = Math.max(p0y, p1y, p2y, p3y);
        if (maxX < -24 || minX > cssWidth + 24 || maxY < -24 || minY > cssHeight + 24) {
          continue;
        }

        // Skip tiny degenerate segments when zoomed extremely far out
        const spanSq = (p3x - p0x) * (p3x - p0x) + (p3y - p0y) * (p3y - p0y);
        if (spanSq < 196) continue;

        // Keep trail length visually consistent regardless of curve pixel length
        const approxLen = Math.sqrt(spanSq);
        const trailSpan = Math.max(0.035, Math.min(0.11, (22 * zoomScale) / approxLen));
        const baseT = nowSec * edge.speed + edge.phaseOffset;

        for (let p = 0; p < particleCount; p++) {
          const t = (baseT + p / particleCount) % 1;

          // Smooth fade-in near source handle and fade-out near target handle
          const edgeFade = t < 0.08 ? t / 0.08 : t > 0.92 ? (1 - t) / 0.08 : 1;
          if (edgeFade <= 0.02) continue;

          // Evaluate head point B(t)
          const mt = 1 - t;
          const mt2 = mt * mt;
          const t2 = t * t;
          const hx = mt2 * mt * p0x + 3 * mt2 * t * p1x + 3 * mt * t2 * p2x + t2 * t * p3x;
          const hy = mt2 * mt * p0y + 3 * mt2 * t * p1y + 3 * mt * t2 * p2y + t2 * t * p3y;

          // Skip particle if head itself is outside viewport
          if (hx < -28 || hx > cssWidth + 28 || hy < -28 || hy > cssHeight + 28) {
            continue;
          }

          // Evaluate mid-trail & tail points so comet curves tightly along Bezier
          const tm = Math.max(0, t - trailSpan * 0.5);
          const mtm = 1 - tm;
          const mx =
            mtm * mtm * mtm * p0x +
            3 * mtm * mtm * tm * p1x +
            3 * mtm * tm * tm * p2x +
            tm * tm * tm * p3x;
          const my =
            mtm * mtm * mtm * p0y +
            3 * mtm * mtm * tm * p1y +
            3 * mtm * tm * tm * p2y +
            tm * tm * tm * p3y;

          const tt = Math.max(0, t - trailSpan);
          const mtt = 1 - tt;
          const bx =
            mtt * mtt * mtt * p0x +
            3 * mtt * mtt * tt * p1x +
            3 * mtt * tt * tt * p2x +
            tt * tt * tt * p3x;
          const by =
            mtt * mtt * mtt * p0y +
            3 * mtt * mtt * tt * p1y +
            3 * mtt * tt * tt * p2y +
            tt * tt * tt * p3y;

          // Soft directional tail streak
          ctx.globalAlpha = 0.52 * edgeFade;
          ctx.strokeStyle = edge.color;
          ctx.lineWidth = tailWidth;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(mx, my, hx, hy);
          ctx.stroke();

          // Luminous directional bead at head
          ctx.globalAlpha = 0.94 * edgeFade;
          ctx.fillStyle = edge.color;
          ctx.beginPath();
          ctx.arc(hx, hy, headRadius, 0, Math.PI * 2);
          ctx.fill();

          // Crisp white specular core for high contrast on daylight canvas
          ctx.globalAlpha = 0.92 * edgeFade;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hx, hy, coreRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [viewportStore, nodesStore, hasFlowEdges]);

  return (
    <canvas
      ref={canvasRef}
      className="scg-edge-flow-canvas"
      aria-hidden="true"
    />
  );
});
