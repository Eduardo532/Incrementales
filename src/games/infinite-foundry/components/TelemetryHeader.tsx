import { useState } from 'react';
import { formatDuration } from '../../../core/math/formatters';
import { ControlGlyph } from '../assets/FoundryIcons';
import { STAGE_SHORT_NAMES } from '../data/resources';
import { getCurrentObjective } from '../logic/objectives';
import type { FoundrySerializedState, OvertimeSpeed, PlantEvaluation } from '../logic/types';

function formatShortBank(sec: number): string {
  const m = Math.floor(sec / 60);
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return `${Math.max(1, m)}m`;
}

export function TelemetryHeader({
  state,
  evaluation,
  muted,
  ambientEnabled,
  onToggleMute,
  onSetAmbientEnabled,
  onOpenCodex,
  onToggleHighPerf,
  onRestartTutorial,
  onSetOvertimeSpeed,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  muted: boolean;
  ambientEnabled: boolean;
  onToggleMute: () => void;
  onSetAmbientEnabled: (enabled: boolean) => void;
  onOpenCodex: () => void;
  onToggleHighPerf: () => void;
  onRestartTutorial: () => void;
  onSetOvertimeSpeed: (speed: OvertimeSpeed) => void;
}) {
  const [openMenu, setOpenMenu] = useState<'none' | 'audio' | 'settings'>('none');
  const objective = getCurrentObjective(state);

  // Revelación progresiva (Unfolding): no mostrar instrumentos en Minuto 0
  const showThermal =
    (state.machines.smelterT1 ?? 0) >= 1 || state.currentStage >= 2 || state.tutorialSkipped;
  const showSlag = showThermal || state.discoveredResources.includes('slag');
  const showPower =
    state.currentStage >= 3 ||
    evaluation.powerDemandMw >= 6 ||
    state.unlockedTechs.includes('ene_steam_valves');
  const showOrbit = state.currentStage >= 5;
  const showOvertime = state.overtimeBankSeconds >= 30 || state.overtimeSpeed > 1;

  const tempStyle =
    evaluation.earthThermalZone === 'optimal'
      ? 'border-[#22C55E]/55 bg-[#22C55E]/12 text-[#4ADE80]'
      : evaluation.earthThermalZone === 'overheated'
        ? 'if-danger-stripe border-[#EF4444]/70 text-[#FCA5A5]'
        : evaluation.earthThermalZone === 'warm'
          ? 'if-hazard-stripe border-[#FACC15]/60 text-[#FDE047]'
          : 'border-[var(--if-border-strong)] bg-[var(--if-surface-2)] text-[#7DD3FC]';

  const powerDeficit = evaluation.powerRatio < 0.99;
  const slagCrit = evaluation.slagPercent > 90;
  const slagWarn = evaluation.slagPercent > 65;

  const cycleOvertime = () => {
    if (state.overtimeBankSeconds <= 0) return;
    const next: OvertimeSpeed = state.overtimeSpeed === 1 ? 2 : state.overtimeSpeed === 2 ? 3 : 1;
    onSetOvertimeSpeed(next);
  };

  return (
    <header className="relative border-b border-[var(--if-border-strong)] bg-[#12161E] px-3 py-2.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Identidad del título */}
        <div className="min-w-0 shrink-0">
          <p className="if-display text-[22px] font-bold leading-none text-[var(--if-text)] sm:text-[25px]">
            INFINITE FOUNDRY
          </p>
          <p className="mt-0.5 font-mono text-[10px] tracking-wider text-[var(--if-accent-hot)]">
            {STAGE_SHORT_NAMES[state.currentStage] ?? `E${state.currentStage}`}
            {state.activeChallengeId ? ' · DESAFÍO' : ''}
          </p>
        </div>

        {/* ObjectiveBanner_v2 */}
        <div
          className="order-3 flex w-full min-w-0 flex-1 flex-wrap items-center gap-2 rounded border border-[var(--if-border-strong)] bg-[#181D26] px-2.5 py-1.5 sm:order-2 sm:w-auto sm:max-w-[540px]"
          role="status"
          aria-live="polite"
        >
          <span className="shrink-0 rounded border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FFB347]">
            {objective.tag}
          </span>
          <div className="min-w-[140px] flex-1">
            <div className="flex items-baseline justify-between gap-2 text-[11px] font-semibold leading-tight text-[var(--if-text)]">
              <span className="truncate">{objective.title}</span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--if-text-muted)]">
                ({objective.current}/{objective.target})
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0D11]">
              <div
                className="h-full bg-[#FF6B1A] transition-all duration-300"
                style={{ width: `${Math.max(4, Math.min(100, objective.progressPct))}%` }}
              />
            </div>
          </div>
          <span className="shrink-0 rounded border border-[#22C55E]/45 bg-[#22C55E]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
            {objective.rewardLabel}
          </span>
        </div>

        {/* Instrumentos progresivos y botones de cabecera */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3">
          {showPower ? (
            <div
              className={`hidden rounded border px-2 py-1 font-mono text-[10px] tabular-nums xl:block ${
                powerDeficit
                  ? 'if-danger-stripe border-[#EF4444]/70 text-[#FCA5A5]'
                  : 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#7DD3FC]'
              }`}
              title={`Suministro eléctrico (${Math.round(evaluation.powerRatio * 100)}%)`}
            >
              <span className="block text-[9px] text-[var(--if-text-muted)]">RED MW</span>
              <span className="font-bold">
                {evaluation.powerSupplyMw.toFixed(1)}/{evaluation.powerDemandMw.toFixed(1)}
              </span>
            </div>
          ) : null}

          {showThermal ? (
            <div
              className={`hidden rounded border px-2 py-1 font-mono text-[10px] tabular-nums md:block ${tempStyle}`}
              role="meter"
              aria-label="Temperatura Tierra"
              aria-valuenow={Math.round(evaluation.earthTempC)}
              aria-valuemin={20}
              aria-valuemax={145}
            >
              <span className="block text-[9px] opacity-80">TIERRA °C</span>
              <span className="font-bold">
                {Math.round(evaluation.earthTempC)}°C{' '}
                {evaluation.earthThermalZone === 'optimal'
                  ? 'ÓPT +18%'
                  : evaluation.earthThermalZone === 'overheated'
                    ? 'CRÍT'
                    : evaluation.earthThermalZone === 'warm'
                      ? 'CALOR'
                      : 'FRÍA'}
              </span>
            </div>
          ) : null}

          {showOrbit ? (
            <div className="hidden rounded border border-[#38BDF8]/45 bg-[#38BDF8]/10 px-2 py-1 font-mono text-[10px] tabular-nums text-[#7DD3FC] 2xl:block">
              <span className="block text-[9px] opacity-80">ÓRBITA °C</span>
              <span className="font-bold">{Math.round(evaluation.orbitTempC)}°C</span>
            </div>
          ) : null}

          {showSlag ? (
            <div
              className={`hidden rounded border px-2 py-1 font-mono text-[10px] tabular-nums md:block ${
                slagCrit
                  ? 'if-danger-stripe border-[#EF4444]/70 text-[#FCA5A5]'
                  : slagWarn
                    ? 'if-hazard-stripe border-[#FACC15]/65 text-[#FDE047]'
                    : 'border-[#FACC15]/35 bg-[#FACC15]/8 text-[#FDE047]'
              }`}
            >
              <span className="block text-[9px] opacity-80">ESCORIA</span>
              <span className="font-bold">{Math.round(evaluation.slagPercent)}%</span>
            </div>
          ) : null}

          {showOvertime ? (
            <button
              type="button"
              onClick={cycleOvertime}
              title="Activar Presión de Vapor offline (×1 / ×2 / ×3)"
              className="hidden min-h-[38px] items-center gap-1 rounded border border-[#E8A849]/55 bg-[#E8A849]/12 px-2 font-mono text-[10px] font-bold text-[#FDE047] sm:inline-flex cursor-pointer"
            >
              <ControlGlyph kind="overtime" className="h-3.5 w-3.5" />
              <span>
                ×{state.overtimeSpeed} ({formatShortBank(state.overtimeBankSeconds)})
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenCodex}
            aria-label="Abrir Bitácora de Ingeniería"
            title="Bitácora de Ingeniería [?]"
            className="if-switch flex h-11 w-11 shrink-0 items-center justify-center text-[#7DD3FC] lg:h-9 lg:w-9 cursor-pointer"
          >
            <ControlGlyph kind="help" className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'audio' ? 'none' : 'audio'))}
            aria-label="Control de audio de fundición"
            aria-expanded={openMenu === 'audio'}
            className="if-switch flex h-11 w-11 shrink-0 items-center justify-center text-[var(--if-text)] lg:h-9 lg:w-9 cursor-pointer"
          >
            <ControlGlyph kind={muted ? 'mute' : 'audio'} className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'settings' ? 'none' : 'settings'))}
            aria-label="Ajustes rápidos de fundición"
            aria-expanded={openMenu === 'settings'}
            className="if-switch flex h-11 w-11 shrink-0 items-center justify-center text-[var(--if-text)] lg:h-9 lg:w-9 cursor-pointer"
          >
            <ControlGlyph kind="settings" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chips compactos móviles solo cuando están desbloqueados */}
      {showThermal || showPower || showSlag ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] tabular-nums md:hidden">
          {showPower ? (
            <span
              className={`rounded border px-2 py-0.5 ${
                powerDeficit
                  ? 'border-[#EF4444]/65 text-[#FCA5A5]'
                  : 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#7DD3FC]'
              }`}
            >
              {evaluation.powerSupplyMw.toFixed(0)}/{evaluation.powerDemandMw.toFixed(0)} MW
            </span>
          ) : null}
          {showThermal ? (
            <span className={`rounded border px-2 py-0.5 ${tempStyle}`}>
              {Math.round(evaluation.earthTempC)}°C{' '}
              {evaluation.earthThermalZone === 'optimal' ? 'ÓPT' : ''}
            </span>
          ) : null}
          {showSlag ? (
            <span className="rounded border border-[#FACC15]/40 bg-[#FACC15]/10 px-2 py-0.5 text-[#FDE047]">
              {Math.round(evaluation.slagPercent)}% ESC
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Popover Audio */}
      {openMenu === 'audio' ? (
        <div className="absolute top-full right-3 z-40 mt-1.5 w-64 rounded-md border border-[var(--if-border-strong)] bg-[#161A22] p-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold tracking-wider text-[var(--if-coolant)]">
              AUDIO PROCEDURAL
            </span>
            <button
              type="button"
              onClick={() => setOpenMenu('none')}
              aria-label="Cerrar panel de audio"
              className="text-[var(--if-text-muted)] cursor-pointer"
            >
              <ControlGlyph kind="close" className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2.5 space-y-2 text-xs">
            <button
              type="button"
              onClick={onToggleMute}
              className="if-switch flex min-h-[38px] w-full items-center justify-between px-3 cursor-pointer"
            >
              <span>Sonido maestro</span>
              <span className="font-mono text-[10px] font-bold text-[#4ADE80]">
                {muted ? 'SILENCIADO' : 'ACTIVO'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSetAmbientEnabled(!ambientEnabled)}
              className="if-switch flex min-h-[38px] w-full items-center justify-between px-3 cursor-pointer"
            >
              <span>Ambiente de planta</span>
              <span className="font-mono text-[10px] font-bold text-[#7DD3FC]">
                {ambientEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
            <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
              Síntesis Web Audio API sin descargas pesadas. Ambiente desactivado por defecto en
              móvil.
            </p>
          </div>
        </div>
      ) : null}

      {/* Popover Ajustes rápidos */}
      {openMenu === 'settings' ? (
        <div className="absolute top-full right-3 z-40 mt-1.5 w-72 rounded-md border border-[var(--if-border-strong)] bg-[#161A22] p-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold tracking-wider text-[var(--if-coolant)]">
              AJUSTES DE PLANTA
            </span>
            <button
              type="button"
              onClick={() => setOpenMenu('none')}
              aria-label="Cerrar ajustes"
              className="text-[var(--if-text-muted)] cursor-pointer"
            >
              <ControlGlyph kind="close" className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2.5 space-y-2 text-xs">
            <button
              type="button"
              onClick={onToggleHighPerf}
              className="if-switch flex min-h-[38px] w-full items-center justify-between px-3 cursor-pointer"
            >
              <span>Modo Alto Rendimiento</span>
              <span className="font-mono text-[10px] font-bold text-[#FFB347]">
                {state.highPerformanceMode ? 'ON' : 'OFF'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRestartTutorial();
                setOpenMenu('none');
              }}
              className="if-switch flex min-h-[38px] w-full items-center justify-between px-3 cursor-pointer"
            >
              <span>Reactivar tutorial (6 pasos)</span>
              <ControlGlyph kind="reset" className="h-3.5 w-3.5 text-[#7DD3FC]" />
            </button>
            <p className="border-t border-[var(--if-border)] pt-2 font-mono text-[10px] text-[var(--if-text-muted)]">
              Activo real: {formatDuration(state.activePlaySeconds)} · Perfil: {state.philosophy}
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
