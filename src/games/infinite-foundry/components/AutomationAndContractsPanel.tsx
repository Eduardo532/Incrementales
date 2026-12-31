import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import { ControlGlyph, ResourceGlyph } from '../assets/FoundryIcons';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { HELIOS_PHASES } from '../data/reforgeAndChallenges';
import { RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import type { FoundrySerializedState } from '../logic/types';

function HeliosRingSchematic({ phase }: { phase: number }) {
  // 5 segmentos de arco alrededor del núcleo estelar
  const radius = 38;
  const cx = 56;
  const cy = 50;
  const segments = [0, 1, 2, 3, 4].map((idx) => {
    const startDeg = -90 + idx * 72 + 4;
    const endDeg = -90 + (idx + 1) * 72 - 4;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = cx + Math.cos(toRad(startDeg)) * radius;
    const y1 = cy + Math.sin(toRad(startDeg)) * radius;
    const x2 = cx + Math.cos(toRad(endDeg)) * radius;
    const y2 = cy + Math.sin(toRad(endDeg)) * radius;
    const d = `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`;
    return { idx, d, lit: idx < phase };
  });

  return (
    <svg viewBox="0 0 112 100" className="h-[88px] w-[100px] shrink-0" aria-hidden="true">
      <circle
        cx={cx}
        cy={cy}
        r="44"
        fill="none"
        stroke="#252c36"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {segments.map((s) => (
        <path
          key={s.idx}
          d={s.d}
          fill="none"
          stroke={s.lit ? '#FF6B1A' : '#334155'}
          strokeWidth={s.lit ? 6 : 4}
          strokeLinecap="butt"
        />
      ))}
      <circle
        cx={cx}
        cy={cy}
        r={phase >= 5 ? 16 : 11}
        fill={phase >= 5 ? '#FF944D' : '#1f252e'}
        stroke={phase > 0 ? '#FF6B1A' : '#475569'}
        strokeWidth="2"
        className={phase > 0 ? 'if-ember-glow' : undefined}
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill={phase >= 5 ? '#101216' : '#f2f4f7'}
        fontSize="11"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {phase}/5
      </text>
    </svg>
  );
}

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
      {/* Proyecto Helios — Esquema orbital de 5 fases */}
      <section className="if-plate if-rivets p-3.5">
        <div className="flex items-center gap-3">
          <HeliosRingSchematic phase={state.heliosPhase} />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-[var(--if-accent-hot)]">
              <ControlGlyph kind="helios" className="h-3 w-3" />
              MEGAESTRUCTURA
            </p>
            <h2 className="if-display text-xl font-bold leading-none text-[var(--if-text)]">
              PROYECTO HELIOS ({state.heliosPhase}/5)
            </h2>
            {nextHelios ? (
              <>
                <p className="text-xs font-semibold text-[var(--if-text)]">
                  F{nextHelios.phase}: {nextHelios.name}
                </p>
                <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
                  {nextHelios.description}
                </p>
              </>
            ) : (
              <p className="text-xs font-semibold text-[#4ADE80]">
                Anillo Helios completado. Continúa optimizando desafíos o Reforjas.
              </p>
            )}
          </div>
        </div>
        {nextHelios ? (
          <div className="mt-3 space-y-2">
            <div className="if-recess flex flex-wrap gap-2 px-2 py-1.5 font-mono text-[10px] text-[var(--if-accent-hot)]">
              {(Object.entries(nextHelios.costs) as Array<[ResourceId, number]>).map(
                ([id, amt]) => (
                  <span key={id} className="inline-flex items-center gap-1">
                    <ResourceGlyph id={id} className="h-3 w-3" />
                    {formatBigNum(amt, notation, 0)} {RESOURCE_BY_ID[id].short}
                  </span>
                ),
              )}
            </div>
            <button
              type="button"
              disabled={!canBuildHelios}
              onClick={onAdvanceHelios}
              className="if-actuator min-h-[42px] w-full px-3 text-xs font-bold tracking-wide disabled:cursor-not-allowed cursor-pointer"
            >
              Construir Fase {nextHelios.phase}
            </button>
          </div>
        ) : null}
      </section>

      {/* Tablero PLC de reglas automáticas if/then */}
      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">RELÉS PLC (IF/THEN)</h2>
          <span className="font-mono text-[9px] tracking-widest text-[var(--if-coolant)]">
            {state.automationRules.filter((r) => r.enabled).length} ACTIVOS
          </span>
        </div>
        {state.automationRules.map((rule) => {
          const locked =
            Boolean(rule.techRequired) &&
            !state.unlockedTechs.includes(rule.techRequired!) &&
            !state.unlockedReforgeUpgrades.includes('rf_auto_keep');
          return (
            <div key={rule.id} className="if-plate-sm space-y-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`if-led ${locked ? 'if-led-idle' : rule.enabled ? 'if-led-ok' : 'if-led-warn'}`}
                      aria-hidden="true"
                    />
                    <p className="text-xs font-bold text-[var(--if-text)]">{rule.label}</p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--if-text-muted)]">
                    {rule.description}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={rule.enabled}
                  onClick={() => onToggleRule(rule.id)}
                  className={`min-h-[36px] shrink-0 border px-2.5 font-mono text-[10px] font-bold cursor-pointer disabled:opacity-40 ${
                    rule.enabled && !locked
                      ? 'border-[#22C55E] bg-[#22C55E]/20 text-[#4ADE80]'
                      : 'border-[var(--if-border-strong)] bg-[var(--if-elevated)] text-[var(--if-text-muted)]'
                  }`}
                >
                  {locked ? 'I+D' : rule.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <label className="if-recess block px-2 py-1.5 font-mono text-[10px] text-[var(--if-text-muted)]">
                <span className="flex justify-between">
                  <span>UMBRAL DISPARO</span>
                  <span className="text-[var(--if-accent-hot)]">{rule.thresholdPercent}%</span>
                </span>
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

      {/* Manifiestos de despacho / contratos */}
      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">ORDENES DE DESPACHO</h2>
          <span className="font-mono text-[9px] text-[var(--if-text-muted)]">
            {availableContracts.length} ABIERTAS
          </span>
        </div>
        <ul className="space-y-2">
          {availableContracts.map((ct) => {
            const canDeliver = (Object.entries(ct.costs) as Array<[ResourceId, number]>).every(
              ([id, amt]) => BigNum.from(state.resources[id] ?? '0').gte(amt),
            );
            const times = state.completedContracts[ct.id] ?? 0;
            return (
              <li key={ct.id} className="if-plate-sm space-y-1.5 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--if-text)]">
                      {ct.title}{' '}
                      <span className="font-mono text-[10px] text-[var(--if-text-muted)]">
                        ×{times}
                      </span>
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--if-text-muted)]">
                      {ct.client}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canDeliver}
                    onClick={() => onDeliverContract(ct.id)}
                    className="if-actuator min-h-[38px] shrink-0 px-3 text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Entregar
                  </button>
                </div>
                <div className="if-recess flex flex-wrap gap-2 px-2 py-1 font-mono text-[10px] text-[var(--if-text-muted)]">
                  {(Object.entries(ct.costs) as Array<[ResourceId, number]>).map(([id, amt]) => (
                    <span key={id} className="inline-flex items-center gap-1">
                      <ResourceGlyph id={id} className="h-3 w-3" />
                      {amt} {RESOURCE_BY_ID[id].short}
                    </span>
                  ))}
                </div>
                <p className="font-mono text-[10px] text-[#4ADE80]">
                  +{ct.rewardScience} I+D
                  {ct.rewardBonusResource
                    ? ` · +${ct.rewardBonusResource.amount} ${RESOURCE_BY_ID[ct.rewardBonusResource.id].short}`
                    : ''}
                  {ct.rewardDesignCores ? ` · +${ct.rewardDesignCores} ND` : ''}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
