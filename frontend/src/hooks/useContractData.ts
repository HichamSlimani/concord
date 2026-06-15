'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChronicleEntry,
  Faction,
  fetchChronicle,
  fetchFactions,
  fetchPacts,
  fetchStats,
  Pact,
  Stats,
} from '@/lib/contract';

const POLL_MS = 90_000;
const SLOW_MS = 5_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract|account .* not found/i.test(msg)) {
    return {
      message: 'No contract is deployed at the configured address on Bradbury.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The network is rate limiting reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The war-table is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

export interface NetworkData {
  factions: Faction[];
  pacts: Pact[];
  chronicle: ChronicleEntry[];
  stats: Stats | null;
  loading: boolean;
  slow: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useNetworkData(): NetworkData {
  const [factions, setFactions] = useState<Faction[]>([]);
  const [pacts, setPacts] = useState<Pact[]>([]);
  const [chronicle, setChronicle] = useState<ChronicleEntry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    let slowTimer: ReturnType<typeof setTimeout> | null = null;
    if (alive.current) {
      slowTimer = setTimeout(() => {
        if (alive.current) setSlow(true);
      }, SLOW_MS);
    }
    try {
      const [fs, ps, ch, st] = await Promise.all([
        fetchFactions(0),
        fetchPacts(0),
        fetchChronicle(0),
        fetchStats(),
      ]);
      if (!alive.current) return;
      setFactions(fs);
      setPacts(ps);
      setChronicle(ch);
      setStats(st);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (slowTimer) clearTimeout(slowTimer);
      if (alive.current) {
        setLoading(false);
        setSlow(false);
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  return { factions, pacts, chronicle, stats, loading, slow, error, diagnostic, refresh, setBusy };
}
