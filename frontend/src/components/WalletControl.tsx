'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Wallet, ChevronDown, LogOut, AlertCircle } from 'lucide-react';
import { WalletState } from '@/hooks/useWallet';
import { shortAddress } from '@/lib/format';
import { FAUCET } from '@/lib/contract';
import Copyable from './Copyable';

export default function WalletControl({ wallet }: { wallet: WalletState }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  if (!wallet.address) {
    return (
      <button
        className="btn btn-primary"
        onClick={wallet.connect}
        disabled={wallet.connecting}
        style={{ padding: '9px 16px', fontSize: 13.5 }}
      >
        <Wallet size={16} />
        {wallet.connecting ? 'Connecting' : 'Connect'}
      </button>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="btn btn-ghost"
        onClick={() => setOpen((v) => !v)}
        style={{ padding: '8px 12px', fontSize: 13 }}
      >
        {!wallet.onChain && <AlertCircle size={15} style={{ color: 'var(--danger)' }} />}
        <span className="mono">{shortAddress(wallet.address)}</span>
        <ChevronDown size={14} style={{ opacity: 0.6 }} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="glass glass-raised"
            style={{ position: 'absolute', right: 0, top: 'calc(100% + 10px)', width: 268, padding: 16, zIndex: 60 }}
          >
            <div className="label">Connected envoy</div>
            <div style={{ marginTop: 6, fontSize: 13 }}>
              <Copyable value={wallet.address} short={false} />
            </div>

            <div style={{ height: 1, background: 'rgba(124,138,184,0.16)', margin: '14px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--muted)' }}>Balance</span>
              <span className="mono">{wallet.balance ?? '0'} GEN</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 8 }}>
              <span style={{ color: 'var(--muted)' }}>Network</span>
              <span style={{ color: wallet.onChain ? 'var(--success)' : 'var(--danger)' }}>
                {wallet.onChain ? 'Bradbury 4221' : 'Wrong network'}
              </span>
            </div>

            {!wallet.onChain && (
              <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 8 }}>
                Switch to Bradbury Testnet to act.
              </div>
            )}

            <a
              href={FAUCET}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              style={{ width: '100%', justifyContent: 'center', marginTop: 14, fontSize: 13 }}
            >
              Open faucet
            </a>
            <button
              className="btn btn-ghost"
              onClick={() => {
                wallet.disconnect();
                setOpen(false);
              }}
              style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: 13 }}
            >
              <LogOut size={15} /> Disconnect
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
