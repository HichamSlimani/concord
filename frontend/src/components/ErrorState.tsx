'use client';

import { AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface Props {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

export default function ErrorState({ message, diagnostic, onRetry }: Props) {
  return (
    <div className="glass" style={{ padding: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AlertTriangle size={20} style={{ color: 'var(--danger)' }} />
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>
          {diagnostic ? 'Contract unreachable' : 'The reading faltered'}
        </div>
      </div>
      <div style={{ color: 'var(--muted)', fontSize: 13.5, marginTop: 8, lineHeight: 1.5 }}>{message}</div>
      {diagnostic && (
        <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 8 }}>
          {CONTRACT_ADDRESS}
        </div>
      )}
      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        {onRetry && (
          <button className="btn btn-ghost" onClick={onRetry}>
            <RefreshCw size={15} /> Retry
          </button>
        )}
        <a
          className="btn btn-ghost"
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={15} /> Explorer
        </a>
      </div>
    </div>
  );
}
