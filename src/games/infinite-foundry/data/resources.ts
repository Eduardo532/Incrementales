export type ResourceId =
  | 'ore'
  | 'fuel'
  | 'iron'
  | 'slag'
  | 'science'
  | 'steel'
  | 'copper'
  | 'silicon'
  | 'circuits'
  | 'catalysts'
  | 'alloys'
  | 'microconductors'
  | 'plasma'
  | 'stellarCore'
  | 'designCores';

export interface FoundryResourceDef {
  id: ResourceId;
  name: string;
  short: string;
  unit: string;
  stage: number;
  baseCap: number | null;
  color: string;
  isSubproduct?: boolean;
  isMeta?: boolean;
  description: string;
  usesSummary: string;
}

/**
 * 14 recursos industriales depurados + 1 moneda meta oculta hasta Etapa 2 (15 totales).
 * Eliminados los eslabones puente `plates`, `polymers` y `orbitalMatter`.
 */
export const FOUNDRY_RESOURCES: readonly FoundryResourceDef[] = [
  // Etapa 1 — Taller Artesanal
  {
    id: 'ore',
    name: 'Mineral Bruto',
    short: 'MIN',
    unit: 't',
    stage: 1,
    baseCap: 500,
    color: '#A7B0BF',
    description: 'Veta ferrosa sin refinar extraída del subsuelo.',
    usesSummary: 'Altos hornos, refinería de cobre, horno de silicio',
  },
  {
    id: 'fuel',
    name: 'Carbón',
    short: 'CRB',
    unit: 't',
    stage: 1,
    baseCap: 400,
    color: '#7C8594',
    description: 'Combustible sólido compartido entre fundición y generación MW.',
    usesSummary: 'Hornos, acero, calderas MW, catalizadores',
  },
  {
    id: 'iron',
    name: 'Hierro',
    short: 'Fe',
    unit: 'u',
    stage: 1,
    baseCap: 500,
    color: '#E59F67',
    description: 'Metal base de toda la expansión estructural del taller.',
    usesSummary: 'Construcción E1–E2, acero, banco I+D',
  },
  {
    id: 'slag',
    name: 'Escoria',
    short: 'ESC',
    unit: 't',
    stage: 1,
    baseCap: 300,
    color: '#FACC15',
    isSubproduct: true,
    description: 'Subproducto de fundición. Sobre 65% obstruye líneas; recíclala o púrgala.',
    usesSummary: 'Recicladores T1/T2 (convierte a MIN, Fe, Cu y Si)',
  },
  {
    id: 'science',
    name: 'Ciencia',
    short: 'I+D',
    unit: 'pt',
    stage: 1,
    baseCap: null,
    color: '#38BDF8',
    description: 'Datos de ingeniería para desbloquear tecnologías y fases de Helios.',
    usesSummary: 'Árbol I+D (66 nodos) y Helios F5',
  },
  // Etapa 2 — Fundición Mecanizada
  {
    id: 'steel',
    name: 'Acero',
    short: 'AC',
    unit: 'u',
    stage: 2,
    baseCap: 1500,
    color: '#CBD5E1',
    description: 'Aleación estructural (absorbe las antiguas Placas Reforzadas).',
    usesSummary: 'Construcción E2–E3, circuitos, aleaciones, Helios F1',
  },
  {
    id: 'copper',
    name: 'Cobre',
    short: 'Cu',
    unit: 'u',
    stage: 2,
    baseCap: 1200,
    color: '#FF6B1A',
    description: 'Conductor clave para redes eléctricas, módulos y catalizadores.',
    usesSummary: 'Circuitos, silicio, catalizadores, módulos',
  },
  // Etapa 3 — Red Eléctrica
  {
    id: 'silicon',
    name: 'Silicio',
    short: 'Si',
    unit: 'u',
    stage: 3,
    baseCap: 2500,
    color: '#67E8F9',
    description: 'Semiconductor purificado en hornos de arco.',
    usesSummary: 'Circuitos, catalizadores, módulos',
  },
  {
    id: 'circuits',
    name: 'Circuitos',
    short: 'CIR',
    unit: 'u',
    stage: 3,
    baseCap: 2000,
    color: '#22C55E',
    description: 'Placas lógicas para automatización, drones y subida orbital.',
    usesSummary: 'Drones, módulos, plasma, Ascensor (0.5 t), Helios F3',
  },
  // Etapa 4 — Química y Reciclaje
  {
    id: 'catalysts',
    name: 'Catalizadores',
    short: 'CAT',
    unit: 'u',
    stage: 4,
    baseCap: 4000,
    color: '#F472B6',
    description: 'Compuesto químico activo (absorbe los antiguos Polímeros Técnicos).',
    usesSummary: 'Aleaciones, reciclaje T2, criogenia, Ascensor (0.5 t), Helios F2',
  },
  {
    id: 'alloys',
    name: 'Aleaciones',
    short: 'AT',
    unit: 'u',
    stage: 4,
    baseCap: 4000,
    color: '#FB923C',
    description: 'Superaleaciones resistentes a estrés orbital y plasma.',
    usesSummary: 'Ascensor (1.0 t), órbita, plasma, Helios F1–F2',
  },
  // Etapa 5 — Complejo Orbital
  {
    id: 'microconductors',
    name: 'Microconductores',
    short: 'MC',
    unit: 'u',
    stage: 5,
    baseCap: 10000,
    color: '#2DD4BF',
    description: 'Conductores cristalinos forjados en vacío orbital.',
    usesSummary: 'Plasma, criogenia, megafundición, Helios F3/F5',
  },
  // Etapa 6 — Megafundición Estelar
  {
    id: 'plasma',
    name: 'Plasma',
    short: 'PLS',
    unit: 'MJ',
    stage: 6,
    baseCap: 50000,
    color: '#FDE047',
    description: 'Gas ionizado confinado para la megafundición Helios.',
    usesSummary: 'Megafundición Helios, contratos E6, Helios F3–F4',
  },
  {
    id: 'stellarCore',
    name: 'Núcleo Estelar',
    short: 'NE',
    unit: 'u',
    stage: 6,
    baseCap: null,
    color: '#FF9E42',
    description: 'Producto cumbre de la fundación orbital. Alimenta el Proyecto Helios.',
    usesSummary: 'Helios F4–F5 y desafíos maestros',
  },
  // Meta permanente (oculta hasta Etapa 2)
  {
    id: 'designCores',
    name: 'Núcleos de Diseño',
    short: 'ND',
    unit: 'nd',
    stage: 2,
    baseCap: null,
    color: '#E8A849',
    isMeta: true,
    description: 'Moneda permanente obtenida al ejecutar Reforja y desafíos.',
    usesSummary: 'Planos permanentes de Reforja',
  },
];

export const RESOURCE_BY_ID: Record<ResourceId, FoundryResourceDef> = Object.fromEntries(
  FOUNDRY_RESOURCES.map((r) => [r.id, r]),
) as Record<ResourceId, FoundryResourceDef>;

export const INDUSTRIAL_RESOURCE_IDS: readonly ResourceId[] = FOUNDRY_RESOURCES.filter(
  (r) => !r.isMeta,
).map((r) => r.id);

export const STAGE_NAMES: Record<number, string> = {
  1: '1. Taller Artesanal',
  2: '2. Fundición Mecanizada',
  3: '3. Red Eléctrica',
  4: '4. Química y Reciclaje',
  5: '5. Complejo Orbital',
  6: '6. Megafundición Estelar',
};

export const STAGE_SHORT_NAMES: Record<number, string> = {
  1: 'E1 · TALLER ARTESANAL',
  2: 'E2 · FUNDICIÓN MECANIZADA',
  3: 'E3 · RED ELÉCTRICA',
  4: 'E4 · QUÍMICA Y RECICLAJE',
  5: 'E5 · COMPLEJO ORBITAL',
  6: 'E6 · MEGAFUNDICIÓN ESTELAR',
};
