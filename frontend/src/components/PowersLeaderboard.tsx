'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { Faction, Pact } from '@/lib/contract';
import { ownerColor, shortAddress } from '@/lib/format';

interface Props {
  factions: Faction[];
  pacts: Pact[];
}

interface Power {
  faction: Faction;
  total: number;
  allies: number;
}

export default function PowersLeaderboard({ factions, pacts }: Props) {
  const powers = useMemo<Power[]>(() => {
    const totals = new Map<string, { total: number; allies: number }>();
    factions.forEach((f) => totals.set(f.id, { total: 0, allies: 0 }));
    for (const p of pacts) {
      if (totals.has(p.a)) {
        const t = totals.get(p.a)!;
        t.total += p.strength;
        t.allies += 1;
      }
      if (totals.has(p.b)) {
        const t = totals.get(p.b)!;
        t.total += p.strength;
        t.allies += 1;
      }
    }
    return factions
      .map((f) => ({ faction: f, total: totals.get(f.id)?.total ?? 0, allies: totals.get(f.id)?.allies ?? 0 }))
      .sort((a, b) => b.total - a.total || b.allies - a.allies)
      .slice(0, 8);
  }, [factions, pacts]);

  if (factions.length === 0) return null;

  const max = Math.max(1, ...powers.map((p) => p.total));

  return (
    <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Crown size={18} style={{ color: 'var(--accent2)' }} />
        <div>
          <span className="label">Powers</span>
          <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', marginTop: 4 }}>Ranked by alliance weight</h2>
        </div>
      </div>

      <div className="glass" style={{ padding: 10 }}>
        {powers.map((p, i) => (
          <motion.div
            key={p.faction.id}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 12px',
              borderBottom: i < powers.length - 1 ? '1px solid rgba(124,138,184,0.1)' : 'none',
            }}
          >
            <span
              className="mono"
              style={{ width: 22, textAlign: 'right', color: i === 0 ? 'var(--accent2)' : 'var(--muted)', fontSize: 14, fontWeight: 600 }}
            >
              {i + 1}
            </span>
            <span
              style={{ width: 12, height: 12, borderRadius: 99, background: ownerColor(p.faction.owner), flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.faction.name}
                </span>
                <span className="mono" style={{ fontSize: 13, color: 'var(--text)' }}>{p.total}</span>
              </div>
              <div style={{ height: 5, background: 'rgba(124,138,184,0.14)', borderRadius: 99, marginTop: 7, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(p.total / max) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  style={{ height: '100%', background: 'linear-gradient(90deg, var(--accent), var(--accent2))', borderRadius: 99 }}
                />
              </div>
              <div className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 5 }}>
                {p.allies} {p.allies === 1 ? 'ally' : 'allies'} . {shortAddress(p.faction.owner)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
