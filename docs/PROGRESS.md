# Estado y Progreso del Proyecto — Incrementales

Documento vivo para seguimiento operativo y continuidad entre sesiones (ver Secciones 11.3 y 14.1 del Prompt Maestro).

---

## 1. Resumen ejecutivo de estado

| Campo | Valor actual |
| :--- | :--- |
| **Fase actual** | **Fases 0, 1, 2 y 3 completadas** — listo para iniciar **Fase 4** previa autorización |
| **Videojuegos implementados** | **0 de 10** (todos en estado `Planificado` hasta elección del propietario) |
| **Stack y dependencias** | Instalados y aprobados (`pnpm@12.21.0`, React 19.3.1, TypeScript 5.9.3, Vite 6.4.6, Tailwind v4.3.5, React Router 7.18.8, Zustand 5.1.1, `idb` 8.0.4, `break_eternity.js` 2.2.2, Radix UI, Vitest 3.2.7, Playwright 1.66.1, ESLint 9.39.5) |
| **GitHub Wiki remota** | **Publicada y sincronizada** en `https://github.com/Eduardo532/Incrementales/wiki` |
| **Figma (`EDUARDO IGNACIO GOMEZ HAZELDINE's team`)** | **Creado y validado visualmente:** [`Incrementales — Design System & HUB`](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr) (`fileKey: VyZDimmwE2Flgi1VpkCuOr`) |
| **Bundle inicial del HUB** | **`146.1 KB` JS gzipped** · `6.5 KB` CSS gzipped · `break_eternity.js` excluido del HUB |
| **Calidad verificada** | `typecheck` OK · `lint` OK (fronteras ESLint) · `format:check` OK · `test` **23/23** (6 suites) · `test:e2e` **6/6 viewports** · `build` OK |

---

## 2. Tareas completadas

### Fase 0 — Auditoría y Planificación
- [x] Auditoría del repositorio, Wiki, toolchain y Figma MCP ([`00-Auditoria-Repositorio.md`](./audit/00-Auditoria-Repositorio.md)).
- [x] 20 páginas Wiki + `Home.md` + `_Sidebar.md` + 10 GDDs completos (≥34–40 h activas c/u).
- [x] Commit inicial en `main` (`19cce7e`) y publicación en GitHub Wiki (`70950e9`).

### Fase 1 — Infraestructura
- [x] `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` (`allowBuilds: esbuild`), `tsconfig.json` estricto, `vite.config.ts` con `manualChunks` y `base` configurable.
- [x] `eslint.config.js` (ESLint 9 flat config con reglas `no-restricted-imports` entre capas) y `.prettierrc` / `.prettierignore`.
- [x] `vitest.config.ts`, `src/test/setup.ts` (`fake-indexeddb/auto`), `playwright.config.ts` (6 viewports) y `.github/workflows/ci.yml`.
- [x] Plantilla aislada `src/games/_template/` (`manifest.ts`, `theme.css`, `index.tsx`).

### Fase 2 — Design System en Figma y HUB Principal (`Incrementales — Game Vault`)
- [x] Archivo Figma real creado en `EDUARDO IGNACIO GOMEZ HAZELDINE's team` (`VyZDimmwE2Flgi1VpkCuOr`):
  - `00 · Foundations` (colecciones `Primitives`, `Hub Semantic`, `Spacing & Radii`, aliases, scopes explícitos, `codeSyntax` WEB `var(--hub-*)`, estilos de texto `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
  - `01 · Shared Components` (`Button`, `StatusBadge`, `GenreChip`, `GameCard`).
  - `02 · HUB Desktop (1440)` y `03 · HUB Mobile (390)` validados visualmente con screenshots post-corrección.
- [x] `src/registry/catalog.ts` con los 10 títulos en estado `planned` y `src/hub/assets/covers/GameCoverArt.tsx` (10 portadas SVG 16:10 a medida).
- [x] Las 14 funcionalidades de la Sección 4.1 (`HeroSpotlight` con selector e iluminación ambiental, recientes condicionales, filtros por género/estado/favoritos, buscador con `/`, fichas honestas sin botón "Jugar" falso, novedades, `/stats` honesto, `/settings` completo con Web Audio API y exportación, `GameShellFrame` con `flushSave()`/`dispose()`).
- [x] Validación Playwright en `1440×900`, `1280×720`, `768×1024`, `360×800`, `390×844` y `844×390` (0 overflow, 0 errores, persistencia tras recarga).

### Fase 3 — Core Compartido y `src/shared/`
- [x] `contracts`, `math` (`formatters` ligero + `BigNum` aislado sobre `break_eternity.js`), `time` (`gameLoop` fixed timestep + `offline`), `resources` (`ResourceLedger`), `incremental` (curvas `O(1)` y prestigio), `progression` (`TechTree` DAG), `roguelite` (`mulberry32` PRNG), `inventory`, `events` (`TypedEventBus` + scheduler).
- [x] `persistence` (`checksum` FNV-1a 64-bit, `SaveEnvelope`, `createGameStorage` con DB independiente `inc_game_<slug>`, 3 backups rotativos, migraciones con `pre-migration-vN`, recuperación automática de corrupción, export/import validado; `hubStorage` `inc_hub_meta_v1`; `bootPreferences`).
- [x] `achievements`, `stats`, `audio` (Web Audio API), `notifications`, `i18n/es`, `debug` dev-only.
- [x] Componentes compartidos accesibles en `src/shared/` (`Button`, `Panel`, `Badge`, `ProgressBar`, `ResourcePill`, `SkipLink`, `Modal`, `Tooltip`, `Tabs`, `GameThemeBoundary`, hooks con `useSyncExternalStore`).
- [x] Pruebas unitarias, de aislamiento/migraciones/corrupción, de fronteras estáticas y de integración HUB (23/23).

---

## 3. Tareas pendientes

### Autorización requerida para Fase 4
- **Elegir el primer videojuego** a desarrollar (sugerencia opcional: *01 — Infinite Foundry* para validar el stack incremental + `BigNum`, o *05 — Perfect Arrangement* para validar puzzles espaciales táctiles; la decisión es del propietario).
- **No se iniciará ningún videojuego sin autorización expresa.**

### Fases 4–6
- [ ] Fase 4: Primer videojuego completo (11 pasos de `16-Guia-para-Incorporar-Nuevos-Videojuegos.md` + validación ≥30 h activas).
- [ ] Fase 5: Expansión progresiva de los 9 títulos restantes, uno a la vez.
- [ ] Fase 6: Auditoría final, rendimiento, accesibilidad y despliegue productivo.

---

## 4. Resumen de continuidad para futuras sesiones

1. Leer este archivo (`docs/PROGRESS.md`) primero.
2. El código base está verificado en verde (`pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build && pnpm test:e2e`).
3. Archivo de diseño activo en Figma: `VyZDimmwE2Flgi1VpkCuOr` ([abrir en Figma](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr)).
4. Al recibir autorización para el primer juego, revisar su GDD en `docs/wiki/gdd/` y seguir `docs/wiki/16-Guia-para-Incorporar-Nuevos-Videojuegos.md` copiando `src/games/_template/`.
