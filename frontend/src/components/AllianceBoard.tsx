'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Faction, Pact } from '@/lib/contract';
import { ownerColor, shortAddress, verdictMeta } from '@/lib/format';
import NetworkGraph from './NetworkGraph';
import Copyable from './Copyable';
import { EmptyState } from './EmptyState';

interface Props {
  factions: Faction[];
  pacts: Pact[];
  pulseKey: number;
  nameOf: (id: string) => string;
}

export default function AllianceBoard({ factions, pacts, pulseKey, nameOf }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const byId = useMemo(() => {
    const m = new Map<string, Faction>();
    factions.forEach((f) => m.set(f.id, f));
    return m;
  }, [factions]);

  const dossier = selected ? byId.get(selected) ?? null : null;
  const dossierPacts = useMemo(
    () => (dossier ? pacts.filter((p) => p.a === dossier.id || p.b === dossier.id) : []),
    [pacts, dossier],
  );

  return (
    <section id="network" style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div style={{ marginBottom: 18 }}>
        <span className="label">Alliance network</span>
        <h2 style={{ fontSize: 'clamp(24px, 3.4vw, 34px)', marginTop: 8 }}>
          The living map of every treaty.
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 14.5, marginTop: 8, maxWidth: 640, lineHeight: 1.55 }}>
          Nodes are factions, colored by a stable hash of their owner. Edges are forged pacts; the
          brighter and thicker the line, the stronger the bond. Tap a node for its dossier, hover an
          edge to read its ruling.
        </p>
      </div>

      {factions.length === 0 ? (
        <EmptyState
          title="No banners fly yet"
          body="Found the first faction in the war room and this map begins to draw itself."
        />
      ) : (
        <div
          className="glass glass-raised"
          style={{ position: 'relative', height: 'clamp(420px, 64vh, 640px)', overflow: 'hidden', borderRadius: 20 }}
        >
          <NetworkGraph
            factions={factions}
            pacts={pacts}
            interactive
            highlightId={selected}
            pulseKey={pulseKey}
            onNodeClick={setSelected}
            nameOf={nameOf}
          />
          <div
            className="label"
            style={{ position: 'absolute', left: 14, bottom: 12, pointerEvents: 'none' }}
          >
            {factions.length} factions . {pacts.length} edges
          </div>
        </div>
      )}

      <AnimatePresence>
        {dossier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 85,
              background: 'rgba(4,6,12,0.7)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${dossier.name} dossier`}
              initial={{ scale: 0.93, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="glass glass-raised scroll-thin"
              style={{ padding: 24, maxWidth: 460, width: '100%', maxHeight: '82vh', overflowY: 'auto' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 99,
                      background: ownerColor(dossier.owner),
                      boxShadow: `0 0 14px ${ownerColor(dossier.owner)}`,
                    }}
                  />
                  <div>
                    <h3 style={{ fontSize: 20 }}>{dossier.name}</h3>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>
                      {dossier.id}
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-ghost"
                  style={{ padding: 8 }}
                  onClick={() => setSelected(null)}
                  aria-label="Close dossier"
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ marginTop: 14 }}>
                <span className="label">Warden</span>
                <div style={{ marginTop: 4, fontSize: 13 }}>
                  <Copyable value={dossier.owner} short={false} />
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <span className="label">Creed</span>
                <p style={{ fontSize: 14, color: 'var(--text)', marginTop: 6, lineHeight: 1.55 }}>
                  {dossier.creed}
                </p>
              </div>

              <div style={{ marginTop: 18 }}>
                <span className="label">Pacts ({dossierPacts.length})</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {dossierPacts.length === 0 && (
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      No alliances yet. This banner stands alone.
                    </div>
                  )}
                  {dossierPacts
                    .slice()
                    .sort((a, b) => b.strength - a.strength)
                    .map((p, i) => {
                      const otherId = p.a === dossier.id ? p.b : p.a;
                      const meta = verdictMeta(p.verdict);
                      return (
                        <div
                          key={i}
                          className="glass"
                          style={{ padding: '10px 12px', borderLeft: `3px solid ${meta.color}` }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 13.5, fontWeight: 600 }}>{nameOf(otherId)}</span>
                            <span className="mono" style={{ fontSize: 12, color: meta.color }}>
                              {p.verdict} {p.strength}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
