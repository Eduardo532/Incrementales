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
    costs: { iron: 120 },
    rewardScience: 40,
    rewardBonusResource: { id: 'ore', amount: 180 },
  },
  {
    id: 'ct_fuel_reserve',
    stage: 1,
    title: 'Reserva de Invierno',
    client: 'Estación Norte',
    costs: { fuel: 100, ore: 80 },
    rewardScience: 55,
    rewardBonusResource: { id: 'iron', amount: 90 },
  },
  {
    id: 'ct_steel_beams',
    stage: 2,
    title: 'Vigas de Viaducto',
    client: 'Consorcio Civil',
    costs: { steel: 150, iron: 200 },
    rewardScience: 180,
    rewardBonusResource: { id: 'copper', amount: 160 },
  },
  {
    id: 'ct_copper_grid',
    stage: 2,
    title: 'Cableado Primario',
    client: 'Red Urbana',
    costs: { copper: 180, plates: 90 },
    rewardScience: 240,
    rewardBonusResource: { id: 'steel', amount: 140 },
  },
  {
    id: 'ct_silicon_wafers',
    stage: 3,
    title: 'Obleas de Laboratorio',
    client: 'Centro Óptico',
    costs: { silicon: 220, copper: 200 },
    rewardScience: 520,
    rewardBonusResource: { id: 'plates', amount: 260 },
  },
  {
    id: 'ct_control_racks',
    stage: 3,
    title: 'Armarios de Control',
    client: 'Puerto Seco',
    costs: { circuits: 160, steel: 320 },
    rewardScience: 780,
    rewardDesignCores: 1,
  },
  {
    id: 'ct_thermal_seals',
    stage: 4,
    title: 'Sellos de Reentrada',
    client: 'Agencia Orbital',
    costs: { polymers: 340, catalysts: 140 },
    rewardScience: 1650,
    rewardBonusResource: { id: 'alloys', amount: 150 },
  },
  {
    id: 'ct_hull_plates',
    stage: 4,
    title: 'Blindaje Térmico',
    client: 'Dique Ecuatorial',
    costs: { alloys: 260, plates: 500 },
    rewardScience: 2400,
    rewardDesignCores: 1,
  },
  {
    id: 'ct_ring_truss',
    stage: 5,
    title: 'Cercha del Anillo',
    client: 'Estación Cenit',
    costs: { orbitalMatter: 600, circuits: 450 },
    rewardScience: 5800,
    rewardDesignCores: 2,
  },
  {
    id: 'ct_micro_array',
    stage: 5,
    title: 'Matriz Conductora',
    client: 'Observatorio Solar',
    costs: { microconductors: 420, alloys: 400 },
    rewardScience: 8200,
    rewardDesignCores: 2,
  },
  {
    id: 'ct_plasma_cell',
    stage: 6,
    title: 'Celdas de Ignición',
    client: 'Directorio Helios',
    costs: { plasma: 600, microconductors: 380 },
    rewardScience: 16000,
    rewardDesignCores: 3,
  },
  {
    id: 'ct_star_beacon',
    stage: 6,
    title: 'Baliza de Horizonte',
    client: 'Programa Estelar',
    costs: { stellarCore: 25, plasma: 900 },
    rewardScience: 25000,
    rewardDesignCores: 5,
  },
];
