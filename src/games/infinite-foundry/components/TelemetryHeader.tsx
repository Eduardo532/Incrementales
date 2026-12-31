import forgeHearthBg from '../assets/forge-hearth-bg.webp';
import { ControlGlyph } from '../assets/FoundryIcons';
import { STAGE_NAMES } from '../data/resources';
import type { FoundrySerializedState, PlantEvaluation, ThermalZone } from '../logic/types';

function zoneMeta(zone: ThermalZone) {
  switch (zone) {
    case 'optimal':
      return {
        label: 'ÓPTIMO +18%',
        color: '#22C55E',
        textClass: 'text-[#4ADE80]',
        led: 'if-led-ok',
        stripe: '',
      };
    case 'warm':
      return {
        label: 'CALOR -8%',
        color: '#FACC15',
        textClass: 'text-[#FDE047]',
        led: 'if-led-warn',
        stripe: 'if-hazard-stripe',
      };
    case 'overheated':
      return {
        label: 'SOBRECALOR',
        color: '#EF4444',
        textClass: 'text-[#FCA5A5]',
        led: 'if-led-danger',
        stripe: 'if-danger-stripe',
      };
    default:
      return {
        label: 'ESTABLE',
        color: '#38BDF8',
        textClass: 'text-[#7DD3FC]',
        led: 'if-led-idle',
        stripe: '',
      };
  }
}

function TempDialGauge({
  label,
  tempC,
  zone,
}: {
  label: string;
  tempC: number;
  zone: ThermalZone;
}) {
  const clamped = Math.max(20, Math.min(145, tempC));
  const norm = (clamped - 20) / (145 - 20);
  // Semicírculo 180° -> de izquierda (-180°) a derecha (0°); aguja gira -90° a +90°
  const needleDeg = -90 + norm * 180;
  const meta = zoneMeta(zone);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const angle = Math.PI + t * Math.PI;
    const x1 = 60 + Math.cos(angle) * 35;
    const y1 = 56 + Math.sin(angle) * 35;
    const x2 = 60 + Math.cos(angle) * 43;
    const y2 = 56 + Math.sin(angle) * 43;
    return { x1, y1, x2, y2, key: t };
  });

  return (
    <div
      className={`if-plate-sm flex items-center gap-2.5 px-3 py-2 ${meta.stripe}`}
      role="meter"
      aria-label={`Temperatura ${label}`}
      aria-valuenow={Math.round(tempC)}
      aria-valuemin={20}
      aria-valuemax={145}
    >
      <svg viewBox="0 0 120 66" className="h-[46px] w-[84px] shrink-0" aria-hidden="true">
        {/* Arco base */}
        <path
          d="M 16 56 A 44 44 0 0 1 104 56"
          fill="none"
          stroke="#252c36"
          strokeWidth="8"
          strokeLinecap="butt"
        />
        {/* Zonas calibradas: 20-42 estable, 42-78 óptimo, 78-105 calor, 105-145 peligro */}
        <path d="M 16 56 A 44 44 0 0 1 23 32" fill="none" stroke="#38BDF8" strokeWidth="5" />
        <path d="M 23 32 A 44 44 0 0 1 56 12" fill="none" stroke="#22C55E" strokeWidth="5" />
        <path d="M 56 12 A 44 44 0 0 1 88 22" fill="none" stroke="#FACC15" strokeWidth="5" />
        <path d="M 88 22 A 44 44 0 0 1 104 56" fill="none" stroke="#EF4444" strokeWidth="5" />
        {ticks.map((t) => (
          <line
            key={t.key}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
        ))}
        {/* Aguja analógica */}
        <g transform={`translate(60 56) rotate(${needleDeg})`}>
          <polygon points="-2.5,2 0,-39 2.5,2" fill={meta.color} />
          <circle cx="0" cy="0" r="5" fill="#181c23" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="2" fill={meta.color} />
        </g>
      </svg>
      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={`if-led ${meta.led}`} aria-hidden="true" />
          <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--if-text-muted)]">
            {label}
          </span>
        </div>
        <p className="font-mono text-base font-semibold tabular-nums text-[var(--if-text)]">
          {Math.round(tempC)}°C
        </p>
        <p className={`font-mono text-[9px] font-semibold tracking-wider ${meta.textClass}`}>
          {meta.label}
        </p>
      </div>
    </div>
  );
}

