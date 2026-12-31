import { GREEN_CIRCUIT_MAX_OC } from './constants';
import type { ResourceId } from './resources';

export type ReforgePhilosophyId = 'standard' | 'gigaplant' | 'green_circuit' | 'compact_swarm';

export interface ReforgePhilosophyDef {
  id: ReforgePhilosophyId;
  name: string;
  tagline: string;
  bonusLabel: string;
  tradeoffLabel: string;
}

const GREEN_OC_PCT = Math.round(GREEN_CIRCUIT_MAX_OC * 100);

export const REFORGE_PHILOSOPHIES: readonly ReforgePhilosophyDef[] = [
  {
    id: 'standard',
    name: 'Estándar (Neutral)',
    tagline: 'Balance nominal de ingeniería sin modificadores ocultos.',
    bonusLabel: 'Balance nominal 100%',
    tradeoffLabel: 'Sin penalización',
  },
  {
    id: 'gigaplant',
    name: 'Gigaplanta',
    tagline: 'Producción masiva bruta sobre escala industrial.',
    bonusLabel: '+40% producción global · +25% capacidad de silos',
    tradeoffLabel: '+20% calor generado y +15% escoria',
  },
  {
    id: 'green_circuit',
    name: 'Circuito Verde',
    tagline: 'Sostenibilidad térmica y reciclaje perfecto.',
    bonusLabel: '-35% escoria · +50% eficiencia de reciclaje · -20% calor',
    tradeoffLabel: `OC máx. limitado a ${GREEN_OC_PCT}%`,
  },
  {
    id: 'compact_swarm',
    name: 'Enjambre Compacto',
    tagline: 'Ciencia rápida, drones y escalado ágil.',
    bonusLabel: '+50% Ciencia · -12% costos de máquinas',
    tradeoffLabel: '-20% capacidad de almacenes base',
  },
];

export interface ReforgeUpgradeDef {
  id: string;
  tier: 1 | 2 | 3;
  name: string;
  cost: number;
  description: string;
}

export const REFORGE_UPGRADES: readonly ReforgeUpgradeDef[] = [
  // Tier 1
  {
    id: 'rf_headstart',
    tier: 1,
    name: 'Arranque Mecanizado',
    cost: 1,
    description: 'Comienzas cada Reforja con 2 Extractores, 1 Carbonera y 50 Hierro.',
  },
  {
    id: 'rf_output_1',
    tier: 1,
    name: 'Planos de Horno I',
    cost: 2,
    description: '+35% producción global permanente.',
  },
  {
    id: 'rf_sci_1',
    tier: 1,
    name: 'Archivo de Ingeniería I',
    cost: 2,
    description: '+45% Ciencia Industrial permanente.',
  },
  {
    id: 'rf_cool_1',
    tier: 1,
    name: 'Aleaciones Disipadoras I',
    cost: 2,
    description: '+35 refrigeración base y -12% calor.',
  },
  {
    id: 'rf_cost_1',
    tier: 1,
    name: 'Estandarización I',
    cost: 3,
    description: '-10% costos de todas las máquinas.',
  },
  {
    id: 'rf_slag_1',
    tier: 1,
    name: 'Tolvas Inteligentes',
    cost: 3,
    description: '-25% escoria generada y +30% reciclado.',
  },
  // Tier 2
  {
    id: 'rf_power_2',
    tier: 2,
    name: 'Turbinas Maestras',
    cost: 5,
    description: '+40% MW generados en Tierra y Órbita.',
  },
  {
    id: 'rf_output_2',
    tier: 2,
    name: 'Planos de Horno II',
    cost: 6,
    description: '+55% producción global permanente.',
  },
  {
    id: 'rf_sci_2',
    tier: 2,
    name: 'Archivo de Ingeniería II',
    cost: 6,
    description: '+65% Ciencia Industrial permanente.',
  },
  {
    id: 'rf_auto_keep',
    tier: 2,
    name: 'Memoria Lógica',
    cost: 7,
    description: 'Desbloquea relés PLC desde Etapa 1 y agiliza Loadouts.',
  },
  {
    id: 'rf_contract_2',
    tier: 2,
    name: 'Prestigio Comercial',
    cost: 8,
    description: '+60% recompensas de contratos industriales.',
  },
  {
    id: 'rf_overclock_2',
    tier: 2,
    name: 'Inyectores Reforzados',
    cost: 10,
    description: '+25% eficiencia extra al operar en overclock.',
  },
  // Tier 3
  {
    id: 'rf_orbit_3',
    tier: 3,
    name: 'Ancla de Ascensor',
    cost: 14,
    description: '+65% capacidad t/s del Ascensor Orbital y Microconductores.',
  },
  {
    id: 'rf_output_3',
    tier: 3,
    name: 'Planos Estelares',
    cost: 18,
    description: '+85% producción global permanente.',
  },
  {
    id: 'rf_cores_3',
    tier: 3,
    name: 'Destilación de Diseño',
    cost: 20,
    description: '+40% Núcleos de Diseño obtenidos al Reforjar.',
  },
  {
    id: 'rf_plasma_3',
    tier: 3,
    name: 'Resonadores Helios',
    cost: 24,
    description: '+60% Plasma y Núcleos Estelares.',
  },
  {
    id: 'rf_zero_clog',
    tier: 3,
    name: 'Separador Magnético',
    cost: 28,
    description: '-45% penalización máxima por obstrucción de escoria.',
  },
  {
    id: 'rf_eternal_spark',
    tier: 3,
    name: 'Chispa Infinita',
    cost: 35,
    description: '×2 producción y ciencia en todas las etapas.',
  },
];

