import { Verdict } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Stable color from an owner address: a hue derived from a cheap hash keeps a
// faction the same color across renders, sessions, and the whole network map.
export function ownerHue(owner: string): number {
  let h = 2166136261;
  const s = String(owner || '').toLowerCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 360);
}

export function ownerColor(owner: string, light = 62, sat = 78): string {
  return `hsl(${ownerHue(owner)} ${sat}% ${light}%)`;
}

export interface VerdictMeta {
  color: string;
  label: string;
}

export const VERDICT_META: Record<Exclude<Verdict, ''>, VerdictMeta> = {
  FORGE: { color: 'var(--success)', label: 'Forged' },
  STRAINED: { color: 'var(--accent2)', label: 'Strained' },
  REJECT: { color: 'var(--danger)', label: 'Rejected' },
};

export function verdictMeta(v: Verdict): VerdictMeta {
  if (v === 'FORGE' || v === 'STRAINED' || v === 'REJECT') return VERDICT_META[v];
  return { color: 'var(--muted)', label: 'Pending' };
}

// Edge glow color by strength band, used by the network canvas.
export function strengthColor(strength: number): string {
  if (strength >= 70) return '#46e08a';
  if (strength >= 40) return '#41f0d0';
  return '#7c6cff';
}
