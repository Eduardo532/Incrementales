# 07 — Core y Sistemas Compartidos

> **Entregable #11 (Inventario de sistemas compartidos)** del Prompt Maestro.
> Todos los módulos del Core son **TypeScript puro sin React** y de adopción estrictamente **opt-in**: cada juego utiliza únicamente los sistemas que fortalecen sus mecánicas.

---

## 1. Inventario de subsistemas en `src/core/`

| Módulo | Responsabilidad principal | API / Primitivas clave |
| :--- | :--- | :--- |
| **`contracts/`** | Interfaces públicas compartidas entre HUB, Core y juegos | `GameManifest`, `GameModule`, `HubBridge`, `GameProgressSummary`, `SaveEnvelope` |
| **`math/`** | Precisión numérica extrema y formateo legible | `BigNum` (wrapper sobre `break_eternity.js`), `formatNumber(val, notation)` (`Standard`, `Scientific`, `Engineering`), `clamp`, `lerp` |
| **`time/`** | Bucle de simulación desacoplado y tiempo offline seguro | `createGameLoop({ fixedStepMs, maxDeltaMs, onTick })`, control de pausa en `visibilitychange`, `computeOfflineElapsed(lastSavedAt, maxOfflineSec)` |
| **`resources/`** | Gestión genérica de monedas, materiales y flujos | `ResourceLedger`: saldos, caps opcionales, tasas de producción/consumo, modificadores aditivos/multiplicativos, conversiones atómicas e historial acotado |
| **`incremental/`** | Mecánicas reutilizables para crecimiento y automatización | Curvas de costo (`linear`, `exponential`, `polynomial`), `calcBulkBuyCost()`, `calcMaxAffordable()`, cálculo de ganancia de prestigio y automatizadores configurables |
| **`progression/`** | Experiencia, niveles, hitos y árboles de investigación | `TechTreeGraph` (validación DAG de prerequisitos), evaluador de hitos/desbloqueos y gestión de mejoras permanentes |
| **`roguelite/`** | Generación reproducible y partidas discretas (*runs*) | PRNG determinista con semilla (`mulberry32`), tablas de botín ponderadas (`WeightedTable`), gestión de modificadores activos por expedición y meta-progresión |
| **`inventory/`** | Objetos, almacenamiento y equipamiento | Catálogo de ítems, rarezas, categorías, capacidad de slots/peso, apilamiento, filtros y ordenación pura |
| **`events/`** | Bus interno tipado y motor de eventos del juego | `TypedEventBus`, programador de eventos temporales/aleatorios/condicionados/narrativos y registro de consecuencias |
| **`persistence/`** | Guardado independiente, seguro y versionado | `idb` wrapper, `inc_hub_meta_v1`, `createGameStorage(slug)`, `checksum`, 3 backups rotativos, migraciones y export/import validado ([detalle](./08-Sistema-de-Persistencia.md)) |
| **`achievements/`** | Logros declarativos idempotentes | Evaluación basada en estado/eventos, recompensas opcionales, notificaciones desacopladas |
| **`stats/`** | Registro de estadísticas por juego y agregación ligera | Contadores de sesión, totales históricos, máximos, `activePlaySeconds` (excluyendo tiempo pasivo/oculto) |
| **`audio/`** | Mezclador Web Audio API sin dependencias pesadas | Canales `master`, `sfx`, `ambient`; respeto a `mute` global y por juego; síntesis ligera de feedback táctil |
| **`settings/`** | Preferencias tipadas y sincronizadas | Notación numérica, `prefers-reduced-motion`, alto contraste, volumen, frecuencia de autoguardado, idioma base |
| **`notifications/`** | Cola de avisos no intrusivos | Prioridad, agrupación anti-spam (especialmente en logros múltiples), caducidad configurable |
| **`i18n/`** | Internacionalización ligera preparada para crecer | Diccionarios tipados (`es` por defecto; arquitectura preparada para añadir `en`) |
| **`debug/`** | Herramientas de desarrollo y pruebas de balance | Solo activables en modo dev (`import.meta.env.DEV`) o flag explícito: avance rápido de ticks, inspección JSON, inyección controlada de recursos y reporte de FPS |

---

## 2. Inventario de componentes compartidos en `src/shared/`

Construidos sobre **Radix UI headless** (cuando hay interacción compleja de foco/ARIA) y pensados para aceptar tokens visuales distintos vía `GameThemeBoundary`:

- **Base interactiva:** `Button`, `IconButton`, `Badge`, `Panel`, `Card`.
- **Superposición y navegación:** `Modal` (Radix Dialog), `Drawer` (panel móvil), `Tooltip` (Radix Tooltip), `Tabs` (Radix Tabs), `ToastStack`.
- **Progresión y juego:** `ProgressBar`, `ResourcePill`, `UpgradeTreeView` (base visual adaptable), `InventoryGrid`, `StatRow`, `ConfirmActionDialog`.
- **Layout y accesibilidad:** `GameThemeBoundary`, `ResponsiveSplit`, `SafeAreaContainer`, `SkipLink`, `VisuallyHidden`.
- **Hooks reutilizables:** `useReducedMotion`, `useMediaQuery`, `useKeyboardShortcuts`, `useThrottledSelector`.

> **Regla de oro:** Ningún juego está obligado a usar `UpgradeTreeView` ni `InventoryGrid` si su mecánica requiere una representación propia (por ejemplo, el canvas táctil de `Perfect Arrangement` o la cuadrícula espacial de `Warehouse Architect`).

---

## 3. Matriz de adopción opt-in por videojuego

Leyenda: **●** Uso principal · **◐** Uso parcial / auxiliar · **—** No requerido

| Módulo Core | 01 Foundry | 02 Void Corp | 03 Dungeon | 04 Expedition | 05 Arrangement | 06 Warehouse | 07 Kingdoms | 08 Neural | 09 Alchemist | 10 Chronos |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `contracts` / `persistence` / `settings` / `stats` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `achievements` / `notifications` / `audio` / `i18n` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `time` (loop / offline) | ● | ● | ◐ | ◐ | — | ● | ● | ● | ● | ◐ |
| `math` (`BigNum`) | ● | ● | ◐ | — | — | ◐ | ◐ | ● | ● | — |
| `resources` | ● | ● | ● | ● | — | ● | ● | ● | ● | ● |
| `incremental` | ● | ● | ◐ | — | — | ◐ | ◐ | ● | ● | — |
| `progression` (tech/hitos) | ● | ● | ● | ● | ◐ | ● | ● | ● | ● | ● |
| `roguelite` (PRNG/runs) | — | — | ● | ● | ◐ | — | — | — | — | ● |
| `inventory` | ◐ | — | ● | ● | ◐ | ● | — | — | ● | — |
| `events` (bus / narrativos) | ◐ | ● | ● | ● | — | ● | ● | ● | ● | ● |
| `debug` (dev-only) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |

*(Nota: los módulos propios de cada género —ej. solver de poliominós en `05`, pathfinding de AMRs en `06`, motor causal de hilos temporales en `10`— viven exclusivamente dentro de `src/games/<slug>/logic/` y solo se promoverán a `src/core/` si un segundo título los necesita.)*

---

## 4. Requisitos de calidad para cada módulo Core

- Documentación TSDoc concisa en contratos públicos.
- Pruebas unitarias en Vitest (`≥85%` de cobertura en `math`, `resources`, `incremental`, `persistence`, `roguelite`).
- Cero efectos secundarios globales ocultos al importar el módulo.
- Serialización determinista JSON-safe (sin funciones, `Map` sin convertir ni referencias circulares).
