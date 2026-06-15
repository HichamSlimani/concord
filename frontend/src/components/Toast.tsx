'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

export type ToastKind = 'info' | 'success' | 'error' | 'pending';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
}

interface ToastApi {
  push: (t: Omit<Toast, 'id'>) => number;
  dismiss: (id: number) => void;
  update: (id: number, patch: Partial<Omit<Toast, 'id'>>) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const COLOR: Record<ToastKind, string> = {
  info: 'var(--accent)',
  success: 'var(--success)',
  error: 'var(--danger)',
  pending: 'var(--accent2)',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = seq.current++;
      setToasts((ts) => [...ts, { ...t, id }]);
      if (t.kind !== 'pending') {
        setTimeout(() => dismiss(id), 6500);
      }
      return id;
    },
    [dismiss],
  );

  const update = useCallback((id: number, patch: Partial<Omit<Toast, 'id'>>) => {
    setToasts((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    if (patch.kind && patch.kind !== 'pending') {
      setTimeout(() => dismiss(id), 6500);
    }
  }, [dismiss]);

  const api = useMemo(() => ({ push, dismiss, update }), [push, dismiss, update]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          zIndex: 80,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 'min(92vw, 360px)',
        }}
        aria-live="polite"
        role="status"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="glass glass-raised"
              style={{ padding: '12px 14px', borderLeft: `3px solid ${COLOR[t.kind]}` }}
              onClick={() => dismiss(t.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {t.kind === 'pending' && (
                  <span
                    className="pulse-dot"
                    style={{ width: 8, height: 8, borderRadius: 99, background: COLOR[t.kind] }}
                  />
                )}
                <div
                  style={{
                    fontFamily: 'var(--font-display), sans-serif',
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: 'var(--text)',
                  }}
                >
                  {t.title}
                </div>
              </div>
              {t.body && (
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4, lineHeight: 1.4 }}>
                  {t.body}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
