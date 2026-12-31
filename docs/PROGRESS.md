# Estado y Progreso del Proyecto — Incrementales

Documento vivo para seguimiento operativo y continuidad entre sesiones (ver Secciones 11.3 y 14.1 del Prompt Maestro).

---

## 1. Resumen ejecutivo de estado

| Campo | Valor actual |
| :--- | :--- |
| **Fase actual** | **Fase 4.5 completada** (Auditoría + `GDD-01 v2.0` + Figma `Living Foundry`) — pendiente visto bueno para implementar **`Infinite Foundry v2.0`** antes de pasar a Fase 5 |
| **Videojuegos implementados** | **1 de 10** (`01 Infinite Foundry · v1.1.0` desplegado, spec `v2.0` aprobada en diseño; `02`–`10` en estado `Planificado`) |
| **App web publicada (GitHub Pages)** | [`https://eduardo532.github.io/Incrementales/`](https://eduardo532.github.io/Incrementales/) (workflow `deploy-pages.yml` + fallback SPA `404.html`) |
| **Stack y dependencias** | Instalados y aprobados (`pnpm@12.21.0`, React 19.3.1, TypeScript 5.9.3, Vite 6.4.6, Tailwind v4.3.5, React Router 7.18.8, Zustand 5.1.1, `idb` 8.0.4, `break_eternity.js` 2.2.2, Radix UI, Vitest 3.2.7, Playwright 1.66.1, ESLint 9.39.5) |
| **GitHub Wiki remota** | **Publicada y sincronizada** en `https://github.com/Eduardo532/Incrementales/wiki` |
| **Figma (`EDUARDO IGNACIO GOMEZ HAZELDINE's team`)** | HUB: [`Incrementales — Design System & HUB`](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr) (`VyZDimmwE2Flgi1VpkCuOr`) · Juego 01: [`Game 01 — Infinite Foundry`](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ) (`BcNJddqg1fwdlEUJwzrCqZ`, incl. `04 · Foundry v2.0 — Living Foundry`) |
| **Bundle Pages (`VITE_BASE_PATH=/Incrementales/`)** | HUB inicial: **`146.5 KB` JS gzipped** (`7.9 KB` CSS gz) · Lazy: `infinite-foundry` **`38.7 KB` JS gz** (`1.7 KB` CSS gz) · `bignum-vendor` **`12.8 KB` JS gz** (excluido del HUB) · WebP Game 01: portada `95.7 KB`, cámara `46.1 KB` |
| **Calidad verificada** | `typecheck` OK · `lint` OK (fronteras ESLint) · `format:check` OK · `test` **32/32** (9 suites) · `test:e2e` **12/12** (6 viewports) · `build` OK · `0` `lucide-react` en Game 01 *(solo docs/Figma modificados en Fase 4.5)* |

---

## 2. Tareas completadas

### Fase 0 — Auditoría y Planificación
- [x] Auditoría del repositorio, Wiki, toolchain y Figma MCP ([`00-Auditoria-Repositorio.md`](./audit/00-Auditoria-Repositorio.md)).
- [x] 20 páginas Wiki + `Home.md` + `_Sidebar.md` + 10 GDDs completos (≥34–40 h activas c/u).
- [x] Commit inicial en `main` (`19cce7e`) y publicación en GitHub Wiki (`70950e9`).

### Fase 1 — Infraestructura
- [x] `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` (`allowBuilds: esbuild`), `tsconfig.json` estricto, `vite.config.ts` con `manualChunks`, `base` configurable y `spa404FallbackPlugin`.
- [x] `eslint.config.js` (ESLint 9 flat config con reglas `no-restricted-imports` entre capas) y `.prettierrc` / `.prettierignore`.
- [x] `vitest.config.ts`, `src/test/setup.ts` (`fake-indexeddb/auto`), `playwright.config.ts` (6 viewports), `.github/workflows/ci.yml` y `.github/workflows/deploy-pages.yml`.
- [x] Plantilla aislada `src/games/_template/` (`manifest.ts`, `theme.css`, `index.tsx`).

### Fase 2 — Design System en Figma y HUB Principal (`Incrementales — Game Vault`)
- [x] Archivo Figma real creado en `EDUARDO IGNACIO GOMEZ HAZELDINE's team` (`VyZDimmwE2Flgi1VpkCuOr`):
  - `00 · Foundations` (colecciones `Primitives`, `Hub Semantic`, `Spacing & Radii`, aliases, scopes explícitos, `codeSyntax` WEB `var(--hub-*)`, estilos de texto `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
  - `01 · Shared Components` (`Button`, `StatusBadge`, `GenreChip`, `GameCard`).
  - `02 · HUB Desktop (1440)` y `03 · HUB Mobile (390)` validados visualmente con screenshots post-corrección.
- [x] `src/registry/catalog.ts` con los 10 títulos (`01` `available`, `02`–`10` `planned`) y `src/hub/assets/covers/GameCoverArt.tsx` (10 portadas SVG 16:10 a medida).
- [x] Las 14 funcionalidades de la Sección 4.1 (`HeroSpotlight` con selector e iluminación ambiental, recientes condicionales, filtros por género/estado/favoritos, buscador con `/`, fichas honestas sin botón "Jugar" falso, novedades, `/stats` dinámico, `/settings` completo con Web Audio API y exportación, `GameShellFrame` con `flushSave()`/`dispose()`).
- [x] Validación Playwright en `1440×900`, `1280×720`, `768×1024`, `360×800`, `390×844` y `844×390` (0 overflow, 0 errores, persistencia tras recarga).

### Fase 3 — Core Compartido y `src/shared/`
- [x] `contracts`, `math` (`formatters` ligero + `BigNum` aislado sobre `break_eternity.js`), `time` (`gameLoop` fixed timestep + `offline`), `resources` (`ResourceLedger`), `incremental` (curvas `O(1)` y prestigio), `progression` (`TechTree` DAG), `roguelite` (`mulberry32` PRNG), `inventory`, `events` (`TypedEventBus` + scheduler).
- [x] `persistence` (`checksum` FNV-1a 64-bit, `SaveEnvelope`, `createGameStorage` con DB independiente `inc_game_<slug>`, 3 backups rotativos, migraciones con `pre-migration-vN`, recuperación automática de corrupción, export/import validado y endurecimiento `withDb()` contra cierre prematuro bajo React `StrictMode`; `hubStorage` `inc_hub_meta_v1`; `bootPreferences`).
- [x] `achievements`, `stats`, `audio` (Web Audio API), `notifications`, `i18n/es`, `debug` dev-only.
- [x] Componentes compartidos accesibles en `src/shared/` (`Button`, `Panel`, `Badge`, `ProgressBar`, `ResourcePill`, `SkipLink`, `Modal`, `Tooltip`, `Tabs`, `GameThemeBoundary`, hooks con `useSyncExternalStore`).

### Fase 4 — Primer Videojuego (`01 — Infinite Foundry v1.0.0`) y GitHub Pages
- [x] Archivo Figma real `Game 01 — Infinite Foundry` (`BcNJddqg1fwdlEUJwzrCqZ`) con `00 · Forge Foundations`, `01 · Forge Components`, `02 · Foundry Desktop (1440)` y `03 · Foundry Mobile (390)` validados visualmente.
- [x] Implementación completa en `src/games/infinite-foundry/`: 18 entradas de recursos/meta, 27 módulos (6 etapas, Tierra y Órbita), árbol tecnológico DAG de 66 nodos en 4 ramas (3 grupos excluyentes), 3 filosofías de *Reforja*, 18 mejoras permanentes, 9 desafíos estructurales, 5 fases Helios, 48 logros, 12 plantillas de contratos, reglas `if/then` automatizadas y simulación offline acotada (`8 h`).
- [x] Integración lazy en `src/registry/catalog.ts` (`status: 'available'`, `version: '1.0.0'`); juegos `02`–`10` intactos en `planned`.
- [x] Validación técnica: `plantSolver.test.ts` (6), `isolation.test.ts` (1), `balance.sim.test.ts` (modelo analítico-estratégico: Optimizador `31.0 h`, Promedio `35.6 h`, Casual `49.4 h`, brecha media `≤15 min`), y `tests/e2e/infinite-foundry.spec.ts` en los 6 viewports.
- [x] Workflow `.github/workflows/deploy-pages.yml` habilitado en GitHub Pages (`build_type: workflow`, `https_enforced: true`) con `dist/404.html` y restauración SPA.

---

## 3. Tareas pendientes

### Autorización requerida para Fase 5
- **Elegir el segundo videojuego** (`02`–`10`) a desarrollar.
- **No se iniciará ningún otro videojuego sin autorización expresa.**

### Pendientes posteriores
- [ ] Playtest humano ≥30 h de `Infinite Foundry` (actualmente validado de forma analítica/estructural y por suites automatizadas).
- [ ] Fase 5: Expansión progresiva de los 9 títulos restantes (`02`–`10`), uno a la vez.
- [ ] Fase 6: Auditoría final integral de rendimiento, accesibilidad, migraciones de guardados antiguos y pulido de release.

---

## 4. Resumen de continuidad para futuras sesiones

1. Leer este archivo (`docs/PROGRESS.md`) primero.
2. El código base está verificado en verde (`pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && VITE_BASE_PATH=/Incrementales/ pnpm build && pnpm test:e2e`).
3. Archivos activos en Figma: HUB [`VyZDimmwE2Flgi1VpkCuOr`](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr) y Juego 01 [`BcNJddqg1fwdlEUJwzrCqZ`](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ).
4. App web pública: [`https://eduardo532.github.io/Incrementales/`](https://eduardo532.github.io/Incrementales/).
5. Al recibir autorización para el segundo juego, revisar su GDD en `docs/wiki/gdd/` y seguir `docs/wiki/16-Guia-para-Incorporar-Nuevos-Videojuegos.md` copiando `src/games/_template/`.
