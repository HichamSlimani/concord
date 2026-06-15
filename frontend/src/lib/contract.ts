import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// CONCORD intelligent contract on GenLayer Bradbury Testnet.
// The parent deploy step replaces these all-zero placeholders.
export const CONTRACT_ADDRESS =
  '0xeC46956CE4cDe4185D2EC527cfb186BD91E811A7' as const;
export const DEPLOY_TX =
  '0x507a2de5b590ddf908fdacec8498944b820b39a1271c1aa05b7b221f47bc44fb' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- char limits mirrored from the contract -----------------------------

export const LIMITS = {
  name: { min: 1, max: 40 },
  creed: { min: 1, max: 200 },
  terms: { min: 1, max: 300 },
} as const;

// ---- shapes returned by the contract views -------------------------------

export type Verdict = 'FORGE' | 'STRAINED' | 'REJECT' | '';

export interface Faction {
  id: string;
  name: string;
  creed: string;
  owner: string;
  seq: number;
}

export interface Pact {
  a: string;
  b: string;
  strength: number;
  verdict: Verdict;
}

export interface ChronicleEntry {
  from_id: string;
  to_id: string;
  verdict: Verdict;
  strength: number;
  note: string;
  seq: number;
}

export interface Stats {
  factions: number;
  pacts: number;
  proposals: number;
  strongest: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asVerdict(v: unknown): Verdict {
  const s = str(v).toUpperCase();
  return s === 'FORGE' || s === 'STRAINED' || s === 'REJECT' ? s : '';
}

function asFaction(raw: unknown): Faction {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    name: str(r.name),
    creed: str(r.creed),
    owner: str(r.owner),
    seq: num(r.seq),
  };
}

function asPact(raw: unknown): Pact {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    a: str(r.a),
    b: str(r.b),
    strength: num(r.strength),
    verdict: asVerdict(r.verdict),
  };
}

function asChronicle(raw: unknown): ChronicleEntry {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    from_id: str(r.from_id),
    to_id: str(r.to_id),
    verdict: asVerdict(r.verdict),
    strength: num(r.strength),
    note: str(r.note),
    seq: num(r.seq),
  };
}

export async function fetchFactions(start = 0): Promise<Faction[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_factions', args: [BigInt(start)] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asFaction);
}

export async function fetchPacts(start = 0): Promise<Pact[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_pacts', args: [BigInt(start)] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asPact);
}

export async function fetchChronicle(start = 0): Promise<ChronicleEntry[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_chronicle', args: [BigInt(start)] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asChronicle);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    factions: num(r.factions),
    pacts: num(r.pacts),
    proposals: num(r.proposals),
    strongest: num(r.strongest),
  };
}

// ---- writes --------------------------------------------------------------

export function foundFaction(client: WalletClient, name: string, creed: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'found_faction',
    args: [name, creed],
    value: 0n,
  });
}

export function proposePact(client: WalletClient, toFaction: string, terms: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'propose_pact',
    args: [toFaction, terms],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  verdict: Verdict;
  strength?: number;
  note?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          return {
            verdict: asVerdict(obj.verdict),
            strength: obj.strength !== undefined ? num(obj.strength) : undefined,
            note: obj.note !== undefined ? str(obj.note) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
