'use client';

import { motion } from 'framer-motion';
import { Gavel, GitBranch, Shield, Droplet } from 'lucide-react';
import { FAUCET } from '@/lib/contract';

const POINTS = [
  {
    icon: Gavel,
    title: 'The arbiter rules, validators agree',
    body: 'A pact is judged FORGE, STRAINED, or REJECT by a language-model arbiter. Every validator re-runs the judgment and must agree on the verdict exactly and the strength within tolerance, so no single node decides alone.',
  },
  {
    icon: Shield,
    title: 'Deterministic backstops settle the edge',
    body: 'The verdict, not the raw number, writes the map. REJECT lights no edge. STRAINED is capped so a cautious pact never outshines a true one. FORGE keeps its strength. Identical math on every validator.',
  },
  {
    icon: GitBranch,
    title: 'Edges only strengthen',
    body: 'Re-propose a pact and the brighter strength wins. An alliance between two factions is one undirected edge, keyed by the sorted pair, that deepens over time rather than splitting.',
  },
];

export default function Doctrine() {
  return (
    <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 0.85fr) minmax(280px, 1.15fr)',
          gap: 22,
          alignItems: 'start',
        }}
        className="doctrine-grid"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass glass-raised"
          style={{ padding: 28, position: 'sticky', top: 90 }}
        >
          <span className="label">The doctrine</span>
          <h2 style={{ fontSize: 'clamp(26px, 4vw, 40px)', marginTop: 12, lineHeight: 1.05 }}>
            How an alliance earns its light.
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 14.5, marginTop: 14, lineHeight: 1.6 }}>
            CONCORD is not a guestbook of friendships. The judgment is the settlement: the AI must
            believe a pact is mutually beneficial and credible before the network ever draws it.
          </p>
          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ marginTop: 20 }}
          >
            <Droplet size={15} /> Fund a wallet at the faucet
          </a>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {POINTS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass"
                style={{ padding: 20, display: 'flex', gap: 16 }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(65,240,208,0.12)',
                    border: '1px solid rgba(65,240,208,0.25)',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} style={{ color: 'var(--accent2)' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16.5 }}>{p.title}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 13.5, marginTop: 7, lineHeight: 1.55 }}>
                    {p.body}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
