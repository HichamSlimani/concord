'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Faction, Pact } from '@/lib/contract';
import { buildGraph, GraphModel, nodeRadius, stepGraph } from '@/lib/graph';
import { strengthColor } from '@/lib/format';

interface HoverEdge {
  x: number;
  y: number;
  a: string;
  b: string;
  strength: number;
  verdict: string;
}

interface Props {
  factions: Faction[];
  pacts: Pact[];
  interactive?: boolean;
  highlightId?: string | null;
  pulseKey?: number; // bump to re-energize the layout after a confirmed pact
  onNodeClick?: (id: string) => void;
  nameOf?: (id: string) => string;
  className?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function NetworkGraph({
  factions,
  pacts,
  interactive = false,
  highlightId = null,
  pulseKey = 0,
  onNodeClick,
  nameOf,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelRef = useRef<GraphModel | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const rafRef = useRef<number | null>(null);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const hoverNodeRef = useRef<string | null>(null);
  const energyRef = useRef(1);
  const reduced = useRef(false);

  const [hoverEdge, setHoverEdge] = useState<HoverEdge | null>(null);
  const [hoverNodeName, setHoverNodeName] = useState<{ x: number; y: number; name: string } | null>(null);

  // Rebuild the model when the data or size changes, preserving prior positions
  // so adding a faction/pact nudges the layout instead of resetting it.
  const rebuild = useCallback(() => {
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    modelRef.current = buildGraph(factions, pacts, w, h, modelRef.current);
    energyRef.current = 1; // re-energize so it re-settles
  }, [factions, pacts]);

  useEffect(() => {
    reduced.current = prefersReducedMotion();
  }, []);

  // Size + DPR handling.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      rebuild();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [rebuild]);

  useEffect(() => {
    rebuild();
  }, [rebuild, pulseKey]);

  // The render + simulation loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stopped = false;

    const draw = () => {
      const { w, h, dpr } = sizeRef.current;
      const model = modelRef.current;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!model) {
        ctx.restore();
        return;
      }

      const hoverNode = hoverNodeRef.current;

      // Edges first so nodes sit on top.
      let nearest: HoverEdge | null = null;
      let nearestDist = 14;
      const mouse = mouseRef.current;
      for (const e of model.edges) {
        const a = model.index.get(e.a);
        const b = model.index.get(e.b);
        if (!a || !b) continue;
        const col = strengthColor(e.strength);
        const lw = 1 + (e.strength / 100) * 4.5;
        const touchesHover =
          hoverNode && (e.a === hoverNode || e.b === hoverNode);
        const touchesHi =
          highlightId && (e.a === highlightId || e.b === highlightId);
        ctx.globalAlpha = touchesHover || touchesHi ? 0.95 : 0.5;
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.shadowColor = col;
        ctx.shadowBlur = 8 + (e.strength / 100) * 16;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        if (interactive && mouse) {
          const d = distToSegment(mouse.x, mouse.y, a.x, a.y, b.x, b.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = {
              x: (a.x + b.x) / 2,
              y: (a.y + b.y) / 2,
              a: e.a,
              b: e.b,
              strength: e.strength,
              verdict: e.verdict,
            };
          }
        }
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // Nodes.
      for (const node of model.nodes) {
        const r = nodeRadius(node);
        const isHover = hoverNode === node.id;
        const isHi = highlightId === node.id;
        // glow halo
        ctx.beginPath();
        ctx.fillStyle = node.color;
        ctx.globalAlpha = isHover || isHi ? 0.32 : 0.16;
        ctx.arc(node.x, node.y, r + (isHover || isHi ? 12 : 7), 0, Math.PI * 2);
        ctx.fill();
        // core
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.fillStyle = node.color;
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();
        // inner highlight
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.globalAlpha = 0.5;
        ctx.arc(node.x - r * 0.28, node.y - r * 0.3, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (isHover || isHi) {
          ctx.beginPath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Tooltip state is driven from the loop but throttled by React batching.
      if (interactive) {
        if (nearest && !hoverNode) {
          setHoverEdge((prev) =>
            prev && prev.a === nearest!.a && prev.b === nearest!.b ? prev : nearest,
          );
        } else if (hoverEdge) {
          setHoverEdge(null);
        }
      }
    };

    const tick = () => {
      if (stopped) return;
      const model = modelRef.current;
      const { w, h } = sizeRef.current;
      const hidden = typeof document !== 'undefined' && document.hidden;
      if (model && !hidden && !reduced.current && energyRef.current > 0.04) {
        energyRef.current = stepGraph(model, { width: w, height: h });
      }
      draw();
      rafRef.current = requestAnimationFrame(tick);
    };

    // Reduced motion: settle synchronously once, then render a frozen frame.
    if (reduced.current && modelRef.current) {
      for (let i = 0; i < 320; i++) {
        stepGraph(modelRef.current, { width: sizeRef.current.w, height: sizeRef.current.h });
      }
      draw();
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      stopped = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive, highlightId, pulseKey]);

  // Pointer handling (interactive maps only).
  const onPointerMove = useCallback(
    (ev: React.PointerEvent<HTMLCanvasElement>) => {
      if (!interactive) return;
      const rect = (ev.target as HTMLCanvasElement).getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      mouseRef.current = { x, y };
      energyRef.current = Math.max(energyRef.current, 0.05); // keep it lively while exploring
      const model = modelRef.current;
      let found: string | null = null;
      let foundName = '';
      let fx = 0;
      let fy = 0;
      if (model) {
        for (const node of model.nodes) {
          const r = nodeRadius(node) + 6;
          const dx = node.x - x;
          const dy = node.y - y;
          if (dx * dx + dy * dy <= r * r) {
            found = node.id;
            foundName = node.name;
            fx = node.x;
            fy = node.y;
            break;
          }
        }
      }
      hoverNodeRef.current = found;
      if (found) {
        setHoverNodeName({ x: fx, y: fy, name: foundName });
        setHoverEdge(null);
      } else {
        setHoverNodeName(null);
      }
      (ev.target as HTMLCanvasElement).style.cursor = found ? 'pointer' : 'default';
    },
    [interactive],
  );

  const onPointerLeave = useCallback(() => {
    mouseRef.current = null;
    hoverNodeRef.current = null;
    setHoverEdge(null);
    setHoverNodeName(null);
  }, []);

  const onClick = useCallback(() => {
    if (!interactive || !onNodeClick) return;
    const id = hoverNodeRef.current;
    if (id) onNodeClick(id);
  }, [interactive, onNodeClick]);

  const label = (id: string) => (nameOf ? nameOf(id) : id);

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onClick={onClick}
        style={{ display: 'block', width: '100%', height: '100%', touchAction: 'pan-y' }}
        aria-hidden="true"
      />
      {hoverNodeName && (
        <div
          className="glass mono"
          style={{
            position: 'absolute',
            left: Math.max(8, hoverNodeName.x + 12),
            top: Math.max(8, hoverNodeName.y - 30),
            padding: '5px 10px',
            fontSize: 11.5,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            color: 'var(--text)',
            zIndex: 5,
          }}
        >
          {hoverNodeName.name}
        </div>
      )}
      {hoverEdge && (
        <div
          className="glass"
          style={{
            position: 'absolute',
            left: Math.min(Math.max(8, hoverEdge.x + 10), (sizeRef.current.w || 0) - 190),
            top: Math.max(8, hoverEdge.y + 10),
            padding: '8px 11px',
            maxWidth: 190,
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <div className="label" style={{ marginBottom: 3 }}>
            {hoverEdge.verdict || 'PACT'} . {hoverEdge.strength}
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.35, color: 'var(--text)' }}>
            {label(hoverEdge.a)} <span style={{ color: 'var(--muted)' }}>and</span> {label(hoverEdge.b)}
          </div>
        </div>
      )}
    </div>
  );
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}
