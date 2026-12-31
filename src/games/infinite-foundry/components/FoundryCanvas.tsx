import { useEffect, useRef, useState } from 'react';
import { ControlGlyph } from '../assets/FoundryIcons';
import { EVENT_BY_ID } from '../data/events';
import type { FoundrySerializedState, OrbitalPriority, PlantEvaluation } from '../logic/types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FoundryCanvasHandle {
  emitStrike: (label: string, color?: string) => void;
}

export function FoundryCanvas({
  state,
  evaluation,
  compactMobile = false,
  reducedMotion = false,
  onCrucibleClick,
  onOrbitalPriorityChange,
  pulseSignal,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  compactMobile?: boolean;
  reducedMotion?: boolean;
  onCrucibleClick?: () => void;
  onOrbitalPriorityChange?: (p: OrbitalPriority) => void;
  pulseSignal?: { id: number; text: string; color: string } | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(state);
  const evalRef = useRef(evaluation);
  const pistonRef = useRef(0);
  const lastPulseIdRef = useRef<number>(0);
  const floatsRef = useRef<FloatingText[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    stateRef.current = state;
    evalRef.current = evaluation;
  }, [state, evaluation]);

  useEffect(() => {
    if (!pulseSignal || pulseSignal.id === lastPulseIdRef.current) return;
    lastPulseIdRef.current = pulseSignal.id;
    pistonRef.current = 1;
    floatsRef.current.push({
      x: 0.5,
      y: 0.56,
      text: pulseSignal.text,
      color: pulseSignal.color,
      life: 0,
      maxLife: 0.9,
    });
    const pool = particlesRef.current;
    const isHighPerf = stateRef.current.highPerformanceMode || reducedMotion;
    if (isHighPerf) return;
    let spawned = 0;
    for (let i = 0; i < pool.length && spawned < 10; i += 1) {
      const p = pool[i]!;
      if (p.active) continue;
      p.active = true;
      p.x = 0.5 + (Math.random() - 0.5) * 0.08;
      p.y = 0.64;
      p.vx = (Math.random() - 0.5) * 0.24;
      p.vy = -0.18 - Math.random() * 0.22;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.35;
      p.size = 2 + Math.random() * 2;
      p.color = spawned % 2 === 0 ? '#FFB347' : '#FF6B1A';
      spawned += 1;
    }
  }, [pulseSignal, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxParticles = compactMobile ? 45 : 120;
    particlesRef.current = Array.from({ length: maxParticles }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#FFB347',
    }));

    const mediaReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = performance.now();
    let beltPhase = 0;
    let elevatorPhase = 0;
    let smokeTimer = 0;

    const drawScene = (dt: number, staticFrame: boolean) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(140, Math.round(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const s = stateRef.current;
      const ev = evalRef.current;
      const hasExtractor = (s.machines.mineExtractor ?? 0) >= 1;
      const hasKiln = (s.machines.coalKiln ?? 0) >= 1;
      const hasSmelter = (s.machines.smelterT1 ?? 0) >= 1;
      const hasTower = (s.machines.coolingTower ?? 0) >= 1;
      const hasDrones = (s.machines.droneHub ?? 0) >= 1;
      const hasOrbit = s.currentStage >= 5 || (s.machines.massElevator ?? 0) >= 1;
      const isOptimal = ev.earthThermalZone === 'optimal';
      const isHot = ev.earthThermalZone === 'overheated';

      // Fondo arquitectónico evolucionando por etapa
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (s.currentStage >= 5) {
        skyGrad.addColorStop(0, '#090D1F');
        skyGrad.addColorStop(0.55, '#131A2C');
        skyGrad.addColorStop(1, '#10141B');
      } else if (s.currentStage >= 3) {
        skyGrad.addColorStop(0, '#0B121F');
        skyGrad.addColorStop(0.65, '#11161F');
        skyGrad.addColorStop(1, '#141922');
      } else {
        skyGrad.addColorStop(0, '#0D1016');
        skyGrad.addColorStop(1, '#141820');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Rejilla sutil
      ctx.strokeStyle = 'rgba(56,189,248,0.045)';
      ctx.lineWidth = 1;
      const step = 32;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const groundY = h * 0.74;

      // Anillo Helios en horizonte (E5-E6)
      if (hasOrbit || s.heliosPhase > 0) {
        const rx = w * 0.34;
        const ry = h * 0.08;
        const cx = w * 0.5;
        const cy = h * 0.16;
        for (let i = 0; i < 5; i += 1) {
          const a0 = Math.PI * 1.05 + i * ((Math.PI * 0.9) / 5);
          const a1 = a0 + (Math.PI * 0.9) / 5 - 0.08;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, a0, a1);
          ctx.strokeStyle = i < s.heliosPhase ? '#FFB347' : 'rgba(100,116,139,0.35)';
          ctx.lineWidth = i < s.heliosPhase ? 5 : 2.5;
          ctx.stroke();
        }
        // Cable del Ascensor Orbital
        const elX = w * 0.86;
        ctx.strokeStyle = 'rgba(56,189,248,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(elX, 0);
        ctx.lineTo(elX, groundY);
        ctx.stroke();
        if (ev.orbitalCargoSupplyTons > 0) {
          if (!staticFrame) {
            elevatorPhase =
              (elevatorPhase + dt * Math.min(2.2, 0.25 + ev.orbitalCargoSupplyTons * 0.04)) % 1;
          }
          for (let k = 0; k < 2; k += 1) {
            const t = (elevatorPhase + k * 0.5) % 1;
            const cyPod = groundY - t * (groundY - 12);
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(elX - 5, cyPod - 6, 10, 12);
          }
        }
      }

      // Suelo y subsuelo
      ctx.fillStyle = '#151A22';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Etiqueta superior izquierda
      ctx.fillStyle = 'rgba(154,167,184,0.85)';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      const chamberLabel =
        s.currentStage >= 5
          ? 'CORTE COMPLEJO ORBITAL · TIERRA -> ÓRBITA'
          : hasExtractor
            ? 'NAVE INDUSTRIAL EN VIVO · CORTE TRANSVERSAL'
            : 'CÁMARA SUBTERRÁNEA · CORTE TRANSVERSAL';
      ctx.fillText(chamberLabel, 14, 18);

      // Resplandor ambiental del horno / Zona Óptima
      const glowCenterX = w * 0.5;
      const glowCenterY = groundY - h * 0.14;
      const glowRad = ctx.createRadialGradient(
        glowCenterX,
        glowCenterY,
        8,
        glowCenterX,
        glowCenterY,
        h * 0.42,
      );
      if (isHot) {
        glowRad.addColorStop(0, 'rgba(239,68,68,0.34)');
      } else if (ev.bellowsActive) {
        glowRad.addColorStop(0, 'rgba(255,179,71,0.42)');
      } else {
        glowRad.addColorStop(0, 'rgba(255,107,26,0.28)');
      }
      glowRad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowRad;
      ctx.fillRect(0, 0, w, h);

      if (isOptimal) {
        ctx.fillStyle = 'rgba(34,197,94,0.08)';
        ctx.fillRect(0, groundY - 4, w, 4);
      }

      // Velocidad de cinta acoplada al caudal real
      const ironFlow = ev.resourceBreakdown.iron?.gross ?? 0;
      const oreFlow = ev.resourceBreakdown.ore?.gross ?? 0;
      const totalBeltFlow = ironFlow + oreFlow + (ev.resourceBreakdown.steel?.gross ?? 0);
      if (!staticFrame && totalBeltFlow > 0.01) {
        beltPhase =
          (beltPhase + dt * Math.min(2.6, 0.25 + totalBeltFlow * 0.12) * ev.bellowsMult) % 1;
      }

      // Cinta transportadora principal cuando hay máquinas
      if (hasExtractor || hasSmelter || hasTower) {
        const beltY = groundY - 12;
        ctx.fillStyle = '#0F1319';
        ctx.fillRect(w * 0.14, beltY, w * 0.72, 8);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(w * 0.14, beltY, w * 0.72, 8);

        // Bloques de recursos moviéndose solo si caudal > 0
        if (totalBeltFlow > 0.01) {
          const itemColors = ['#A7B0BF', '#FACC15', '#E59F67', '#22C55E'];
          const itemCount = compactMobile ? 5 : 8;
          for (let i = 0; i < itemCount; i += 1) {
            const p = (beltPhase + i / itemCount) % 1;
            const bx = w * 0.15 + p * (w * 0.68);
            ctx.fillStyle = itemColors[i % itemColors.length]!;
            ctx.fillRect(bx, beltY - 5, 8, 5);
          }
        }
      }

      // Arco de tubería superior (conexión visual)
      if (hasExtractor && hasSmelter) {
        ctx.strokeStyle = oreFlow > 0.01 ? 'rgba(56,189,248,0.55)' : 'rgba(71,85,105,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.22, groundY - h * 0.26);
        ctx.quadraticCurveTo(w * 0.36, groundY - h * 0.44, w * 0.5, groundY - h * 0.32);
        ctx.stroke();
      }
      if (hasSmelter && hasTower) {
        ctx.strokeStyle = 'rgba(56,189,248,0.5)';
        ctx.beginPath();
        ctx.moveTo(w * 0.5, groundY - h * 0.32);
        ctx.quadraticCurveTo(w * 0.64, groundY - h * 0.44, w * 0.76, groundY - h * 0.28);
        ctx.stroke();
      }

      // Sector Izquierdo: Extractor o zona punteada de Min 0
      const exX = w * 0.14;
      const exW = Math.min(82, w * 0.14);
      if (hasExtractor) {
        const exH = h * 0.3;
        ctx.fillStyle = '#1C222D';
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(exX, groundY - exH, exW, exH);
        ctx.strokeRect(exX, groundY - exH, exW, exH);
        // Taladro
        ctx.fillStyle = oreFlow > 0.01 ? '#22C55E' : '#64748B';
        ctx.fillRect(exX + exW * 0.44, groundY - exH * 0.85, exW * 0.12, exH * 0.7);
        // Cúpula
        ctx.beginPath();
        ctx.moveTo(exX + exW * 0.2, groundY - exH);
        ctx.lineTo(exX + exW * 0.5, groundY - exH - 18);
        ctx.lineTo(exX + exW * 0.8, groundY - exH);
        ctx.closePath();
        ctx.fillStyle = '#242B36';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`EXTRACTOR ×${s.machines.mineExtractor}`, exX + exW / 2, groundY + 18);
        ctx.textAlign = 'left';
      } else {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(154,167,184,0.45)';
        ctx.strokeRect(exX, groundY - 18, exW * 1.15, 16);
        ctx.restore();
        ctx.fillStyle = 'rgba(154,167,184,0.6)';
        ctx.font = '600 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ZONA DE EXTRACCIÓN', exX + exW * 0.575, groundY - 24);
        ctx.textAlign = 'left';
      }

      // Centro: Crisol / Alto Horno y pistón móvil
      const smW = Math.min(116, w * 0.2);
      const smH = hasSmelter ? h * 0.36 : h * 0.22;
      const smX = w * 0.5 - smW / 2;

      // Marco estructural en Min 0
      if (!hasSmelter) {
        ctx.strokeStyle = '#3B4454';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.22, groundY);
        ctx.lineTo(w * 0.22, h * 0.14);
        ctx.lineTo(w * 0.78, h * 0.14);
        ctx.lineTo(w * 0.78, groundY);
        ctx.stroke();
      }

      // Pistón
      if (!staticFrame && pistonRef.current > 0) {
        pistonRef.current = Math.max(0, pistonRef.current - dt * 4.5);
      }
      const strikeOffset = Math.sin(pistonRef.current * Math.PI) * 26;
      const pistonTop = hasSmelter ? h * 0.18 : h * 0.14;
      const pistonY = pistonTop + (hasSmelter ? 0 : 28 + strikeOffset);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(w * 0.5 - 10, pistonTop, 20, Math.max(12, pistonY - pistonTop));
      ctx.fillRect(w * 0.5 - 38, pistonY, 76, 12);
      ctx.strokeRect(w * 0.5 - 38, pistonY, 76, 12);
      ctx.fillStyle = '#FF6B1A';
      ctx.fillRect(w * 0.5 - 34, pistonY + 10, 68, 2);

      // Cuerpo del Crisol / Horno
      if (hasSmelter) {
        ctx.fillStyle = '#1B212C';
        ctx.strokeStyle = isHot ? '#EF4444' : isOptimal ? '#22C55E' : '#FF6B1A';
        ctx.lineWidth = 2;
        ctx.fillRect(smX, groundY - smH, smW, smH);
        ctx.strokeRect(smX, groundY - smH, smW, smH);
        // Ventana de lava
        ctx.fillStyle = ev.bellowsActive ? '#FDE047' : '#FF6B1A';
        ctx.fillRect(smX + smW * 0.18, groundY - smH * 0.44, smW * 0.64, smH * 0.24);
        ctx.fillStyle = '#FFB347';
        ctx.fillRect(smX + smW * 0.24, groundY - smH * 0.39, smW * 0.52, smH * 0.14);

        ctx.fillStyle = '#FFB347';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `ALTO HORNO ×${s.machines.smelterT1} · ${Math.round(ev.earthTempC)}°C`,
          w * 0.5,
          groundY + 18,
        );
        ctx.textAlign = 'left';
      } else {
        // Crisol trapezoidal inicial
        ctx.fillStyle = '#181E27';
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(smX + 12, groundY - 22);
        ctx.lineTo(smX + smW - 12, groundY - 22);
        ctx.lineTo(smX + smW - 22, groundY);
        ctx.lineTo(smX + 22, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lingote brillante
        ctx.fillStyle = '#FF6B1A';
        ctx.fillRect(smX + 22, groundY - 30, smW - 44, 8);
        ctx.fillStyle = '#FFB347';
        ctx.fillRect(smX + 26, groundY - 29, smW - 52, 3);
      }

      // Sector Derecho: Torre de Refrigeración / Carbonera o zona expansión
      const rtX = w * 0.72;
      const rtW = Math.min(88, w * 0.15);
      if (hasTower) {
        const rtH = h * 0.34;
        ctx.fillStyle = '#141B24';
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rtX, groundY);
        ctx.lineTo(rtX + rtW * 0.22, groundY - rtH);
        ctx.lineTo(rtX + rtW * 0.78, groundY - rtH);
        ctx.lineTo(rtX + rtW, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#7DD3FC';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`TORRE CRÍO ×${s.machines.coolingTower}`, rtX + rtW / 2, groundY + 18);
        ctx.textAlign = 'left';
      } else if (hasKiln) {
        const kH = h * 0.26;
        ctx.fillStyle = '#1D222C';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.4;
        ctx.fillRect(rtX, groundY - kH, rtW * 0.85, kH);
        ctx.strokeRect(rtX, groundY - kH, rtW * 0.85, kH);
        ctx.fillStyle = '#FDE047';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`CARBONERA ×${s.machines.coalKiln}`, rtX + rtW * 0.425, groundY + 18);
        ctx.textAlign = 'left';
      } else {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(154,167,184,0.45)';
        ctx.strokeRect(rtX, groundY - 18, rtW * 1.05, 16);
        ctx.restore();
        ctx.fillStyle = 'rgba(154,167,184,0.6)';
        ctx.font = '600 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ZONA DE EXPANSIÓN', rtX + rtW * 0.525, groundY - 24);
        ctx.textAlign = 'left';
      }

      // Drones E4+
      if (hasDrones && !staticFrame) {
        const t = performance.now() / 1000;
        for (let i = 0; i < 3; i += 1) {
          const dx = w * 0.5 + Math.sin(t * 0.8 + i * 2.1) * (w * 0.28);
          const dy = h * 0.25 + Math.cos(t * 1.4 + i * 1.7) * 16;
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(dx - 4, dy - 2, 8, 4);
        }
      }

      // Generación de humo/chispas proporcional al flujo real
      if (!staticFrame && !s.highPerformanceMode && !reducedMotion && !mediaReduced) {
        smokeTimer += dt;
        const shouldEmit =
          (hasSmelter && ironFlow > 0.01 && smokeTimer > 0.35) || (!hasSmelter && smokeTimer > 0.9);
        if (shouldEmit) {
          smokeTimer = 0;
          const pool = particlesRef.current;
          for (let i = 0; i < pool.length; i += 1) {
            const p = pool[i]!;
            if (p.active) continue;
            p.active = true;
            p.x = 0.5 + (Math.random() - 0.5) * 0.06;
            p.y = hasSmelter ? 0.34 : 0.62;
            p.vx = (Math.random() - 0.5) * 0.025;
            p.vy = hasSmelter ? -0.09 - Math.random() * 0.04 : -0.05;
            p.life = 0;
            p.maxLife = hasSmelter ? 1.5 : 0.9;
            p.size = hasSmelter ? 4 + Math.random() * 5 : 2;
            p.color = hasSmelter
              ? isHot
                ? 'rgba(239,68,68,0.45)'
                : 'rgba(154,167,184,0.32)'
              : '#FFB347';
            break;
          }
        }
      }

      // Actualizar y dibujar pool de partículas
      const pool = particlesRef.current;
      for (let i = 0; i < pool.length; i += 1) {
        const p = pool[i]!;
        if (!p.active) continue;
        if (!staticFrame) {
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Textos flotantes de feedback
      const floats = floatsRef.current;
      for (let i = floats.length - 1; i >= 0; i -= 1) {
        const ft = floats[i]!;
        if (!staticFrame) {
          ft.life += dt;
          ft.y -= dt * 0.08;
        }
        if (ft.life >= ft.maxLife) {
          floats.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, 1 - ft.life / ft.maxLife);
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = ft.color;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x * w, ft.y * h);
        ctx.textAlign = 'left';
      }
      ctx.globalAlpha = 1;
    };

    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const isStatic =
        document.hidden || stateRef.current.highPerformanceMode || reducedMotion || mediaReduced;
      if (!document.hidden) {
        drawScene(dt, isStatic);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    drawScene(0.016, true);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [compactMobile, reducedMotion]);

  const activeEvDef = state.activeEvent ? EVENT_BY_ID[state.activeEvent.id] : null;
  const showOrbitalBar = state.currentStage >= 5 || evaluation.orbitalCargoSupplyTons > 0;
  const heightClass = compactMobile
    ? expanded
      ? 'h-[260px]'
      : 'h-[168px]'
    : 'h-[248px] xl:h-[268px]';

  return (
    <div className="if-plate relative overflow-hidden">
      <canvas
        ref={canvasRef}
        onClick={onCrucibleClick}
        role="img"
        aria-label="Ventana viva de la fundición en corte transversal"
        className={`block w-full ${heightClass} ${onCrucibleClick ? 'cursor-pointer' : ''}`}
      />

      {/* Badge de evento dinámico arriba a la derecha (no tapa tooltip izquierdo) */}
      {activeEvDef && state.activeEvent ? (
        <div
          className="if-recess pointer-events-none absolute top-2.5 right-2.5 flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-bold"
          style={{
            borderColor: activeEvDef.accentColor,
            color: activeEvDef.accentColor,
            backgroundColor: 'rgba(11, 13, 17, 0.88)',
          }}
        >
          <ControlGlyph kind="event" className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {activeEvDef.title}: {activeEvDef.badgeText} ·{' '}
            {Math.ceil(state.activeEvent.remainingSec)}s
          </span>
        </div>
      ) : null}

      {/* Barra compacta Ascensor Orbital (E5+) */}
      {showOrbitalBar && onOrbitalPriorityChange ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--if-border)] bg-[#0b0d11]/95 px-3 py-1.5 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1.5 text-[#7DD3FC]">
            <ControlGlyph kind="orbit" className="h-3.5 w-3.5" />
            ASCENSOR: {evaluation.orbitalCargoDemandTons.toFixed(1)}/
            {evaluation.orbitalCargoSupplyTons.toFixed(1)} t/s (
            {Math.round(evaluation.orbitalCargoRatio * 100)}%)
          </span>
          <div className="flex items-center gap-1" role="group" aria-label="Prioridad orbital">
            {(
              [
                ['balanced', 'Bal.'],
                ['alloys', 'AT'],
                ['circuits', 'CIR'],
                ['catalysts', 'CAT'],
              ] as Array<[OrbitalPriority, string]>
            ).map(([p, label]) => (
              <button
                key={p}
                type="button"
                aria-pressed={state.orbitalPriority === p}
                onClick={() => onOrbitalPriorityChange(p)}
                className={`min-h-[28px] rounded border px-2 font-mono text-[10px] font-bold cursor-pointer ${
                  state.orbitalPriority === p
                    ? 'border-[var(--if-coolant)] bg-[var(--if-coolant-soft)] text-[#7DD3FC]'
                    : 'border-[var(--if-border)] text-[var(--if-text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Botón expandir/contraer en móvil */}
      {compactMobile ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? 'Contraer vista de planta' : 'Expandir vista de planta'}
          className="if-switch absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center text-[var(--if-text-muted)] cursor-pointer"
        >
          <ControlGlyph kind="expand" className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
