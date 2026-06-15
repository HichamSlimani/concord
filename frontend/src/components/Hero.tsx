'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Faction, Pact } from '@/lib/contract';
import NetworkGraph from './NetworkGraph';

interface Props {
  factions: Faction[];
  pacts: Pact[];
  pulseKey: number;
  loading: boolean;
  onForge: () => void;
  nameOf: (id: string) => string;
}

// A crafted empty constellation: synthetic drifting nodes so the hero is never
// a dead canvas before the first real faction is founded.
const SEED_FACTIONS: Faction[] = Array.from({ length: 7 }).map((_, i) => ({
  id: `seed${i}`,
  name: 'Unclaimed banner',
  creed: '',
  owner: `0x${(i * 0x1f2e3d4c + 0x9a7).toString(16).padStart(40, '0')}`,
  seq: i,
}));
const SEED_PACTS: Pact[] = [
  { a: 'seed0', b: 'seed1', strength: 64, verdict: 'FORGE' },
  { a: 'seed1', b: 'seed2', strength: 38, verdict: 'STRAINED' },
  { a: 'seed2', b: 'seed3', strength: 72, verdict: 'FORGE' },
  { a: 'seed3', b: 'seed4', strength: 30, verdict: 'STRAINED' },
  { a: 'seed4', b: 'seed5', strength: 80, verdict: 'FORGE' },
  { a: 'seed0', b: 'seed5', strength: 46, verdict: 'STRAINED' },
  { a: 'seed5', b: 'seed6', strength: 58, verdict: 'FORGE' },
];

export default function Hero({ factions, pacts, pulseKey, loading, onForge, nameOf }: Props) {
  const empty = !loading && factions.length === 0;
  const showFactions = empty ? SEED_FACTIONS : factions;
  const showPacts = empty ? SEED_PACTS : pacts;

  return (
    <section style={{ position: 'relative', minHeight: 'min(86vh, 760px)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: empty ? 0.55 : 1 }}>
        <NetworkGraph
          factions={showFactions}
          pacts={showPacts}
          pulseKey={pulseKey}
          nameOf={nameOf}
        />
      </div>

      {/* readability scrim toward the bottom-left where the card sits */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(70% 60% at 28% 72%, rgba(7,10,18,0.82), transparent 70%), linear-gradient(180deg, transparent 40%, rgba(7,10,18,0.6))',
        }}
      />

      <div
        style={{
          position: 'relative',
          maxWidth: 1180,
          margin: '0 auto',
          padding: '0 16px',
          minHeight: 'min(86vh, 760px)',
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          className="glass glass-raised"
          style={{ maxWidth: 540, padding: 28, margin: '0 0 56px', borderRadius: 22 }}
        >
          <div className="label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={13} style={{ color: 'var(--accent2)' }} /> AI-judged alliance network
          </div>
          <h1 style={{ fontSize: 'clamp(34px, 6vw, 56px)', lineHeight: 1.02, marginTop: 14 }}>
            Treaties that an arbiter must believe.
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 15.5, lineHeight: 1.6, marginTop: 14 }}>
            Found a faction, then propose a pact to another. An injection-resistant AI arbiter rules it
            FORGE, STRAINED, or REJECT under validator consensus, and only credible, mutually beneficial
            alliances light up the map.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 22, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onForge}>
              Forge a pact <ArrowRight size={16} />
            </button>
            <a
              className="btn btn-ghost"
              href="#network"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('network')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Read the map
            </a>
          </div>
          {empty && (
            <div className="label" style={{ marginTop: 18, color: 'var(--muted)' }}>
              No banners fly yet. Found the first faction and the map begins.
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