export interface ChallengeDef {
  id: string;
  name: string;
  goalStage: number;
  ruleSummary: string;
  rewardLabel: string;
  rewardCores: number;
}

export const FOUNDRY_CHALLENGES: readonly ChallengeDef[] = [
  {
    id: 'compact-plant',
    name: 'Planta Compacta',
    goalStage: 2,
    ruleSummary: 'Máximo 6 unidades por tipo de máquina.',
    rewardLabel: '+15% producción global',
    rewardCores: 3,
  },
  {
    id: 'zero-slag',
    name: 'Cero Escoria',
    goalStage: 2,
    ruleSummary: 'Si la escoria supera 45%, la producción se reduce 70%.',
    rewardLabel: '+25% reciclado',
    rewardCores: 4,
  },
  {
    id: 'no-storage',
    name: 'Just-In-Time',
    goalStage: 2,
    ruleSummary: 'Los silos no aportan capacidad extra.',
    rewardLabel: '+12% ciencia',
    rewardCores: 4,
  },
  {
    id: 'double-heat',
    name: 'Fiebre de Fundición',
    goalStage: 3,
    ruleSummary: 'Todas las máquinas generan doble calor.',
    rewardLabel: '+20% refrigeración',
    rewardCores: 5,
  },
  {
    id: 'zero-blackout',
    name: 'Cero Apagones',
    goalStage: 3,
    ruleSummary: 'Déficit eléctrico reduce velocidad en 85%.',
    rewardLabel: '+20% MW generados',
    rewardCores: 5,
  },
  {
    id: 'no-overclock',
    name: 'Operación Nominal',
    goalStage: 3,
    ruleSummary: 'Overclock bloqueado al 100%.',
    rewardLabel: '+15% rendimiento base',
    rewardCores: 6,
  },
  {
    id: 'clean-energy',
    name: 'Energía Limpia',
    goalStage: 5,
    ruleSummary: 'Calderas de vapor y centrales generan 50% menos MW.',
    rewardLabel: '+35% solar orbital',
    rewardCores: 8,
  },
  {
    id: 'heavy-gravity',
    name: 'Gravedad Pesada',
    goalStage: 5,
    ruleSummary: 'El ascensor consume doble t/s en Aleaciones.',
    rewardLabel: '+30% capacidad t/s Ascensor',
    rewardCores: 9,
  },
  {
    id: 'helios-master',
    name: 'Maestro Helios',
    goalStage: 6,
    ruleSummary: 'Calor ×1.5 y escoria ×1.5 hasta forjar Núcleo Estelar.',
    rewardLabel: '+50% producción endgame',
    rewardCores: 15,
  },
];

export interface HeliosPhaseDef {
  phase: number;
  name: string;
  description: string;
  costs: Partial<Record<ResourceId, number>>;
}

