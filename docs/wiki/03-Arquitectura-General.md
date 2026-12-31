# 03 — Arquitectura General

> **Entregable #2 (Propuesta de arquitectura)** del Prompt Maestro.

---

## 1. Estilo arquitectónico: Monolito modular estricto

Se propone un **monolito modular en un único repositorio** (sin monorepo multi-paquete inicial) con **fronteras mecánicas impuestas por ESLint 9** y **carga diferida (`React.lazy` + `import()`) por cada videojuego**.

### ¿Por qué monolito modular y no un monorepo o 10 repositorios?
- **Menor fricción operativa:** un único `pnpm-lock.yaml`, un único pipeline de build/test y refactors atómicos de tipos compartidos sin publicar paquetes internos.
- **Aislamiento equivalente en tiempo de compilación:** las reglas `no-restricted-imports` bloquean dependencias ilegales exactamente como paquetes separados.
- **Rendimiento óptimo en ejecución:** Vite divide automáticamente cada juego en su propio *chunk* gracias al `import()` dinámico en `src/registry/`.
- **Evolución reversible:** si en el futuro la plataforma creciera a equipos independientes o decenas de títulos, `src/core` y `src/games/*` podrán extraerse a `pnpm workspaces` sin reescribir su lógica interna (`ADR-002`).

---

## 2. Diagrama de capas y dirección de dependencias

```mermaid
flowchart TD
    APP["src/app (Bootstrap, Router, Providers)"] --> HUB["src/hub (Catálogo, Navegación, GameShellFrame)"]
    APP --> REG["src/registry (Manifiestos y dynamic imports)"]
    HUB --> REG
    HUB --> SHARED["src/shared (Componentes UI accesibles)"]
    HUB --> CORE["src/core (Motor puro sin React)"]
    REG -. "import() diferido" .-> G1["src/games/infinite-foundry"]
    REG -. "import() diferido" .-> G2["src/games/void-corporation"]
    REG -. "import() diferido" .-> GN["src/games/<slug>"]
    G1 --> SHARED
    G1 --> CORE
    G2 --> SHARED
    G2 --> CORE
    GN --> SHARED
    GN --> CORE
    SHARED --> CORE
```

### Reglas inviolables de frontera (verificadas en CI vía ESLint)
1. `src/core/**` **NO puede importar** `react`, `react-dom`, `src/shared`, `src/hub`, `src/registry` ni `src/games/**`. Debe ser TypeScript puro, testeable en Node/Vitest sin DOM (salvo adaptadores opcionales como Web Audio o `IndexedDB`).
2. `src/games/<A>/**` **NO puede importar** `src/games/<B>/**`, `src/hub/**` ni `src/app/**`.
3. `src/hub/**` **NO puede importar** archivos internos de `src/games/<slug>/**`; interactúa únicamente a través del contrato `GameManifest` / `GameModule` en `src/registry`.
4. `src/shared/**` **NO puede importar** `src/hub/**` ni `src/games/**`.
5. `src/registry/**` **solo expone** metadatos ligeros de forma síncrona (para renderizar el catálogo sin descargar ningún juego) y una función `load: () => Promise<{ default: GameModule }>` para carga diferida.

---

## 3. Contratos TypeScript de referencia

Los contratos vivirán en `src/core/contracts/` (propuesta conceptual para Fase 1; no implementados aún):

