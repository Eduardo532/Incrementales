import { useState } from 'react';
import { BigNum } from '../../../core/math/bigNum';
import { ControlGlyph, ResourceGlyph } from '../assets/FoundryIcons';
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
      {/* Crisol de Reforja (Prestigio) */}
      <section className="if-plate if-rivets space-y-3 border-[#E8A849]/45 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="if-recess flex h-9 w-9 items-center justify-center text-[#E8A849]">
              <ControlGlyph kind="core" className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[9px] tracking-[0.18em] text-[#E8A849]">
                PROTOCOLO DE PRESTIGIO
              </p>
              <h2 className="if-display text-xl font-bold leading-none">REFORJA DE PLANTA</h2>
            </div>
          </div>
          <span className="if-recess inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs font-bold text-[#E8A849]">
            <ResourceGlyph id="designCores" className="h-3.5 w-3.5" />
            {Math.floor(cores.toNumber())} ND
          </span>
        </div>

        <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
          Funde la planta actual para extraer Núcleos de Diseño permanentes y reconfigurar la
          filosofía de ingeniería.
        </p>

        <div className="space-y-1.5">
          {REFORGE_PHILOSOPHIES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={selectedPhil === p.id}
              onClick={() => setSelectedPhil(p.id)}
              className={`if-plate-sm w-full p-2.5 text-left cursor-pointer transition-colors ${
                selectedPhil === p.id ? 'border-[#E8A849]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[var(--if-text)]">{p.name}</p>
                <span
                  className={`if-led ${selectedPhil === p.id ? 'if-led-warn' : 'if-led-idle'}`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-[#4ADE80]">{p.bonusLabel}</p>
              <p className="font-mono text-[10px] text-[#FCA5A5]">{p.tradeoffLabel}</p>
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={gain <= 0}
          onClick={() => onReforge(selectedPhil)}
          className="if-actuator min-h-[44px] w-full px-3 text-xs font-bold tracking-wide disabled:cursor-not-allowed cursor-pointer"
        >
          {gain > 0 ? `Ejecutar Reforja (+${gain} ND)` : 'Avanza a Etapa 2 / más I+D para Reforjar'}
        </button>
      </section>

      {/* Planos permanentes */}
      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">
            PLANOS PERMANENTES ({state.unlockedReforgeUpgrades.length}/18)
          </h2>
        </div>
        <ul className="space-y-1.5">
          {REFORGE_UPGRADES.map((u) => {
            const owned = state.unlockedReforgeUpgrades.includes(u.id);
            const affordable = !owned && cores.gte(u.cost);
            return (
              <li
                key={u.id}
                className={`if-plate-sm flex items-start justify-between gap-2 p-2.5 ${
                  owned ? 'border-[#22C55E]/45' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--if-text)]">
                    {u.name}{' '}
                    <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                      T{u.tier}
                    </span>
                  </p>
                  <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
                    {u.description}
                  </p>
                </div>
                {owned ? (
                  <span className="if-recess shrink-0 px-2 py-1 font-mono text-[9px] font-bold text-[#4ADE80]">
                    HECHO
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyUpgrade(u.id)}
                    className="if-switch min-h-[36px] shrink-0 px-2.5 font-mono text-[10px] font-bold text-[#E8A849] disabled:opacity-40 cursor-pointer"
                  >
                    {u.cost} ND
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Protocolos de desafío estructural */}
      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">
            DESAFÍOS ({state.completedChallenges.length}/9)
          </h2>
          {state.activeChallengeId ? (
            <button
              type="button"
              onClick={onQuitChallenge}
              className="if-switch px-2 py-1 font-mono text-[10px] font-bold text-[#FCA5A5] cursor-pointer"
            >
              Abandonar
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
                className={`if-plate-sm space-y-1 p-2.5 ${
                  active
                    ? 'if-hazard-stripe border-[var(--if-accent)]'
                    : done
                      ? 'border-[#22C55E]/40'
                      : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--if-text)]">
                      {c.name} · Meta E{c.goalStage}
                    </p>
                    <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
                      {c.ruleSummary}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#4ADE80]">
                      Bono: {c.rewardLabel} (+{c.rewardCores} ND)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => onStartChallenge(c.id)}
                    className="if-switch min-h-[36px] shrink-0 px-2.5 font-mono text-[10px] font-bold text-[var(--if-text)] disabled:opacity-50 cursor-pointer"
                  >
                    {active ? 'Activo' : done ? 'Rejugar' : 'Iniciar'}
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
