import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import type { HubBridge } from '../../../core/contracts';
import { formatBigNum } from '../../../core/math/bigNum';
import { formatDuration } from '../../../core/math/formatters';
import { RESOURCE_BY_ID } from '../data/resources';
import type { createFoundrySessionStore, FoundryStoreSnapshot } from '../state/foundryStore';
import { AutomationAndContractsPanel } from './AutomationAndContractsPanel';
import { DiagnosticsAndAchievementsPanel } from './DiagnosticsAndAchievementsPanel';
import { PlantView } from './PlantView';
import { ReforgeAndChallengesPanel } from './ReforgeAndChallengesPanel';
import { ResourceSidebar } from './ResourceSidebar';
import { TechTreePanel } from './TechTreePanel';
import { TelemetryHeader } from './TelemetryHeader';
import '../theme.css';

type RightTab = 'tech' | 'auto' | 'reforge' | 'more';
type MobileTab = 'plant' | 'resources' | 'tech' | 'auto' | 'reforge' | 'more';

export function InfiniteFoundryApp({
  bridge,
  store,
}: {
  bridge: HubBridge;
  store: ReturnType<typeof createFoundrySessionStore>;
}) {
  const hydrated = useStore(store, (s: FoundryStoreSnapshot) => s.hydrated);
  const gameState = useStore(store, (s: FoundryStoreSnapshot) => s.gameState);
  const evaluation = useStore(store, (s: FoundryStoreSnapshot) => s.evaluation);
  const buyQty = useStore(store, (s: FoundryStoreSnapshot) => s.buyQty);
  const offlineReport = useStore(store, (s: FoundryStoreSnapshot) => s.offlineReport);
  const recoveryNotice = useStore(store, (s: FoundryStoreSnapshot) => s.recoveryNotice);
  const lastSavedAt = useStore(store, (s: FoundryStoreSnapshot) => s.lastSavedAt);
  const saveError = useStore(store, (s: FoundryStoreSnapshot) => s.saveError);

  const [rightTab, setRightTab] = useState<RightTab>('tech');
  const [mobileTab, setMobileTab] = useState<MobileTab>('plant');
  const [notation, setNotation] = useState(() => bridge.getGlobalSettings().notation);

  useEffect(() => {
    void store.getState().hydrate();
    const unsub = bridge.subscribeGlobalSettings((next) => {
      setNotation(next.notation);
    });
    return unsub;
  }, [bridge, store]);

  const actions = store.getState();

  const contextContent = (tab: RightTab) => {
    switch (tab) {
      case 'tech':
        return (
          <TechTreePanel state={gameState} notation={notation} onResearch={actions.researchTech} />
        );
      case 'auto':
        return (
          <AutomationAndContractsPanel
            state={gameState}
            notation={notation}
            onToggleRule={actions.toggleRule}
            onSetThreshold={actions.setRuleThreshold}
            onDeliverContract={actions.completeContract}
            onAdvanceHelios={actions.buildHeliosPhase}
          />
        );
      case 'reforge':
        return (
          <ReforgeAndChallengesPanel
            state={gameState}
            onReforge={actions.reforge}
            onBuyUpgrade={actions.purchaseReforgeUpgrade}
            onStartChallenge={actions.beginChallenge}
            onQuitChallenge={actions.quitChallenge}
          />
        );
      case 'more':
        return (
          <DiagnosticsAndAchievementsPanel
            state={gameState}
            evaluation={evaluation}
            onExport={actions.exportSaveText}
            onImport={actions.importSaveText}
            onReset={actions.resetRun}
          />
        );
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8 font-mono text-sm text-[var(--if-text-muted)]">
        Inicializando fundición e IndexedDB aislada...
      </div>
    );
  }

  return (
    <div className="if-foundry-shell flex min-h-[75vh] flex-col">
      <TelemetryHeader
        state={gameState}
        evaluation={evaluation}
        onVentHeat={actions.ventHeat}
        onPurgeSlag={actions.purgeSlag}
        lastSavedAt={lastSavedAt}
      />

      {recoveryNotice ? (
        <div className="if-hazard-stripe flex flex-wrap items-center justify-between gap-2 border-b border-[#FACC15]/50 px-4 py-2 text-xs text-[#FDE047]">
          <span>{recoveryNotice}</span>
          <button
            type="button"
            onClick={actions.dismissRecoveryNotice}
            className="font-mono font-bold underline cursor-pointer"
          >
            Entendido
          </button>
        </div>
      ) : null}

      {saveError ? (
        <div className="if-danger-stripe border-b border-[#EF4444]/60 px-4 py-2 font-mono text-xs text-[#FCA5A5]">
          Error de guardado local: {saveError}
        </div>
      ) : null}

      {offlineReport ? (
        <div className="border-b border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[#7DD3FC]">
              Progreso pasivo calculado ({formatDuration(offlineReport.elapsedSeconds)} offline
              {offlineReport.wasClamped ? ', tope 8 h' : ''} — no contabilizado en tiempo activo):
            </p>
            <button
              type="button"
              onClick={actions.dismissOfflineReport}
              className="if-switch px-3 py-1 font-mono text-[10px] font-bold text-[#7DD3FC] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          <p className="mt-1 font-mono text-[11px] text-[var(--if-text)]">
            {offlineReport.gains
              .slice(0, 6)
              .map((g) => `+${formatBigNum(g.amount, notation, 1)} ${RESOURCE_BY_ID[g.id].short}`)
              .join(' · ')}
          </p>
        </div>
      ) : null}

      {/* Navegación móvil táctil (<lg) con tap target >=44px */}
      <nav
        aria-label="Secciones de Infinite Foundry"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-[var(--if-border-strong)] bg-[#111419] px-3 py-2 lg:hidden"
      >
        {(
          [
            ['plant', 'Planta'],
            ['resources', 'Tolvas'],
            ['tech', 'I+D'],
            ['auto', 'PLC/Helios'],
            ['reforge', 'Reforja'],
            ['more', 'Logros'],
          ] as Array<[MobileTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mobileTab === id}
            onClick={() => setMobileTab(id)}
            className={`min-h-[44px] shrink-0 border px-3 font-mono text-[11px] font-bold uppercase cursor-pointer ${
              mobileTab === id
                ? 'border-[#ffaa6b] bg-[var(--if-accent)] text-[#101216]'
                : 'border-[var(--if-border)] bg-[var(--if-surface)] text-[var(--if-text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Layout Desktop 3 columnas / Móvil 1 pestaña */}
      <div className="grid flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[264px_1fr_360px]">
        <div className={mobileTab === 'resources' ? 'block lg:block' : 'hidden lg:block'}>
          <ResourceSidebar state={gameState} evaluation={evaluation} notation={notation} />
        </div>

        <div className={mobileTab === 'plant' ? 'block lg:block' : 'hidden lg:block'}>
          <PlantView
            state={gameState}
            evaluation={evaluation}
            buyQty={buyQty}
            notation={notation}
            onSetBuyQty={actions.setBuyQty}
            onPress={actions.press}
            onBuyMachine={actions.purchaseMachine}
            onSetOverclock={actions.setOverclock}
            onToggleMachine={actions.toggleMachine}
          />
        </div>

        <div
          className={
            mobileTab === 'tech' ||
            mobileTab === 'auto' ||
            mobileTab === 'reforge' ||
            mobileTab === 'more'
              ? 'block lg:block'
              : 'hidden lg:block'
          }
        >
          <div className="if-recess mb-4 hidden grid-cols-4 gap-1 p-1 lg:grid">
            {(
              [
                ['tech', 'I+D'],
                ['auto', 'PLC'],
                ['reforge', 'Reforja'],
                ['more', 'Datos'],
              ] as Array<[RightTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={rightTab === id}
                onClick={() => setRightTab(id)}
                className={`min-h-[38px] font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                  rightTab === id
                    ? 'bg-[var(--if-coolant)] text-[#06090F]'
                    : 'text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="hidden lg:block">{contextContent(rightTab)}</div>
          <div className="lg:hidden">
            {mobileTab === 'tech' ||
            mobileTab === 'auto' ||
            mobileTab === 'reforge' ||
            mobileTab === 'more'
              ? contextContent(mobileTab)
              : null}
          </div>
        </div>
      </div>
    </div>
  );
}
