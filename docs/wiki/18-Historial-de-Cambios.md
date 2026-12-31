# 18 — Historial de Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

---

## [0.3.0] — 2026-12-31 (`Infinite Foundry v2.0.0 — Living Foundry`)

### Cambiado y añadido (solo `01 Infinite Foundry`, catálogo, guarda móvil HUB y pruebas)
- **Reconstrucción completa `src/games/infinite-foundry/` (`v2.0.0`, `schemaVersion: 2`):**
  - **1 solo actuador diegético evolutivo:** `Forjar Hierro` → `Soplo de Fuelle` → `Pulso`, eliminando la duplicación manual y los clics silenciosos fallidos.
  - **Economía depurada y solver proporcional (`data/constants.ts`, `logic/plantSolver.ts`):** `14` recursos industriales + `ND` oculto (`Placas → Acero`, `Polímeros → Catalizadores`, `Materia Orbital → carga t/s Ascensor`), calibración de etapas/I+D/Helios (`STAGE_CAP_MULT = {1:1, 2:3, 3:10, 4:40, 5:180, 6:1200}`), diagnóstico humano con déficit exacto (`89% · Falta CRB (-0.6/s)`), válvulas contextuales (`>60 °C` y `>10% ESC`) y las 4 discrepancias de auditoría corregidas.
  - **Profundidad activa:** Módulos Enchufables (`data/modules.ts`), Loadouts de planta, Eventos Dinámicos mitigables (`data/events.ts`), Banco de Sobretiempo Offline (`25%`, tope `7200 s`), Bitácora de Ingeniería `?` (`data/codex.ts`), arranque neutral `'standard'`, conservación de PLC/módulos/loadouts/codex en Reforja y modales obligatorios de confirmación (`ConfirmReforgeModal.tsx`).
  - **Nave viva Canvas 2D y audio procedural:** `FoundryCanvas.tsx` desacoplado de React (`rAF`, pool `≤120`/`≤45`, pausa en tab oculta, modo alto rendimiento, `prefers-reduced-motion`) y `foundryAudio.ts` (Web Audio API procedural: golpe de forja `±6%`, fuelle, purga de vapor, relé, acorde industrial y ambiente opcional).
  - **UI limpia y migración:** *unfolding* real en Min 0, tutorial interactivo de 6 pasos, *bottom sheet* móvil, `MobileResourceSheet` (`z-50`), navegación `[Ir]` en prerrequisitos I+D, `0` imports de `lucide-react` y migración `migrateFoundryV1ToV2` con respaldo `pre-migration-v1`.
- **Corrección mínima en HUB (`src/hub/components/HubLayout.tsx`):** ocultada la barra inferior móvil del HUB (`<nav aria-label="Navegación móvil">`) y ajustado `pb-20 → pb-4` en rutas `/game/*` para evitar intercepción táctil sobre la barra inferior aislada del juego (`android-360` e `ios-390`).
- **Catálogo (`src/registry/catalog.ts`):** actualizado solo Game 01 (`version: '2.0.0'`, `saveSchemaVersion: 2`, `activeMin: 35`, `activeTargetMax: 55`) y añadido registro `v2.0.0` en `PLATFORM_CHANGELOG`. Juegos `02`–`10`, `GDD-02..10`, `src/core/` y `package.json` intactos.

### Verificado
- `0` coincidencias de `lucide-react` en `src/games/infinite-foundry/`.
- `prettier --check .` OK · `tsc --noEmit` OK · `eslint .` OK · **Vitest 9/9 suites (35/35 tests)** · **Playwright 12/12 tests (6 viewports)**.
- **Simulación real sobre `stepFoundry()` (`balance.sim.test.ts`, `simStepSec = 120`, `efficiencySleepSec = 0/40/120`):** primeros 15 min (`machines=66`, `techs=9`, `optTemp=true`, `gap=30s`, `stage=2`); campaña completa Helios `5/5`: **Optimizador `38.67 h`** (`maxGap = 360 s`), **Promedio `61.42 h`** (`maxGap = 480 s`), **Casual `100.40 h`** (`maxGap = 720 s`).
- **Bundle Pages (`VITE_BASE_PATH=/Incrementales/`):** HUB inicial **`150.31 kB` JS gz** (`index` `28.22 kB` + `radix-vendor` `21.08 kB` + `react-vendor` `101.01 kB`; `8.41 kB` CSS gz); chunks lazy `infinite-foundry` **`58.36 kB` JS gz** (`1.15 kB` CSS gz) y `bignum-vendor` **`13.15 kB` JS gz** (excluido del HUB).

