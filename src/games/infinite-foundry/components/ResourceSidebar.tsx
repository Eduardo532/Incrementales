import type { NumberNotation } from '../../../core/contracts';
import { formatBigNum } from '../../../core/math/bigNum';
import { FOUNDRY_RESOURCES } from '../data/resources';
import type { FoundrySerializedState, PlantEvaluation } from '../logic/types';

export function ResourceSidebar({
  state,
  evaluation,
  notation,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  notation: NumberNotation;
}) {
  const visible = FOUNDRY_RESOURCES.filter(
    (r) => r.isMeta || r.stage <= state.currentStage || Number(state.resources[r.id] ?? '0') > 0,
  );

  return (
    <aside aria-label="Recursos de la planta" className="space-y-2">
      <h2 className="if-display text-lg font-bold tracking-wide text-[var(--if-text)]">
        ALMACÉN Y FLUJOS
      </h2>
      <ul className="space-y-1.5">
        {visible.map((res) => {
          const rawVal = state.resources[res.id] ?? '0';
          const rateRaw = evaluation.netRates[res.id] ?? '0';
          const rateNum = Number(rateRaw);
          const cap = evaluation.caps[res.id];
          const pct = cap ? Math.min(100, (Number(rawVal) / Math.max(1, cap)) * 100) : null;
          const isWarn = res.isSubproduct && pct !== null && pct > 65;

          return (
            <li
              key={res.id}
              className={`rounded-md border px-3 py-2 ${
                isWarn
                  ? 'if-hazard-stripe border-[#FACC15]/50 bg-[var(--if-surface)]'
                  : 'border-[var(--if-border)] bg-[var(--if-surface)]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-medium text-[var(--if-text)]">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: res.color }}
                    aria-hidden="true"
                  />
                  {res.name}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--if-text)]">
                  {formatBigNum(rawVal, notation, 1)}
                  {cap !== null ? (
                    <span className="text-[10px] text-[var(--if-text-muted)]">
                      /{formatBigNum(cap, notation, 0)}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="text-[var(--if-text-muted)]">{res.short}</span>
                {Math.abs(rateNum) > 0.001 ? (
                  <span className={rateNum > 0 ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'}>
                    {rateNum > 0 ? '+' : ''}
                    {formatBigNum(rateRaw, notation, 1)}/s
                  </span>
                ) : (
                  <span className="text-[var(--if-text-muted)]">0/s</span>
                )}
              </div>
              {pct !== null ? (
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-black/40">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isWarn ? '#FACC15' : res.color,
                    }}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
