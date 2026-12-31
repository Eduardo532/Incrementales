import type { GameGenre, GameStatus } from '../contracts';

export const STATUS_LABELS_ES: Record<GameStatus, string> = {
  available: 'Disponible',
  in_development: 'En desarrollo',
  planned: 'Planificado',
  maintenance: 'En mantenimiento',
};

export const GENRE_LABELS_ES: Record<GameGenre, string> = {
  incremental: 'Incremental',
  roguelite: 'Roguelite',
  organization: 'Organización',
  logistics: 'Logística',
  strategy: 'Estrategia',
  crafting: 'Crafting',
  puzzle: 'Puzzle',
  simulation: 'Simulación',
  automation: 'Automatización',
};

export const CORE_SYSTEM_LABELS_ES: Record<string, string> = {
  contracts: 'Contratos',
  math: 'BigNum',
  time: 'Bucle y offline',
  resources: 'Recursos',
  incremental: 'Curvas y prestigio',
  progression: 'Progresión / Tech',
  roguelite: 'PRNG y runs',
  inventory: 'Inventario',
  events: 'Eventos',
  persistence: 'Persistencia aislada',
  achievements: 'Logros',
  stats: 'Estadísticas',
  audio: 'Audio Web',
  settings: 'Configuración',
  notifications: 'Notificaciones',
  i18n: 'Localización',
  debug: 'Depuración dev',
};
