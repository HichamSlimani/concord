'use client';

import { Compass } from 'lucide-react';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div
      className="glass"
      style={{ padding: '40px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          display: 'grid',
          placeItems: 'center',
          background: 'rgba(124,108,255,0.12)',
          border: '1px solid rgba(124,108,255,0.22)',
        }}
      >
        <Compass size={24} style={{ color: 'var(--accent)' }} />
      </div>
      <h3 style={{ fontSize: 19 }}>{title}</h3>
      <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 420, lineHeight: 1.55 }}>{body}</p>
    </div>
  );
}
