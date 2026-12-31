# 18 — Historial de Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

---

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
