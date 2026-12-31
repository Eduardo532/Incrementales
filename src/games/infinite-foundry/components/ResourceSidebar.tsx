import type { NumberNotation } from '../../../core/contracts';
import { formatBigNum } from '../../../core/math/bigNum';
import { ResourceGlyph } from '../assets/FoundryIcons';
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
    <aside aria-label="Recursos de la planta" className="space-y-2.5">
      <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1.5">
        <h2 className="if-display text-lg font-bold tracking-wider text-[var(--if-text)]">
          TOLVAS Y SILOS
        </h2>
        <span className="font-mono text-[9px] tracking-widest text-[var(--if-text-muted)]">
          {visible.length} CANALES
        </span>
      </div>

      <ul className="space-y-1.5">
        {visible.map((res) => {
          const rawVal = state.resources[res.id] ?? '0';
          const rateRaw = evaluation.netRates[res.id] ?? '0';
          const rateNum = Number(rateRaw);
          const cap = evaluation.caps[res.id];
          const pct = cap ? Math.min(100, (Number(rawVal) / Math.max(1, cap)) * 100) : null;
          const isWarn = res.isSubproduct && pct !== null && pct > 65;
          const isCrit = res.isSubproduct && pct !== null && pct > 90;
          const litSegments = pct === null ? 0 : Math.round((pct / 100) * 10);

          return (
            <li
              key={res.id}
              className={`if-plate-sm px-2.5 py-2 ${
                isCrit
                  ? 'if-danger-stripe border-[#EF4444]/60'
                  : isWarn
                    ? 'if-hazard-stripe border-[#FACC15]/55'
                    : ''
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="if-recess flex h-8 w-8 shrink-0 items-center justify-center"
                  style={{ color: res.color }}
                >
                  <ResourceGlyph id={res.id} className="h-[18px] w-[18px]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-1.5">
                    <span className="truncate text-[11px] font-semibold text-[var(--if-text)]">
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

                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
                    <span className="tracking-wider text-[var(--if-text-muted)]">
                      [{res.short}]
                    </span>
                    {Math.abs(rateNum) > 0.001 ? (
                      <span className={rateNum > 0 ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'}>
                        {rateNum > 0 ? '▲ +' : '▼ '}
                        {formatBigNum(rateRaw, notation, 1)}/s
                      </span>
                    ) : (
                      <span className="text-[var(--if-text-muted)]">─ 0/s</span>
                    )}
                  </div>
                </div>
              </div>

              {pct !== null ? (
                <div className="mt-1.5 flex items-center gap-[2px]" aria-hidden="true">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-[4px] flex-1"
                      style={{
                        backgroundColor:
                          idx < litSegments
                            ? isCrit
                              ? '#EF4444'
                              : isWarn
                                ? '#FACC15'
                                : res.color
                            : 'rgba(0,0,0,0.55)',
                      }}
                    />
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
