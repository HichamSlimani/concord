'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, Handshake, ShieldQuestion } from 'lucide-react';
import { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import { Faction, foundFaction, LIMITS, proposePact } from '@/lib/contract';
import { ownerColor, shortAddress } from '@/lib/format';
import { useToast } from './Toast';
import ConfirmDialog from './ConfirmDialog';
import ConsensusTheater from './ConsensusTheater';

interface Props {
  wallet: WalletState;
  factions: Faction[];
  myFaction: Faction | null;
  setBusy: (b: boolean) => void;
  onActivity: () => void;
}

const CONFIRM_BODY =
  'This submits a transaction on Bradbury Testnet. Network fees apply. Continue?';

function Counter({ value, max }: { value: number; max: number }) {
  const over = value > max;
  return (
    <span
      className="mono"
      style={{ fontSize: 11, color: over ? 'var(--danger)' : 'var(--muted)' }}
    >
      {value}/{max}
    </span>
  );
}

export default function WarRoom({ wallet, factions, myFaction, setBusy, onActivity }: Props) {
  const toast = useToast();

  const ready = !!wallet.address && wallet.onChain;

  return (
    <section id="warroom" style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px' }}>
      <div style={{ marginBottom: 18 }}>
        <span className="label">The war room</span>
        <h2 style={{ fontSize: 'clamp(24px, 3.4vw, 34px)', marginTop: 8 }}>
          Raise a banner, then move for alliance.
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 14.5, marginTop: 8, maxWidth: 640, lineHeight: 1.55 }}>
          Each address may fly a single faction. Once your banner stands, propose a pact to any other
          faction and the arbiter decides whether the network should light a new edge.
        </p>
      </div>

      {!ready && (
        <div className="glass" style={{ padding: 18, marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          <ShieldQuestion size={18} style={{ color: 'var(--accent2)' }} />
          <span style={{ fontSize: 14, color: 'var(--muted)' }}>
            {wallet.address
              ? 'Switch your wallet to Bradbury Testnet 4221 to take the field.'
              : 'Connect a wallet to found a faction and propose pacts.'}
          </span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        <FoundPanel
          wallet={wallet}
          myFaction={myFaction}
          ready={ready}
          setBusy={setBusy}
          onActivity={onActivity}
          notify={toast}
        />
        <ProposePanel
          wallet={wallet}
          factions={factions}
          myFaction={myFaction}
          ready={ready}
          setBusy={setBusy}
          onActivity={onActivity}
          notify={toast}
        />
      </div>
    </section>
  );
}

type Notify = ReturnType<typeof useToast>;

function panelHeader(Icon: typeof Flag, title: string, sub: string) {
  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          display: 'grid',
          placeItems: 'center',
          background: 'rgba(124,108,255,0.14)',
          border: '1px solid rgba(124,108,255,0.25)',
          flexShrink: 0,
        }}
      >
        <Icon size={19} style={{ color: 'var(--accent)' }} />
      </div>
      <div>
        <h3 style={{ fontSize: 18 }}>{title}</h3>
        <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  );
}

// ---- found a faction -----------------------------------------------------

