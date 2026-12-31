import {
  BELLOWS_DURATION_E1_3,
  BELLOWS_MULT_E1_3,
  OPTIMAL_TEMP_BASE_BONUS,
  OPTIMAL_TEMP_MAX_C,
  OPTIMAL_TEMP_MIN_C,
  SLAG_WARN_PCT,
  WARM_TEMP_MAX_C,
} from './constants';

export interface CodexEntry {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  summary: string;
  example: string;
  diagram: 'chains' | 'thermal' | 'slag' | 'power' | 'modules' | 'orbit';
}

const OPT_PCT = Math.round(OPTIMAL_TEMP_BASE_BONUS * 100);
const BELLOWS_PCT = Math.round((BELLOWS_MULT_E1_3 - 1) * 100);

export const CODEX_ENTRIES: readonly CodexEntry[] = [
  {
    id: 'codex_chains',
    order: 1,
    title: 'CRISOL Y CADENAS CONTINUAS',
    shortTitle: '1. Crisol y Cadenas',
    summary:
      'Solo existe un control manual en el crisol. Al inicio forja Hierro directo; tras automatizar Extractor + Carbonera + Alto Horno evoluciona a Soplo de Fuelle para acelerar la planta temporalmente.',
    example: `Ejemplo: 1 Extractor (+2 MIN/s) + 1 Carbonera (+1.5 CRB/s) alimentan 1 Alto Horno (+2 Fe/s). Soplo de Fuelle suma +${BELLOWS_PCT}% por ${BELLOWS_DURATION_E1_3}s.`,
    diagram: 'chains',
  },
  {
    id: 'codex_thermal',
    order: 2,
    title: 'CURVA TÉRMICA · ZONA ÓPTIMA',
    shortTitle: '2. Calor Óptimo °C',
    summary: `No enfríes tu planta al mínimo: mantener la temperatura entre ${OPTIMAL_TEMP_MIN_C}°C y ${OPTIMAL_TEMP_MAX_C}°C acelera todas las máquinas un +${OPT_PCT}%. Usa Soplo de Fuelle para calentar o Torres y Purga cuando supere ${WARM_TEMP_MAX_C - 6}°C.`,
    example: `Ejemplo real: 3 Hornos (+36°C) + 1 Torre (-40°C) equilibrados sostienen ~62°C estables (+${OPT_PCT}%).`,
    diagram: 'thermal',
  },
  {
    id: 'codex_slag',
    order: 3,
    title: 'ESCORIA Y RECICLAJE CERRADO',
    shortTitle: '3. Escoria y Reciclaje',
    summary: `La fundición produce Escoria como subproducto. Por encima de ${SLAG_WARN_PCT}% empieza a obstruir el ritmo proporcionalmente. En vez de solo purgarla, aliméntala a Recicladores T1/T2 para recuperar Mineral, Hierro, Cobre y Silicio.`,
    example: 'Ejemplo: 1 Reciclador T1 consume 2 ESC/s y devuelve +1.5 MIN/s y +0.5 Cu/s.',
    diagram: 'slag',
  },
  {
    id: 'codex_power',
    order: 4,
    title: 'RED ELÉCTRICA Y SCALING PROPORCIONAL',
    shortTitle: '4. Red Eléctrica MW',
    summary:
      'Si la demanda MW supera el suministro, las máquinas no se detienen de golpe: reducen su eficiencia proporcionalmente (ej. 80%). La Cogeneración convierte el calor residual en megavatios adicionales.',
    example:
      'Ejemplo: 24 MW disponibles / 30 MW pedidos = 80% de eficiencia en las máquinas eléctricas.',
    diagram: 'power',
  },
  {
    id: 'codex_modules',
    order: 5,
    title: 'MÓDULOS ENCHUFABLES Y LOADOUTS',
    shortTitle: '5. Módulos y Loadouts',
    summary:
      'Desde Etapa 3 puedes fabricar Módulos (Impulso, Disipador, Filtro, Recuperador I+D) e instalarlos en cada máquina. Los Loadouts guardan estados de encendido y overclock para cambiar de estrategia en 1 clic.',
    example:
      'Ejemplo: Usa Modo Frío durante un Pico de Demanda MW y vuelve a Modo Acero al despejar.',
    diagram: 'modules',
  },
  {
    id: 'codex_orbit',
    order: 6,
    title: 'ASCENSOR ORBITAL Y CARGA t/s',
    shortTitle: '6. Ascensor Orbital',
    summary:
      'No existe un recurso puente orbital: el Ascensor Orbital define tu capacidad de carga en t/s. Las naves en Órbita comparten ese ancho de banda para subir Aleaciones (1.0 t), Circuitos (0.5 t) y Catalizadores (0.5 t).',
    example:
      'Ejemplo: 2 Ascensores aportan 8 t/s. Puedes priorizar Aleaciones, Circuitos o balanceado.',
    diagram: 'orbit',
  },
];
