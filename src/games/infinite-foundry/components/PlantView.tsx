import { useMemo, useState } from 'react';
import type { NumberNotation } from '../../../core/contracts';
import { BigNum, formatBigNum } from '../../../core/math/bigNum';
import forgeHearthBg from '../assets/forge-hearth-bg.webp';
import { ControlGlyph, MachineGlyph, ResourceGlyph } from '../assets/FoundryIcons';
import { FOUNDRY_MACHINES, type MachineDef } from '../data/machines';
import { RESOURCE_BY_ID, STAGE_NAMES, type ResourceId } from '../data/resources';
import { getMachineCost, getMaxAffordableMachine } from '../logic/plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  OverclockLevel,
  PlantEvaluation,
} from '../logic/types';

const BUY_QTYS: BuyQuantity[] = [1, 10, 25, 'max'];
const OC_LEVELS: OverclockLevel[] = [0.5, 1, 1.5, 2];

const MACHINE_CODE: Record<string, string> = Object.fromEntries(
  FOUNDRY_MACHINES.map((m, idx) => [m.id, `M-${String(idx + 1).padStart(2, '0')}`]),
);

function formatShortName(name: string): string {
  return name.length > 24 ? `${name.slice(0, 23)}…` : name;
}

function StageFlowSchematic({
  stage,
  machines,
  state,
  evaluation,
  selectedId,
  onSelect,
}: {
  stage: number;
  machines: readonly MachineDef[];
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const ownedMachines = state.machines;
  const layout = useMemo(() => {
    const col0: MachineDef[] = [];
    const col1: MachineDef[] = [];
    const col2: MachineDef[] = [];

    for (const m of machines) {
      const hasIn = Object.keys(m.inputs).length > 0;
      const hasOut = Object.keys(m.outputs).length > 0;
      if (m.storageBonus || (m.heatLoad < 0 && !hasOut)) {
        col2.push(m);
      } else if (!hasIn && (hasOut || m.powerMw > 0)) {
        col0.push(m);
      } else if (m.outputs.science && Object.keys(m.outputs).length === 1 && m.id !== 'droneHub') {
        col2.push(m);
      } else if (hasIn && hasOut) {
        col1.push(m);
      } else if (m.powerMw > 0) {
        col0.push(m);
      } else {
        col2.push(m);
      }
    }

    // Rebalancear si col1 queda vacía
    const columns = [col0, col1, col2];
    const maxRows = Math.max(1, ...columns.map((c) => c.length));
    const nodeW = 192;
    const nodeH = 46;
    const rowGap = 16;
    const padY = 18;
    const height = Math.max(142, padY * 2 + maxRows * nodeH + (maxRows - 1) * rowGap);
    const colX = [16, 244, 472];

    const pos = new Map<string, { x: number; y: number; cx: number; cy: number; m: MachineDef }>();
    columns.forEach((col, cIdx) => {
      if (col.length === 0) return;
      const colHeight = col.length * nodeH + (col.length - 1) * rowGap;
      const startY = (height - colHeight) / 2;
      col.forEach((m, rIdx) => {
        const x = colX[cIdx]!;
        const y = startY + rIdx * (nodeH + rowGap);
        pos.set(m.id, { x, y, cx: x + nodeW / 2, cy: y + nodeH / 2, m });
      });
    });

    interface Edge {
      id: string;
      from: string;
      to: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: string;
      active: boolean;
      label: string;
    }

    const edges: Edge[] = [];
    for (const src of machines) {
      const p1 = pos.get(src.id);
      if (!p1) continue;
      for (const dst of machines) {
        if (src.id === dst.id) continue;
        const p2 = pos.get(dst.id);
        if (!p2) continue;

        let sharedRes: ResourceId | null = null;
        for (const key of Object.keys(src.outputs) as ResourceId[]) {
          if (dst.inputs[key]) {
            sharedRes = key;
            break;
          }
        }
        if (!sharedRes && src.slagPerSec && dst.inputs.slag) {
          sharedRes = 'slag';
        }
        if (!sharedRes) continue;

        const srcOwned = ownedMachines[src.id] ?? 0;
        const dstOwned = ownedMachines[dst.id] ?? 0;
        const active = srcOwned > 0 && dstOwned > 0;
        const sameCol = Math.abs(p1.x - p2.x) < 10;
        const goRight = p1.x < p2.x;
        const x1 = sameCol ? p1.x + nodeW : goRight ? p1.x + nodeW : p1.x;
        const x2 = sameCol ? p2.x + nodeW : goRight ? p2.x : p2.x + nodeW;
        edges.push({
          id: `${src.id}-${dst.id}-${sharedRes}`,
          from: src.id,
          to: dst.id,
          x1,
          y1: p1.cy,
          x2,
          y2: p2.cy,
          color: RESOURCE_BY_ID[sharedRes].color,
          active,
          label: RESOURCE_BY_ID[sharedRes].short,
        });
      }
    }

    // Si una etapa no tiene conexiones internas (ej. soporte), conectar al bus térmico/energético central
    if (edges.length === 0 && machines.length > 1) {
      const first = pos.get(machines[0]!.id)!;
      for (let i = 1; i < machines.length; i += 1) {
        const next = pos.get(machines[i]!.id)!;
        edges.push({
          id: `bus-${machines[i]!.id}`,
          from: machines[0]!.id,
          to: machines[i]!.id,
          x1: first.cx,
          y1: first.y + nodeH,
          x2: next.cx,
          y2: next.y,
          color: '#38BDF8',
          active: (ownedMachines[machines[i]!.id] ?? 0) > 0,
          label: 'BUS',
        });
      }
    }

    return { pos, edges, height, nodeW, nodeH };
  }, [machines, ownedMachines]);

  return (
    <div className="if-blueprint-grid if-plate-sm overflow-hidden p-2">
      <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[9px] tracking-[0.18em] text-[var(--if-coolant)]/85">
        <span>ESQUEMA DE FLUJO · E{stage}</span>
        <span className="text-[var(--if-text-muted)]">HAZ CLIC EN UN NODO</span>
      </div>
      <svg
        viewBox={`0 0 680 ${layout.height}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Diagrama conectado de la etapa ${stage}`}
      >
        {/* Conductos animados */}
        {layout.edges.map((e) => {
          const isSameX = Math.abs(e.x1 - e.x2) < 4;
          const midX = isSameX ? Math.min(672, e.x1 + 22) : (e.x1 + e.x2) / 2;
          const d = `M ${e.x1} ${e.y1} C ${midX} ${e.y1}, ${midX} ${e.y2}, ${e.x2} ${e.y2}`;
          return (
            <g key={e.id}>
              <path d={d} fill="none" stroke="#232a36" strokeWidth="5" strokeLinecap="butt" />
              <path
                d={d}
                fill="none"
                stroke={e.color}
                strokeWidth={e.active ? 2.4 : 1.3}
                strokeOpacity={e.active ? 0.95 : 0.35}
                className={e.active ? 'if-conduit-flow' : undefined}
              />
            </g>
          );
        })}

        {/* Nodos de maquinaria */}
        {machines.map((m) => {
          const p = layout.pos.get(m.id);
          if (!p) return null;
          const owned = state.machines[m.id] ?? 0;
          const locked = Boolean(m.techRequired && !state.unlockedTechs.includes(m.techRequired));
          const diag = evaluation.machineDiagnostics[m.id]!;
          const isSel = selectedId === m.id;
          const strokeColor = isSel
            ? '#FF944D'
            : locked
              ? '#334155'
              : diag.status === 'overheated' || diag.status === 'low_power'
                ? '#EF4444'
                : diag.status === 'no_input' || diag.status === 'slag_clog'
                  ? '#FACC15'
                  : owned > 0
                    ? '#22C55E'
                    : '#475569';
          return (
            <g
              key={m.id}
              transform={`translate(${p.x} ${p.y})`}
              className="cursor-pointer"
              onClick={() => onSelect(m.id)}
            >
              <polygon
                points={`0,6 6,0 ${layout.nodeW - 6},0 ${layout.nodeW},6 ${layout.nodeW},${layout.nodeH - 6} ${layout.nodeW - 6},${layout.nodeH} 6,${layout.nodeH} 0,${layout.nodeH - 6}`}
                fill={isSel ? '#27201b' : '#161b23'}
                stroke={strokeColor}
                strokeWidth={isSel ? 2.2 : 1.4}
              />
              <rect
                x="7"
                y="8"
                width="6"
                height="6"
                fill={strokeColor}
                opacity={locked ? 0.35 : 1}
              />
              <text
                x="18"
                y="14.5"
                fill="#94a3b8"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {MACHINE_CODE[m.id]} · x{owned}
              </text>
              <text
                x="8"
                y="33"
                fill={locked ? '#64748b' : '#f2f4f7'}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="Barlow Condensed, sans-serif"
              >
                {formatShortName(m.name).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PlantView({
  state,
  evaluation,
  buyQty,
  notation,
  onSetBuyQty,
  onPress,
  onBuyMachine,
  onSetOverclock,
  onToggleMachine,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  buyQty: BuyQuantity;
  notation: NumberNotation;
  onSetBuyQty: (q: BuyQuantity) => void;
  onPress: (r: 'ore' | 'fuel' | 'iron') => void;
  onBuyMachine: (id: string) => void;
  onSetOverclock: (id: string, oc: OverclockLevel) => void;
  onToggleMachine: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [strikePulse, setStrikePulse] = useState(0);

  const stages = [1, 2, 3, 4, 5, 6].filter(
    (s) =>
      s <= state.currentStage ||
      FOUNDRY_MACHINES.some((m) => m.stage === s && (state.machines[m.id] ?? 0) > 0),
  );

  const handleManualPress = (r: 'ore' | 'fuel' | 'iron') => {
    setStrikePulse((n) => n + 1);
    onPress(r);
  };

  const handleSelectSchematicNode = (id: string) => {
    setSelectedId(id);
    const el = document.getElementById(`if-machine-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const heatGlowOpacity = Math.min(1, 0.35 + (evaluation.earthTempC - 20) / 140);

  return (
    <div className="space-y-6">
      {/* Cámara interactiva de prensa hidráulica y forja manual */}
      <section className="if-plate if-rivets relative overflow-hidden p-4">
        <img
          src={forgeHearthBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101318] via-[#12161d]/75 to-[#12161d]/85"
        />

        <div className="relative space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.2em] text-[var(--if-accent-hot)]">
                CÁMARA HYD-01 // OPERACIÓN MANUAL
              </p>
              <h2 className="if-display text-2xl font-bold leading-none text-[var(--if-text)]">
                PRENSA HIDRÁULICA Y CRISOL
              </h2>
            </div>
            <div className="if-recess px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[var(--if-accent-hot)]">
              Prensados: {state.manualPresses}
            </div>
          </div>

          {/* Mecanismo visual SVG de prensa hidráulica reactiva al calor */}
          <div className="if-recess relative overflow-hidden px-2 py-1">
            <svg viewBox="0 0 600 92" className="h-[74px] w-full" aria-hidden="true">
              {/* Marco estructural */}
              <rect x="0" y="76" width="600" height="16" fill="#1b212a" />
              <line x1="0" y1="76" x2="600" y2="76" stroke="#334155" strokeWidth="2" />
              {/* Vigas laterales */}
              <rect x="200" y="8" width="16" height="68" fill="#252c36" stroke="#475569" />
              <rect x="384" y="8" width="16" height="68" fill="#252c36" stroke="#475569" />
              <rect x="190" y="4" width="220" height="12" fill="#2a3340" stroke="#64748b" />
              {/* Tolva mineral izquierda y conducto carbón derecha */}
              <path
                d="M 30 14 L 105 14 L 130 56 L 200 56"
                fill="none"
                stroke="#64748b"
                strokeWidth="6"
              />
              <path
                d="M 30 14 L 105 14 L 130 56 L 200 56"
                fill="none"
                stroke="#A7B0BF"
                strokeWidth="2"
                className="if-conduit-slow"
              />
              <path
                d="M 570 14 L 495 14 L 470 56 L 400 56"
                fill="none"
                stroke="#52525b"
                strokeWidth="6"
              />
              <path
                d="M 570 14 L 495 14 L 470 56 L 400 56"
                fill="none"
                stroke="#FACC15"
                strokeWidth="2"
                className="if-conduit-slow"
              />

              {/* Crisol incandescente */}
              <rect
                x="248"
                y="62"
                width="104"
                height="14"
                fill="#FF6B1A"
                fillOpacity={heatGlowOpacity}
                className="if-ember-glow"
              />
              <ellipse
                cx="300"
                cy="66"
                rx="82"
                ry="16"
                fill="#FF6B1A"
                fillOpacity={heatGlowOpacity * 0.25}
              />

              {/* Pistón móvil que golpea al presionar */}
              <g key={strikePulse} className={strikePulse > 0 ? 'if-piston-anim' : undefined}>
                <rect x="288" y="16" width="24" height="24" fill="#64748b" />
                <rect
                  x="252"
                  y="36"
                  width="96"
                  height="14"
                  fill="#334155"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
                <rect x="260" y="47" width="80" height="3" fill="#FF944D" opacity="0.85" />
              </g>

              {/* Chispas controladas tras cada prensado */}
              {strikePulse > 0 ? (
                <g key={`sp-${strikePulse}`}>
                  <circle
                    cx="264"
                    cy="62"
                    r="2.4"
                    fill="#FDE047"
                    className="if-spark"
                    style={{ '--sx': '-26px', '--sy': '-24px' } as React.CSSProperties}
                  />
                  <circle
                    cx="282"
                    cy="64"
                    r="2"
                    fill="#FF6B1A"
                    className="if-spark"
                    style={{ '--sx': '-12px', '--sy': '-32px' } as React.CSSProperties}
                  />
                  <circle
                    cx="320"
                    cy="64"
                    r="2.2"
                    fill="#FF944D"
                    className="if-spark"
                    style={{ '--sx': '18px', '--sy': '-28px' } as React.CSSProperties}
                  />
                  <circle
                    cx="336"
                    cy="62"
                    r="2"
                    fill="#FDE047"
                    className="if-spark"
                    style={{ '--sx': '30px', '--sy': '-20px' } as React.CSSProperties}
                  />
                </g>
              ) : null}
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1.45fr]">
            <button
              type="button"
              onClick={() => handleManualPress('ore')}
              className="if-switch inline-flex min-h-[46px] items-center justify-center gap-2 px-3 text-xs font-semibold text-[var(--if-text)] cursor-pointer"
            >
              <ResourceGlyph id="ore" className="h-4 w-4 text-[#A7B0BF]" />
              <span>Extraer Mineral</span>
            </button>
            <button
              type="button"
              onClick={() => handleManualPress('fuel')}
              className="if-switch inline-flex min-h-[46px] items-center justify-center gap-2 px-3 text-xs font-semibold text-[var(--if-text)] cursor-pointer"
            >
              <ResourceGlyph id="fuel" className="h-4 w-4 text-[#FACC15]" />
              <span>Cargar Carbón</span>
            </button>
            <button
              type="button"
              onClick={() => handleManualPress('iron')}
              className="if-actuator inline-flex min-h-[46px] items-center justify-center gap-1.5 px-2.5 text-[11px] font-bold tracking-wide whitespace-nowrap cursor-pointer"
            >
              <ControlGlyph kind="press" className="h-4 w-4 shrink-0" />
              <span>Prensar Hierro (-2 MIN, -1 CRB)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Cabecera de plano y banco selector de cantidad */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--if-border-strong)] pb-2">
        <div>
          <p className="font-mono text-[9px] tracking-[0.2em] text-[var(--if-coolant)]">
            TOPOLOGÍA DE PRODUCCIÓN
          </p>
          <h2 className="if-display text-2xl font-bold leading-none">
            PLANO ESQUEMÁTICO DE PLANTA
          </h2>
        </div>
        <div
          className="if-recess flex items-center gap-1 p-1"
          role="group"
          aria-label="Cantidad de compra"
        >
          {BUY_QTYS.map((q) => (
            <button
              key={String(q)}
              type="button"
              aria-pressed={buyQty === q}
              onClick={() => onSetBuyQty(q)}
              className={`min-h-[36px] px-3 font-mono text-xs font-bold cursor-pointer transition-colors ${
                buyQty === q
                  ? 'bg-[var(--if-accent)] text-[#101216]'
                  : 'text-[var(--if-text-muted)] hover:text-[var(--if-text)]'
              }`}
            >
              {q === 'max' ? 'MAX' : `×${q}`}
            </button>
          ))}
        </div>
      </div>

      {/* Sectores industriales por Etapa */}
      {stages.map((stage) => {
        const list = FOUNDRY_MACHINES.filter((m) => m.stage === stage);
        return (
          <section key={stage} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-[2px] w-4 bg-[var(--if-coolant)]" aria-hidden="true" />
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--if-coolant)]">
                {STAGE_NAMES[stage]}
              </h3>
              <span className="h-[1px] flex-1 bg-[var(--if-border)]" aria-hidden="true" />
            </div>

            {/* Esquema interactivo con tuberías animadas */}
            <StageFlowSchematic
              stage={stage}
              machines={list}
              state={state}
              evaluation={evaluation}
              selectedId={selectedId}
              onSelect={handleSelectSchematicNode}
            />

            {/* Placas de maquinaria biseladas */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {list.map((m) => {
                const locked = Boolean(
                  m.techRequired && !state.unlockedTechs.includes(m.techRequired),
                );
                const owned = state.machines[m.id] ?? 0;
                const diag = evaluation.machineDiagnostics[m.id]!;
                const countToBuy =
                  buyQty === 'max' ? Math.max(1, getMaxAffordableMachine(state, m.id)) : buyQty;
                const cost = getMachineCost(state, m.id, countToBuy);
                const balance = BigNum.from(state.resources[m.costResource] ?? '0');
                const compactBlocked = state.activeChallengeId === 'compact-plant' && owned >= 6;
                const canBuy =
                  !locked &&
                  !compactBlocked &&
                  balance.gte(cost) &&
                  (buyQty !== 'max' || getMaxAffordableMachine(state, m.id) > 0);
                const isSelected = selectedId === m.id;

                const ledClass = locked
                  ? 'if-led-idle'
                  : diag.status === 'ok'
                    ? 'if-led-ok'
                    : diag.status === 'overheated' || diag.status === 'low_power'
                      ? 'if-led-danger'
                      : diag.status === 'no_input' || diag.status === 'slag_clog'
                        ? 'if-led-warn'
                        : 'if-led-idle';

                const statusTextClass =
                  diag.status === 'ok'
                    ? 'text-[#4ADE80]'
                    : diag.status === 'overheated' || diag.status === 'low_power'
                      ? 'text-[#FCA5A5]'
                      : diag.status === 'no_input' || diag.status === 'slag_clog'
                        ? 'text-[#FDE047]'
                        : 'text-[var(--if-text-muted)]';

                const inEntries = Object.entries(m.inputs) as Array<[ResourceId, number]>;
                const outEntries = Object.entries(m.outputs) as Array<[ResourceId, number]>;

                return (
                  <article
                    id={`if-machine-${m.id}`}
                    key={m.id}
                    className={`if-plate flex flex-col justify-between gap-2.5 p-3.5 transition-colors ${
                      locked ? 'opacity-70' : ''
                    } ${isSelected ? 'border-[var(--if-accent)]' : ''} ${
                      !locked && (diag.status === 'overheated' || diag.status === 'low_power')
                        ? 'if-danger-stripe'
                        : ''
                    }`}
                  >
                    <div className="space-y-2">
                      {/* Encabezado serial + ventana de máquina */}
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`if-recess flex h-11 w-11 shrink-0 items-center justify-center ${
                            locked
                              ? 'text-[#64748b]'
                              : owned > 0
                                ? 'text-[var(--if-accent-hot)]'
                                : 'text-[#94a3b8]'
                          }`}
                        >
                          <MachineGlyph machineId={m.id} className="h-7 w-7" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[9px] tracking-[0.16em] text-[var(--if-text-muted)]">
                              {MACHINE_CODE[m.id]}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase ${statusTextClass}`}
                            >
                              <span className={`if-led ${ledClass}`} aria-hidden="true" />
                              {locked ? 'BLOQUEADO' : diag.statusLabel}
                            </span>
                          </div>
                          <h4 className="if-display text-lg font-bold leading-tight text-[var(--if-text)]">
                            {m.name}
                          </h4>
                          <p className="font-mono text-[10px] text-[var(--if-text-muted)]">
                            {m.shortRole} · {m.zone === 'orbit' ? 'Órbita' : 'Tierra'} · Und:{' '}
                            {owned}
                          </p>
                        </div>
                      </div>

                      <p className="text-[11px] leading-snug text-[var(--if-text-muted)]">
                        {m.description}
                      </p>

                      {/* Tubería visual I/O con glifos */}
                      {inEntries.length > 0 || outEntries.length > 0 ? (
                        <div className="if-recess flex flex-wrap items-center gap-1.5 px-2 py-1.5 font-mono text-[10px]">
                          {inEntries.length > 0 ? (
                            inEntries.map(([resId, val]) => (
                              <span
                                key={`in-${resId}`}
                                className="inline-flex items-center gap-1 text-[#FCA5A5]"
                              >
                                <ResourceGlyph id={resId} className="h-3 w-3" />-{val}{' '}
                                {RESOURCE_BY_ID[resId].short}
                              </span>
                            ))
                          ) : (
                            <span className="text-[var(--if-text-muted)]">EXTRACCIÓN</span>
                          )}
                          <span className="text-[var(--if-coolant)]" aria-hidden="true">
                            ▸
                          </span>
                          {outEntries.length > 0 ? (
                            outEntries.map(([resId, val]) => (
                              <span
                                key={`out-${resId}`}
                                className="inline-flex items-center gap-1 text-[#4ADE80]"
                              >
                                <ResourceGlyph id={resId} className="h-3 w-3" />+{val}{' '}
                                {RESOURCE_BY_ID[resId].short}
                              </span>
                            ))
                          ) : (
                            <span className="text-[var(--if-coolant)]">INFRA</span>
                          )}
                          {m.slagPerSec ? (
                            <span className="inline-flex items-center gap-1 text-[#FDE047]">
                              · +{m.slagPerSec} ESC
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {/* Sellos físicos MW / °C / Cap */}
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[var(--if-text-muted)]">
                        <span className="inline-flex items-center gap-1 text-[#7DD3FC]">
                          <ControlGlyph kind="power" className="h-3 w-3" />
                          {m.powerMw > 0 ? `+${m.powerMw}` : m.powerMw} MW
                        </span>
                        <span className={m.heatLoad > 0 ? 'text-[#FF944D]' : 'text-[#7DD3FC]'}>
                          {m.heatLoad > 0 ? `+${m.heatLoad}` : m.heatLoad} °C
                        </span>
                        {m.storageBonus ? <span>+{m.storageBonus} CAP</span> : null}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      {owned > 0 && !locked ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--if-border)] pt-2">
                          <button
                            type="button"
                            onClick={() => onToggleMachine(m.id)}
                            className="if-switch inline-flex min-h-[34px] items-center gap-1.5 px-2.5 font-mono text-[10px] font-semibold cursor-pointer"
                          >
                            <ControlGlyph
                              kind={diag.enabled ? 'pause' : 'play'}
                              className="h-3 w-3"
                            />
                            {diag.enabled ? 'Pausar' : 'Reanudar'}
                          </button>
                          <div
                            className="if-recess flex items-center gap-0.5 p-0.5"
                            role="group"
                            aria-label={`Overclock ${m.name}`}
                          >
                            {OC_LEVELS.map((lv) => (
                              <button
                                key={lv}
                                type="button"
                                aria-pressed={diag.overclock === lv}
                                disabled={state.activeChallengeId === 'no-overclock' && lv > 1}
                                onClick={() => onSetOverclock(m.id, lv)}
                                className={`min-h-[30px] px-1.5 font-mono text-[10px] cursor-pointer disabled:opacity-35 ${
                                  diag.overclock === lv
                                    ? 'bg-[var(--if-coolant)] font-bold text-[#06090F]'
                                    : 'text-[var(--if-text-muted)]'
                                }`}
                              >
                                {Math.round(lv * 100)}%
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuyMachine(m.id)}
                        className="if-actuator min-h-[44px] w-full px-3 text-xs font-bold tracking-wide disabled:cursor-not-allowed cursor-pointer"
                      >
                        {locked
                          ? 'Requiere investigación en I+D'
                          : compactBlocked
                            ? 'Límite de desafío (6/6)'
                            : `Construir ×${countToBuy} · ${formatBigNum(cost, notation, 0)} ${RESOURCE_BY_ID[m.costResource].short}`}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
