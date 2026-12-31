import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { ControlGlyph, ResourceGlyph } from '../assets/FoundryIcons';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { EVENT_BY_ID } from '../data/events';
import { FOUNDRY_MODULES, type ModuleId } from '../data/modules';
import { HELIOS_PHASES } from '../data/reforgeAndChallenges';
import { RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import type { FoundrySerializedState } from '../logic/types';

function HeliosRingSchematic({ phase }: { phase: number }) {
  const radius = 34;
  const cx = 48;
  const cy = 44;
  const segments = [0, 1, 2, 3, 4].map((idx) => {
    const startDeg = -90 + idx * 72 + 4;
    const endDeg = -90 + (idx + 1) * 72 - 4;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = cx + Math.cos(toRad(startDeg)) * radius;
    const y1 = cy + Math.sin(toRad(startDeg)) * radius;
    const x2 = cx + Math.cos(toRad(endDeg)) * radius;
    const y2 = cy + Math.sin(toRad(endDeg)) * radius;
    const d = `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`;
    return { idx, d, lit: idx < phase };
  });

  return (
    <svg viewBox="0 0 96 88" className="h-[76px] w-[84px] shrink-0" aria-hidden="true">
      {segments.map((s) => (
        <path
          key={s.idx}
          d={s.d}
          fill="none"
          stroke={s.lit ? '#FF6B1A' : '#334155'}
          strokeWidth={s.lit ? 6 : 4}
        />
      ))}
      <circle
        cx={cx}
        cy={cy}
        r={phase >= 5 ? 14 : 10}
        fill={phase >= 5 ? '#FFB347' : '#1C212A'}
        stroke={phase > 0 ? '#FF6B1A' : '#475569'}
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill={phase >= 5 ? '#0E1014' : '#F2F4F7'}
        fontSize="10"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {phase}/5
      </text>
    </svg>
  );
}

export function ContractsAndHeliosPanel({
  state,
  notation,
  onDeliverContract,
  onAdvanceHelios,
}: {
  state: FoundrySerializedState;
  notation: NumberNotation;
  onDeliverContract: (id: string) => void;
  onAdvanceHelios: () => void;
}) {
  // Filtrado estricto: nunca mostrar contratos de etapas no descubiertas
  const availableContracts = FOUNDRY_CONTRACTS.filter((c) => c.stage <= state.currentStage);
  const evDef = state.activeEvent ? EVENT_BY_ID[state.activeEvent.id] : null;
  const urgentActive = Boolean(evDef?.contractBonusMult);

  const showHelios = state.currentStage >= 4 || state.heliosPhase > 0;
  const nextHelios = HELIOS_PHASES.find((p) => p.phase === state.heliosPhase + 1);
  const canBuildHelios =
    nextHelios !== undefined &&
    (Object.entries(nextHelios.costs) as Array<[ResourceId, number]>).every(([id, req]) =>
      BigNum.from(state.resources[id] ?? '0').gte(req),
    );

  return (
    <div className="space-y-4">
      {showHelios ? (
        <section className="if-plate p-3">
          <div className="flex items-center gap-2.5">
            <HeliosRingSchematic phase={state.heliosPhase} />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-[10px] tracking-wider text-[#FFB347]">MEGAESTRUCTURA</p>
              <h2 className="if-display text-xl font-bold leading-none text-[var(--if-text)]">
                PROYECTO HELIOS ({state.heliosPhase}/5)
              </h2>
              <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
                {nextHelios ? `F${nextHelios.phase}: ${nextHelios.name}` : 'Anillo completado.'}
              </p>
            </div>
          </div>
          {nextHelios ? (
            <div className="mt-2.5 space-y-2">
              <div className="if-recess flex flex-wrap gap-2 px-2 py-1.5 font-mono text-[10px] text-[#FFB347]">
                {(Object.entries(nextHelios.costs) as Array<[ResourceId, number]>).map(
                  ([id, amt]) => (
                    <span key={id} className="inline-flex items-center gap-1">
                      <ResourceGlyph id={id} className="h-3 w-3" />
                      {formatBigNum(amt, notation, 0)} {RESOURCE_BY_ID[id].short}
                    </span>
                  ),
                )}
              </div>
              <button
                type="button"
                disabled={!canBuildHelios}
                onClick={onAdvanceHelios}
                className="if-actuator min-h-[42px] w-full px-3 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                Construir Fase {nextHelios.phase}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">CONTRATOS ACTIVOS</h2>
          {urgentActive ? (
            <span className="rounded border border-[#22C55E]/60 bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
              ×1.5 URGENTE
            </span>
          ) : (
            <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
              {availableContracts.length} ABIERTOS
            </span>
          )}
        </div>

        <ul className="space-y-2">
          {availableContracts.map((ct) => {
            const canDeliver = (Object.entries(ct.costs) as Array<[ResourceId, number]>).every(
              ([id, amt]) => BigNum.from(state.resources[id] ?? '0').gte(amt),
            );
            const times = state.completedContracts[ct.id] ?? 0;
            const mult =
              (state.unlockedReforgeUpgrades.includes('rf_contract_2') ? 1.6 : 1) *
              (evDef?.contractBonusMult ?? 1);
            return (
              <li key={ct.id} className="if-plate-sm space-y-1.5 p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--if-text)]">
                      {ct.title}{' '}
                      <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                        ×{times}
                      </span>
                    </p>
                    <p className="font-mono text-[10px] text-[var(--if-text-muted)]">
                      {ct.client} · E{ct.stage}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canDeliver}
                    onClick={() => onDeliverContract(ct.id)}
                    className="if-actuator min-h-[38px] shrink-0 px-3 text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Entregar
                  </button>
                </div>
                <div className="if-recess flex flex-wrap gap-2 px-2 py-1 font-mono text-[10px] text-[var(--if-text-muted)]">
                  {(Object.entries(ct.costs) as Array<[ResourceId, number]>).map(([id, amt]) => (
                    <span key={id} className="inline-flex items-center gap-1">
                      <ResourceGlyph id={id} className="h-3 w-3" />
                      {amt} {RESOURCE_BY_ID[id].short}
                    </span>
                  ))}
                </div>
                <p className="font-mono text-[10px] text-[#4ADE80]">
                  +{Math.round(ct.rewardScience * mult)} I+D
                  {ct.rewardBonusResource
                    ? ` · +${Math.round(ct.rewardBonusResource.amount * mult)} ${RESOURCE_BY_ID[ct.rewardBonusResource.id].short}`
                    : ''}
                  {ct.rewardDesignCores ? ` · +${ct.rewardDesignCores} ND` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function AutomationAndModulesPanel({
  state,
  onToggleRule,
  onSetThreshold,
  onCraftModule,
}: {
  state: FoundrySerializedState;
  onToggleRule: (id: string) => void;
  onSetThreshold: (id: string, val: number) => void;
  onCraftModule: (id: ModuleId) => void;
}) {
  const showModules = state.currentStage >= 3;

  return (
    <div className="space-y-4">
      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">RELÉS PLC (SI → ENTONCES)</h2>
          <span className="font-mono text-[10px] text-[#7DD3FC]">
            {state.automationRules.filter((r) => r.enabled).length} ON
          </span>
        </div>

        {state.automationRules.map((rule) => {
          const locked =
            Boolean(rule.techRequired) &&
            !state.unlockedTechs.includes(rule.techRequired!) &&
            !state.unlockedReforgeUpgrades.includes('rf_auto_keep') &&
            state.reforgeCount < 1;
          return (
            <div key={rule.id} className="if-plate-sm space-y-2 p-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`if-led ${locked ? 'if-led-idle' : rule.enabled ? 'if-led-ok' : 'if-led-warn'}`}
                      aria-hidden="true"
                    />
                    <p className="text-xs font-bold text-[var(--if-text)]">{rule.label}</p>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#7DD3FC]">
                    SI {rule.conditionLabel} {rule.thresholdValue}
                    {rule.unit} → {rule.actionLabel}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={rule.enabled}
                  onClick={() => onToggleRule(rule.id)}
                  className={`min-h-[34px] shrink-0 rounded border px-2.5 font-mono text-[10px] font-bold cursor-pointer disabled:opacity-40 ${
                    rule.enabled && !locked
                      ? 'border-[#22C55E] bg-[#22C55E]/20 text-[#4ADE80]'
                      : 'border-[var(--if-border-strong)] bg-[var(--if-elevated)] text-[var(--if-text-muted)]'
                  }`}
                >
                  {locked ? 'I+D' : rule.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <label className="if-recess block px-2 py-1.5 font-mono text-[10px] text-[var(--if-text-muted)]">
                <span className="flex justify-between">
                  <span>UMBRAL ({rule.unit})</span>
                  <span className="text-[#FFB347]">
                    {rule.thresholdValue}
                    {rule.unit}
                  </span>
                </span>
                <input
                  type="range"
                  min={rule.min}
                  max={rule.max}
                  step={rule.unit === '°C' ? 2 : 5}
                  disabled={locked}
                  value={rule.thresholdValue}
                  onChange={(e) => onSetThreshold(rule.id, Number(e.target.value))}
                  className="mt-1 w-full accent-[#FF6B1A]"
                />
              </label>
            </div>
          );
        })}
      </section>

      {showModules ? (
        <section className="space-y-2">
          <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
            <h2 className="if-display text-lg font-bold tracking-wider">TALLER DE MÓDULOS</h2>
            <span className="font-mono text-[10px] text-[#7DD3FC]">
              {state.currentStage >= 4 ? '2 RANURAS/MÁQ.' : '1 RANURA/MÁQ.'}
            </span>
          </div>
          <div className="space-y-2">
            {FOUNDRY_MODULES.map((mod) => {
              const canCraft = (Object.entries(mod.costs) as Array<[ResourceId, number]>).every(
                ([id, req]) => BigNum.from(state.resources[id] ?? '0').gte(req),
              );
              const inv = state.moduleInventory[mod.id] ?? 0;
              return (
                <div
                  key={mod.id}
                  className="if-plate-sm flex items-start justify-between gap-2 p-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span style={{ color: mod.color }}>
                        <ControlGlyph kind="module" className="h-3.5 w-3.5" />
                      </span>
                      <p className="text-xs font-bold text-[var(--if-text)]">
                        {mod.name}{' '}
                        <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                          ({inv})
                        </span>
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[var(--if-text-muted)]">
                      {mod.description}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#FFB347]">
                      {(Object.entries(mod.costs) as Array<[ResourceId, number]>)
                        .map(([id, amt]) => `${amt} ${RESOURCE_BY_ID[id].short}`)
                        .join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => onCraftModule(mod.id)}
                    className="if-actuator min-h-[38px] shrink-0 px-2.5 text-[10px] font-bold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Fabricar
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
