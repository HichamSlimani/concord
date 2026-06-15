'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { shortAddress } from '@/lib/format';

interface Props {
  value: string;
  display?: string;
  short?: boolean;
  className?: string;
}

export default function Copyable({ value, display, short = true, className }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard may be blocked */
    }
  };

  const text = display ?? (short ? shortAddress(value) : value);

  return (
    <button
      type="button"
      onClick={copy}
      className={`mono ${className ?? ''}`}
      title={value}
      aria-label={`Copy ${value}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'transparent',
        border: 'none',
        color: 'inherit',
        cursor: 'pointer',
        padding: 0,
        font: 'inherit',
      }}
    >
      <span>{text}</span>
      {copied ? (
        <Check size={13} style={{ color: 'var(--success)' }} />
      ) : (
        <Copy size={13} style={{ opacity: 0.6 }} />
      )}
    </button>
  );
}
