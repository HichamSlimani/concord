'use client';

import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET } from '@/lib/contract';
import Copyable from './Copyable';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '9px 0', borderBottom: '1px solid rgba(124,138,184,0.1)' }}>
      <span className="label" style={{ alignSelf: 'center' }}>{label}</span>
      <span style={{ fontSize: 13, textAlign: 'right', minWidth: 0 }}>{children}</span>
    </div>
  );
}

export default function Footer() {
  return (
    <footer style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px 64px' }}>
      <div
        className="glass glass-raised"
        style={{
          padding: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 28,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: 'var(--accent)', boxShadow: '0 0 12px var(--accent)' }} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '0.16em' }}>
              CONCORD
            </span>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 14, lineHeight: 1.6, maxWidth: 420 }}>
            An AI-judged, ever-evolving alliance network. Diplomacy is settled by consensus, not by a
            server. Found a banner, argue a pact, and let the arbiter decide whether the constellation
            grows brighter. No deposits, no custody, all state on-chain.
          </p>
        </div>

        <div>
          <span className="label">Coordinates</span>
          <div style={{ marginTop: 6 }}>
            <Row label="Network">
              <span className="mono">Bradbury 4221</span>
            </Row>
            <Row label="Contract">
              <a href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)' }}>
                <Copyable value={CONTRACT_ADDRESS} />
              </a>
            </Row>
            <Row label="Deploy tx">
              <a href={`${EXPLORER}/tx/${DEPLOY_TX}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)' }}>
                <Copyable value={DEPLOY_TX} />
              </a>
            </Row>
            <Row label="Faucet">
              <a href={FAUCET} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)' }}>
                testnet-faucet.genlayer.foundation
              </a>
            </Row>
            <Row label="Explorer">
              <a href={EXPLORER} target="_blank" rel="noreferrer" style={{ color: 'var(--accent2)' }}>
                explorer-bradbury.genlayer.com
              </a>
            </Row>
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 20 }}>
        Built on GenLayer . Judged by AI consensus . Settled on-chain
      </div>
    </footer>
  );
}
