export type FoundryEventId =
  'rich_vein' | 'impure_vein' | 'grid_surge' | 'urgent_contract' | 'solar_window';

export interface FoundryEventDef {
  id: FoundryEventId;
  minStage: number;
  title: string;
  badgeText: string;
  description: string;
  mitigationTip: string;
  durationSec: number;
  accentColor: string;
  extractionMult?: number;
  heatGenMult?: number;
  slagGenMult?: number;
  powerDemandMult?: number;
  contractBonusMult?: number;
  solarSupplyMult?: number;
  orbitalCargoMult?: number;
}

export const FOUNDRY_EVENTS: readonly FoundryEventDef[] = [
  {
    id: 'rich_vein',
    minStage: 2,
    title: 'Veta Rica',
    badgeText: '×2 extracción',
    description: 'Mineral y carbón fluyen al doble de ritmo, pero elevan el calor de extracción.',
    mitigationTip: 'Usa Purgar -18°C o cambia a Modo Frío si te acercas a 78 °C.',
    durationSec: 65,
    accentColor: '#FACC15',
    extractionMult: 2,
    heatGenMult: 1.18,
  },
  {
    id: 'impure_vein',
    minStage: 2,
    title: 'Veta Impura',
    badgeText: '+40% reciclaje ESC',
    description: 'Aumenta la escoria residual (+35%), ideal para alimentar recicladores.',
    mitigationTip: 'Activa recicladores T1/T2 o pulsa Limpiar ESC si supera el 65%.',
    durationSec: 60,
    accentColor: '#FB923C',
    slagGenMult: 1.35,
  },
  {
    id: 'grid_surge',
    minStage: 3,
    title: 'Pico de Demanda MW',
    badgeText: '+22% demanda MW',
    description: 'La red industrial requiere potencia extra durante una maniobra de carga.',
    mitigationTip: 'Pausa líneas no críticas o activa Modo Frío/Calderas.',
    durationSec: 55,
    accentColor: '#38BDF8',
    powerDemandMult: 1.22,
  },
  {
    id: 'urgent_contract',
    minStage: 4,
    title: 'Contrato Urgente',
    badgeText: '×1.5 recompensa',
    description:
      'Los clientes pagan +50% de Ciencia y bonos en cualquier despacho entregado ahora.',
    mitigationTip: 'Abre la pestaña Contratos y despacha excedentes antes de que cierre.',
    durationSec: 80,
    accentColor: '#22C55E',
    contractBonusMult: 1.5,
  },
  {
    id: 'solar_window',
    minStage: 5,
    title: 'Ventana Solar Orbital',
    badgeText: '+45% solar · +25% t/s',
    description: 'Alineación orbital óptima: los colectores solares y el ascensor rinden más.',
    mitigationTip: 'Aprovecha para priorizar Aleaciones o Circuitos hacia órbita.',
    durationSec: 70,
    accentColor: '#67E8F9',
    solarSupplyMult: 1.45,
    orbitalCargoMult: 1.25,
  },
];

export const EVENT_BY_ID: Record<FoundryEventId, FoundryEventDef> = Object.fromEntries(
  FOUNDRY_EVENTS.map((e) => [e.id, e]),
) as Record<FoundryEventId, FoundryEventDef>;
