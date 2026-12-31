export type ResourceId =
  | 'ore'
  | 'fuel'
  | 'iron'
  | 'slag'
  | 'science'
  | 'steel'
  | 'copper'
  | 'plates'
  | 'silicon'
  | 'circuits'
  | 'polymers'
  | 'catalysts'
  | 'alloys'
  | 'orbitalMatter'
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
}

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
  },
  {
    id: 'fuel',
    name: 'Carbón Industrial',
    short: 'CRB',
    unit: 't',
    stage: 1,
    baseCap: 400,
    color: '#7C8594',
    description: 'Combustible sólido indispensable para hornos y calderas.',
  },
  {
    id: 'iron',
    name: 'Lingotes de Hierro',
    short: 'Fe',
    unit: 'u',
    stage: 1,
    baseCap: 600,
    color: '#E59F67',
    description: 'Metal base de toda la expansión estructural.',
  },
  {
    id: 'slag',
    name: 'Escoria Residual',
    short: 'ESC',
    unit: 't',
    stage: 1,
    baseCap: 300,
    color: '#FACC15',
    isSubproduct: true,
    description: 'Subproducto de fundición. Si se acumula obstruye líneas; recíclala o púrgala.',
  },
  {
    id: 'science',
    name: 'Ciencia Industrial',
    short: 'I+D',
    unit: 'pt',
    stage: 1,
    baseCap: null,
    color: '#38BDF8',
    description: 'Datos de ingeniería para desbloquear tecnologías en las 4 ramas.',
  },
  // Etapa 2 — Fundición Mecanizada
  {
    id: 'steel',
    name: 'Acero Estructural',
    short: 'AC',
    unit: 'u',
    stage: 2,
    baseCap: 1500,
    color: '#CBD5E1',
    description: 'Aleación tenaz de hierro y carbón refinado.',
  },
  {
    id: 'copper',
    name: 'Cobre Refinado',
    short: 'Cu',
    unit: 'u',
    stage: 2,
    baseCap: 1200,
    color: '#FF6B1A',
    description: 'Conductor clave para redes eléctricas y bobinas.',
  },
  {
    id: 'plates',
    name: 'Placas Reforzadas',
    short: 'PL',
    unit: 'u',
    stage: 2,
    baseCap: 1000,
    color: '#94A3B8',
    description: 'Chapas laminadas para maquinaria pesada y calderas.',
  },
  // Etapa 3 — Red Eléctrica
  {
    id: 'silicon',
    name: 'Silicio Puro',
    short: 'Si',
    unit: 'u',
    stage: 3,
    baseCap: 2500,
    color: '#67E8F9',
    description: 'Semiconductor purificado en hornos de arco.',
  },
  {
    id: 'circuits',
    name: 'Circuitos de Control',
    short: 'CIR',
    unit: 'u',
    stage: 3,
    baseCap: 2000,
    color: '#22C55E',
    description: 'Placas lógicas para automatización, drones y centrales.',
  },
  // Etapa 4 — Química y Reciclaje
  {
    id: 'polymers',
    name: 'Polímeros Técnicos',
    short: 'POL',
    unit: 'u',
    stage: 4,
    baseCap: 5000,
    color: '#C084FC',
    description: 'Compuestos ligeros de sellado térmico y aislamiento.',
  },
  {
    id: 'catalysts',
    name: 'Catalizadores',
    short: 'CAT',
    unit: 'u',
    stage: 4,
    baseCap: 4000,
    color: '#F472B6',
    description: 'Aceleran el reciclaje en circuito cerrado y síntesis avanzada.',
  },
  {
    id: 'alloys',
    name: 'Aleaciones Térmicas',
    short: 'AT',
    unit: 'u',
    stage: 4,
    baseCap: 4000,
    color: '#FB923C',
    description: 'Superaleaciones resistentes a estrés orbital y plasma.',
  },
  // Etapa 5 — Complejo Orbital
  {
    id: 'orbitalMatter',
    name: 'Materia Orbital',
    short: 'MO',
    unit: 't',
    stage: 5,
    baseCap: 12000,
    color: '#60A5FA',
    description: 'Material ascendido al anillo de microgravedad.',
  },
  {
    id: 'microconductors',
    name: 'Microconductores',
    short: 'MC',
    unit: 'u',
    stage: 5,
    baseCap: 10000,
    color: '#2DD4BF',
    description: 'Conductores cristalinos forjados en vacío.',
  },
  // Etapa 6 — Megafundición Estelar
  {
    id: 'plasma',
    name: 'Plasma Estabilizado',
    short: 'PLS',
    unit: 'MJ',
    stage: 6,
    baseCap: 50000,
    color: '#FDE047',
    description: 'Gas ionizado confinado para la megafundición Helios.',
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
  },
  // Meta permanente
  {
    id: 'designCores',
    name: 'Núcleos de Diseño',
    short: 'ND',
    unit: 'nd',
    stage: 1,
    baseCap: null,
    color: '#E8A849',
    isMeta: true,
    description: 'Moneda permanente obtenida al ejecutar Reforja.',
  },
];

export const RESOURCE_BY_ID: Record<ResourceId, FoundryResourceDef> = Object.fromEntries(
  FOUNDRY_RESOURCES.map((r) => [r.id, r]),
) as Record<ResourceId, FoundryResourceDef>;

export const STAGE_NAMES: Record<number, string> = {
  1: '1. Taller Artesanal',
  2: '2. Fundición Mecanizada',
  3: '3. Red Eléctrica',
  4: '4. Química y Reciclaje',
  5: '5. Complejo Orbital',
  6: '6. Megafundición Estelar',
};
