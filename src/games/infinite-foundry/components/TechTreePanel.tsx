import { useEffect, useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { canUnlockNode } from '../../../core/progression/techTree';
import {
  FOUNDRY_TECH_TREE,
  TECH_BY_ID,
  type FoundryTechNode,
  type TechBranch,
} from '../data/techTree';
import type { FoundrySerializedState } from '../logic/types';

const BRANCHES: Array<{ id: TechBranch; label: string; minStage: number }> = [
  { id: 'metallurgy', label: 'Metal.', minStage: 1 },
  { id: 'energy', label: 'Energía', minStage: 1 },
  { id: 'automation', label: 'Auto', minStage: 1 },
  { id: 'orbital', label: 'Orbital', minStage: 4 },
];

export function TechTreePanel({
  state,
  notation,
  highlightedTechId,
  onResearch,
  onJumpToTech,
}: {
  state: FoundrySerializedState;
  notation: NumberNotation;
  highlightedTechId: string | null;
  onResearch: (id: string) => void;
  onJumpToTech: (id: string) => void;
}) {
  const [branch, setBranch] = useState<TechBranch>('metallurgy');
  const [prevHighlight, setPrevHighlight] = useState<string | null>(null);
  const unlocked = new Set(state.unlockedTechs);
  const sci = BigNum.from(state.resources.science ?? '0');

  if (highlightedTechId !== prevHighlight) {
    setPrevHighlight(highlightedTechId);
    const target = highlightedTechId ? TECH_BY_ID[highlightedTechId] : null;
    if (target) {
      setBranch(target.branch);
    }
  }

  // Efecto exclusivamente de DOM: desplazar hacia el nodo resaltado
  useEffect(() => {
    if (!highlightedTechId) return;
    const timer = window.setTimeout(() => {
      document.getElementById(`if-tech-${highlightedTechId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedTechId]);

  const visibleBranches = BRANCHES.filter(
    (b) =>
      b.minStage <= state.currentStage ||
      (highlightedTechId && TECH_BY_ID[highlightedTechId]?.branch === b.id),
  );
  const nodes = FOUNDRY_TECH_TREE.filter((n) => n.branch === branch);
  const visibleNodes = nodes.filter(
    (n) =>
      n.stage <= Math.max(2, state.currentStage + 1) ||
      unlocked.has(n.id) ||
      highlightedTechId === n.id,
  );
  const stagesPresent = Array.from(new Set(visibleNodes.map((n) => n.stage))).sort((a, b) => a - b);

  const renderNodeCard = (node: FoundryTechNode) => {
    const isUnlocked = unlocked.has(node.id);
    const available = canUnlockNode(node, unlocked, FOUNDRY_TECH_TREE);
    const blockedByDoctrine =
      !isUnlocked &&
      Boolean(node.exclusiveGroup) &&
      FOUNDRY_TECH_TREE.some(
        (o) => o.id !== node.id && o.exclusiveGroup === node.exclusiveGroup && unlocked.has(o.id),
      );
    const firstMissingReqId = node.requires.find((reqId) => !unlocked.has(reqId)) ?? null;
    const missingReq = firstMissingReqId ? TECH_BY_ID[firstMissingReqId] : null;
    const affordable = available && sci.gte(node.costScience);
    const isHighlighted = highlightedTechId === node.id;

    return (
      <div
        key={node.id}
        id={`if-tech-${node.id}`}
        className={`if-plate-sm space-y-1.5 p-2.5 ${
          isHighlighted
            ? 'if-tech-highlight'
            : isUnlocked
              ? 'border-[#22C55E]/50'
              : blockedByDoctrine
                ? 'opacity-55'
                : affordable
                  ? 'border-[#FF6B1A]/75'
                  : 'border-[var(--if-border)]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-snug text-[var(--if-text)]">{node.label}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--if-text-muted)]">
              {node.description}
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#FFB347]">{node.effectLabel}</p>
          </div>
          {isUnlocked ? (
            <span className="shrink-0 rounded border border-[#22C55E]/50 bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
              ACTIVA
            </span>
          ) : blockedByDoctrine ? (
            <span className="shrink-0 rounded border border-[#EF4444]/40 bg-[#EF4444]/10 px-2 py-0.5 font-mono text-[10px] text-[#FCA5A5]">
              Excluida
            </span>
          ) : null}
        </div>

        {!isUnlocked && !blockedByDoctrine ? (
          missingReq ? (
            <button
              type="button"
              onClick={() => onJumpToTech(missingReq.id)}
              className="if-recess flex min-h-[34px] w-full items-center justify-between gap-2 px-2.5 font-mono text-[10px] text-[#9AA7B8] hover:border-[#38BDF8] hover:text-[#7DD3FC] cursor-pointer"
            >
              <span className="truncate">Requiere: {missingReq.label}</span>
              <span className="shrink-0 font-bold text-[#FFB347]">→ [Ir]</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!affordable}
              onClick={() => onResearch(node.id)}
              className="if-actuator min-h-[38px] w-full px-3 font-mono text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed"
            >
              {formatBigNum(node.costScience, notation, 0)} I+D · Investigar
            </button>
          )
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--if-border)] pb-1.5">
        <h2 className="if-display text-lg font-bold tracking-wider">
          CIRCUITO I+D ({state.unlockedTechs.length}/66)
        </h2>
        <span className="if-recess px-2 py-0.5 font-mono text-[10px] font-bold text-[#7DD3FC]">
          {formatBigNum(sci, notation, 0)} I+D
        </span>
      </div>

      <div className="flex items-center gap-1" role="group" aria-label="Ramas tecnológicas">
        {visibleBranches.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={branch === b.id}
            onClick={() => setBranch(b.id)}
            className={`min-h-[38px] flex-1 rounded border px-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer ${
              branch === b.id
                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#7DD3FC]'
                : 'border-[var(--if-border)] bg-[var(--if-surface-2)] text-[var(--if-text-muted)]'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="if-blueprint-grid max-h-[600px] space-y-4 overflow-y-auto rounded-md border border-[var(--if-border)] p-2.5">
        {stagesPresent.map((stageNum) => {
          const tierNodes = visibleNodes.filter((n) => n.stage === stageNum);
          return (
            <div key={stageNum} className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-wider text-[#7DD3FC]">
                <span>ETAPA {stageNum}</span>
                <span className="text-[var(--if-text-muted)]">
                  {tierNodes.filter((n) => unlocked.has(n.id)).length}/{tierNodes.length}
                </span>
              </div>
              <div className="space-y-2">{tierNodes.map(renderNodeCard)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