## [0.2.2-design] — 2026-12-31 (Auditoría y especificación v2.0 Living Foundry de Infinite Foundry)

### Añadido y actualizado (solo diseño y documentación; `0` cambios en `src/`)
- **Auditoría integral de `01 — Infinite Foundry`:** investigación de 8 referentes reales y reseñas verificadas (Steam, Reddit, App Store, devlogs). Detección de duplicidad manual/máquinas, fallo silencioso en `Prensar Hierro`, 0% *unfolding*, corte binario, 4 discrepancias texto↔fórmula, `gigaplant` oculto al inicio, audio de osciladores simples y test `balance.sim.test.ts` hardcodeado.
- **`GDD-01-Infinite-Foundry.md` (`v2.0`):** especificación completa de **Living Foundry** — 1 control manual evolutivo (`Forjar Hierro` → `Soplo de Fuelle`), economía depurada `14` industriales + `ND` oculto (`Placas → Acero`, `Polímeros → Catalizadores`, `Materia Orbital → t/s Ascensor`), solver proporcional, *unfolding* + tutorial de 6 pasos + Bitácora `?`, Módulos Enchufables, Loadouts, Eventos Dinámicos, Banco de Sobretiempo Offline, *Reforja* con modal de confirmación y audio procedural Web Audio API (`35 h` activas Promedio).
- **Figma (`BcNJddqg1fwdlEUJwzrCqZ`):** 4 componentes reutilizables `v2.0` en `01 · Forge Components` (`ObjectiveBanner_v2` `6:2`, `ResourceRow_v2` `6:12`, `MachineDockCard_v2` `6:34`, `ConfirmReforgeModal_v2` `6:54`) y nueva página `04 · Foundry v2.0 — Living Foundry` (`7:2`) con 4 pantallas verificadas visualmente (`7:3`, `7:96`, `7:620`, `7:696`).
- Juegos `02`–`10` y código en `src/` intactos hasta visto bueno final de `v2.0`.

## [0.2.1] — 2026-12-31 (Rediseño visual brutalista de Infinite Foundry)

### Cambiado
- **Key art editorial real (solo Game 01):** generadas e integradas en WebP la portada del HUB `infinite-foundry-cover.webp` (`1280×800`, `95.7 KB`) y el fondo de cámara de forja `forge-hearth-bg.webp` (`1200×420`, `46.1 KB`). Juegos `02`–`10` sin cambios.
- **Iconografía propia (`src/games/infinite-foundry/assets/FoundryIcons.tsx`):** glifos SVG biselados a medida para los 18 recursos, 27 máquinas y 17 controles; **0** dependencias de `lucide-react` en `src/games/infinite-foundry/`.
- **UI brutalista industrial (`theme.css` + 8 componentes):** puente de telemetría con manómetro semicircular analógico `°C` de aguja viva, vúmetro LED de 12 segmentos `RED MW`, visor vertical de escoria, prensa hidráulica animada (compatible con `prefers-reduced-motion`), plano esquemático interactivo SVG con conductos animados (`StageFlowSchematic`), placas metálicas remachadas, tolvas segmentadas, árbol de circuito I+D con trazas y doctrinas excluyentes, y anillo orbital Helios de 5 fases.
- **Figma (`BcNJddqg1fwdlEUJwzrCqZ`):** añadidos frames `Infinite Foundry — Desktop v2 (Brutalist)` (`5:46`) y `Mobile v2 (Brutalist)` (`5:328`).
- **Documentación:** alineado aviso de sincronización en `docs/wiki/Home.md`.

### Verificado
- `0` coincidencias de `lucide-react` en `src/games/infinite-foundry/`.
- `typecheck` OK · `lint` OK · `format:check` OK · **Vitest 9/9 (32/32)** · **Playwright 12/12 (6 viewports)**.
- Bundle Pages: HUB inicial **`146.51 KB` JS gz** (`7.94 KB` CSS gz); lazy `infinite-foundry` **`38.68 KB` JS gz** (`1.70 KB` CSS gz) y `bignum-vendor` **`12.85 KB` JS gz**.
- Capturas reales de producción revisadas en desktop `1440` y móvil `390` (corregida truncación de nombres en `StageFlowSchematic` y salto de línea en botón `Prensar Hierro`).

