'use client';

import { motion } from 'framer-motion';
import { Flag, Link2, Gavel, Flame } from 'lucide-react';
import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';
import { Skeleton } from './Skeleton';

interface Props {
  stats: Stats | null;
  loading: boolean;
}

const ICONS = [Flag, Link2, Gavel, Flame];

export default function BriefingBand({ stats, loading }: Props) {
  const items = [
    { label: 'Factions', value: stats?.factions ?? 0, hint: 'banners raised' },
    { label: 'Alliances', value: stats?.pacts ?? 0, hint: 'distinct pacts forged' },
    { label: 'Proposals weighed', value: stats?.proposals ?? 0, hint: 'rulings on record' },
    { label: 'Strongest bond', value: stats?.strongest ?? 0, hint: 'peak edge strength' },
  ];

  return (
    <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 14,
        }}
      >
        {items.map((it, i) => {
          const Icon = ICONS[i];
          return (
            <motion.div
              key={it.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="glass"
              style={{ padding: 18 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Icon size={16} style={{ color: 'var(--accent2)' }} />
                <span className="label">{it.label}</span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 36,
                  marginTop: 12,
                  lineHeight: 1,
                }}
              >
                {loading && !stats ? <Skeleton h={32} w="60%" /> : formatFigure(it.value)}
              </div>
              <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 8 }}>{it.hint}</div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
