'use client';

import { useCallback, useMemo, useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useNetworkData } from '@/hooks/useContractData';
import { ToastProvider } from '@/components/Toast';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import BriefingBand from '@/components/BriefingBand';
import WarRoom from '@/components/WarRoom';
import AllianceBoard from '@/components/AllianceBoard';
import PowersLeaderboard from '@/components/PowersLeaderboard';
import TreatyChronicle from '@/components/TreatyChronicle';
import Doctrine from '@/components/Doctrine';
import Footer from '@/components/Footer';
import DataErrorBoundary from '@/components/DataErrorBoundary';
import ErrorState from '@/components/ErrorState';
import { sameAddress } from '@/lib/format';

const SECTION_GAP = 56;

export default function Page() {
  const wallet = useWallet();
  const data = useNetworkData();
  const [pulseKey, setPulseKey] = useState(0);

  const onActivity = useCallback(() => {
    setPulseKey((k) => k + 1);
    // brief delay lets the accepted tx propagate before we re-read
    setTimeout(() => data.refresh(), 1500);
    setTimeout(() => data.refresh(), 6000);
  }, [data]);

  const nameById = useMemo(() => {
    const m = new Map<string, string>();
    data.factions.forEach((f) => m.set(f.id, f.name));
    return m;
  }, [data.factions]);

  const nameOf = useCallback((id: string) => nameById.get(id) ?? id, [nameById]);

  const myFaction = useMemo(
    () => data.factions.find((f) => sameAddress(f.owner, wallet.address)) ?? null,
    [data.factions, wallet.address],
  );

  const forge = useCallback(() => {
    document.getElementById('warroom')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <ToastProvider>
      <Header wallet={wallet} />

      <main style={{ paddingBottom: 40 }}>
        {/* Hero graph: survives data errors via a guarded empty constellation. */}
        <DataErrorBoundary title="The hero map could not render" onRetry={data.refresh}>
          <Hero
            factions={data.factions}
            pacts={data.pacts}
            pulseKey={pulseKey}
            loading={data.loading}
            onForge={forge}
            nameOf={nameOf}
          />
        </DataErrorBoundary>

        <div style={{ display: 'flex', flexDirection: 'column', gap: SECTION_GAP, marginTop: SECTION_GAP }}>
          <BriefingBand stats={data.stats} loading={data.loading} />

          {data.error && data.diagnostic && (
            <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px', width: '100%' }}>
              <ErrorState message={data.error} diagnostic onRetry={data.refresh} />
            </div>
          )}

          <WarRoom
            wallet={wallet}
            factions={data.factions}
            myFaction={myFaction}
            setBusy={data.setBusy}
            onActivity={onActivity}
          />

          <DataErrorBoundary title="The network board could not render" onRetry={data.refresh}>
            <AllianceBoard factions={data.factions} pacts={data.pacts} pulseKey={pulseKey} nameOf={nameOf} />
          </DataErrorBoundary>

          <DataErrorBoundary title="The powers board could not render" onRetry={data.refresh}>
            <PowersLeaderboard factions={data.factions} pacts={data.pacts} />
          </DataErrorBoundary>

          <DataErrorBoundary title="The chronicle could not render" onRetry={data.refresh}>
            <TreatyChronicle chronicle={data.chronicle} nameOf={nameOf} />
          </DataErrorBoundary>

          <Doctrine />
        </div>

        <div style={{ marginTop: SECTION_GAP }}>
          <Footer />
        </div>
      </main>
    </ToastProvider>
  );
}
