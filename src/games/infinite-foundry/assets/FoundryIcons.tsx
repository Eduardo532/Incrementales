import type { ResourceId } from '../data/resources';

interface GlyphProps {
  className?: string;
}

/**
 * Iconografía industrial biselada 24×24 hecha a medida para Infinite Foundry v2.0.
 * Cero librerías externas de iconos dentro del módulo del juego.
 */
export function ResourceGlyph({
  id,
  className = 'h-4 w-4',
}: {
  id: ResourceId;
  className?: string;
}) {
  const base = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    className,
    'aria-hidden': true,
  };

  switch (id) {
    case 'ore':
      return (
        <svg {...base}>
          <polygon points="5,19 3,11 9,4 16,5 21,12 18,19" />
          <path d="M9,4 L11,12 L18,19" />
          <path d="M3,11 L11,12 L16,5" />
        </svg>
      );
    case 'fuel':
      return (
        <svg {...base}>
          <polygon points="6,19 4,13 10,7 17,9 20,15 15,20" fill="currentColor" fillOpacity="0.2" />
          <path d="M9,14 L13,11 L16,15" />
          <path d="M12,4 L13,7 M7,5 L8.5,7.5 M17.5,5.5 L16,8" />
        </svg>
      );
    case 'iron':
      return (
        <svg {...base}>
          <polygon points="3,17 6,9 18,9 21,17" fill="currentColor" fillOpacity="0.18" />
          <path d="M6,9 L9,6 H15 L18,9" />
          <path d="M7,13 H17" />
        </svg>
      );
    case 'slag':
      return (
        <svg {...base}>
          <polygon points="4,18 6,8 18,8 20,18" />
          <path d="M6,13 L10,11 L14,14 L19,12" />
          <path d="M9,5 L10,8 M14,4 L14,8" />
        </svg>
      );
    case 'science':
      return (
        <svg {...base}>
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
          <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.25" />
          <path d="M12,3 V9 M12,15 V21 M4,7.5 L9.4,10.5 M14.6,13.5 L20,16.5" />
        </svg>
      );
    case 'steel':
      return (
        <svg {...base}>
          <path
            d="M4,6 H20 V9 H14 V15 H20 V18 H4 V15 H10 V9 H4 Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
        </svg>
      );
    case 'copper':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12,4 V7.5 M12,16.5 V20 M4,12 H7.5 M16.5,12 H20" />
        </svg>
      );
    case 'silicon':
      return (
        <svg {...base}>
          <rect x="4" y="4" width="16" height="16" />
          <path d="M4,9 H20 M4,15 H20 M9,4 V20 M15,4 V20" strokeOpacity="0.65" />
          <rect x="9" y="9" width="6" height="6" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'circuits':
      return (
        <svg {...base}>
          <rect x="6" y="6" width="12" height="12" fill="currentColor" fillOpacity="0.18" />
          <path d="M9,2 V6 M15,2 V6 M9,18 V22 M15,18 V22 M2,9 H6 M2,15 H6 M18,9 H22 M18,15 H22" />
          <path d="M9.5,12 H14.5 M12,9.5 V14.5" />
        </svg>
      );
    case 'catalysts':
      return (
        <svg {...base}>
          <path d="M9,3 H15 M10,3 V9 L4.5,19 H19.5 L14,9 V3" />
          <path d="M7.5,15 H16.5" fill="currentColor" />
          <circle cx="11" cy="17.5" r="0.9" fill="currentColor" />
          <circle cx="14.5" cy="16.5" r="0.7" fill="currentColor" />
        </svg>
      );
    case 'alloys':
      return (
        <svg {...base}>
          <polygon points="12,2 21,7 18,19 6,19 3,7" fill="currentColor" fillOpacity="0.16" />
          <polygon points="12,6 17,9 15.5,16 8.5,16 7,9" />
          <path d="M12,2 V6 M3,7 L7,9 M21,7 L17,9" />
        </svg>
      );
    case 'microconductors':
      return (
        <svg {...base}>
          <polygon points="12,2 22,12 12,22 2,12" />
          <polygon points="12,6.5 17.5,12 12,17.5 6.5,12" fill="currentColor" fillOpacity="0.25" />
          <path d="M12,2 V6.5 M12,17.5 V22 M2,12 H6.5 M17.5,12 H22" />
        </svg>
      );
    case 'plasma':
      return (
        <svg {...base}>
          <path d="M13,2 L5,13 H12 L10,22 L19,10 H12 Z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'stellarCore':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.45" />
          <path d="M12,2 V6 M12,18 V22 M2,12 H6 M18,12 H22 M4.9,4.9 L7.7,7.7 M16.3,16.3 L19.1,19.1 M19.1,4.9 L16.3,7.7 M7.7,16.3 L4.9,19.1" />
        </svg>
      );
    case 'designCores':
      return (
        <svg {...base}>
          <polygon
            points="12,2 20,6.5 20,17.5 12,22 4,17.5 4,6.5"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
  }
}

