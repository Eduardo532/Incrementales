import { useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { formatBigNum } from '../../../core/math/bigNum';
import { formatDuration } from '../../../core/math/formatters';
import { ControlGlyph, ResourceGlyph } from '../assets/FoundryIcons';
import { FOUNDRY_RESOURCES, RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import type { FoundrySerializedState, PlantEvaluation } from '../logic/types';

function BalanceBreakdownContent({
  resId,
  evaluation,
  notation,
}: {
  resId: ResourceId;
  evaluation: PlantEvaluation;
  notation: NumberNotation;
}) {
  const def = RESOURCE_BY_ID[resId];
  const detail = evaluation.resourceBreakdown[resId];
  const prodSummary = detail.producers
    .slice(0, 3)
    .map((p) => `${p.count} ${p.name}`)
    .join(', ');
  const consSummary = detail.consumers
    .slice(0, 3)
    .map((c) => `${c.count} ${c.name}`)
    .join(', ');

  return (
    <div className="space-y-1.5 font-mono text-[11px] tabular-nums">
      <div className="flex justify-between gap-2 text-[#4ADE80]">
        <span>Bruto:</span>
        <span>
          +{formatBigNum(detail.gross, notation, 1)}/s
          {prodSummary ? ` (${prodSummary})` : ''}
        </span>
      </div>
      <div className="flex justify-between gap-2 text-[#FCA5A5]">
        <span>Consumo:</span>
        <span>
          -{formatBigNum(detail.consumed, notation, 1)}/s
          {consSummary ? ` (${consSummary})` : ''}
        </span>
      </div>
      <div className="flex justify-between gap-2 border-t border-[var(--if-border)] pt-1 text-[var(--if-text)]">
        <span className="font-bold">Neto:</span>
        <span className="font-bold">
          {detail.net >= 0 ? '+' : ''}
          {formatBigNum(detail.net, notation, 1)}/s
          {detail.timeToLimitSec !== null && detail.timeToLimitSec < 86400
            ? ` · ${detail.timeLimitKind === 'full' ? 'Lleno' : 'Vacío'} en ${formatDuration(detail.timeToLimitSec)}`
            : ''}
        </span>
      </div>
      <p className="font-sans text-[11px] leading-snug text-[var(--if-text-muted)]">
        Usos: {def.usesSummary}
      </p>
    </div>
  );
}

export function MobileResourceSheet({
  resId,
  evaluation,
  notation,
  onClose,
}: {
  resId: ResourceId | null;
  evaluation: PlantEvaluation;
  notation: NumberNotation;
  onClose: () => void;
}) {
  if (!resId) return null;
  const def = RESOURCE_BY_ID[resId];
  return (
    <div className="fixed inset-x-0 bottom-[60px] z-50 px-2 lg:hidden">
      <div className="rounded-t-xl border border-[#38BDF8] bg-[#161A22] p-4 shadow-2xl">
        <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span style={{ color: def.color }}>
              <ResourceGlyph id={resId} className="h-5 w-5" />
            </span>
            <h3 className="if-display text-xl font-bold uppercase tracking-wide text-[var(--if-text)]">
              {def.name} [{def.short}] · BALANCE
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de recurso"
            className="if-switch flex h-11 w-11 shrink-0 items-center justify-center text-[var(--if-text)] cursor-pointer"
          >
            <ControlGlyph kind="close" className="h-4 w-4" />
          </button>
        </div>
        <BalanceBreakdownContent resId={resId} evaluation={evaluation} notation={notation} />
      </div>
    </div>
  );
}

export function ResourceSidebar({
  state,
  evaluation,
  notation,
  onSelectResource,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  notation: NumberNotation;
  onSelectResource?: (id: ResourceId) => void;
}) {
  const [hoveredId, setHoveredId] = useState<ResourceId | null>(null);
  const [pinnedId, setPinnedId] = useState<ResourceId | null>(null);
  const activeId = pinnedId ?? hoveredId;

  const visible = FOUNDRY_RESOURCES.filter((r) => state.discoveredResources.includes(r.id));
  const isMin0 = visible.length <= 1;

  return (
    <aside aria-label="Inventario de recursos descubiertos" className="space-y-2.5">
      <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1.5">
        <h2 className="if-display text-lg font-bold tracking-wider text-[var(--if-text)]">
          {isMin0 ? 'TOLVAS DESCUBIERTAS' : `INVENTARIO (${visible.length} DESCUBIERTOS)`}
        </h2>
      </div>

      <ul className="space-y-1.5">
        {visible.map((res) => {
          const rawVal = state.resources[res.id] ?? '0';
          const detail = evaluation.resourceBreakdown[res.id];
          const cap = evaluation.caps[res.id];
          const pct = cap ? Math.min(100, (Number(rawVal) / Math.max(1, cap)) * 100) : null;
          const isWarn = res.isSubproduct && pct !== null && pct > 65;
          const isCrit = res.isSubproduct && pct !== null && pct > 90;
          const isFocused = activeId === res.id;
          const litSegments = pct === null ? 0 : Math.round((pct / 100) * 8);

          return (
            <li
              key={res.id}
              className="relative"
              onMouseEnter={() => setHoveredId(res.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === res.id ? null : prev))}
            >
              <button
                type="button"
                onClick={() => {
                  setPinnedId((prev) => (prev === res.id ? null : res.id));
                  onSelectResource?.(res.id);
                }}
                aria-expanded={isFocused}
                className={`if-plate-sm w-full px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  isFocused
                    ? 'border-[#38BDF8]'
                    : isCrit
                      ? 'if-danger-stripe border-[#EF4444]/65'
                      : isWarn
                        ? 'if-hazard-stripe border-[#FACC15]/55'
                        : 'hover:border-[var(--if-border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="if-recess flex h-8 w-8 shrink-0 items-center justify-center"
                    style={{ color: res.color }}
                  >
                    <ResourceGlyph id={res.id} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-1.5">
                      <span className="truncate text-xs font-semibold text-[var(--if-text)]">
                        {res.name}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[var(--if-text)]">
                        {formatBigNum(rawVal, notation, 0)}
                        {cap !== null ? (
                          <span className="text-[10px] font-normal text-[var(--if-text-muted)]">
                            /{formatBigNum(cap, notation, 0)}
                          </span>
                        ) : null}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
                      <span className="text-[var(--if-text-muted)]">[{res.short}]</span>
                      {Math.abs(detail.net) > 0.001 ? (
                        <span className={detail.net > 0 ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'}>
                          {detail.net > 0 ? '▲ +' : '▼ '}
                          {formatBigNum(detail.net, notation, 1)}/s
                        </span>
                      ) : (
                        <span className="text-[var(--if-text-muted)]">─ 0.0/s</span>
                      )}
                    </div>
                  </div>
                </div>

                {pct !== null ? (
                  <div className="mt-1.5 flex items-center gap-[2px]" aria-hidden="true">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <span
                        key={idx}
                        className="h-[3px] flex-1 rounded-xs"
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
              </button>

              {/* Popover de Balance en Desktop */}
              {isFocused ? (
                <div className="absolute top-0 left-full z-40 ml-2 hidden w-72 rounded-md border border-[#38BDF8] bg-[#161A22] p-3 shadow-2xl lg:block">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#7DD3FC]">
                      BALANCE · {res.name.toUpperCase()} [{res.short}]
                    </span>
                    {pinnedId === res.id ? (
                      <button
                        type="button"
                        onClick={() => setPinnedId(null)}
                        aria-label="Cerrar popover"
                        className="text-[var(--if-text-muted)] cursor-pointer"
                      >
                        <ControlGlyph kind="close" className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <BalanceBreakdownContent
                    resId={res.id}
                    evaluation={evaluation}
                    notation={notation}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {isMin0 ? (
        <div className="rounded-md border border-dashed border-[var(--if-border-strong)] bg-[#141820] p-3">
          <p className="font-mono text-[10px] font-bold tracking-wider text-[#7DD3FC]">
            Unfolding activo
          </p>
          <p className="mt-1 text-[11px] leading-snug text-[var(--if-text-muted)]">
            Los demás materiales, red eléctrica y escoria aparecerán solo cuando los descubras.
          </p>
        </div>
      ) : null}
    </aside>
  );
}