function PowerGridMeter({ evaluation }: { evaluation: PlantEvaluation }) {
  const deficit = evaluation.powerRatio < 0.99;
  const totalBars = 12;
  const ratio =
    evaluation.powerDemandMw <= 0
      ? 1
      : Math.min(1, evaluation.powerSupplyMw / Math.max(0.1, evaluation.powerDemandMw));
  const litBars = Math.max(0, Math.min(totalBars, Math.round(ratio * totalBars)));

  return (
    <div
      className={`if-plate-sm flex flex-col justify-between gap-1.5 px-3 py-2 ${
        deficit ? 'if-danger-stripe border-[#EF4444]/60' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase text-[var(--if-coolant)]">
          <ControlGlyph kind="power" className="h-3.5 w-3.5" />
          RED MW
        </span>
        <span
          className={`font-mono text-[11px] font-semibold tabular-nums ${
            deficit ? 'text-[#FCA5A5]' : 'text-[#7DD3FC]'
          }`}
        >
          {evaluation.powerSupplyMw.toFixed(1)}/{evaluation.powerDemandMw.toFixed(1)}
        </span>
      </div>
      <div className="if-recess flex items-center gap-[3px] p-1" aria-hidden="true">
        {Array.from({ length: totalBars }).map((_, i) => {
          const lit = i < litBars;
          const color = !lit
            ? '#1d222b'
            : deficit
              ? i < 6
                ? '#EF4444'
                : '#FACC15'
              : i >= 10
                ? '#38BDF8'
                : '#22C55E';
          return (
            <span
              key={i}
              className="h-3 flex-1 transition-colors duration-200"
              style={{
                backgroundColor: color,
                boxShadow: lit ? `0 0 5px ${color}66` : 'none',
              }}
            />
          );
        })}
      </div>
      <p
        className={`font-mono text-[9px] tracking-wider ${
          deficit ? 'text-[#FCA5A5] font-semibold' : 'text-[var(--if-text-muted)]'
        }`}
      >
        {deficit
          ? `DÉFICIT · EFICIENCIA ${Math.round(evaluation.powerRatio * 100)}%`
          : 'SUMINISTRO NOMINAL'}
      </p>
    </div>
  );
}

function SlagTankGauge({ percent }: { percent: number }) {
  const pct = Math.max(0, Math.min(100, percent));
  const warn = pct > 65;
  const crit = pct > 90;

  return (
    <div
      className={`if-plate-sm flex items-center gap-2.5 px-3 py-2 ${
        crit ? 'if-danger-stripe' : warn ? 'if-hazard-stripe' : ''
      }`}
    >
      {/* Visor vertical de escoria */}
      <div
        className="if-recess relative h-[46px] w-[18px] shrink-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-x-0 bottom-0 transition-all duration-300"
          style={{
            height: `${pct}%`,
            background: crit
              ? 'linear-gradient(180deg, #ef4444 0%, #991b1b 100%)'
              : warn
                ? 'linear-gradient(180deg, #facc15 0%, #b45309 100%)'
                : 'linear-gradient(180deg, #ff944d 0%, #c2410c 100%)',
          }}
        />
        <span className="absolute inset-x-0 bottom-[65%] h-[1px] bg-[#FACC15]/80" />
        <span className="absolute inset-x-0 bottom-[90%] h-[1px] bg-[#EF4444]/90" />
      </div>
      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`if-led ${crit ? 'if-led-danger' : warn ? 'if-led-warn' : 'if-led-ok'}`}
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--if-text-muted)]">
            ESCORIA
          </span>
        </div>
        <p className="font-mono text-base font-semibold tabular-nums text-[var(--if-text)]">
          {Math.round(pct)}%
        </p>
        <p
          className={`font-mono text-[9px] font-semibold tracking-wider ${
            crit ? 'text-[#FCA5A5]' : warn ? 'text-[#FDE047]' : 'text-[var(--if-text-muted)]'
          }`}
        >
          {crit ? 'ATASCO CRÍTICO' : warn ? 'NIVEL ALTO' : 'DRENAJE OK'}
        </p>
      </div>
    </div>
  );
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
  return (
    <header className="relative overflow-hidden border-b border-[var(--if-border-strong)] bg-[#0f1217]">
      {/* Pintura arquitectónica de fondo con velado oscuro para legibilidad WCAG */}
      <img
        src={forgeHearthBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0d1014]/95 via-[#101318]/85 to-[#0d1014]/95"
      />

      <div className="relative px-4 py-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Placa remachada del sector */}
          <div className="if-plate-sm if-rivets px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="if-led if-led-ok" aria-hidden="true" />
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-[var(--if-text-muted)]">
                SECTOR-01 // CONTROL TÉRMICO
              </span>
            </div>
            <p className="if-display mt-0.5 text-[28px] font-bold leading-none text-[var(--if-text)]">
              INFINITE FOUNDRY
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--if-accent-hot)]">
              {STAGE_NAMES[state.currentStage]} · Reforjas: {state.reforgeCount}
              {state.activeChallengeId ? ' · DESAFÍO ACTIVO' : ''}
            </p>
          </div>

          {/* Válvulas de emergencia manuales */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onVentHeat}
              className="if-switch inline-flex min-h-[44px] items-center gap-2 px-3.5 text-xs font-semibold text-[#7DD3FC] cursor-pointer"
            >
              <ControlGlyph kind="vent" className="h-4 w-4 text-[#38BDF8]" />
              <span>Purgar °C</span>
            </button>
            <button
              type="button"
              onClick={onPurgeSlag}
              className="if-switch inline-flex min-h-[44px] items-center gap-2 px-3.5 text-xs font-semibold text-[#FDE047] cursor-pointer"
            >
              <ControlGlyph kind="purge" className="h-4 w-4 text-[#FACC15]" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>

        {/* Banco de instrumentos analógicos */}
        <div
          className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${
            state.currentStage >= 5 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
          }`}
        >
          <PowerGridMeter evaluation={evaluation} />
          <TempDialGauge
            label="TIERRA"
            tempC={evaluation.earthTempC}
            zone={evaluation.earthThermalZone}
          />
          {state.currentStage >= 5 ? (
            <TempDialGauge
              label="ÓRBITA"
              tempC={evaluation.orbitTempC}
              zone={evaluation.orbitThermalZone}
            />
          ) : null}
          <SlagTankGauge percent={evaluation.slagPercent} />
        </div>

        {/* Cinta de telemetría inferior */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--if-border)] pt-2 font-mono text-[10px] text-[var(--if-text-muted)]">
          <span>
            {lastSavedAt
              ? `AUTOGUARDADO: ${new Date(lastSavedAt).toLocaleTimeString('es-CL')} · DB AISLADA`
              : 'DB AISLADA: inc_game_infinite-foundry'}
          </span>
          <span className="tabular-nums">
            LOGROS: {state.unlockedAchievements.length}/48 · RECICLADO:{' '}
            {evaluation.recyclingEfficiencyPercent}%
          </span>
        </div>
      </div>
    </header>
  );
}
