import { useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { canUnlockNode } from '../../../core/progression/techTree';
import { ControlGlyph } from '../assets/FoundryIcons';
import { FOUNDRY_TECH_TREE, type FoundryTechNode, type TechBranch } from '../data/techTree';
import type { FoundrySerializedState } from '../logic/types';

const BRANCHES: Array<{ id: TechBranch; label: string }> = [
  { id: 'metallurgy', label: 'Metalurgia' },
  { id: 'energy', label: 'Energía y °C' },
  { id: 'automation', label: 'Auto' },
  { id: 'orbital', label: 'Orbital' },
];

export function TechTreePanel({
  state,
  notation,
  onResearch,
}: {
  state: FoundrySerializedState;
  notation: NumberNotation;
  onResearch: (id: string) => void;
}) {
  const [branch, setBranch] = useState<TechBranch>('metallurgy');
  const unlocked = new Set(state.unlockedTechs);
  const sci = BigNum.from(state.resources.science ?? '0');
  const nodes = FOUNDRY_TECH_TREE.filter((n) => n.branch === branch);
  const stagesPresent = Array.from(new Set(nodes.map((n) => n.stage))).sort((a, b) => a - b);

  const renderNodeCard = (node: FoundryTechNode) => {
    const isUnlocked = unlocked.has(node.id);
    const available = canUnlockNode(node, unlocked, FOUNDRY_TECH_TREE);
    const blockedByDoctrine =
      !isUnlocked &&
      Boolean(node.exclusiveGroup) &&
      FOUNDRY_TECH_TREE.some(
        (o) => o.id !== node.id && o.exclusiveGroup === node.exclusiveGroup && unlocked.has(o.id),
      );
    const affordable = available && sci.gte(node.costScience);
    const ledClass = isUnlocked
      ? 'if-led-ok'
      : blockedByDoctrine
        ? 'if-led-danger'
        : affordable
          ? 'if-led-warn'
          : available
            ? 'if-led-idle'
            : 'if-led-idle';

    return (
      <div
        className={`if-plate-sm relative p-2.5 ${
          isUnlocked
            ? 'border-[#22C55E]/55'
            : blockedByDoctrine
              ? 'opacity-55'
              : affordable
                ? 'border-[var(--if-coolant)]/65'
                : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className={`if-led ${ledClass}`} aria-hidden="true" />
              <p className="text-xs font-bold leading-snug text-[var(--if-text)]">{node.label}</p>
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--if-text-muted)]">
              {node.description}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[var(--if-accent-hot)]">
              {node.effectLabel}
            </p>
          </div>
          {isUnlocked ? (
            <span className="if-recess shrink-0 px-2 py-1 font-mono text-[9px] font-bold text-[#4ADE80]">
              ACTIVA
            </span>
          ) : (
            <button
              type="button"
              disabled={!affordable}
              onClick={() => onResearch(node.id)}
              className="if-switch min-h-[40px] shrink-0 px-2.5 font-mono text-[10px] font-bold text-[#7DD3FC] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              {blockedByDoctrine
                ? 'Excluida'
                : `${formatBigNum(node.costScience, notation, 0)} I+D`}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--if-border)] pb-1.5">
        <h2 className="if-display text-lg font-bold tracking-wider">
          CIRCUITO I+D ({state.unlockedTechs.length}/66)
        </h2>
        <span className="if-recess px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--if-coolant)]">
          {formatBigNum(sci, notation, 1)} I+D
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1" role="group" aria-label="Ramas tecnológicas">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={branch === b.id}
            onClick={() => setBranch(b.id)}
            className={`min-h-[38px] border px-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
              branch === b.id
                ? 'border-[var(--if-coolant)] bg-[var(--if-coolant-soft)] text-[var(--if-coolant)]'
                : 'border-[var(--if-border)] bg-[var(--if-surface)] text-[var(--if-text-muted)]'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Grafo de circuito conectado sobre rejilla de plano */}
      <div className="if-blueprint-grid if-plate-sm max-h-[640px] space-y-4 overflow-y-auto p-3">
        {stagesPresent.map((stageNum, sIdx) => {
          const tierNodes = nodes.filter((n) => n.stage === stageNum);
          const stageUnlockedCount = tierNodes.filter((n) => unlocked.has(n.id)).length;
          const spineColor =
            stageUnlockedCount === tierNodes.length
              ? '#22C55E'
              : stageUnlockedCount > 0
                ? '#38BDF8'
                : '#334155';

          return (
            <div key={stageNum} className="relative pl-5">
              {/* Bus vertical de circuito */}
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-[7px] w-[2px]"
                style={{ backgroundColor: spineColor }}
              />
              {/* Nodo de unión horizontal */}
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-[3px] h-[10px] w-[10px] rotate-45 border"
                style={{
                  backgroundColor: stageUnlockedCount > 0 ? spineColor : '#11151b',
                  borderColor: spineColor,
                }}
              />

              <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-[var(--if-coolant)]">
                <span>
                  {sIdx > 0 ? '▼ ' : ''}NIVEL T{stageNum}
                </span>
                <span className="text-[var(--if-text-muted)]">
                  {stageUnlockedCount}/{tierNodes.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {tierNodes.map((node) => {
                  const isDoctrine = Boolean(node.exclusiveGroup);
                  const lineColor = unlocked.has(node.id)
                    ? '#22C55E'
                    : canUnlockNode(node, unlocked, FOUNDRY_TECH_TREE)
                      ? '#38BDF8'
                      : '#334155';

                  return (
                    <div key={node.id} className="relative">
                      {/* Traza de bus desde columna vertebral hacia la tarjeta */}
                      <span
                        aria-hidden="true"
                        className="absolute top-5 -left-[12px] h-[2px] w-[12px]"
                        style={{ backgroundColor: lineColor }}
                      />
                      {isDoctrine ? (
                        <div className="mb-1 flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-wider text-[#FDE047]">
                          <ControlGlyph kind="fork" className="h-3 w-3" />
                          <span>DOCTRINA EXCLUYENTE · {node.exclusiveGroup?.toUpperCase()}</span>
                        </div>
                      ) : null}
                      {renderNodeCard(node)}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