export function MachineGlyph({
  machineId,
  className = 'h-6 w-6',
}: {
  machineId: string;
  className?: string;
}) {
  const base = {
    viewBox: '0 0 28 28',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    className,
    'aria-hidden': true,
  };

  switch (machineId) {
    case 'mineExtractor':
      return (
        <svg {...base}>
          <path d="M4,24 H24 M7,24 L11,7 H17 L21,24" />
          <path d="M14,7 V21 M11,14 L14,19 L17,14" />
          <path d="M9,7 H19" />
        </svg>
      );
    case 'coalKiln':
      return (
        <svg {...base}>
          <path d="M5,24 V12 L10,7 H18 L23,12 V24 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M10,24 V17 H18 V24" />
          <path d="M12,3 V6 M16,2 V6" />
        </svg>
      );
    case 'smelterT1':
      return (
        <svg {...base}>
          <path d="M6,24 L8,10 H20 L22,24 Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M10,10 V4 H18 V10" />
          <path d="M11,18 H17 V24 H11 Z" fill="#FF6B1A" fillOpacity="0.35" stroke="#FF6B1A" />
          <path d="M3,14 H7 M21,14 H25" />
        </svg>
      );
    case 'slagSilo':
      return (
        <svg {...base}>
          <path d="M6,24 V8 L14,4 L22,8 V24 Z" fill="currentColor" fillOpacity="0.12" />
          <path d="M6,13 H22 M6,18 H22" />
          <path d="M11,24 V18 H17 V24" />
        </svg>
      );
    case 'labBench':
      return (
        <svg {...base}>
          <path d="M3,17 H25 V24 M6,17 V24 M22,17 V24" />
          <path d="M9,17 L11,9 H14 L16,17" />
          <rect x="17" y="10" width="5" height="7" />
          <path d="M10,6 H15" />
        </svg>
      );
    case 'steelConverter':
      return (
        <svg {...base}>
          <polygon points="8,6 20,6 22,18 14,23 6,18" fill="currentColor" fillOpacity="0.16" />
          <path d="M14,2 V10 M9,13 H19" />
          <path d="M4,11 H7 M21,11 H24" />
        </svg>
      );
    case 'copperRefinery':
      return (
        <svg {...base}>
          <rect x="5" y="7" width="8" height="17" />
          <rect x="15" y="11" width="8" height="13" fill="currentColor" fillOpacity="0.18" />
          <path d="M9,7 V4 H19 V11" />
          <path d="M13,17 H15" />
        </svg>
      );
    case 'slagRecyclerT1':
    case 'closedLoopRecycler':
      return (
        <svg {...base}>
          <polygon points="7,5 21,5 17,18 14,24 11,18" fill="currentColor" fillOpacity="0.14" />
          <path d="M9,9 H19 M10.5,14 H17.5" />
          <path d="M4,10 L7,10 M21,10 L24,10" />
        </svg>
      );
    case 'steamBoiler':
      return (
        <svg {...base}>
          <rect x="5" y="9" width="14" height="15" rx="2" fill="currentColor" fillOpacity="0.15" />
          <path d="M19,12 H24 V24" />
          <path d="M9,9 V4 H15 V9" />
          <circle cx="12" cy="16" r="3" />
        </svg>
      );
    case 'coolingTower':
      return (
        <svg {...base}>
          <path d="M6,24 L10,12 L8,4 H20 L18,12 L22,24 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M14,7 V19 M10,13 H18" />
        </svg>
      );
    case 'cogenerator':
    case 'turbineGrid':
      return (
        <svg {...base}>
          <circle cx="14" cy="14" r="9" />
          <circle cx="14" cy="14" r="2.5" fill="currentColor" />
          <path d="M14,5 V11.5 M14,16.5 V23 M5,14 H11.5 M16.5,14 H23" />
          <path d="M7.6,7.6 L12.2,12.2 M15.8,15.8 L20.4,20.4" />
        </svg>
      );
    case 'siliconArc':
      return (
        <svg {...base}>
          <path d="M6,24 V14 H22 V24 Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M10,3 V12 M18,3 V12" />
          <path d="M10,12 L14,16 L18,12" stroke="#38BDF8" />
        </svg>
      );
    case 'circuitFab':
      return (
        <svg {...base}>
          <rect x="4" y="6" width="20" height="16" fill="currentColor" fillOpacity="0.12" />
          <rect x="10" y="10" width="8" height="8" />
          <path d="M4,11 H10 M18,11 H24 M4,17 H10 M18,17 H24 M14,6 V10 M14,18 V22" />
        </svg>
      );
    case 'catalystLab':
      return (
        <svg {...base}>
          <polygon
            points="10,4 18,4 22,12 18,22 10,22 6,12"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <circle cx="14" cy="13" r="3.5" />
          <path d="M14,2 V4 M14,22 V25 M3,13 H6 M22,13 H25" />
        </svg>
      );
    case 'alloyForge':
      return (
        <svg {...base}>
          <polygon points="4,24 7,9 21,9 24,24" fill="currentColor" fillOpacity="0.2" />
          <path d="M10,9 V4 H18 V9" />
          <path d="M9,16 H19 L17,24 H11 Z" fill="#FF6B1A" fillOpacity="0.32" stroke="#FF6B1A" />
        </svg>
      );
    case 'droneHub':
      return (
        <svg {...base}>
          <path d="M6,23 H22 L19,17 H9 Z" />
          <circle cx="14" cy="10" r="3" fill="currentColor" fillOpacity="0.25" />
          <path d="M4,7 H9 M19,7 H24 M6.5,7 L11,10 M21.5,7 L17,10" />
        </svg>
      );
    case 'massElevator':
      return (
        <svg {...base}>
          <path d="M11,2 V26 M17,2 V26" />
          <rect x="9" y="10" width="10" height="7" fill="currentColor" fillOpacity="0.24" />
          <path d="M4,24 H24 M5,4 H23" />
        </svg>
      );
    case 'orbitalSmelter':
      return (
        <svg {...base}>
          <circle cx="14" cy="14" r="5" fill="currentColor" fillOpacity="0.22" />
          <ellipse cx="14" cy="14" rx="11" ry="4.5" transform="rotate(-18 14 14)" />
          <path d="M14,3 V6 M14,22 V25" />
        </svg>
      );
    case 'vacuumRadiator':
      return (
        <svg {...base}>
          <path d="M14,3 V25" />
          <polygon points="3,6 11,9 11,19 3,22" fill="currentColor" fillOpacity="0.16" />
          <polygon points="25,6 17,9 17,19 25,22" fill="currentColor" fillOpacity="0.16" />
          <path d="M3,12 H11 M17,12 H25 M3,16 H11 M17,16 H25" />
        </svg>
      );
    case 'solarCollector':
      return (
        <svg {...base}>
          <polygon points="3,10 12,6 12,22 3,18" fill="currentColor" fillOpacity="0.16" />
          <polygon points="25,10 16,6 16,22 25,18" fill="currentColor" fillOpacity="0.16" />
          <rect x="12" y="11" width="4" height="6" />
          <path d="M7.5,8 V20 M20.5,8 V20" />
        </svg>
      );
    case 'plasmaChamber':
      return (
        <svg {...base}>
          <circle cx="14" cy="14" r="10" />
          <circle cx="14" cy="14" r="5.5" fill="currentColor" fillOpacity="0.22" />
          <circle cx="14" cy="14" r="2" fill="#FDE047" stroke="#FDE047" />
        </svg>
      );
    case 'hyperCryo':
      return (
        <svg {...base}>
          <path d="M14,2 V26 M4,8 L24,20 M24,8 L4,20" />
          <polygon points="14,7 19,14 14,21 9,14" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'stellarForge':
      return (
        <svg {...base}>
          <circle cx="14" cy="14" r="4" fill="#FF6B1A" fillOpacity="0.4" stroke="#FF6B1A" />
          <circle cx="14" cy="14" r="8.5" strokeDasharray="3 2" />
          <circle cx="14" cy="14" r="12" />
          <path d="M14,2 V5 M14,23 V26 M2,14 H5 M23,14 H26" />
        </svg>
      );
    default:
      return (
        <svg {...base}>
          <rect x="5" y="5" width="18" height="18" />
          <path d="M5,14 H23 M14,5 V23" />
        </svg>
      );
  }
}

export type ControlKind =
  | 'vent'
  | 'purge'
  | 'power'
  | 'press'
  | 'bellows'
  | 'pause'
  | 'play'
  | 'warn'
  | 'danger'
  | 'ok'
  | 'lock'
  | 'fork'
  | 'helios'
  | 'core'
  | 'medal'
  | 'vault'
  | 'download'
  | 'upload'
  | 'module'
  | 'help'
  | 'audio'
  | 'mute'
  | 'settings'
  | 'expand'
  | 'close'
  | 'event'
  | 'overtime'
  | 'arrowRight'
  | 'reset'
  | 'check'
  | 'loadout'
  | 'orbit';

export function ControlGlyph({ kind, className = 'h-4 w-4' }: { kind: ControlKind } & GlyphProps) {
  const base = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    className,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'vent':
      return (
        <svg {...base}>
          <path d="M3,8 H15 A2.5,2.5 0 1,0 13,4.5" />
          <path d="M3,13 H19 A2.5,2.5 0 1,1 17,16.5" />
          <path d="M3,18 H11" />
        </svg>
      );
    case 'purge':
      return (
        <svg {...base}>
          <path d="M4,7 H20 M7,7 L8,20 H16 L17,7 M9,7 V4 H15 V7" />
          <path d="M10.5,11 V16 M13.5,11 V16" />
        </svg>
      );
    case 'power':
      return (
        <svg {...base}>
          <path d="M13,2 L5,13 H12 L11,22 L19,11 H12 Z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'press':
      return (
        <svg {...base}>
          <path d="M4,5 H20 M12,5 V12 M7,12 H17 V15 H7 Z M5,19 H19" />
          <path d="M9,15 V19 M15,15 V19" strokeOpacity="0.55" />
        </svg>
      );
    case 'bellows':
      return (
        <svg {...base}>
          <path d="M3,12 L11,5 V19 Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M11,10 H16 M11,14 H20 M16,6 L21,12 L16,18" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...base}>
          <rect x="6" y="5" width="4" height="14" fill="currentColor" fillOpacity="0.25" />
          <rect x="14" y="5" width="4" height="14" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'play':
      return (
        <svg {...base}>
          <polygon points="7,4 20,12 7,20" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'warn':
      return (
        <svg {...base}>
          <polygon points="12,3 22,20 2,20" fill="currentColor" fillOpacity="0.16" />
          <path d="M12,9 V14 M12,17 V17.5" />
        </svg>
      );
    case 'danger':
      return (
        <svg {...base}>
          <polygon
            points="8,2 16,2 22,8 22,16 16,22 8,22 2,16 2,8"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path d="M12,7 V13 M12,16.5 V17" />
        </svg>
      );
    case 'ok':
    case 'check':
      return (
        <svg {...base}>
          <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="currentColor" fillOpacity="0.15" />
          <path d="M8,12.5 L11,15.5 L16.5,9.5" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...base}>
          <rect x="5" y="11" width="14" height="10" fill="currentColor" fillOpacity="0.15" />
          <path d="M8,11 V8 A4,4 0 0,1 16,8 V11" />
        </svg>
      );
    case 'fork':
      return (
        <svg {...base}>
          <path d="M12,21 V12 L5,6 M12,12 L19,6" />
          <path d="M5,10 V6 H9 M19,10 V6 H15" />
        </svg>
      );
    case 'helios':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.35" />
          <circle cx="12" cy="12" r="9" strokeDasharray="4 2.5" />
        </svg>
      );
    case 'core':
      return (
        <svg {...base}>
          <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill="currentColor" fillOpacity="0.22" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'medal':
      return (
        <svg {...base}>
          <polygon points="12,3 19,8 17,17 7,17 5,8" fill="currentColor" fillOpacity="0.18" />
          <path d="M9,17 L7,22 M15,17 L17,22" />
        </svg>
      );
    case 'vault':
      return (
        <svg {...base}>
          <rect x="3" y="4" width="18" height="16" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12,8 V12 H15" />
        </svg>
      );
    case 'download':
      return (
        <svg {...base}>
          <path d="M12,3 V15 M7,10 L12,15 L17,10 M4,20 H20" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...base}>
          <path d="M12,17 V5 M7,10 L12,5 L17,10 M4,20 H20" />
        </svg>
      );
    case 'module':
      return (
        <svg {...base}>
          <polygon points="12,3 21,12 12,21 3,12" fill="currentColor" fillOpacity="0.2" />
          <rect x="9.5" y="9.5" width="5" height="5" />
        </svg>
      );
    case 'help':
      return (
        <svg {...base}>
          <path d="M9,9 A3,3 0 1,1 14,11.5 C12.5,12.5 12,13.5 12,15" />
          <circle cx="12" cy="19" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'audio':
      return (
        <svg {...base}>
          <polygon points="4,9 9,9 14,4 14,20 9,15 4,15" fill="currentColor" fillOpacity="0.2" />
          <path d="M17,8 C19,10 19,14 17,16 M20,5 C23,9 23,15 20,19" />
        </svg>
      );
    case 'mute':
      return (
        <svg {...base}>
          <polygon points="4,9 9,9 14,4 14,20 9,15 4,15" fill="currentColor" fillOpacity="0.2" />
          <path d="M17,9 L22,15 M22,9 L17,15" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12,2 V5 M12,19 V22 M2,12 H5 M19,12 H22 M5,5 L7,7 M17,17 L19,19 M19,5 L17,7 M7,17 L5,19" />
        </svg>
      );
    case 'expand':
      return (
        <svg {...base}>
          <path d="M14,4 H20 V10 M20,4 L13,11 M10,20 H4 V14 M4,20 L11,13" />
        </svg>
      );
    case 'close':
      return (
        <svg {...base}>
          <path d="M6,6 L18,18 M18,6 L6,18" />
        </svg>
      );
    case 'event':
      return (
        <svg {...base}>
          <polygon points="12,3 21,12 12,21 3,12" fill="currentColor" fillOpacity="0.2" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'overtime':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12,7 V12 L15.5,14" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...base}>
          <path d="M5,12 H19 M13,6 L19,12 L13,18" />
        </svg>
      );
    case 'reset':
      return (
        <svg {...base}>
          <path d="M4,12 A8,8 0 1,1 7,18.2" />
          <path d="M4,6 V12 H10" />
        </svg>
      );
    case 'loadout':
      return (
        <svg {...base}>
          <path d="M4,7 H20 M4,12 H14 M4,17 H17" />
          <circle cx="18" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'orbit':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="3.5" fill="currentColor" fillOpacity="0.28" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-20 12 12)" />
        </svg>
      );
  }
}
