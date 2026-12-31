import type { ResourceId } from './resources';

export interface ContractTemplate {
  id: string;
  stage: number;
  title: string;
  client: string;
  costs: Partial<Record<ResourceId, number>>;
  rewardScience: number;
  rewardBonusResource?: { id: ResourceId; amount: number };
  rewardDesignCores?: number;
}

export const FOUNDRY_CONTRACTS: readonly ContractTemplate[] = [
  {
    id: 'ct_iron_rail',
    stage: 1,
    title: 'Rieles del Subsuelo',
    client: 'Gremio Minero',
    costs: { iron: 160 },
    rewardScience: 60,
    rewardBonusResource: { id: 'ore', amount: 220 },
  },
  {
    id: 'ct_fuel_reserve',
    stage: 1,
    title: 'Reserva de Invierno',
    client: 'Estación Norte',
    costs: { fuel: 140, ore: 120 },
    rewardScience: 85,
    rewardBonusResource: { id: 'iron', amount: 120 },
  },
  {
    id: 'ct_steel_beams',
    stage: 2,
    title: 'Vigas de Viaducto',
    client: 'Consorcio Civil',
    costs: { steel: 450, iron: 600 },
    rewardScience: 800,
    rewardBonusResource: { id: 'copper', amount: 400 },
  },
  {
    id: 'ct_copper_grid',
    stage: 2,
    title: 'Cableado Primario',
    client: 'Red Urbana',
    costs: { copper: 550, steel: 420 },
    rewardScience: 1400,
    rewardBonusResource: { id: 'steel', amount: 360 },
  },
  {
    id: 'ct_silicon_wafers',
    stage: 3,
    title: 'Obleas de Laboratorio',
    client: 'Centro Óptico',
    costs: { silicon: 1400, copper: 1200 },
    rewardScience: 9500,
    rewardBonusResource: { id: 'steel', amount: 1800 },
  },
  {
    id: 'ct_control_racks',
    stage: 3,
    title: 'Armarios de Control',
    client: 'Puerto Seco',
    costs: { circuits: 1100, steel: 2400 },
    rewardScience: 18000,
    rewardDesignCores: 1,
  },
  {
    id: 'ct_thermal_seals',
    stage: 4,
    title: 'Sellos de Reentrada',
    client: 'Agencia Orbital',
    costs: { catalysts: 3200, silicon: 2600 },
    rewardScience: 85000,
    rewardBonusResource: { id: 'alloys', amount: 1200 },
  },
  {
    id: 'ct_hull_plates',
    stage: 4,
    title: 'Blindaje Térmico',
    client: 'Dique Ecuatorial',
    costs: { alloys: 2800, steel: 6500 },
    rewardScience: 165000,
    rewardDesignCores: 1,
  },
  {
    id: 'ct_ring_truss',
    stage: 5,
    title: 'Cercha del Anillo',
    client: 'Estación Cenit',
    costs: { alloys: 12000, circuits: 9500 },
    rewardScience: 650000,
    rewardDesignCores: 2,
  },
  {
    id: 'ct_micro_array',
    stage: 5,
    title: 'Matriz Conductora',
    client: 'Observatorio Solar',
    costs: { microconductors: 8500, alloys: 10000 },
    rewardScience: 1200000,
    rewardDesignCores: 2,
  },
  {
    id: 'ct_plasma_cell',
    stage: 6,
    title: 'Celdas de Ignición',
    client: 'Directorio Helios',
    costs: { plasma: 24000, microconductors: 18000 },
    rewardScience: 6500000,
    rewardDesignCores: 3,
  },
  {
    id: 'ct_star_beacon',
    stage: 6,
    title: 'Baliza de Horizonte',
    client: 'Programa Estelar',
    costs: { stellarCore: 1200, plasma: 45000 },
    rewardScience: 18000000,
    rewardDesignCores: 5,
  },
];
