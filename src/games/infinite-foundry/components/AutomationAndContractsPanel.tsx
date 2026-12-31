import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { HELIOS_PHASES } from '../data/reforgeAndChallenges';
import { RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import type { FoundrySerializedState } from '../logic/types';

export function AutomationAndContractsPanel({
  state,
  notation,
  onToggleRule,
  onSetThreshold,
  onDeliverContract,
  onAdvanceHelios,
}: {
  state: FoundrySerializedState;
  notation: NumberNotation;
  onToggleRule: (id: string) => void;
  onSetThreshold: (id: string, val: number) => void;
  onDeliverContract: (id: string) => void;
  onAdvanceHelios: () => void;
}) {
  const availableContracts = FOUNDRY_CONTRACTS.filter((c) => c.stage <= state.currentStage + 1);
  const nextHelios = HELIOS_PHASES.find((p) => p.phase === state.heliosPhase + 1);
  const canBuildHelios =
    nextHelios !== undefined &&
    (Object.entries(nextHelios.costs) as Array<[ResourceId, number]>).every(([id, req]) =>
      BigNum.from(state.resources[id] ?? '0').gte(req),
    );

  return (
    <div className="space-y-5">
      {/* Proyecto Helios */}
      <section className="rounded-lg border border-[var(--if-accent)]/40 bg-[var(--if-accent-soft)] p-3.5">
        <h2 className="if-display text-lg font-bold text-[var(--if-text)]">
          PROYECTO HELIOS ({state.heliosPhase}/5)
        </h2>
        {nextHelios ? (
          <div className="mt-2 space-y-2">
            <p className="text-xs font-semibold text-[var(--if-text)]">
              Fase {nextHelios.phase}: {nextHelios.name}
            </p>
            <p className="text-xs text-[var(--if-text-muted)]">{nextHelios.description}</p>
            <p className="font-mono text-[11px] text-[var(--if-accent)]">
              {(Object.entries(nextHelios.costs) as Array<[ResourceId, number]>)
                .map(([id, amt]) => `${formatBigNum(amt, notation, 0)} ${RESOURCE_BY_ID[id].short}`)
                .join(' · ')}
            </p>
            <button
              type="button"
              disabled={!canBuildHelios}
              onClick={onAdvanceHelios}
              className="min-h-[40px] w-full rounded-md bg-[var(--if-accent)] px-3 text-xs font-bold text-[#14161A] disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
            >
              Construir Fase {nextHelios.phase}
            </button>
          </div>
        ) : (
          <p className="mt-1 text-xs font-semibold text-[#4ADE80]">
            Megafundición Helios completada. Puedes continuar optimizando desafíos o Reforjas.
          </p>
        )}
      </section>

      {/* Reglas automáticas if/then */}
      <section className="space-y-2">
        <h2 className="if-display text-lg font-bold">REGLAS AUTOMÁTICAS (IF/THEN)</h2>
        {state.automationRules.map((rule) => {
          const locked =
            Boolean(rule.techRequired) &&
            !state.unlockedTechs.includes(rule.techRequired!) &&
            !state.unlockedReforgeUpgrades.includes('rf_auto_keep');
          return (
            <div
              key={rule.id}
              className="rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--if-text)]">{rule.label}</p>
                  <p className="text-[11px] text-[var(--if-text-muted)]">{rule.description}</p>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={rule.enabled}
                  onClick={() => onToggleRule(rule.id)}
                  className={`min-h-[34px] shrink-0 rounded px-2.5 font-mono text-[10px] font-bold cursor-pointer disabled:opacity-45 ${
                    rule.enabled
                      ? 'bg-[#22C55E] text-[#06120B]'
                      : 'bg-[var(--if-elevated)] text-[var(--if-text-muted)]'
                  }`}
                >
                  {locked ? 'I+D' : rule.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <label className="block text-[11px] font-mono text-[var(--if-text-muted)]">
                Umbral: {rule.thresholdPercent}%
                <input
                  type="range"
                  min={25}
                  max={95}
                  step={5}
                  disabled={locked}
                  value={rule.thresholdPercent}
                  onChange={(e) => onSetThreshold(rule.id, Number(e.target.value))}
                  className="mt-1 w-full accent-[#FF6B1A]"
                />
              </label>
            </div>
          );
        })}
      </section>

      {/* Contratos industriales */}
      <section className="space-y-2">
        <h2 className="if-display text-lg font-bold">CONTRATOS INDUSTRIALES</h2>
        <ul className="space-y-2">
          {availableContracts.map((ct) => {
            const canDeliver = (Object.entries(ct.costs) as Array<[ResourceId, number]>).every(
              ([id, amt]) => BigNum.from(state.resources[id] ?? '0').gte(amt),
            );
            const times = state.completedContracts[ct.id] ?? 0;
            return (
              <li
                key={ct.id}
                className="rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--if-text)]">
                      {ct.title}{' '}
                      <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                        ×{times}
                      </span>
                    </p>
                    <p className="text-[11px] text-[var(--if-text-muted)]">{ct.client}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!canDeliver}
                    onClick={() => onDeliverContract(ct.id)}
                    className="min-h-[36px] shrink-0 rounded bg-[var(--if-accent)] px-2.5 text-[11px] font-bold text-[#14161A] disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
                  >
                    Entregar
                  </button>
                </div>
                <p className="font-mono text-[10px] text-[var(--if-text-muted)]">
                  Costo:{' '}
                  {(Object.entries(ct.costs) as Array<[ResourceId, number]>)
                    .map(([id, amt]) => `${amt} ${RESOURCE_BY_ID[id].short}`)
                    .join(', ')}
                </p>
                <p className="font-mono text-[10px] text-[#4ADE80]">
                  Recompensa: +{ct.rewardScience} I+D
                  {ct.rewardBonusResource
                    ? `, +${ct.rewardBonusResource.amount} ${RESOURCE_BY_ID[ct.rewardBonusResource.id].short}`
                    : ''}
                  {ct.rewardDesignCores ? `, +${ct.rewardDesignCores} ND` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
