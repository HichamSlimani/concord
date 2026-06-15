'use client';

import { motion } from 'framer-motion';
import { TxState } from '@/hooks/useTransaction';
import { verdictMeta } from '@/lib/format';

// Maps the raw on-chain status into diplomatic war-room narration. Timeouts are
// NEVER framed as errors: the network simply rotates the leader and continues.
function narrate(state: TxState): { line: string; tone: 'work' | 'good' | 'bad' } {
  if (state.phase === 'wallet') return { line: 'Awaiting your seal in the wallet', tone: 'work' };
  if (state.phase === 'submitted') return { line: 'Proposal dispatched to the council', tone: 'work' };
  if (state.phase === 'error') return { line: state.error ?? 'The proposal failed', tone: 'bad' };
  if (state.phase === 'confirmed') return { line: 'Consensus sealed on-chain', tone: 'good' };

  switch (state.liveStatus) {
    case 'LEADER_TIMEOUT':
    case 'VALIDATORS_TIMEOUT':
      return { line: 'Envoys ride between courts, talks continue', tone: 'work' };
    case 'PROPOSING':
      return { line: 'The arbiter weighs the terms', tone: 'work' };
    case 'COMMITTING':
      return { line: 'Validators commit their independent rulings', tone: 'work' };
    case 'REVEALING':
      return { line: 'Rulings revealed, consensus forming', tone: 'work' };
    case 'ACCEPTED':
    case 'FINALIZED':
      return { line: 'Consensus sealed on-chain', tone: 'good' };
    default:
      return { line: 'The council deliberates', tone: 'work' };
  }
}

const STAGES = ['Seal', 'Dispatch', 'Deliberate', 'Seal on-chain'];

function stageIndex(state: TxState): number {
  if (state.phase === 'wallet') return 0;
  if (state.phase === 'submitted') return 1;
  if (state.phase === 'consensus') return 2;
  if (state.phase === 'confirmed') return 3;
  return 2;
}

export default function ConsensusTheater({ state }: { state: TxState }) {
  if (state.phase === 'idle') return null;
  const n = narrate(state);
  const active = stageIndex(state);
  const draft = state.draft;
  const meta = draft ? verdictMeta(draft.verdict) : null;

  const toneColor =
    n.tone === 'good' ? 'var(--success)' : n.tone === 'bad' ? 'var(--danger)' : 'var(--accent2)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass"
      style={{ padding: 18, marginTop: 16, borderTop: `2px solid ${toneColor}` }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {n.tone === 'work' && (
          <span
            className="pulse-dot"
            style={{ width: 9, height: 9, borderRadius: 99, background: toneColor }}
          />
        )}
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5 }}>{n.line}</div>
      </div>

      {/* stage rail */}
      <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
        {STAGES.map((s, i) => (
          <div key={s} style={{ flex: 1 }}>
            <div
              style={{
                height: 4,
                borderRadius: 99,
                background:
                  i < active
                    ? 'var(--success)'
                    : i === active
                    ? toneColor
                    : 'rgba(124,138,184,0.18)',
                transition: 'background 0.3s ease',
              }}
            />
            <div
              className="label"
              style={{ marginTop: 6, fontSize: 9, color: i <= active ? 'var(--text)' : 'var(--muted)' }}
            >
              {s}
            </div>
          </div>
        ))}
      </div>

      {/* leader draft peek */}
      {draft && draft.verdict && state.phase !== 'confirmed' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass"
          style={{ marginTop: 14, padding: 12, borderLeft: `3px solid ${meta!.color}` }}
        >
          <div className="label">Leader draft, sealing under consensus</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <span style={{ color: meta!.color, fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              {draft.verdict}
            </span>
            {draft.strength !== undefined && (
              <span className="mono" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                strength {draft.strength}
              </span>
            )}
          </div>
          {draft.note && (
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6, lineHeight: 1.4 }}>
              {draft.note}
            </div>
          )}
        </motion.div>
      )}

      {state.hash && (
        <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 12, wordBreak: 'break-all' }}>
          {state.hash}
        </div>
      )}
    </motion.div>
  );
}
