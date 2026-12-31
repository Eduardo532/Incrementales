import { useState } from 'react';
import { BigNum } from '../../../core/math/bigNum';
import {
  FOUNDRY_CHALLENGES,
  REFORGE_PHILOSOPHIES,
  REFORGE_UPGRADES,
  type ReforgePhilosophyId,
} from '../data/reforgeAndChallenges';
import { estimateReforgeGain } from '../logic/plantSolver';
import type { FoundrySerializedState } from '../logic/types';

export function ReforgeAndChallengesPanel({
  state,
  onReforge,
  onBuyUpgrade,
  onStartChallenge,
  onQuitChallenge,
}: {
  state: FoundrySerializedState;
  onReforge: (philosophy: ReforgePhilosophyId) => void;
  onBuyUpgrade: (id: string) => void;
  onStartChallenge: (id: string) => void;
  onQuitChallenge: () => void;
}) {
  const [selectedPhil, setSelectedPhil] = useState<ReforgePhilosophyId>(state.philosophy);
  const gain = estimateReforgeGain(state);
  const cores = BigNum.from(state.resources.designCores ?? '0');

  return (
    <div className="space-y-5">
      {/* Reforja */}
      <section className="rounded-lg border border-[#E8A849]/40 bg-[#E8A849]/10 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="if-display text-lg font-bold">REFORJA (PRESTIGIO)</h2>
          <span className="font-mono text-xs font-bold text-[#E8A849]">
            ND: {Math.floor(cores.toNumber())}
          </span>
        </div>
        <p className="text-xs text-[var(--if-text-muted)]">
          Reinicia máquinas, almacenes e I+D de la ronda a cambio de Núcleos de Diseño permanentes y
          la oportunidad de cambiar filosofía industrial.
        </p>
        <div className="space-y-1.5">
          {REFORGE_PHILOSOPHIES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={selectedPhil === p.id}
              onClick={() => setSelectedPhil(p.id)}
              className={`w-full rounded-md border p-2.5 text-left cursor-pointer ${
                selectedPhil === p.id
                  ? 'border-[#E8A849] bg-[#E8A849]/15'
                  : 'border-[var(--if-border)] bg-[var(--if-surface)]'
              }`}
            >
              <p className="text-xs font-bold text-[var(--if-text)]">{p.name}</p>
              <p className="text-[11px] text-[#4ADE80]">{p.bonusLabel}</p>
              <p className="text-[10px] text-[#FCA5A5]">{p.tradeoffLabel}</p>
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={gain <= 0}
          onClick={() => onReforge(selectedPhil)}
          className="min-h-[42px] w-full rounded-md bg-[#E8A849] px-3 text-xs font-bold text-[#14161A] disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
        >
          {gain > 0 ? `Ejecutar Reforja (+${gain} ND)` : 'Avanza a Etapa 2 / más I+D para Reforjar'}
        </button>
      </section>

      {/* Mejoras permanentes de Reforja */}
      <section className="space-y-2">
        <h2 className="if-display text-lg font-bold">
          MEJORAS PERMANENTES ({state.unlockedReforgeUpgrades.length}/18)
        </h2>
        <ul className="space-y-1.5">
          {REFORGE_UPGRADES.map((u) => {
            const owned = state.unlockedReforgeUpgrades.includes(u.id);
            const affordable = !owned && cores.gte(u.cost);
            return (
              <li
                key={u.id}
                className="flex items-start justify-between gap-2 rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--if-text)]">
                    {u.name}{' '}
                    <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                      T{u.tier}
                    </span>
                  </p>
                  <p className="text-[11px] text-[var(--if-text-muted)]">{u.description}</p>
                </div>
                {owned ? (
                  <span className="font-mono text-[10px] font-bold text-[#4ADE80]">HECHO</span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyUpgrade(u.id)}
                    className="min-h-[34px] shrink-0 rounded bg-[#E8A849] px-2 font-mono text-[10px] font-bold text-[#14161A] disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
                  >
                    {u.cost} ND
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Desafíos estructurales */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="if-display text-lg font-bold">
            DESAFÍOS ({state.completedChallenges.length}/9)
          </h2>
          {state.activeChallengeId ? (
            <button
              type="button"
              onClick={onQuitChallenge}
              className="rounded border border-[#EF4444]/40 px-2 py-1 text-[10px] font-semibold text-[#FCA5A5] cursor-pointer"
            >
              Abandonar activo
            </button>
          ) : null}
        </div>
        <ul className="space-y-2">
          {FOUNDRY_CHALLENGES.map((c) => {
            const done = state.completedChallenges.includes(c.id);
            const active = state.activeChallengeId === c.id;
            return (
              <li
                key={c.id}
                className={`rounded-md border p-2.5 space-y-1 ${
                  active
                    ? 'border-[var(--if-accent)] bg-[var(--if-accent-soft)]'
                    : done
                      ? 'border-[#22C55E]/35 bg-[#22C55E]/10'
                      : 'border-[var(--if-border)] bg-[var(--if-surface)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[var(--if-text)]">
                      {c.name} · Meta E{c.goalStage}
                    </p>
                    <p className="text-[11px] text-[var(--if-text-muted)]">{c.ruleSummary}</p>
                    <p className="font-mono text-[10px] text-[#4ADE80]">
                      Bono: {c.rewardLabel} (+{c.rewardCores} ND)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => onStartChallenge(c.id)}
                    className="min-h-[34px] shrink-0 rounded bg-[var(--if-elevated)] px-2.5 text-[10px] font-bold text-[var(--if-text)] border border-[var(--if-border)] hover:border-[var(--if-accent)] cursor-pointer disabled:opacity-50"
                  >
                    {active ? 'En curso' : done ? 'Rejugar' : 'Iniciar'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