```ts
export type GameStatus = 'available' | 'in_development' | 'planned' | 'maintenance';

export type GameGenre =
  | 'incremental'
  | 'roguelite'
  | 'organization'
  | 'logistics'
  | 'strategy'
  | 'crafting'
  | 'puzzle'
  | 'simulation'
  | 'automation';

export interface GameProgressSummary {
  /** Porcentaje orientativo [0..100] calculado por el propio juego. */
  completionPercent: number;
  /** Etiqueta breve humana (ej. "Etapa 3 · Red Eléctrica" o "42/160 puzzles"). */
  stageLabel: string;
  /** Tiempo de juego activo acumulado en segundos. */
  activePlaySeconds: number;
  /** Cantidad de logros desbloqueados respecto al total del título. */
  achievementsUnlocked: number;
  achievementsTotal: number;
  /** Último guardado registrado (ISO 8601). */
  lastPlayedAt: string | null;
}

export interface GameManifest {
  id: string;                 // slug único e inmutable (ej. "infinite-foundry")
  number: string;             // "01" .. "10"
  title: string;
  tagline: string;            // Descripción breve para tarjetas
  description: string;        // Resumen para ficha de detalle
  genres: GameGenre[];
  status: GameStatus;
  version: string;            // SemVer del módulo del juego
  saveSchemaVersion: number;  // Versión independiente de su esquema IndexedDB
  featured?: boolean;
  hasUpdateBadge?: string;    // Ej. "v1.1" si hay novedades reales
  accentColor: string;        // Color de acento para iluminación ambiental en HUB
  coverAsset?: string;        // Ruta WebP/AVIF optimizada (lazy)
  estimatedHours: {
    activeMin: number;        // Siempre >= 30 para títulos terminados
    activeTargetMax: number;  // Ej. 55
  };
  gddPath: string;            // Enlace documental
  loadModule?: () => Promise<{ default: GameModule }>; // Ausente si status === 'planned'
}

export interface HubBridge {
  reportProgress(summary: GameProgressSummary): void;
  notify(payload: { title: string; body?: string; tone?: 'info' | 'success' | 'warning' }): void;
  requestReturnToHub(): void;
  getGlobalSettings(): GlobalSettingsSnapshot;
  subscribeGlobalSettings(listener: (s: GlobalSettingsSnapshot) => void): () => void;
}

export interface GameModule {
  id: string;
  /** Componente raíz montado dentro de <GameThemeBoundary> y <GameShellFrame>. */
  RootComponent: React.ComponentType<{ bridge: HubBridge }>;
  /** Lectura ligera del resumen guardado sin instanciar toda la UI del juego. */
  readProgressSummary(): Promise<GameProgressSummary | null>;
  /** Fuerza vaciado del autoguardado antes de salir al HUB o cambiar de pestaña. */
  flushSave(): Promise<void>;
  /** Pausa/reanuda bucles cuando el usuario abre un modal del HUB o oculta la pestaña. */
  setPaused(paused: boolean): void;
  /** Libera timers, listeners y recursos de audio al desmontar. */
  dispose(): void;
}
```

---

## 4. Ciclo de vida al entrar y salir de un videojuego

1. El usuario abre `/game/:gameId`.
2. `GameRoute` valida el `gameId` contra `src/registry/catalog.ts`.
   - Si el estado es `planned`, `in_development` (sin preview habilitado) o `maintenance`, muestra la **ficha informativa de estado / hoja de ruta** (sin error ni carga de módulo inexistente).
   - Si el estado es `available`, ejecuta `manifest.loadModule()` dentro de `<ErrorBoundary>` + `<Suspense>` con skeleton temático.
3. Antes de montar el juego, el HUB inyecta el `HubBridge` y envuelve el árbol en `<GameThemeBoundary data-game-theme={manifest.id}>`.
4. El juego abre exclusivamente su base de datos `inc_game_<slug>`, restaura o crea estado, arranca su loop aislado y notifica resúmenes ligeros al HUB mediante `bridge.reportProgress(...)` (con throttling).
5. Al pulsar "Volver al HUB" (o navegar atrás / `pagehide`):
   - `GameShellFrame` ejecuta `await gameModule.flushSave()`.
   - Luego llama `gameModule.dispose()` (cancela `rAF`, intervalos y nodos de audio).
   - El chunk permanece en caché del navegador si el usuario vuelve a entrar, pero **cero estado vivo o procesos** siguen ejecutándose en segundo plano.

---

## 5. Estrategia de aislamiento visual y de datos

| Dimensión | Mecanismo de aislamiento |
| :--- | :--- |
| **Código / Imports** | ESLint 9 `no-restricted-imports` + carga dinámica por módulo |
| **Estado en memoria** | Un store Zustand vanilla independiente por juego; destrucción al llamar `dispose()` |
| **Persistencia local** | Base de datos `IndexedDB` separada por juego (`inc_game_<slug>`) |
| **Estilos / Tema** | `<GameThemeBoundary data-game-theme="slug">` con CSS Custom Properties locales y capas CSS aisladas |
| **Audio** | Canal maestro compartido con `GainNode` por juego liberado en `dispose()` |
| **Fallos en runtime** | `<ErrorBoundary>` dedicado por juego que permite exportar/respaldar el guardado y volver al HUB sin tumbar la plataforma |
| **Recursos / Assets** | Carpetas independientes en `src/games/<slug>/assets/` empaquetadas junto al chunk de cada juego |