## [0.2.0] — 2026-12-31 (Fase 4: Infinite Foundry v1.0.0, Figma y GitHub Pages)

### Añadido
- **Despliegue continuo en GitHub Pages (`.github/workflows/deploy-pages.yml`):** compilación con `VITE_BASE_PATH=/Incrementales/`, ejecución de `typecheck`/`lint`/`test`, publicación automática hacia `https://eduardo532.github.io/Incrementales/` y fallback SPA `dist/404.html` (`spa404FallbackPlugin` en `vite.config.ts` + restauración `inc_spa_redirect` en `index.html`).
- **Archivo Figma real del Juego 01:** [Game 01 — Infinite Foundry](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ) con 4 páginas (`00 · Forge Foundations`, `01 · Forge Components`, `02 · Foundry Desktop (1440)`, `03 · Foundry Mobile (390)`) validadas visualmente.
- **Videojuego 01 — `Infinite Foundry` (`v1.0.0`, `src/games/infinite-foundry/`):**
  - Datos: 18 entradas de recursos/meta (16 recursos + `slag` + `designCores`), 27 módulos en 6 etapas (Tierra y Órbita), árbol tecnológico DAG de 66 nodos en 4 ramas con 3 grupos de doctrina excluyente, 3 filosofías de *Reforja*, 18 mejoras permanentes, 9 desafíos estructurales, 5 fases del Proyecto Helios, 48 logros y 12 plantillas de contratos.
  - Lógica pura (`logic/`): solver de planta con balance térmico/energético, reciclaje de escoria, reglas `if/then` automatizadas, `BigNum` y simulación offline acotada (`8 h`).
  - UI y estado (`components/`, `state/foundryStore.ts`, `theme.css`): tema industrial aislado `[data-game-theme="infinite-foundry"]`, carga diferida en el HUB (`catalog.ts`: `1 disponible · 9 planificados`).
  - Pruebas: `plantSolver.test.ts` (6), `isolation.test.ts` (1), `balance.sim.test.ts` (modelo analítico-estratégico: Optimizador `31.0 h`, Promedio `35.6 h`, Casual `49.4 h`, brecha media `≤15 min`; playtest humano ≥30 h aún pendiente) y `tests/e2e/infinite-foundry.spec.ts` en los 6 viewports.

### Corregido
- **Persistencia (`src/core/persistence/gameStorage.ts`):** envoltorio `withDb()` que serializa operaciones activas antes de cerrar `IndexedDB` y reintenta una vez ante `InvalidStateError`/`closing`, junto con seguimiento `inFlightSave` y re-registro seguro en React `StrictMode` (`foundryStore.ts`, `index.tsx`).
- **Térmica y UI de `Infinite Foundry`:** acotado `rawEarthTemp`/`rawOrbitTemp` a `145 °C` antes de aplicar el offset de purga manual (`Purgar °C`) y ajuste de signo en `formatIO` de `PlantView.tsx`.

### Verificado
- `typecheck` OK · `lint` OK · `format:check` OK · **Vitest 9/9 suites (32/32 tests)** · **Playwright 12/12 tests (6 viewports)**.
- Bundle Pages (`VITE_BASE_PATH=/Incrementales/`): HUB inicial **`146.8 KB` JS gzipped** (`7.3 KB` CSS gz), chunks diferidos `infinite-foundry` **`31.2 KB` JS gz** (`0.5 KB` CSS gz) y `bignum-vendor` **`12.8 KB` JS gz** (excluidos de `index.html`).

## [0.1.0] — 2026-12-31 (Fases 1, 2 y 3: Infraestructura, HUB, Figma y Core)

### Añadido
- **Fase 1 — Infraestructura:** `package.json`, `pnpm-lock.yaml`, `tsconfig.json` estricto, `vite.config.ts` con `manualChunks` (`react-vendor`, `radix-vendor`, `bignum-vendor`), `eslint.config.js` con fronteras de aislamiento entre `core`, `shared`, `hub` y `games`, `.prettierrc`, `vitest.config.ts`, `playwright.config.ts` (6 viewports), `.github/workflows/ci.yml` y plantilla `src/games/_template/`.
- **Fase 2 — Figma + HUB (`Incrementales — Game Vault`):**
  - Archivo real de Figma en `EDUARDO IGNACIO GOMEZ HAZELDINE's team`: [Incrementales — Design System & HUB](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr) con variables semánticas, componentes reutilizables y pantallas Desktop/Mobile validadas visualmente.
  - HUB completo con las 14 funcionalidades de la Sección 4.1, 10 portadas SVG 16:10 a medida (`GameCoverArt`), estados diferenciados sin botones falsos, `/stats` honesto, `/settings` con Web Audio API y exportación, `GameShellFrame` con `flushSave()`/`dispose()` y navegación inferior móvil.