function FoundPanel({
  wallet,
  myFaction,
  ready,
  setBusy,
  onActivity,
  notify,
}: {
  wallet: WalletState;
  myFaction: Faction | null;
  ready: boolean;
  setBusy: (b: boolean) => void;
  onActivity: () => void;
  notify: Notify;
}) {
  const [name, setName] = useState('');
  const [creed, setCreed] = useState('');
  const [confirm, setConfirm] = useState(false);
  const tx = useTransaction();

  const nameOk = name.trim().length >= LIMITS.name.min && name.trim().length <= LIMITS.name.max;
  const creedOk = creed.trim().length >= LIMITS.creed.min && creed.trim().length <= LIMITS.creed.max;
  const valid = nameOk && creedOk;
  const busy = tx.state.phase !== 'idle' && tx.state.phase !== 'confirmed' && tx.state.phase !== 'error';

  if (myFaction) {
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass" style={{ padding: 22 }}>
        {panelHeader(Flag, 'Your banner stands', 'One faction per address')}
        <div
          className="glass"
          style={{ padding: 16, borderLeft: `3px solid ${ownerColor(myFaction.owner)}` }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>
            {myFaction.name}
          </div>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4 }}>
            {myFaction.id} . {shortAddress(myFaction.owner)}
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 10, lineHeight: 1.5 }}>
            {myFaction.creed}
          </p>
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 14 }}>
          Move for alliance in the panel beside this one.
        </div>
      </motion.div>
    );
  }

  const submit = () => {
    if (!wallet.address || !valid) return;
    setConfirm(false);
    const id = notify.push({ kind: 'pending', title: 'Raising your banner', body: 'Awaiting your signature' });
    tx.run({
      account: wallet.address,
      onBusy: setBusy,
      send: (client) => foundFaction(client, name.trim(), creed.trim()),
      onConfirmed: () => {
        notify.update(id, { kind: 'success', title: 'Faction founded', body: `${name.trim()} now flies on the map` });
        setName('');
        setCreed('');
        onActivity();
      },
      onError: (msg) => notify.update(id, { kind: 'error', title: 'Could not found faction', body: msg }),
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass" style={{ padding: 22 }}>
      {panelHeader(Flag, 'Found your faction', 'A name and a creed, settled on-chain')}

      <label className="label" style={{ display: 'block', marginBottom: 6 }}>
        Faction name
      </label>
      <input
        className="field"
        value={name}
        maxLength={80}
        onChange={(e) => setName(e.target.value)}
        placeholder="Aurelian Compact"
        disabled={!ready || busy}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
        <Counter value={name.trim().length} max={LIMITS.name.max} />
      </div>

      <label className="label" style={{ display: 'block', margin: '12px 0 6px' }}>
        Creed
      </label>
      <textarea
        className="field scroll-thin"
        value={creed}
        rows={4}
        maxLength={400}
        onChange={(e) => setCreed(e.target.value)}
        placeholder="What this faction stands for, what it offers, and what it needs from an ally."
        disabled={!ready || busy}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
        <Counter value={creed.trim().length} max={LIMITS.creed.max} />
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        className="btn btn-primary"
        style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
        disabled={!ready || !valid || busy}
        onClick={() => setConfirm(true)}
      >
        {busy ? 'Raising banner' : 'Found faction'}
      </motion.button>

      <ConsensusTheater state={tx.state} />

      <ConfirmDialog
        open={confirm}
        title="Found this faction?"
        body={CONFIRM_BODY}
        confirmLabel="Raise banner"
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </motion.div>
  );
}

// ---- propose a pact ------------------------------------------------------

function ProposePanel({
  wallet,
  factions,
  myFaction,
  ready,
  setBusy,
  onActivity,
  notify,
}: {
  wallet: WalletState;
  factions: Faction[];
  myFaction: Faction | null;
  ready: boolean;
  setBusy: (b: boolean) => void;
  onActivity: () => void;
  notify: Notify;
}) {
  const [target, setTarget] = useState<string>('');
  const [terms, setTerms] = useState('');
  const [confirm, setConfirm] = useState(false);
  const tx = useTransaction();

  const targets = useMemo(
    () => factions.filter((f) => !myFaction || f.id !== myFaction.id),
    [factions, myFaction],
  );

  const termsOk = terms.trim().length >= LIMITS.terms.min && terms.trim().length <= LIMITS.terms.max;
  const valid = !!myFaction && !!target && termsOk;
  const busy = tx.state.phase !== 'idle' && tx.state.phase !== 'confirmed' && tx.state.phase !== 'error';

  const targetName = targets.find((t) => t.id === target)?.name ?? '';

  const submit = () => {
    if (!wallet.address || !valid) return;
    setConfirm(false);
    const id = notify.push({ kind: 'pending', title: 'Proposal dispatched', body: 'The arbiter is weighing your terms' });
    tx.run({
      account: wallet.address,
      onBusy: setBusy,
      send: (client) => proposePact(client, target, terms.trim()),
      onConfirmed: (_status, draft) => {
        const v = draft?.verdict;
        if (v === 'REJECT') {
          notify.update(id, { kind: 'error', title: 'Pact rejected', body: draft?.note || 'The arbiter found the terms not credible' });
        } else if (v === 'STRAINED') {
          notify.update(id, { kind: 'success', title: 'Strained pact forged', body: 'A cautious edge now joins the two factions' });
        } else if (v === 'FORGE') {
          notify.update(id, { kind: 'success', title: 'Alliance forged', body: 'A bright new edge lights the map' });
        } else {
          notify.update(id, { kind: 'success', title: 'Ruling sealed', body: 'The chronicle has been updated' });
        }
        setTerms('');
        setTarget('');
        onActivity();
      },
      onError: (msg) => notify.update(id, { kind: 'error', title: 'Proposal failed', body: msg }),
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass" style={{ padding: 22 }}>
      {panelHeader(Handshake, 'Propose a pact', 'The arbiter rules under consensus')}

      {!myFaction && (
        <div style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 14 }}>
          Found a faction first. An alliance needs a banner of your own to offer.
        </div>
      )}

      <label className="label" style={{ display: 'block', marginBottom: 8 }}>
        Target faction
      </label>
      {targets.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
          No other factions to ally with yet. The map needs more banners.
        </div>
      ) : (
        <div
          className="scroll-thin"
          style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 168, overflowY: 'auto', paddingRight: 4 }}
        >
          {targets.map((f) => {
            const sel = f.id === target;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setTarget(f.id)}
                disabled={!ready || !myFaction || busy}
                style={{
                  textAlign: 'left',
                  background: sel ? 'rgba(124,108,255,0.16)' : 'rgba(7,10,18,0.55)',
                  border: `1px solid ${sel ? 'rgba(124,108,255,0.55)' : 'rgba(124,138,184,0.18)'}`,
                  borderRadius: 12,
                  padding: '10px 12px',
                  cursor: ready && myFaction ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 99,
                    background: ownerColor(f.owner),
                    flexShrink: 0,
                    boxShadow: `0 0 10px ${ownerColor(f.owner)}`,
                  }}
                />
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{f.name}</span>
                  <span className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                    {f.id} . {shortAddress(f.owner)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <label className="label" style={{ display: 'block', margin: '14px 0 6px' }}>
        Proposed terms
      </label>
      <textarea
        className="field scroll-thin"
        value={terms}
        rows={4}
        maxLength={600}
        onChange={(e) => setTerms(e.target.value)}
        placeholder="Offer something concrete and mutual: what each faction gives and gains. Lopsided or coercive terms are rejected."
        disabled={!ready || !myFaction || busy}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
        <Counter value={terms.trim().length} max={LIMITS.terms.max} />
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        className="btn btn-primary"
        style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
        disabled={!ready || !valid || busy}
        onClick={() => setConfirm(true)}
      >
        {busy ? 'Under consensus' : 'Propose pact'}
      </motion.button>

      <ConsensusTheater state={tx.state} />

      <ConfirmDialog
        open={confirm}
        title={`Propose a pact with ${targetName}?`}
        body={CONFIRM_BODY}
        confirmLabel="Send proposal"
        onConfirm={submit}
        onCancel={() => setConfirm(false)}
      />
    </motion.div>
  );
}
