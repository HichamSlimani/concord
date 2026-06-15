'use client';

export function Skeleton({ h = 16, w = '100%', r = 10 }: { h?: number; w?: number | string; r?: number }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r }} />;
}

export function SkeletonPanel({ lines = 3 }: { lines?: number }) {
  return (
    <div className="glass" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Skeleton h={14} w="40%" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} h={12} w={`${90 - i * 12}%`} />
      ))}
    </div>
  );
}

export function SlowHint({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="label" style={{ marginTop: 10, color: 'var(--muted)' }}>
      Still reaching the war-table, the network is slow right now
    </div>
  );
}