- **Fase 3 — Core Compartido y `src/shared/`:** `contracts`, `math` (`BigNum` aislado + `formatters`), `time`, `resources`, `incremental`, `progression`, `roguelite`, `inventory`, `events`, `persistence` (`IndexedDB` independiente por juego `inc_game_<slug>`, checksum FNV-1a, 3 backups rotativos, migraciones y recuperación automática), `achievements`, `stats`, `audio`, `notifications`, `i18n/es`, `debug`, y componentes Radix UI accesibles.
- **Verificación:** `typecheck` OK, `lint` OK, `format:check` OK, **23/23 tests Vitest** (`fake-indexeddb`, fronteras estáticas, integración HUB), **6/6 viewports E2E Playwright** y bundle inicial **`146.1 KB` JS gzipped** (`6.5 KB` CSS, sin `break_eternity.js` en el HUB).
- **Publicación:** Commit inicial en `main` y sincronización real en `Eduardo532/Incrementales.wiki.git`.

## [Fase 0] — 2026-12-31 (Auditoría, Planificación y Arquitectura)

### Añadido
- Auditoría completa del repositorio `Eduardo532/Incrementales`, GitHub Wiki, entorno local y verificación real de Figma MCP (`docs/audit/00-Auditoria-Repositorio.md`), incluyendo la matriz de 14 riesgos técnicos y de diseño (`R-01`–`R-14`).
- Registro vivo de continuidad y estado del proyecto (`docs/PROGRESS.md`).
- Portada concisa en la raíz (`README.md`) enlazando a la documentación estructurada.
- Conjunto completo de **20 páginas Wiki** + `Home.md` + `_Sidebar.md` preparadas localmente en `docs/wiki/`:
  - Visión y 16 criterios generales de aceptación (`01`).
  - Hoja de ruta Fases 0–6 sin fechas arbitrarias (`02`).
  - Arquitectura general, diagrama de capas y contratos TypeScript de referencia (`03`).
  - Estructura actual y objetivo del repositorio (`04`).
  - Evaluación y justificación tecnológica propuesta (`05`).
  - Convenciones de desarrollo, fronteras ESLint y Definition of Done (`06`).
  - Inventario del Core compartido y matriz de adopción opt-in (`07`).
  - Estrategia de persistencia independiente `IndexedDB` por juego (`08`).
  - Diseño conceptual, UX y responsive mobile-first del HUB (`09`).
  - Catálogo maestro de los 10 videojuegos (`10`).
  - Índice y plantilla oficial de 16 secciones para GDDs (`11`).
  - Plan de identidad visual y flujo Figma AI / MCP (`12`).
  - Estrategia de pruebas y matriz responsive Playwright (`13`).
  - Plan de optimización de recursos, tokens IA y presupuestos de rendimiento (`14`).
  - Guía de instalación (`15`).
  - Guía de 11 pasos para incorporar nuevos videojuegos (`16`).
  - Registro de Decisiones Arquitectónicas `ADR-001`–`ADR-008` (`17`).
  - Este historial de cambios (`18`).
  - Planificación consolidada de duración mínima de 30 horas activas (`19`).
  - Marco de balance y progresión (`20`).
- **10 Documentos de Diseño preliminares (GDDs)** completos en `docs/wiki/gdd/` (`GDD-01` a `GDD-10`), cada uno con sus 16 secciones obligatorias, brief visual para Figma AI y tabla de duración por etapas ≥34 h activas reales.

### No realizado (intencionalmente, según alcance de Fase 0)
- No se creó `package.json`, no se instalaron dependencias ni se escribió código fuente de aplicación o videojuegos.
- No se crearon archivos ni exportaron assets en Figma.
- No se realizaron commits ni push al repositorio principal ni a la GitHub Wiki remota.
