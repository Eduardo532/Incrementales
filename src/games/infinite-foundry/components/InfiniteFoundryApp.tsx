import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import type { HubBridge } from '../../../core/contracts';
import { formatBigNum } from '../../../core/math/bigNum';
import { formatDuration } from '../../../core/math/formatters';
import { foundryAudio } from '../audio/foundryAudio';
import { RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import type { createFoundrySessionStore, FoundryStoreSnapshot } from '../state/foundryStore';
import { AutomationAndModulesPanel, ContractsAndHeliosPanel } from './AutomationAndContractsPanel';
import { CodexModal } from './CodexModal';
import { DiagnosticsAndAchievementsPanel } from './DiagnosticsAndAchievementsPanel';
import { PlantView } from './PlantView';
import { ReforgeAndChallengesPanel } from './ReforgeAndChallengesPanel';
import { MobileResourceSheet, ResourceSidebar } from './ResourceSidebar';
import { TechTreePanel } from './TechTreePanel';
import { TelemetryHeader } from './TelemetryHeader';
import '../theme.css';

type RightTab = 'tech' | 'contracts' | 'plc' | 'reforge' | 'more';
type MobileTab = 'plant' | 'resources' | 'tech' | 'manage';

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
  const migrationNotice = useStore(store, (s: FoundryStoreSnapshot) => s.migrationNotice);
  const saveError = useStore(store, (s: FoundryStoreSnapshot) => s.saveError);
  const ambientEnabled = useStore(store, (s: FoundryStoreSnapshot) => s.ambientEnabled);

  const [rightTab, setRightTab] = useState<RightTab>('tech');
  const [mobileTab, setMobileTab] = useState<MobileTab>('plant');
  const [manageSubTab, setManageSubTab] = useState<'contracts' | 'plc' | 'reforge' | 'more'>(
    'contracts',
  );
  const [codexOpen, setCodexOpen] = useState(false);
  const [highlightedTechId, setHighlightedTechId] = useState<string | null>(null);
  const [mobileSheetResId, setMobileSheetResId] = useState<ResourceId | null>(null);
  const [settings, setSettings] = useState(() => bridge.getGlobalSettings());
  const [localMuted, setLocalMuted] = useState(() => bridge.getGlobalSettings().muted);

  useEffect(() => {
    void store.getState().hydrate();
    const unsub = bridge.subscribeGlobalSettings((next) => {
      setSettings(next);
      setLocalMuted(next.muted);
      foundryAudio.syncFromGlobal(next);
    });
    return unsub;
  }, [bridge, store]);

  // Atajos de teclado: Espacio (crisol), 1-4 (pestañas), ? (Bitácora), Escape (cerrar sheet)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (inInput) return;

      if (e.key === '?') {
        e.preventDefault();
        setCodexOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setMobileSheetResId(null);
      } else if (e.code === 'Space' && !codexOpen && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        store.getState().triggerCrucible();
      } else if (e.key === '1') {
        setRightTab('tech');
        setMobileTab('tech');
      } else if (e.key === '2') {
        setRightTab('contracts');
        setMobileTab('manage');
        setManageSubTab('contracts');
      } else if (e.key === '3') {
        setRightTab('plc');
        setMobileTab('manage');
        setManageSubTab('plc');
      } else if (e.key === '4') {
        setRightTab('reforge');
        setMobileTab('manage');
        setManageSubTab('reforge');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [codexOpen, store]);

  const actions = store.getState();

  const handleJumpToTech = (techId: string) => {
    setHighlightedTechId(techId);
    setRightTab('tech');
    setMobileTab('tech');
    window.setTimeout(() => {
      setHighlightedTechId((curr) => (curr === techId ? null : curr));
    }, 3200);
  };

  // Revelación progresiva de la columna derecha (Min 0 unfolding)
  const rightUnlocked =
    evaluation.totalMachinesOwned >= 1 ||
    gameState.currentStage >= 2 ||
    gameState.unlockedTechs.length > 0 ||
    gameState.tutorialSkipped;
  const showContractsTab = gameState.currentStage >= 2 || gameState.reforgeCount > 0;
  const showPlcTab = gameState.currentStage >= 2 || gameState.reforgeCount > 0;
  const showReforgeTab = gameState.currentStage >= 2 || gameState.reforgeCount > 0;

  const visibleRightTabs: Array<[RightTab, string]> = [
    ['tech', 'I+D'],
    ...(showContractsTab ? ([['contracts', 'Contratos']] as Array<[RightTab, string]>) : []),
    ...(showPlcTab ? ([['plc', 'PLC']] as Array<[RightTab, string]>) : []),
    ...(showReforgeTab ? ([['reforge', 'Reforja']] as Array<[RightTab, string]>) : []),
    ['more', 'Datos'],
  ];

  const renderRightContent = (tab: RightTab) => {
    switch (tab) {
      case 'tech':
        return (
          <TechTreePanel
            state={gameState}
            notation={settings.notation}
            highlightedTechId={highlightedTechId}
            onResearch={actions.researchTech}
            onJumpToTech={handleJumpToTech}
          />
        );
      case 'contracts':
        return (
          <ContractsAndHeliosPanel
            state={gameState}
            notation={settings.notation}
            onDeliverContract={actions.completeContract}
            onAdvanceHelios={actions.buildHeliosPhase}
          />
        );
      case 'plc':
        return (
          <AutomationAndModulesPanel
            state={gameState}
            onToggleRule={actions.toggleRule}
            onSetThreshold={actions.setRuleThreshold}
            onCraftModule={actions.craftMod}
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
        Inicializando Living Foundry e IndexedDB aislada...
      </div>
    );
  }

  return (
    <div
      data-perf={gameState.highPerformanceMode ? 'high' : 'normal'}
      className="if-foundry-shell flex min-h-[75vh] flex-col pb-[64px] lg:pb-0"
    >
      <TelemetryHeader
        state={gameState}
        evaluation={evaluation}
        muted={localMuted}
        ambientEnabled={ambientEnabled}
        onToggleMute={() => {
          const nextMuted = !localMuted;
          setLocalMuted(nextMuted);
          foundryAudio.updateSettings({ muted: nextMuted });
        }}
        onSetAmbientEnabled={actions.setAmbientEnabled}
        onOpenCodex={() => setCodexOpen(true)}
        onToggleHighPerf={actions.toggleHighPerformance}
        onRestartTutorial={actions.restartTutorial}
        onSetOvertimeSpeed={actions.changeOvertimeSpeed}
      />

      {migrationNotice ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#38BDF8]/50 bg-[#38BDF8]/12 px-4 py-2 text-xs text-[#7DD3FC]">
          <span>{migrationNotice}</span>
          <button
            type="button"
            onClick={actions.dismissMigrationNotice}
            className="font-mono font-bold underline cursor-pointer"
          >
            Entendido
          </button>
        </div>
      ) : null}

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
        <div className="border-b border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[#7DD3FC]">
              Progreso offline ({formatDuration(offlineReport.elapsedSeconds)}
              {offlineReport.wasClamped ? ', tope 8 h' : ''} — no sumado al tiempo activo)
              {offlineReport.overtimeBankAddedSec > 0
                ? ` · +${formatDuration(offlineReport.overtimeBankAddedSec)} al Banco de Sobretiempo`
                : ''}
            </p>
            <button
              type="button"
              onClick={actions.dismissOfflineReport}
              className="if-switch px-3 py-1 font-mono text-[10px] font-bold text-[#7DD3FC] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
          {offlineReport.gains.length > 0 ? (
            <p className="mt-1 font-mono text-[11px] text-[var(--if-text)]">
              {offlineReport.gains
                .slice(0, 6)
                .map(
                  (g) =>
                    `+${formatBigNum(g.amount, settings.notation, 1)} ${RESOURCE_BY_ID[g.id].short}`,
                )
                .join(' · ')}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Layout principal: Desktop 3 columnas / Móvil 4 pestañas */}
      <div className="grid flex-1 grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-[260px_1fr_340px]">
        {/* Columna izquierda: Inventario */}
        <div className={mobileTab === 'resources' ? 'block lg:block' : 'hidden lg:block'}>
          <ResourceSidebar
            state={gameState}
            evaluation={evaluation}
            notation={settings.notation}
            onSelectResource={(id) => {
              if (window.innerWidth < 1024) setMobileSheetResId(id);
            }}
          />
        </div>

        {/* Columna central: Nave Viva Canvas 2D + Crisol + Muelle */}
        <div className={mobileTab === 'plant' ? 'block lg:block' : 'hidden lg:block'}>
          <PlantView
            state={gameState}
            evaluation={evaluation}
            buyQty={buyQty}
            notation={settings.notation}
            reducedMotion={settings.reducedMotion}
            compactMobile={
              mobileTab === 'plant' && typeof window !== 'undefined' && window.innerWidth < 1024
            }
            onSetBuyQty={actions.setBuyQty}
            onTriggerCrucible={actions.triggerCrucible}
            onVentHeat={actions.ventHeat}
            onPurgeSlag={actions.purgeSlag}
            onBuyMachine={actions.purchaseMachine}
            onSetOverclock={actions.setOverclock}
            onToggleMachine={actions.toggleMachine}
            onEquipModule={actions.equipMod}
            onUnequipModule={actions.unequipMod}
            onUseLoadout={actions.useLoadout}
            onSaveLoadout={actions.saveLoadout}
            onOrbitalPriority={actions.changeOrbitalPriority}
            onJumpToTech={handleJumpToTech}
            onSkipTutorial={actions.skipTutorial}
          />
        </div>

        {/* Columna derecha: Unfolding o pestañas progresivas */}
        <div
          className={
            mobileTab === 'tech' || mobileTab === 'manage' ? 'block lg:block' : 'hidden lg:block'
          }
        >
          {!rightUnlocked ? (
            <div className="if-plate-sm space-y-2.5 p-4">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--if-text-muted)]">
                PRÓXIMO DESBLOQUEO
              </p>
              <h2 className="if-display text-2xl font-bold leading-none text-[var(--if-text)]">
                Mecanización e I+D
              </h2>
              <p className="text-xs leading-relaxed text-[var(--if-text-muted)]">
                Las pestañas de I+D, Contratos, PLC y Reforja permanecerán ocultas hasta que sean
                útiles para evitar sobrecarga.
              </p>
              <span className="inline-block rounded border border-[#FF6B1A]/50 bg-[#FF6B1A]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#FFB347]">
                Se abre al construir 1× Extractor
              </span>
            </div>
          ) : (
            <>
              {/* Pestañas Desktop */}
              <div className="if-recess mb-3 hidden gap-1 p-1 lg:flex">
                {visibleRightTabs.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={rightTab === id}
                    onClick={() => setRightTab(id)}
                    className={`min-h-[36px] flex-1 rounded-xs px-1 font-mono text-[10px] font-bold uppercase cursor-pointer ${
                      rightTab === id
                        ? 'bg-[#38BDF8] text-[#080B10]'
                        : 'text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="hidden lg:block">{renderRightContent(rightTab)}</div>

              {/* Contenido Móvil: I+D o Gestión */}
              <div className="lg:hidden">
                {mobileTab === 'tech' ? renderRightContent('tech') : null}
                {mobileTab === 'manage' ? (
                  <div className="space-y-3">
                    <div className="if-recess flex gap-1 p-1">
                      {(
                        [
                          ['contracts', 'Contratos'],
                          ['plc', 'PLC'],
                          ['reforge', 'Reforja'],
                          ['more', 'Datos'],
                        ] as Array<['contracts' | 'plc' | 'reforge' | 'more', string]>
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={manageSubTab === id}
                          onClick={() => setManageSubTab(id)}
                          className={`min-h-[40px] flex-1 rounded-xs font-mono text-[10px] font-bold uppercase cursor-pointer ${
                            manageSubTab === id
                              ? 'bg-[#38BDF8] text-[#080B10]'
                              : 'text-[var(--if-text-muted)]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {renderRightContent(manageSubTab)}
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Sheet móvil para desglose de recursos */}
      <MobileResourceSheet
        resId={mobileSheetResId}
        evaluation={evaluation}
        notation={settings.notation}
        onClose={() => setMobileSheetResId(null)}
      />

      {/* Barra inferior fija móvil de 4 pestañas táctiles (>=44×44 px) */}
      <nav
        aria-label="Navegación principal móvil"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-[var(--if-border-strong)] bg-[#10141B] p-1.5 lg:hidden"
      >
        {(
          [
            ['plant', 'Planta'],
            ['resources', 'Recursos'],
            ['tech', 'I+D'],
            ['manage', 'Gestión'],
          ] as Array<[MobileTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mobileTab === id}
            onClick={() => {
              setMobileTab(id);
              setMobileSheetResId(null);
            }}
            className={`min-h-[44px] rounded border font-mono text-[11px] font-bold cursor-pointer ${
              mobileTab === id
                ? 'border-[#FFAA6B] bg-[#FF6B1A] text-[#0E1014]'
                : 'border-[var(--if-border)] bg-[var(--if-surface)] text-[var(--if-text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <CodexModal
        open={codexOpen}
        onOpenChange={setCodexOpen}
        readIds={gameState.codexReadIds}
        onMarkRead={actions.markCodexRead}
      />
    </div>
  );
}
