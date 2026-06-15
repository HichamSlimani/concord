import { Faction, Pact } from './contract';
import { ownerColor } from './format';

// A lightweight force-directed layout running on a plain 2D canvas. The choice
// of canvas 2D over three.js is deliberate: the alliance network is a flat
// node-link graph, so a spring/repulsion simulation with requestAnimationFrame
// is lighter, sharper on mobile, and trivially devicePixelRatio aware. The
// physics here are pure data (no DOM), so the same model drives the hero map
// and the interactive board.

export interface GraphNode {
  id: string;
  name: string;
  owner: string;
  color: string;
  degree: number;   // summed alliance strength, drives node radius
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface GraphEdge {
  a: string;
  b: string;
  strength: number;
  verdict: string;
  note?: string;
}

export interface GraphModel {
  nodes: GraphNode[];
  edges: GraphEdge[];
  index: Map<string, GraphNode>;
}

// Deterministic pseudo-random seed so a given faction starts in a stable spot
// (no jitter on every reload before the simulation settles).
function seeded(id: string): { x: number; y: number } {
  let h = 5381;
  for (let i = 0; i < id.length; i++) h = (h * 33) ^ id.charCodeAt(i);
  const a = (h >>> 0) / 4294967295;
  const b = ((h * 2654435761) >>> 0) / 4294967295;
  return { x: a, y: b };
}

export function buildGraph(
  factions: Faction[],
  pacts: Pact[],
  width: number,
  height: number,
  prev?: GraphModel | null,
): GraphModel {
  const cx = width / 2;
  const cy = height / 2;
  const spread = Math.min(width, height) * 0.34;

  const index = new Map<string, GraphNode>();
  const nodes: GraphNode[] = factions.map((f) => {
    const old = prev?.index.get(f.id);
    const s = seeded(f.id);
    const node: GraphNode = {
      id: f.id,
      name: f.name,
      owner: f.owner,
      color: ownerColor(f.owner),
      degree: 0,
      x: old ? old.x : cx + (s.x - 0.5) * 2 * spread,
      y: old ? old.y : cy + (s.y - 0.5) * 2 * spread,
      vx: old ? old.vx : 0,
      vy: old ? old.vy : 0,
    };
    index.set(f.id, node);
    return node;
  });

  const edges: GraphEdge[] = [];
  for (const p of pacts) {
    if (!index.has(p.a) || !index.has(p.b)) continue;
    edges.push({ a: p.a, b: p.b, strength: p.strength, verdict: p.verdict });
    const na = index.get(p.a)!;
    const nb = index.get(p.b)!;
    na.degree += p.strength;
    nb.degree += p.strength;
  }

  return { nodes, edges, index };
}

export interface SimConfig {
  width: number;
  height: number;
  repulsion?: number;
  centerPull?: number;
  damping?: number;
}

// One integration step of the spring/repulsion system. Returns the total
// kinetic energy so callers can detect when the layout has settled.
export function stepGraph(model: GraphModel, cfg: SimConfig): number {
  const { width, height } = cfg;
  const repulsion = cfg.repulsion ?? 5200;
  const centerPull = cfg.centerPull ?? 0.0016;
  const damping = cfg.damping ?? 0.86;
  const cx = width / 2;
  const cy = height / 2;
  const nodes = model.nodes;
  const n = nodes.length;

  // Pairwise repulsion (O(n^2); the page caps factions per page so n stays small).
  for (let i = 0; i < n; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < n; j++) {
      const b = nodes[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 0.01) {
        dx = (Math.random() - 0.5) * 0.5;
        dy = (Math.random() - 0.5) * 0.5;
        d2 = dx * dx + dy * dy + 0.01;
      }
      const dist = Math.sqrt(d2);
      const force = repulsion / d2;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }
  }

  // Spring attraction along edges; stronger pacts pull tighter and stiffer.
  for (const e of model.edges) {
    const a = model.index.get(e.a);
    const b = model.index.get(e.b);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
    const rest = 150 - Math.min(90, e.strength); // strong bonds sit closer
    const stiffness = 0.006 + (e.strength / 100) * 0.02;
    const force = (dist - rest) * stiffness;
    const fx = (dx / dist) * force;
    const fy = (dy / dist) * force;
    a.vx += fx;
    a.vy += fy;
    b.vx -= fx;
    b.vy -= fy;
  }

  let energy = 0;
  const margin = 26;
  for (const node of nodes) {
    node.vx += (cx - node.x) * centerPull;
    node.vy += (cy - node.y) * centerPull;
    node.vx *= damping;
    node.vy *= damping;
    node.x += node.vx;
    node.y += node.vy;
    // Soft walls keep the constellation inside the viewport.
    if (node.x < margin) { node.x = margin; node.vx *= -0.4; }
    if (node.x > width - margin) { node.x = width - margin; node.vx *= -0.4; }
    if (node.y < margin) { node.y = margin; node.vy *= -0.4; }
    if (node.y > height - margin) { node.y = height - margin; node.vy *= -0.4; }
    energy += node.vx * node.vx + node.vy * node.vy;
  }
  return energy;
}

export function nodeRadius(node: GraphNode): number {
  return 9 + Math.min(16, Math.sqrt(node.degree) * 1.5);
}
