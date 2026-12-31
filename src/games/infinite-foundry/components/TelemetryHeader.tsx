import { AlertTriangle, CheckCircle2, Flame, Snowflake, Trash2, Wind, Zap } from 'lucide-react';
import { STAGE_NAMES } from '../data/resources';
import type { FoundrySerializedState, PlantEvaluation, ThermalZone } from '../logic/types';

function zoneMeta(zone: ThermalZone) {
  switch (zone) {
    case 'optimal':
      return {
        label: 'Óptimo +18%',
        color: 'text-[#4ADE80]',
        bg: 'bg-[#22C55E]/15 border-[#22C55E]/35',
        stripe: '',
        Icon: CheckCircle2,
      };
    case 'warm':
      return {
        label: 'Calor alto (-8%)',
        color: 'text-[#FDE047]',
        bg: 'bg-[#FACC15]/15 border-[#FACC15]/40',
        stripe: 'if-hazard-stripe',
        Icon: AlertTriangle,
      };
    case 'overheated':
      return {
        label: 'Sobrecalentado!',
        color: 'text-[#FCA5A5]',
        bg: 'bg-[#EF4444]/15 border-[#EF4444]/50',
        stripe: 'if-danger-stripe',
        Icon: Flame,
      };
    default:
      return {
        label: 'Estable',
        color: 'text-[#7DD3FC]',
        bg: 'bg-[#38BDF8]/12 border-[#38BDF8]/30',
        stripe: '',
        Icon: Snowflake,
      };
  }
}

export function TelemetryHeader({
  state,
  evaluation,
  onVentHeat,
  onPurgeSlag,
  lastSavedAt,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  onVentHeat: () => void;
  onPurgeSlag: () => void;
  lastSavedAt: string | null;
}) {
  const eZone = zoneMeta(evaluation.earthThermalZone);
  const oZone = zoneMeta(evaluation.orbitThermalZone);
  const powerDeficit = evaluation.powerRatio < 0.99;
  const slagHigh = evaluation.slagPercent > 65;

  return (
    <header className="border-b border-[var(--if-border)] bg-[var(--if-surface)] px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="if-display text-2xl font-bold leading-none text-[var(--if-text)]">
            INFINITE FOUNDRY
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--if-accent)]">
            {STAGE_NAMES[state.currentStage]} · Reforjas: {state.reforgeCount}
            {state.activeChallengeId ? ' · DESAFÍO ACTIVO' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Red eléctrica MW */}
          <div
            className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 ${
              powerDeficit
                ? 'if-danger-stripe border-[#EF4444]/50 text-[#FCA5A5]'
                : 'border-[var(--if-border)] bg-[var(--if-elevated)] text-[var(--if-coolant)]'
            }`}
          >
            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {evaluation.powerSupplyMw.toFixed(1)}/{evaluation.powerDemandMw.toFixed(1)} MW
            </span>
            {powerDeficit ? (
              <span className="font-semibold">({Math.round(evaluation.powerRatio * 100)}%)</span>
            ) : null}
          </div>

          {/* Temperatura Tierra */}
          <div
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 ${eZone.bg} ${eZone.stripe} ${eZone.color}`}
          >
            <eZone.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">{Math.round(evaluation.earthTempC)}°C</span>
            <span className="hidden sm:inline font-medium">{eZone.label}</span>
          </div>

          {/* Temperatura Órbita si Etapa >= 5 */}
          {state.currentStage >= 5 ? (
            <div
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 ${oZone.bg} ${oZone.stripe} ${oZone.color}`}
            >
              <oZone.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                Órb {Math.round(evaluation.orbitTempC)}°C
              </span>
            </div>
          ) : null}

          {/* Escoria */}
          <div
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 ${
              slagHigh
                ? 'if-hazard-stripe border-[#FACC15]/50 text-[#FDE047]'
                : 'border-[var(--if-border)] bg-[var(--if-elevated)] text-[var(--if-text-muted)]'
            }`}
          >
            <span className="font-mono tabular-nums">
              Escoria {Math.round(evaluation.slagPercent)}%
            </span>
          </div>

          {/* Acciones rápidas táctiles */}
          <button
            type="button"
            onClick={onVentHeat}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-2.5 text-xs font-medium text-[#7DD3FC] hover:bg-[#38BDF8]/20 cursor-pointer"
          >
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Purgar °C</span>
          </button>
          <button
            type="button"
            onClick={onPurgeSlag}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#FACC15]/35 bg-[#FACC15]/10 px-2.5 text-xs font-medium text-[#FDE047] hover:bg-[#FACC15]/20 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      {lastSavedAt ? (
        <p className="mt-1.5 font-mono text-[10px] text-[var(--if-text-muted)]">
          Autoguardado independiente: {new Date(lastSavedAt).toLocaleTimeString('es-CL')} · Logros:{' '}
          {state.unlockedAchievements.length}/48 · Reciclado:{' '}
          {evaluation.recyclingEfficiencyPercent}%
        </p>
      ) : null}
    </header>
  );
}
