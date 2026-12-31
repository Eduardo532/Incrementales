import { Flame, Hammer, Pause, Play, Zap } from 'lucide-react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { FOUNDRY_MACHINES } from '../data/machines';
import { RESOURCE_BY_ID, STAGE_NAMES, type ResourceId } from '../data/resources';
import { getMachineCost, getMaxAffordableMachine } from '../logic/plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  OverclockLevel,
  PlantEvaluation,
} from '../logic/types';

const BUY_QTYS: BuyQuantity[] = [1, 10, 25, 'max'];
const OC_LEVELS: OverclockLevel[] = [0.5, 1, 1.5, 2];

function formatIO(entries: Partial<Record<ResourceId, number>>, prefix = ''): string {
  const list = Object.entries(entries) as Array<[ResourceId, number]>;
  return list.map(([id, v]) => `${prefix}${v} ${RESOURCE_BY_ID[id].short}`).join(' · ');
}

export function PlantView({
  state,
  evaluation,
  buyQty,
  notation,
  onSetBuyQty,
  onPress,
  onBuyMachine,
  onSetOverclock,
  onToggleMachine,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  buyQty: BuyQuantity;
  notation: NumberNotation;
  onSetBuyQty: (q: BuyQuantity) => void;
  onPress: (r: 'ore' | 'fuel' | 'iron') => void;
  onBuyMachine: (id: string) => void;
  onSetOverclock: (id: string, oc: OverclockLevel) => void;
  onToggleMachine: (id: string) => void;
}) {
  const stages = [1, 2, 3, 4, 5, 6].filter(
    (s) =>
      s <= state.currentStage ||
      FOUNDRY_MACHINES.some((m) => m.stage === s && (state.machines[m.id] ?? 0) > 0),
  );

  return (
    <div className="space-y-5">
      {/* Estación manual de arranque */}
      <section className="rounded-lg border border-[var(--if-border)] bg-[var(--if-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="if-display text-lg font-bold">ESTACIÓN MANUAL DE FORJA</h2>
            <p className="text-xs text-[var(--if-text-muted)]">
              Acciona extracción, carbón o prensado rápido para desbloquear tu primera línea.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[var(--if-accent)]">
            Prensados: {state.manualPresses}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onPress('ore')}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[var(--if-border)] bg-[var(--if-elevated)] px-3 text-sm font-semibold text-[var(--if-text)] hover:border-[var(--if-accent)] cursor-pointer"
          >
            <Hammer className="h-4 w-4 text-[#A7B0BF]" aria-hidden="true" />
            <span>Extraer Mineral</span>
          </button>
          <button
            type="button"
            onClick={() => onPress('fuel')}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[var(--if-border)] bg-[var(--if-elevated)] px-3 text-sm font-semibold text-[var(--if-text)] hover:border-[var(--if-accent)] cursor-pointer"
          >
            <Flame className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
            <span>Cargar Carbón</span>
          </button>
          <button
            type="button"
            onClick={() => onPress('iron')}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[var(--if-accent)] px-3 text-sm font-bold text-[#14161A] hover:brightness-110 cursor-pointer"
          >
            <Hammer className="h-4 w-4" aria-hidden="true" />
            <span>Prensar Hierro (-2 MIN, -1 CRB)</span>
          </button>
        </div>
      </section>

      {/* Selector de cantidad de compra */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="if-display text-xl font-bold">LÍNEAS Y CADENAS DE PRODUCCIÓN</h2>
        <div
          className="flex items-center gap-1 rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-1"
          role="group"
          aria-label="Cantidad de compra"
        >
          {BUY_QTYS.map((q) => (
            <button
              key={String(q)}
              type="button"
              aria-pressed={buyQty === q}
              onClick={() => onSetBuyQty(q)}
              className={`min-h-[34px] rounded px-3 font-mono text-xs font-semibold cursor-pointer ${
                buyQty === q
                  ? 'bg-[var(--if-accent)] text-[#14161A]'
                  : 'text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
              }`}
            >
              {q === 'max' ? 'MAX' : `×${q}`}
            </button>
          ))}
        </div>
      </div>

      {/* Bloques por Etapa */}
      {stages.map((stage) => {
        const list = FOUNDRY_MACHINES.filter((m) => m.stage === stage);
        return (
          <section key={stage} className="space-y-2.5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--if-coolant)]">
              {STAGE_NAMES[stage]}
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {list.map((m) => {
                const locked = Boolean(
                  m.techRequired && !state.unlockedTechs.includes(m.techRequired),
                );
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
                const inStr = formatIO(m.inputs, '-');
                const outStr = formatIO(m.outputs, '+');

                const badgeTone =
                  diag.status === 'ok'
                    ? 'text-[#4ADE80] border-[#22C55E]/35 bg-[#22C55E]/12'
                    : diag.status === 'overheated' || diag.status === 'low_power'
                      ? 'text-[#FCA5A5] border-[#EF4444]/45 bg-[#EF4444]/15'
                      : diag.status === 'no_input' || diag.status === 'slag_clog'
                        ? 'text-[#FDE047] border-[#FACC15]/40 bg-[#FACC15]/12'
                        : 'text-[var(--if-text-muted)] border-[var(--if-border)] bg-black/25';

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col justify-between gap-2.5 rounded-lg border p-3.5 ${
                      locked
                        ? 'border-[var(--if-border)] bg-[var(--if-surface)]/50 opacity-70'
                        : 'border-[var(--if-border)] bg-[var(--if-surface)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="if-display text-lg font-bold leading-tight text-[var(--if-text)]">
                            {m.name}
                          </h4>
                          <p className="text-[11px] text-[var(--if-text-muted)]">
                            {m.shortRole} · {m.zone === 'orbit' ? 'Órbita' : 'Tierra'} · Und:{' '}
                            {owned}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${badgeTone}`}
                        >
                          {locked ? 'Bloqueado I+D' : diag.statusLabel}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--if-text-muted)]">{m.description}</p>

                      {inStr || outStr ? (
                        <p className="rounded bg-black/30 px-2 py-1 font-mono text-[11px] text-[var(--if-accent)]">
                          {inStr || 'Extracción'} → {outStr || 'Infraestructura'}
                          {m.slagPerSec ? ` · +${m.slagPerSec} ESC` : ''}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[var(--if-text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                          {m.powerMw > 0 ? `+${m.powerMw}` : m.powerMw} MW
                        </span>
                        <span>{m.heatLoad > 0 ? `+${m.heatLoad}` : m.heatLoad} °C</span>
                        {m.storageBonus ? <span>+{m.storageBonus} Cap.</span> : null}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      {owned > 0 && !locked ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleMachine(m.id)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--if-border)] bg-[var(--if-elevated)] px-2 text-[11px] font-medium cursor-pointer"
                          >
                            {diag.enabled ? (
                              <>
                                <Pause className="h-3 w-3" aria-hidden="true" /> Pausar
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3" aria-hidden="true" /> Reanudar
                              </>
                            )}
                          </button>
                          <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label={`Overclock ${m.name}`}
                          >
                            {OC_LEVELS.map((lv) => (
                              <button
                                key={lv}
                                type="button"
                                aria-pressed={diag.overclock === lv}
                                disabled={state.activeChallengeId === 'no-overclock' && lv > 1}
                                onClick={() => onSetOverclock(m.id, lv)}
                                className={`min-h-[30px] rounded px-1.5 font-mono text-[10px] cursor-pointer disabled:opacity-40 ${
                                  diag.overclock === lv
                                    ? 'bg-[var(--if-coolant)] text-[#06090F] font-bold'
                                    : 'bg-black/30 text-[var(--if-text-muted)]'
                                }`}
                              >
                                {Math.round(lv * 100)}%
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuyMachine(m.id)}
                        className="min-h-[42px] w-full rounded-md bg-[var(--if-accent)] px-3 text-xs font-bold text-[#14161A] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
                      >
                        {locked
                          ? 'Requiere investigación en I+D'
                          : compactBlocked
                            ? 'Límite de desafío (6/6)'
                            : `Construir ×${countToBuy} · ${formatBigNum(cost, notation, 0)} ${RESOURCE_BY_ID[m.costResource].short}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
