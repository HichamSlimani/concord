'use client';

import { motion } from 'framer-motion';
import { ScrollText } from 'lucide-react';
import { ChronicleEntry } from '@/lib/contract';
import { verdictMeta } from '@/lib/format';
import { EmptyState } from './EmptyState';

interface Props {
  chronicle: ChronicleEntry[];
  nameOf: (id: string) => string;
}

export default function TreatyChronicle({ chronicle, nameOf }: Props) {
  return (
    <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
        <ScrollText size={18} style={{ color: 'var(--accent2)' }} />
        <div>
          <span className="label">Treaty chronicle</span>
          <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', marginTop: 4 }}>Every ruling, in order</h2>
        </div>
      </div>

      {chronicle.length === 0 ? (
        <EmptyState
          title="The chronicle is blank"
          body="No proposals have been weighed yet. The first pact you propose will be inscribed here, verdict and all."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {chronicle.map((c, i) => {
            const meta = verdictMeta(c.verdict);
            return (
              <motion.div
                key={`${c.seq}-${i}`}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                className="glass"
                style={{ padding: 16, borderLeft: `3px solid ${meta.color}`, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: meta.color,
                    border: `1px solid ${meta.color}`,
                    borderRadius: 8,
                    padding: '3px 8px',
                    flexShrink: 0,
                  }}
                >
                  {c.verdict || 'PENDING'}
                </span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {nameOf(c.from_id)} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>moved toward</span> {nameOf(c.to_id)}
                  </div>
                  {c.note && (
                    <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 5, lineHeight: 1.45 }}>
                      {c.note}
                    </div>
                  )}
                </div>
                <span className="mono" style={{ fontSize: 12.5, color: 'var(--text)', flexShrink: 0 }}>
                  strength {c.strength}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
