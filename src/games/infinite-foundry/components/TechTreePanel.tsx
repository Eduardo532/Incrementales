import { useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { canUnlockNode } from '../../../core/progression/techTree';
import { FOUNDRY_TECH_TREE, type TechBranch } from '../data/techTree';
import type { FoundrySerializedState } from '../logic/types';

const BRANCHES: Array<{ id: TechBranch; label: string }> = [
  { id: 'metallurgy', label: 'Metalurgia' },
  { id: 'energy', label: 'Energía y °C' },
  { id: 'automation', label: 'Automatización' },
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="if-display text-lg font-bold">
          ÁRBOL I+D ({state.unlockedTechs.length}/66)
        </h2>
        <span className="font-mono text-xs text-[var(--if-coolant)]">
          Ciencia: {formatBigNum(sci, notation, 1)}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ramas tecnológicas">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={branch === b.id}
            onClick={() => setBranch(b.id)}
            className={`min-h-[38px] rounded-md border px-3 text-xs font-semibold cursor-pointer ${
              branch === b.id
                ? 'border-[var(--if-coolant)] bg-[var(--if-coolant-soft)] text-[var(--if-coolant)]'
                : 'border-[var(--if-border)] bg-[var(--if-surface)] text-[var(--if-text-muted)]'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {nodes.map((node) => {
          const isUnlocked = unlocked.has(node.id);
          const available = canUnlockNode(node, unlocked, FOUNDRY_TECH_TREE);
          const blockedByDoctrine =
            !isUnlocked &&
            Boolean(node.exclusiveGroup) &&
            FOUNDRY_TECH_TREE.some(
              (o) =>
                o.id !== node.id && o.exclusiveGroup === node.exclusiveGroup && unlocked.has(o.id),
            );
          const affordable = available && sci.gte(node.costScience);

          return (
            <li
              key={node.id}
              className={`rounded-md border p-3 ${
                isUnlocked
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10'
                  : blockedByDoctrine
                    ? 'border-[var(--if-border)] bg-black/25 opacity-60'
                    : 'border-[var(--if-border)] bg-[var(--if-surface)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--if-text)]">
                    {node.label}{' '}
                    <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                      E{node.stage}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--if-text-muted)]">{node.description}</p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--if-accent)]">
                    {node.effectLabel}
                  </p>
                </div>
                {isUnlocked ? (
                  <span className="shrink-0 font-mono text-[10px] font-bold text-[#4ADE80]">
                    ACTIVA
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onResearch(node.id)}
                    className="min-h-[38px] shrink-0 rounded-md bg-[var(--if-coolant)] px-2.5 font-mono text-[11px] font-bold text-[#06090F] disabled:cursor-not-allowed disabled:bg-[var(--if-elevated)] disabled:text-[var(--if-text-muted)] cursor-pointer"
                  >
                    {blockedByDoctrine
                      ? 'Excluida'
                      : `${formatBigNum(node.costScience, notation, 0)} I+D`}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