export const HELIOS_PHASES: readonly HeliosPhaseDef[] = [
  {
    phase: 1,
    name: 'Cimientos del Anillo',
    description: 'Anclaje estructural sobre la órbita ecuatorial.',
    costs: { steel: 40000, alloys: 12000 },
  },
  {
    phase: 2,
    name: 'Matriz de Enfriamiento',
    description: 'Despliegue de alas radiadoras en ambos polos del anillo.',
    costs: { alloys: 35000, catalysts: 30000 },
  },
  {
    phase: 3,
    name: 'Confinamiento Solar',
    description: 'Red magnética para captar plasma continuo.',
    costs: { microconductors: 45000, plasma: 35000, circuits: 60000 },
  },
  {
    phase: 4,
    name: 'Ignición del Horno Estelar',
    description: 'Sincronización térmica y pruebas de núcleo.',
    costs: { plasma: 100000, stellarCore: 12000 },
  },
  {
    phase: 5,
    name: 'Proyecto Helios Completado',
    description: 'Megafundición autosostenible inaugurada.',
    costs: { stellarCore: 45000, microconductors: 150000, science: 180000000 },
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'stage' | 'engineering' | 'tech' | 'reforge' | 'challenge' | 'helios';
}

export const FOUNDRY_ACHIEVEMENTS: readonly AchievementDef[] = [
  // Etapa y manual (8)
  {
    id: 'ach_first_press',
    title: 'Primera Chispa',
    description: 'Forja tu primer lingote en el crisol.',
    category: 'stage',
  },
  {
    id: 'ach_press_50',
    title: 'Manos de Hierro',
    description: 'Acciona el crisol o Soplo de Fuelle 50 veces.',
    category: 'stage',
  },
  {
    id: 'ach_first_machine',
    title: 'Mecanización',
    description: 'Construye tu primera máquina automática.',
    category: 'stage',
  },
  {
    id: 'ach_stage_2',
    title: 'Fundición Mecanizada',
    description: 'Alcanza la Etapa 2.',
    category: 'stage',
  },
  {
    id: 'ach_stage_3',
    title: 'Alta Tensión',
    description: 'Alcanza la Etapa 3.',
    category: 'stage',
  },
  {
    id: 'ach_stage_4',
    title: 'Alquimia Industrial',
    description: 'Alcanza la Etapa 4.',
    category: 'stage',
  },
  {
    id: 'ach_stage_5',
    title: 'Sobre la Atmósfera',
    description: 'Alcanza la Etapa 5.',
    category: 'stage',
  },
  {
    id: 'ach_stage_6',
    title: 'Megafundición Estelar',
    description: 'Alcanza la Etapa 6.',
    category: 'stage',
  },
  // Ingeniería (12)
  {
    id: 'ach_machines_10',
    title: 'Taller Activo',
    description: 'Posee 10 máquinas simultáneamente.',
    category: 'engineering',
  },
  {
    id: 'ach_machines_35',
    title: 'Planta Pesada',
    description: 'Posee 35 máquinas simultáneamente.',
    category: 'engineering',
  },
  {
    id: 'ach_machines_75',
    title: 'Complejo Industrial',
    description: 'Posee 75 máquinas simultáneamente.',
    category: 'engineering',
  },
  {
    id: 'ach_machines_150',
    title: 'Colmena de Acero',
    description: 'Posee 150 máquinas simultáneamente.',
    category: 'engineering',
  },
  {
    id: 'ach_optimal_temp',
    title: 'Punto Dulce Térmico',
    description: 'Opera en la zona térmica óptima (+18%).',
    category: 'engineering',
  },
  {
    id: 'ach_vent_heat',
    title: 'Purga Segura',
    description: 'Usa la válvula de purga térmica con calor elevado (>60°C).',
    category: 'engineering',
  },
  {
    id: 'ach_purge_slag',
    title: 'Patio Limpio',
    description: 'Limpia escoria residual real (>10%) manualmente.',
    category: 'engineering',
  },
  {
    id: 'ach_power_50',
    title: 'Subestación 50 MW',
    description: 'Supera los 50 MW de suministro.',
    category: 'engineering',
  },
  {
    id: 'ach_power_250',
    title: 'Red Continental',
    description: 'Supera los 250 MW de suministro.',
    category: 'engineering',
  },
  {
    id: 'ach_overclock',
    title: 'A Todo Vapor',
    description: 'Activa overclocking ≥150% en una máquina.',
    category: 'engineering',
  },
  {
    id: 'ach_recycle_85',
    title: 'Economía Circular',
    description: 'Supera 85% de eficiencia de reciclaje.',
    category: 'engineering',
  },
  {
    id: 'ach_auto_rule',
    title: 'Operación Autónoma',
    description: 'Activa una regla automática PLC.',
    category: 'engineering',
  },
  // Tecnología y contratos (10)
  {
    id: 'ach_tech_1',
    title: 'Primer Plano',
    description: 'Investiga tu primera tecnología.',
    category: 'tech',
  },
  {
    id: 'ach_tech_12',
    title: 'Departamento I+D',
    description: 'Investiga 12 tecnologías.',
    category: 'tech',
  },
  {
    id: 'ach_tech_25',
    title: 'Instituto Metalúrgico',
    description: 'Investiga 25 tecnologías.',
    category: 'tech',
  },
  {
    id: 'ach_tech_40',
    title: 'Vanguardia Orbital',
    description: 'Investiga 40 tecnologías.',
    category: 'tech',
  },
  {
    id: 'ach_tech_60',
    title: 'Omnisciencia Técnica',
    description: 'Investiga 60+ tecnologías.',
    category: 'tech',
  },
  {
    id: 'ach_contract_1',
    title: 'Primer Envío',
    description: 'Completa un contrato industrial.',
    category: 'tech',
  },
  {
    id: 'ach_contract_5',
    title: 'Proveedor Fiable',
    description: 'Completa 5 contratos industriales.',
    category: 'tech',
  },
  {
    id: 'ach_contract_15',
    title: 'Monopolio Siderúrgico',
    description: 'Completa 15 contratos industriales.',
    category: 'tech',
  },
  {
    id: 'ach_steel_1k',
    title: 'Mil de Acero',
    description: 'Acumula 1.000 de acero en almacén.',
    category: 'tech',
  },
  {
    id: 'ach_alloys_500',
    title: 'Resistencia Extrema',
    description: 'Acumula 500 aleaciones térmicas.',
    category: 'tech',
  },
  // Reforja (7)
  {
    id: 'ach_reforge_1',
    title: 'Primera Reforja',
    description: 'Ejecuta tu primera Reforja.',
    category: 'reforge',
  },
  {
    id: 'ach_reforge_3',
    title: 'Iteración Continua',
    description: 'Ejecuta 3 Reforjas.',
    category: 'reforge',
  },
  {
    id: 'ach_reforge_5',
    title: 'Arquitecto Veterano',
    description: 'Ejecuta 5 Reforjas.',
    category: 'reforge',
  },
  {
    id: 'ach_rf_upg_1',
    title: 'Plano Permanente',
    description: 'Adquiere una mejora de Reforja.',
    category: 'reforge',
  },
  {
    id: 'ach_rf_upg_6',
    title: 'Taller Heredado',
    description: 'Adquiere 6 mejoras de Reforja.',
    category: 'reforge',
  },
  {
    id: 'ach_rf_upg_12',
    title: 'Legado de Ingeniería',
    description: 'Adquiere 12 mejoras de Reforja.',
    category: 'reforge',
  },
  {
    id: 'ach_cores_25',
    title: 'Bóveda de Diseño',
    description: 'Acumula 25 Núcleos de Diseño históricos.',
    category: 'reforge',
  },
  // Desafíos (6)
  {
    id: 'ach_chal_1',
    title: 'Ingeniero a Prueba',
    description: 'Completa 1 desafío estructural.',
    category: 'challenge',
  },
  {
    id: 'ach_chal_3',
    title: 'Trizas del Límite',
    description: 'Completa 3 desafíos estructurales.',
    category: 'challenge',
  },
  {
    id: 'ach_chal_6',
    title: 'Especialista Crítico',
    description: 'Completa 6 desafíos estructurales.',
    category: 'challenge',
  },
  {
    id: 'ach_chal_all',
    title: 'Maestro Absoluto',
    description: 'Completa los 9 desafíos estructurales.',
    category: 'challenge',
  },
  {
    id: 'ach_active_1h',
    title: 'Primer Turno',
    description: 'Supera 1 hora de juego activo.',
    category: 'challenge',
  },
  {
    id: 'ach_active_10h',
    title: 'Turno Extendido',
    description: 'Supera 10 horas de juego activo.',
    category: 'challenge',
  },
  // Helios (5)
  {
    id: 'ach_helios_1',
    title: 'Cimientos Orbitales',
    description: 'Completa la Fase 1 del Proyecto Helios.',
    category: 'helios',
  },
  {
    id: 'ach_helios_2',
    title: 'Alas del Anillo',
    description: 'Completa la Fase 2 del Proyecto Helios.',
    category: 'helios',
  },
  {
    id: 'ach_helios_3',
    title: 'Fuego Confinado',
    description: 'Completa la Fase 3 del Proyecto Helios.',
    category: 'helios',
  },
  {
    id: 'ach_helios_4',
    title: 'Ignición Estelar',
    description: 'Completa la Fase 4 del Proyecto Helios.',
    category: 'helios',
  },
  {
    id: 'ach_helios_5',
    title: 'Horizonte Helios',
    description: 'Completa las 5 fases del Proyecto Helios.',
    category: 'helios',
  },
];
