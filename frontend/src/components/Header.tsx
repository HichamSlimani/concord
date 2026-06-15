'use client';

import { WalletState } from '@/hooks/useWallet';
import WalletControl from './WalletControl';

export default function Header({ wallet }: { wallet: WalletState }) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        justifyContent: 'center',
        padding: '16px 16px 0',
        pointerEvents: 'none',
      }}
    >
      <div
        className="glass glass-raised"
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          padding: '10px 14px 10px 18px',
          width: 'min(100%, 1180px)',
          borderRadius: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            className="pulse-dot"
            title="Live on Bradbury 4221"
            style={{
              width: 9,
              height: 9,
              borderRadius: 99,
              background: 'var(--accent)',
              boxShadow: '0 0 12px var(--accent)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: '0.16em',
            }}
          >
            CONCORD
          </span>
          <span
            className="label"
            style={{
              display: 'none',
              marginLeft: 4,
            }}
          >
            alliance network
          </span>
        </div>
        <WalletControl wallet={wallet} />
      </div>
    </header>
  );
}
