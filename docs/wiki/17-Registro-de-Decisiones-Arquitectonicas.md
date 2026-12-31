# 17 — Registro de Decisiones Arquitectónicas (ADRs)

Todas las decisiones estructurales relevantes quedan registradas aquí para evitar re-análisis innecesarios en sesiones futuras.

> **Estado general de ADRs de Fase 0:** **`Propuestos`** (pendientes de ratificación por el propietario antes de ejecutar la Fase 1).

---

## ADR-001 — Stack base: React 19 + TypeScript 5.x + Vite 6 + `pnpm`
- **Estado:** Propuesto
- **Contexto:** Repositorio vacío (`greenfield`) que alojará un HUB editorial y 10 juegos web de larga duración con interfaces ricas y carga diferida.
- **Decisión:** Adoptar TypeScript estricto, React 19, Vite 6 y `pnpm` (preinstalado en `12.21.0`).
- **Consecuencias:** Tipado robusto en contratos y migraciones, HMR rápido, `React.lazy` nativo y ecosistema maduro de accesibilidad/testing. Requiere mantener actualizadas las configuraciones de React 19 y ESLint 9.

## ADR-002 — Monolito modular estricto vs. monorepo o 10 repositorios
- **Estado:** Propuesto
- **Contexto:** El principio rector exige un ecosistema compartido donde los juegos permanezcan independientes pero fáciles de mantener y evolucionar.
- **Decisión:** Un único repositorio estructurado en módulos (`app`, `core`, `shared`, `registry`, `hub`, `games/<slug>`) con fronteras impuestas por ESLint 9 (`no-restricted-imports`) y dynamic imports en `src/registry`.
- **Alternativas descartadas:** 10 repositorios separados (duplicación de Core y despliegue complejo); monorepo pnpm multi-paquete desde el día 1 (fricción excesiva antes de tener el primer juego).
- **Consecuencias:** Refactors atómicos simples y chunks aislados en build; migración futura a `pnpm workspaces` sigue siendo viable sin reescribir la lógica de los juegos.

## ADR-003 — Gestión de estado: Zustand v5 aislado por juego (stores vanilla)
- **Estado:** Propuesto
- **Contexto:** Los juegos incrementales y de simulación ejecutan actualizaciones frecuentes que degradarían React si vivieran en Context global o en un único store monolítico.
- **Decisión:** Cada videojuego instancia su propio store vanilla de Zustand (`createStore`) y lo destruye en `dispose()`. La UI se suscribe mediante selectores finos y snapshots con throttling (`100–250 ms`). El HUB tiene su propio store independiente.
- **Consecuencias:** Cero contaminación de estado entre juegos, simulación testeable sin DOM y rendimiento fluido en móviles.

## ADR-004 — Persistencia independiente con `IndexedDB` vía `idb`
- **Estado:** Propuesto
- **Contexto:** Los 10 juegos tienen campañas de 30–60+ horas; perder una partida por un bug en otro juego o por el límite de 5 MB de `localStorage` es inaceptable.
- **Decisión:** Usar `idb` (~1.2 KB) con una base de datos física separada por juego (`inc_game_<slug>`) y una global para el HUB (`inc_hub_meta_v1`), sobre `SaveEnvelope` con `checksum`, 3 backups rotativos, migraciones puras y exportación/importación validada. `localStorage` queda restringido a preferencias síncronas mínimas de arranque.
- **Consecuencias:** Aislamiento total, escrituras asíncronas no bloqueantes y recuperación ante corrupción. Exige pruebas rigurosas con `fake-indexeddb`.

## ADR-005 — Precisión numérica extrema con `break_eternity.js` encapsulado
- **Estado:** Propuesto
- **Contexto:** Los juegos incrementales (`Infinite Foundry`, `Void Corporation`, `Neural Network`, `Arcane Alchemist`) superan fácilmente `Number.MAX_SAFE_INTEGER` y `Number.MAX_VALUE` (`1.79e308`).
- **Decisión:** Encapsular `break_eternity.js` detrás de una interfaz interna `BigNum` en `src/core/math/` con formateadores (`Standard`, `Scientific`, `Engineering`) y serialización canónica string.
- **Consecuencias:** Ningún juego depende directamente de la API de terceros; el peso (~6–8 KB gz) solo se descarga en los juegos que importen `BigNum`, manteniendo ligero el HUB.

## ADR-006 — Tailwind CSS v4 (HUB) + CSS Custom Properties encapsuladas (`GameThemeBoundary`)
- **Estado:** Propuesto
- **Contexto:** Se exige que el HUB tenga identidad cohesiva sin parecer plantilla genérica y que cada uno de los 10 juegos tenga una identidad visual completamente diferenciada.
- **Decisión:** Usar Tailwind v4 con tokens `@theme` para el HUB y layout estructural, y aislar los estilos/paletas/fuentes de cada juego dentro de `[data-game-theme="<slug>"]` envuelto por `<GameThemeBoundary>`.
- **Consecuencias:** Cero runtime CSS-in-JS y cero colisión de estilos entre juegos; cada título puede adoptar incluso modo claro (ej. *Perfect Arrangement*) dentro del ecosistema.

## ADR-007 — Accesibilidad con Radix UI headless selectivo
- **Estado:** Propuesto
- **Contexto:** Modales, tooltips y pestañas hechos manualmente suelen romper focus trap, navegación por teclado y roles ARIA.
- **Decisión:** Incorporar únicamente los paquetes headless necesarios de Radix UI (`dialog`, `tooltip`, `tabs`) dentro de `src/shared/components/`, estilizados con tokens del HUB o del juego activo.
- **Consecuencias:** Accesibilidad WAI-ARIA real con bajo peso (~8–15 KB gz) y sin imponer una estética de librería de componentes.

## ADR-008 — Integración real y honesta de Figma MCP con respaldo documental
- **Estado:** Propuesto
- **Contexto:** El Prompt Maestro pide usar Figma AI sin fingir integraciones inexistentes y manteniendo un estándar visual elevado.
- **Decisión:** Aprovechar el acceso verificado a Figma MCP (`Full` seat) a partir de Fase 2 (en el equipo que elija el propietario) siguiendo el flujo de 10 pasos, y mantener siempre briefs, paletas hex y prompts completos en los GDDs locales como respaldo ante límites de cuota o sesiones sin Figma.
- **Consecuencias:** Trazabilidad honesta entre diseño e implementación y resistencia ante bloqueos externos.
