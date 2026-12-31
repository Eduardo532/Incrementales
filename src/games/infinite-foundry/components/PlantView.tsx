import { useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { formatDuration } from '../../../core/math/formatters';
import { ControlGlyph, MachineGlyph, ResourceGlyph } from '../assets/FoundryIcons';
import {
  BELLOWS_DURATION_E1_3,
  BELLOWS_MULT_E1_3,
  FORGE_BASE_IRON,
  GREEN_CIRCUIT_MAX_OC,
  PURGE_VALVE_MIN_SLAG_PCT,
  TUTORIAL_MIN_IRON_FOR_EXTRACTOR,
  VENT_VALVE_DELTA_C,
  VENT_VALVE_MIN_TEMP_C,
} from '../data/constants';
import { FOUNDRY_MACHINES, type MachineDef } from '../data/machines';
import { FOUNDRY_MODULES, MODULE_BY_ID, type ModuleId } from '../data/modules';
import { RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import { TECH_BY_ID } from '../data/techTree';
import { getMachineEtaSeconds } from '../logic/objectives';
import {
  getCrucibleMode,
  getMachineCost,
  getMaxAffordableMachine,
  getModuleSlotsForStage,
} from '../logic/plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  OrbitalPriority,
  OverclockLevel,
  PlantEvaluation,
  TutorialStep,
} from '../logic/types';
import { FoundryCanvas } from './FoundryCanvas';

const BUY_QTYS: BuyQuantity[] = [1, 10, 'max'];
const OC_LEVELS: OverclockLevel[] = [0.5, 1, 1.5, 2];

function getTutorialText(step: TutorialStep, iron: number): { title: string; body: string } {
  switch (step) {
    case 1:
      return {
        title: 'TUTORIAL · PASO 1 / 6',
        body: `Pulsa el crisol para forjar tus primeros lingotes de Hierro (${Math.max(0, TUTORIAL_MIN_IRON_FOR_EXTRACTOR - Math.floor(iron))} Fe restantes).`,
      };
    case 2:
      return {
        title: 'TUTORIAL · PASO 2 / 6',
        body: 'Construye tu primer Extractor para producir Mineral sin clicar.',
      };
    case 3:
      return {
        title: 'TUTORIAL · PASO 3 / 6',
        body: 'Añade una Carbonera y un Alto Horno para automatizar el Hierro y desbloquear el Soplo de Fuelle.',
      };
    case 4:
      return {
        title: 'TUTORIAL · PASO 4 / 6',
        body: 'Abre I+D e investiga tu primera mejora de fundición.',
      };
    case 5:
      return {
        title: 'TUTORIAL · PASO 5 / 6',
        body: 'Entre 42°C y 78°C la planta rinde +18%. Vigila la escoria: podrás reciclarla en Etapa 2.',
      };
    case 6:
      return {
        title: 'TUTORIAL · PASO 6 / 6',
        body: '¡Etapa 2 abierta! Usa Contratos para convertir excedentes en Ciencia.',
      };
    default:
      return { title: '', body: '' };
  }
}

export function PlantView({
  state,
  evaluation,
  buyQty,
  notation,
  reducedMotion,
  compactMobile = false,
  onSetBuyQty,
  onTriggerCrucible,
  onVentHeat,
  onPurgeSlag,
  onBuyMachine,
  onSetOverclock,
  onToggleMachine,
  onEquipModule,
  onUnequipModule,
  onUseLoadout,
  onSaveLoadout,
  onOrbitalPriority,
  onJumpToTech,
  onSkipTutorial,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  buyQty: BuyQuantity;
  notation: NumberNotation;
  reducedMotion: boolean;
  compactMobile?: boolean;
  onSetBuyQty: (q: BuyQuantity) => void;
  onTriggerCrucible: () => void;
  onVentHeat: () => void;
  onPurgeSlag: () => void;
  onBuyMachine: (id: string) => void;
  onSetOverclock: (id: string, oc: OverclockLevel) => void;
  onToggleMachine: (id: string) => void;
  onEquipModule: (machineId: string, modId: ModuleId) => void;
  onUnequipModule: (machineId: string, slotIndex: number) => void;
  onUseLoadout: (id: string) => void;
  onSaveLoadout: (name: string) => void;
  onOrbitalPriority: (p: OrbitalPriority) => void;
  onJumpToTech: (techId: string) => void;
  onSkipTutorial: () => void;
}) {
  const [pulseSignal, setPulseSignal] = useState<{
    id: number;
    text: string;
    color: string;
  } | null>(null);
  const [modulePickerFor, setModulePickerFor] = useState<string | null>(null);
  const [loadoutName, setLoadoutName] = useState('');
  const [showSaveLoadout, setShowSaveLoadout] = useState(false);

  const crucibleMode = getCrucibleMode(state);
  const iron = BigNum.from(state.resources.iron ?? '0').toNumber();
  const hasAnyMachine = evaluation.totalMachinesOwned > 0;
  const showDock =
    hasAnyMachine ||
    iron >= TUTORIAL_MIN_IRON_FOR_EXTRACTOR ||
    state.tutorialSkipped ||
    state.currentStage >= 2;
  const showVentValve =
    evaluation.earthTempC > VENT_VALVE_MIN_TEMP_C || evaluation.orbitTempC > VENT_VALVE_MIN_TEMP_C;
  const showPurgeValve = evaluation.slagPercent > PURGE_VALVE_MIN_SLAG_PCT;
  const moduleSlots = getModuleSlotsForStage(state.currentStage);
  const showLoadouts = state.currentStage >= 3 || state.reforgeCount > 0;

  const forgeGain =
    FORGE_BASE_IRON *
    (state.unlockedTechs.includes('met_manual_press') ? 2 : 1) *
    (state.unlockedReforgeUpgrades.includes('rf_output_1') ? 1.5 : 1);
  const bellowsBonusPct = Math.round(
    (evaluation.bellowsMult > 1 ? evaluation.bellowsMult - 1 : BELLOWS_MULT_E1_3 - 1) * 100,
  );

  const handleCrucible = () => {
    const label =
      crucibleMode === 'forge'
        ? `+${forgeGain} Fe`
        : crucibleMode === 'bellows'
          ? `SOPLO +${Math.round((BELLOWS_MULT_E1_3 - 1) * 100)}%`
          : 'PULSO ACTIVO';
    setPulseSignal({
      id: Date.now() + Math.random(),
      text: label,
      color: crucibleMode === 'forge' ? '#FFB347' : '#4ADE80',
    });
    onTriggerCrucible();
  };

  // Filtrar máquinas reveladas: en E1 inicial solo muestra Extractor hasta comprarlo
  const visibleMachines: MachineDef[] = FOUNDRY_MACHINES.filter((m) => {
    if (!hasAnyMachine && state.currentStage === 1 && !state.tutorialSkipped) {
      return m.id === 'mineExtractor';
    }
    if (m.stage <= state.currentStage) return true;
    if ((state.machines[m.id] ?? 0) > 0) return true;
    if (m.techRequired && state.unlockedTechs.includes(m.techRequired)) return true;
    return false;
  });

  const tutorialInfo = getTutorialText(state.tutorialStep, iron);

  return (
    <div className="space-y-4">
      {/* Ventana Viva Canvas 2D */}
      <FoundryCanvas
        state={state}
        evaluation={evaluation}
        compactMobile={compactMobile}
        reducedMotion={reducedMotion}
        pulseSignal={pulseSignal}
        onCrucibleClick={handleCrucible}
        onOrbitalPriorityChange={onOrbitalPriority}
      />

      {/* Actuador único evolutivo + Válvulas contextuales */}
      <div
        className={`flex flex-wrap items-center gap-2 ${
          !showDock ? 'justify-center' : 'justify-start'
        }`}
      >
        <button
          type="button"
          onClick={handleCrucible}
          className={`if-actuator inline-flex min-h-[48px] items-center justify-center gap-2 px-5 text-sm font-bold tracking-wide cursor-pointer ${
            compactMobile ? 'w-full' : !showDock ? 'min-w-[260px]' : ''
          }`}
        >
          <ControlGlyph
            kind={crucibleMode === 'forge' ? 'press' : 'bellows'}
            className="h-4 w-4 shrink-0"
          />
          <span>
            {crucibleMode === 'forge'
              ? `FORJAR HIERRO (+${forgeGain} Fe)`
              : crucibleMode === 'bellows'
                ? evaluation.bellowsActive
                  ? `SOPLO ACTIVO (+${bellowsBonusPct}% · ${Math.ceil(state.bellowsRemainingSec)}s)`
                  : `SOPLO DE FUELLE (+${Math.round((BELLOWS_MULT_E1_3 - 1) * 100)}% vel. · ${BELLOWS_DURATION_E1_3 + (state.unlockedTechs.includes('met_manual_press') ? 2 : 0)} s)`
                : evaluation.bellowsActive
                  ? `PULSO ACTIVO (+${bellowsBonusPct}% · ${Math.ceil(state.bellowsRemainingSec)}s)`
                  : 'PULSO MAGNÉTICO (+vel. · 10 s)'}
          </span>
        </button>

        {showVentValve ? (
          <button
            type="button"
            onClick={onVentHeat}
            className="if-switch inline-flex min-h-[44px] items-center gap-1.5 border-[#38BDF8]/60 px-3 text-xs font-semibold text-[#7DD3FC] cursor-pointer"
          >
            <ControlGlyph kind="vent" className="h-4 w-4 text-[#38BDF8]" />
            <span>Purgar -{VENT_VALVE_DELTA_C}°C</span>
          </button>
        ) : null}

        {showPurgeValve ? (
          <button
            type="button"
            onClick={onPurgeSlag}
            className="if-switch inline-flex min-h-[44px] items-center gap-1.5 border-[#FACC15]/60 px-3 text-xs font-semibold text-[#FDE047] cursor-pointer"
          >
            <ControlGlyph kind="purge" className="h-4 w-4 text-[#FACC15]" />
            <span>Limpiar ESC</span>
          </button>
        ) : null}
      </div>

      {!showDock && !hasAnyMachine ? (
        <p className="text-center text-xs text-[var(--if-text-muted)]">
          Un solo control manual · Se transformará en &quot;Soplo de Fuelle&quot; al automatizar la
          línea.
        </p>
      ) : null}

      {/* Tarjeta no bloqueante del Tutorial interactivo (6 pasos) */}
      {!state.tutorialSkipped && state.tutorialStep !== 'done' ? (
        <div className="mx-auto max-w-lg rounded-md border border-[#38BDF8]/70 bg-[#131924] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-wider text-[#38BDF8]">
              {tutorialInfo.title}
            </span>
            <button
              type="button"
              onClick={onSkipTutorial}
              className="font-mono text-[10px] text-[var(--if-text-muted)] hover:text-[var(--if-text)] underline cursor-pointer"
            >
              Saltar tutorial
            </button>
          </div>
          <p className="mt-1.5 text-xs font-medium leading-snug text-[var(--if-text)]">
            {tutorialInfo.body}
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-[#4ADE80]">
            Sin esperas · Cero botones duplicados
          </p>
        </div>
      ) : null}

      {/* Muelle de Máquinas (Unfolding) */}
      {showDock ? (
        <section aria-label="Muelle de máquinas" className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--if-border)] pb-2">
            <h2 className="if-display text-xl font-bold tracking-wider text-[var(--if-text)]">
              MUELLE DE MÁQUINAS · E{state.currentStage}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Loadouts 1 clic (E3+) */}
              {showLoadouts ? (
                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Loadouts"
                >
                  {state.loadouts.slice(0, 4).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={state.activeLoadoutId === l.id}
                      onClick={() => onUseLoadout(l.id)}
                      className={`min-h-[34px] rounded border px-2 font-mono text-[10px] font-bold cursor-pointer ${
                        state.activeLoadoutId === l.id
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#7DD3FC]'
                          : 'border-[var(--if-border-strong)] bg-[var(--if-surface-2)] text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
                      }`}
                    >
                      {l.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowSaveLoadout((v) => !v)}
                    className="if-switch min-h-[34px] px-2 font-mono text-[10px] font-bold text-[#7DD3FC] cursor-pointer"
                    title="Guardar estado actual como preset"
                  >
                    + Guardar
                  </button>
                </div>
              ) : null}

              {/* Selector cantidad */}
              <div
                className="if-recess flex items-center gap-0.5 p-0.5"
                role="group"
                aria-label="Cantidad de compra"
              >
                {BUY_QTYS.map((q) => (
                  <button
                    key={String(q)}
                    type="button"
                    aria-pressed={buyQty === q}
                    onClick={() => onSetBuyQty(q)}
                    className={`min-h-[32px] rounded-xs px-2.5 font-mono text-[10px] font-bold cursor-pointer ${
                      buyQty === q
                        ? 'bg-[var(--if-accent)] text-[#0E1014]'
                        : 'text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
                    }`}
                  >
                    {q === 'max' ? 'MAX' : `×${q}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {showSaveLoadout ? (
            <div className="if-recess flex flex-wrap items-center gap-2 p-2">
              <input
                type="text"
                value={loadoutName}
                onChange={(e) => setLoadoutName(e.target.value)}
                placeholder="Nombre del loadout (ej. Órbita)"
                maxLength={20}
                className="min-h-[36px] flex-1 rounded border border-[var(--if-border-strong)] bg-[#161A22] px-2.5 text-xs text-[var(--if-text)] focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (loadoutName.trim()) {
                    onSaveLoadout(loadoutName);
                    setLoadoutName('');
                    setShowSaveLoadout(false);
                  }
                }}
                className="if-actuator min-h-[36px] px-3 text-xs font-bold cursor-pointer"
              >
                Guardar
              </button>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {visibleMachines.map((m) => {
              const locked = Boolean(
                m.techRequired && !state.unlockedTechs.includes(m.techRequired),
              );
              const reqTech = m.techRequired ? TECH_BY_ID[m.techRequired] : null;
              const owned = state.machines[m.id] ?? 0;
              const diag = evaluation.machineDiagnostics[m.id]!;
              const countToBuy =
                buyQty === 'max' ? Math.max(1, getMaxAffordableMachine(state, m.id)) : buyQty;
              const cost = getMachineCost(state, m.id, countToBuy);
              const balance = BigNum.from(state.resources[m.costResource] ?? '0');
              const compactBlocked = state.activeChallengeId === 'compact-plant' && owned >= 6;
              const canBuy =
                !locked &&
                !compactBlocked &&
                balance.gte(cost) &&
                (buyQty !== 'max' || getMaxAffordableMachine(state, m.id) > 0);
              const costFillPct = cost.gt(0)
                ? Math.min(
                    100,
                    Math.round((balance.toNumber() / Math.max(1, cost.toNumber())) * 100),
                  )
                : 0;
              const etaSec = canBuy ? 0 : getMachineEtaSeconds(state, evaluation, m.id, buyQty);

              const inEntries = Object.entries(m.inputs) as Array<[ResourceId, number]>;
              const outEntries = Object.entries(m.outputs) as Array<[ResourceId, number]>;
              const installed = state.installedModules[m.id] ?? [];

              const badgeStyle = locked
                ? 'border-[var(--if-border)] bg-white/5 text-[var(--if-text-muted)]'
                : diag.status === 'ok'
                  ? 'border-[#22C55E]/50 bg-[#22C55E]/12 text-[#4ADE80]'
                  : diag.status === 'overheated' ||
                      diag.status === 'low_power' ||
                      diag.status === 'no_input'
                    ? 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#FCA5A5]'
                    : diag.status === 'partial_input' ||
                        diag.status === 'slag_clog' ||
                        diag.status === 'orbital_cap'
                      ? 'border-[#FACC15]/55 bg-[#FACC15]/12 text-[#FDE047]'
                      : 'border-[var(--if-border)] bg-white/5 text-[var(--if-text-muted)]';

              const cardBorder = locked
                ? 'border-[var(--if-border)] opacity-80'
                : diag.status === 'ok'
                  ? 'border-[#22C55E]/40'
                  : diag.status === 'partial_input' || diag.status === 'orbital_cap'
                    ? 'border-[#FACC15]/55'
                    : diag.status === 'overheated' || diag.status === 'low_power'
                      ? 'if-danger-stripe border-[#EF4444]/65'
                      : 'border-[var(--if-border)]';

              return (
                <article
                  key={m.id}
                  id={`if-machine-${m.id}`}
                  className={`if-plate-sm flex flex-col justify-between gap-2.5 p-3 ${cardBorder}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`if-recess flex h-10 w-10 shrink-0 items-center justify-center ${
                          locked
                            ? 'text-[#64748B]'
                            : owned > 0
                              ? 'text-[#FFB347]'
                              : 'text-[#9AA7B8]'
                        }`}
                      >
                        <MachineGlyph machineId={m.id} className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <h3 className="if-display truncate text-lg font-bold leading-none text-[var(--if-text)]">
                            <span className="mr-1 font-mono text-[10px] text-[#FFB347]">
                              {m.code}
                            </span>
                            {m.name}
                          </h3>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${badgeStyle}`}
                          >
                            {locked ? 'BLOQUEADO' : diag.statusLabel}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[10px] tabular-nums text-[var(--if-text-muted)]">
                          Und: {owned} · {m.heatLoad >= 0 ? `+${m.heatLoad}` : m.heatLoad}°C ·{' '}
                          {m.powerMw >= 0 ? `+${m.powerMw}` : m.powerMw} MW
                          {m.storageBonus ? ` · +${m.storageBonus} CAP` : ''}
                          {m.orbitalCargoTonsPerSec ? ` · +${m.orbitalCargoTonsPerSec} t/s` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Línea I/O */}
                    {inEntries.length > 0 || outEntries.length > 0 ? (
                      <div className="if-recess flex flex-wrap items-center gap-1.5 px-2 py-1 font-mono text-[10px]">
                        {inEntries.length > 0 ? (
                          inEntries.map(([resId, val]) => (
                            <span
                              key={`in-${resId}`}
                              className="inline-flex items-center gap-1 text-[#FCA5A5]"
                            >
                              <ResourceGlyph id={resId} className="h-3 w-3" />-{val}{' '}
                              {RESOURCE_BY_ID[resId].short}
                            </span>
                          ))
                        ) : (
                          <span className="text-[var(--if-text-muted)]">EXTRACCIÓN</span>
                        )}
                        <span className="text-[#38BDF8]">▸</span>
                        {outEntries.length > 0 ? (
                          outEntries.map(([resId, val]) => (
                            <span
                              key={`out-${resId}`}
                              className="inline-flex items-center gap-1 text-[#4ADE80]"
                            >
                              <ResourceGlyph id={resId} className="h-3 w-3" />+{val}{' '}
                              {RESOURCE_BY_ID[resId].short}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#7DD3FC]">INFRA</span>
                        )}
                        {m.slagPerSec ? (
                          <span className="text-[#FDE047]">· +{m.slagPerSec} ESC</span>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Ranuras de Módulos (E3+: 1 ranura, E4+: 2 ranuras) */}
                    {owned > 0 && moduleSlots > 0 && !locked ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {Array.from({ length: moduleSlots }).map((_, idx) => {
                          const equippedId = installed[idx];
                          if (equippedId) {
                            const modDef = MODULE_BY_ID[equippedId];
                            return (
                              <button
                                key={`${m.id}-slot-${idx}`}
                                type="button"
                                onClick={() => onUnequipModule(m.id, idx)}
                                title="Clic para desmontar y devolver al inventario"
                                className="inline-flex min-h-[28px] items-center gap-1 rounded border border-[#38BDF8]/50 bg-[#38BDF8]/12 px-2 font-mono text-[10px] text-[#7DD3FC] cursor-pointer"
                              >
                                <ControlGlyph kind="module" className="h-3 w-3" />
                                {modDef.shortLabel} ×
                              </button>
                            );
                          }
                          return (
                            <button
                              key={`${m.id}-slot-${idx}`}
                              type="button"
                              onClick={() =>
                                setModulePickerFor((prev) => (prev === m.id ? null : m.id))
                              }
                              className="inline-flex min-h-[28px] items-center gap-1 rounded border border-dashed border-[var(--if-border-strong)] px-2 font-mono text-[10px] text-[var(--if-text-muted)] hover:border-[#38BDF8] hover:text-[#7DD3FC] cursor-pointer"
                            >
                              <ControlGlyph kind="module" className="h-3 w-3" />
                              Ranura libre [+]
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    {modulePickerFor === m.id ? (
                      <div className="if-recess flex flex-wrap gap-1 p-1.5">
                        {FOUNDRY_MODULES.map((mod) => {
                          const avail = state.moduleInventory[mod.id] ?? 0;
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              disabled={avail <= 0}
                              onClick={() => {
                                onEquipModule(m.id, mod.id);
                                setModulePickerFor(null);
                              }}
                              className="if-switch min-h-[30px] px-2 font-mono text-[10px] disabled:opacity-40 cursor-pointer"
                            >
                              {mod.shortLabel} ({avail})
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>

                  {/* Controles de marcha y CTA 4 estados */}
                  <div className="space-y-2 pt-1">
                    {owned > 0 && !locked ? (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--if-border)] pt-2">
                        <button
                          type="button"
                          onClick={() => onToggleMachine(m.id)}
                          className="if-switch inline-flex min-h-[32px] items-center gap-1 px-2 font-mono text-[10px] font-semibold cursor-pointer"
                        >
                          <ControlGlyph
                            kind={diag.enabled ? 'pause' : 'play'}
                            className="h-3 w-3"
                          />
                          {diag.enabled ? 'Pausar' : 'Activar'}
                        </button>
                        <div
                          className="if-recess flex items-center gap-0.5 p-0.5"
                          role="group"
                          aria-label={`Overclock ${m.name}`}
                        >
                          {OC_LEVELS.map((lv) => {
                            const disabled =
                              (state.activeChallengeId === 'no-overclock' && lv > 1) ||
                              (state.philosophy === 'green_circuit' && lv > GREEN_CIRCUIT_MAX_OC);
                            return (
                              <button
                                key={lv}
                                type="button"
                                aria-pressed={diag.overclock === lv}
                                disabled={disabled}
                                onClick={() => onSetOverclock(m.id, lv)}
                                className={`min-h-[28px] rounded-xs px-1.5 font-mono text-[10px] cursor-pointer disabled:opacity-35 ${
                                  diag.overclock === lv
                                    ? 'bg-[#38BDF8] font-bold text-[#080B10]'
                                    : 'text-[var(--if-text-muted)]'
                                }`}
                              >
                                {Math.round(lv * 100)}%
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {locked && reqTech ? (
                      <button
                        type="button"
                        onClick={() => onJumpToTech(reqTech.id)}
                        className="if-switch flex min-h-[44px] w-full items-center justify-between gap-2 px-3 font-mono text-[11px] text-[#7DD3FC] cursor-pointer"
                      >
                        <span className="truncate">Requiere: {reqTech.label}</span>
                        <span className="shrink-0 font-bold text-[#FFB347]">[Ir]</span>
                      </button>
                    ) : compactBlocked ? (
                      <div className="if-recess flex min-h-[44px] items-center justify-center px-3 font-mono text-[11px] text-[#FDE047]">
                        Límite de desafío (6/6)
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuyMachine(m.id)}
                        className="if-actuator min-h-[44px] w-full px-3 text-xs font-bold tracking-wide disabled:cursor-not-allowed cursor-pointer"
                      >
                        {!canBuy ? (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 bg-[#FF6B1A]/35 transition-all duration-300"
                            style={{ width: `${costFillPct}%` }}
                          />
                        ) : null}
                        <span className="relative z-10 font-mono text-[11px] tabular-nums">
                          Construir ×{countToBuy} · {formatBigNum(cost, notation, 0)}{' '}
                          {RESOURCE_BY_ID[m.costResource].short}
                          {!canBuy && etaSec !== null && etaSec < 3600
                            ? ` (~${formatDuration(etaSec)})`
                            : ''}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
