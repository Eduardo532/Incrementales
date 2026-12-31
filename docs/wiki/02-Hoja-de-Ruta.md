# 02 — Hoja de Ruta (Fases 0 a 6)

> **Entregable #5 (Hoja de ruta completa)** del Prompt Maestro.
> Conforme a la Sección 10, **no se establecen fechas arbitrarias**: cada fase utiliza tallas relativas de esfuerzo (`S`, `M`, `L`, `XL`) y rangos estimados de sesiones enfocadas de trabajo.

---

## Vista general del flujo

```mermaid
flowchart LR
    F0["Fase 0: Auditoría (Completa)"] --> F1["Fase 1: Infraestructura (Completa)"]
    F1 --> F2["Fase 2: HUB + Figma (Completa)"]
    F1 --> F3["Fase 3: Core Compartido (Completa)"]
    F2 --> F4["Fase 4: Infinite Foundry v1.0 (Completa)"]
    F3 --> F4
    F4 --> F5["Fase 5: Expansión progresiva (Por autorizar)"]
    F5 --> F6["Fase 6: Consolidación y Despliegue (Pages activo)"]
```

*(Nota: Fases 2 y 3 dependen ambas de Fase 1; pueden ejecutarse secuencialmente empezando por el HUB como marca la Sección 10, o intercalar `src/shared` con la UI del HUB.)*

---

## Fase 0 — Auditoría y Planificación

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | **Completada localmente** (pendiente de revisión/autorización) |
| **Prioridad** | Crítica (bloqueante) |
| **Estimación de esfuerzo** | **M** (1–2 sesiones) |
| **Dependencias** | Ninguna |
| **Objetivos** | Auditar el repositorio, definir arquitectura modular, stack, estrategia de persistencia, diseño conceptual del HUB, 20 páginas Wiki y los 10 GDDs preliminares con ≥30 h activas. |
| **Tareas** | Auditoría git/env/Wiki/Figma MCP; ADRs `001`–`008`; matriz de riesgos; estructura de carpetas; documentación de Core, persistencia, HUB, QA y optimización; 10 GDDs completos. |
| **Entregables** | `README.md`, `docs/PROGRESS.md`, `docs/audit/00-Auditoria-Repositorio.md`, `docs/wiki/*` (20 páginas + `Home` + `_Sidebar`), `docs/wiki/gdd/GDD-01..10.md`. |
| **Criterios de aceptación** | 35 documentos creados y verificados; 0 enlaces internos rotos; 0 código/dependencias creados prematuramente; honestidad verificada sobre Figma y Wiki remota. |
| **Riesgos** | Exceso de especulación sin validar con el propietario (mitigado pidiendo autorización explícita antes de Fase 1). |

---

## Fase 1 — Infraestructura

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | Pendiente (requiere autorización) |
| **Prioridad** | Crítica |
| **Estimación de esfuerzo** | **M** (2–3 sesiones) |
| **Dependencias** | Aprobación del stack y arquitectura de Fase 0 |
| **Objetivos** | Configurar el entorno TypeScript/React/Vite/pnpm con fronteras arquitectónicas automáticas, rutas, configuración global, registro de juegos y harness de pruebas. |
| **Tareas** | 1. Inicializar `package.json`, `pnpm-lock.yaml`, `tsconfig.json` estricto y `vite.config.ts` (code splitting y `basename` configurable).<br>2. Configurar ESLint 9 flat config con reglas `no-restricted-imports` y Prettier.<br>3. Crear esqueleto `src/app`, `src/core/contracts`, `src/registry`, `src/shared`, `src/hub` y `src/games/_template`.<br>4. Configurar React Router v7 (`/`, `/game/:gameId`, `/stats`, `/settings`) y lazy loading.<br>5. Instalar y validar `vitest`, `@testing-library/react`, `fake-indexeddb` y `@playwright/test`.<br>6. Configurar CI básico en GitHub Actions (`typecheck`, `lint`, `test`, `build`). |
| **Entregables** | Proyecto compilable vacío, contratos TypeScript compilados, reglas de aislamiento activas, CI en verde y plantilla `_template`. |
| **Criterios de aceptación** | `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` pasan; un import deliberadamente prohibido entre `games/a` y `games/b` falla en `lint`; CI documentada. |
| **Riesgos** | Conflictos de versiones entre React 19 / Tailwind v4 / ESLint 9 (mitigar fijando versiones estables en `pnpm-lock.yaml`). |

---

## Fase 2 — HUB Principal (`Incrementales — Game Vault`)

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | Pendiente |
| **Prioridad** | Alta |
| **Estimación de esfuerzo** | **L** (3–5 sesiones) |
| **Dependencias** | Fase 1 completada; elección de equipo Figma (si se usa MCP en esta fase) |
| **Objetivos** | Construir la biblioteca editorial de videojuegos, completamente responsive y accesible, lista para recibir títulos sin reescribir navegación. |
| **Tareas** | 1. Crear Design System y frames clave del HUB en Figma (tokens, tarjetas, hero, móvil) y exportar recursos.<br>2. Implementar tokens `@theme` Tailwind v4 y shell responsive (desktop/tablet/barra inferior móvil).<br>3. Poblar `src/registry/catalog.ts` con metadatos reales de los 10 títulos en estado `Planificado`.<br>4. Implementar las 14 funcionalidades de la Sección 4.1 (hero destacado, filtros por género, buscador, recientes, favoritos, novedades, progreso, estadísticas globales vacías elegantes, configuración global, retorno al HUB).<br>5. Implementar ficha/modal de proyecto `Planificado` (sin botones falsos) y `GameShellFrame`.<br>6. Ejecutar pruebas Playwright en 5 viewports + orientación horizontal + teclado/WCAG AA. |
| **Entregables** | HUB funcional y navegable conectado al registro modular, capturas verificadas en 5 viewports, componentes base `src/shared` iniciales. |
| **Criterios de aceptación** | Cumple los 14 puntos de la Sección 4.1, los 4 estados diferenciados, cero controles ficticios, bundle inicial `<180 KB` gzipped y contraste WCAG AA. |
| **Riesgos** | Deriva estética hacia "panel administrativo" (mitigado diseñando primero en Figma con dirección editorial de biblioteca de juegos). |

---

## Fase 3 — Core Compartido y Herramientas

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | Pendiente |
| **Prioridad** | Crítica |
| **Estimación de esfuerzo** | **XL** (5–8 sesiones) |
| **Dependencias** | Fase 1 completada (idealmente tras Fase 2) |
| **Objetivos** | Implementar, documentar y probar los subsistemas reutilizables opt-in antes de construir el primer juego. |
| **Tareas** | 1. `math/BigNum` (`break_eternity.js`, formateadores `Standard`/`Scientific`/`Engineering`).<br>2. `time` (loop fixed timestep con `dt` acotado, `visibilitychange`, cálculo offline acotado).<br>3. `persistence` (`idb`, `inc_hub_meta_v1`, factory `createGameStorage(slug)`, `checksum`, 3 backups rotativos, migraciones, export/import).<br>4. `resources` e `incremental` (tasas, límites, modificadores aditivos/multiplicativos, costos escalables geométricos y compra masiva exacta).<br>5. `events`, `progression`, `achievements`, `stats`, `notifications`.<br>6. `roguelite` (PRNG con semilla `mulberry32`, tablas de botín ponderadas) e `inventory` (slots, rarezas, filtros).<br>7. `audio` (Web Audio API con control de volumen/mute), `settings`, `i18n` base (`es` listo para ampliar) y `debug` (consola dev desmontable).<br>8. Completar componentes accesibles de `src/shared` (modales, tooltips, pestañas, barras, resource pills, árbol de mejoras genérico). |
| **Entregables** | Paquete interno `src/core` completo con suites Vitest y `fake-indexeddb`, `src/shared` documentado y panel de depuración en modo dev. |
| **Criterios de aceptación** | Cobertura ≥85% en `math`, `resources`, `incremental` y `persistence`; pruebas de migración y recuperación de corrupción pasando; 0 dependencias de React dentro de `src/core`. |
| **Riesgos** | Sobre-ingeniería de módulos aún no probados en un juego real (mitigar manteniendo APIs mínimas y refinándolas con el primer juego en Fase 4). |

---

## Fase 4 — Primer Videojuego (`01 — Infinite Foundry v1.0.0`)

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | **Completada** (playtest humano ≥30 h pendiente; validación analítica y E2E en verde; despliegue automático en GitHub Pages configurado) |
| **Prioridad** | Alta |
| **Estimación de esfuerzo** | **XL** (8–14 sesiones por juego, dada la profundidad real ≥30 h) |
| **Dependencias** | Fases 2 y 3 completadas + selección explícita de qué título construir (`Infinite Foundry`) |
| **Objetivos** | Validar de extremo a extremo la plataforma, el Core y el estándar de 30 h reales con el primer título completo (`Infinite Foundry`), además de habilitar publicación continua en GitHub Pages. |
| **Tareas** | Seguir estrictamente los 11 pasos de la Sección 14 ([`16-Guia-para-Incorporar-Nuevos-Videojuegos.md`](./16-Guia-para-Incorporar-Nuevos-Videojuegos.md)), incluyendo archivo Figma real (`BcNJddqg1fwdlEUJwzrCqZ`), implementación completa, endurecimiento `withDb()` de `IndexedDB`, workflow `deploy-pages.yml` con fallback SPA y suites Vitest/Playwright. |
| **Entregables** | `Infinite Foundry` en estado `Disponible · v1.0.0`, suite unitaria/E2E/aislamiento (9/9 archivos, 32/32 Vitest, 12/12 Playwright), validación analítica de duración (`Optimizador 31.0 h / Promedio 35.6 h / Casual 49.4 h`), GDD actualizado y Wiki sincronizada. |
| **Criterios de aceptación** | Cumple arquitectura aislada, funciona tras recarga y offline, mantiene ≥30 h activas justificadas analíticamente (pendiente playtest humano) y mantiene el HUB en `146.8 KB` JS gz (`bignum-vendor` e `infinite-foundry` diferidos). |
| **Riesgos** | Se detectó y corrigió la carrera de cierre `IndexedDB` bajo React `StrictMode` mediante `withDb()` y `inFlightSave`. |

---

## Fase 5 — Expansión Progresiva (Juegos 02 al 10)

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | Pendiente (un título a la vez, previa autorización) |
| **Prioridad** | Media-Alta |
| **Estimación de esfuerzo** | **XL × 9** (estimación variable según género; la reutilización del Core reducirá esfuerzo base en cada iteración) |
| **Dependencias** | Fase 4 completada y validada + autorización individual para cada nuevo juego |
| **Objetivos** | Incorporar los 9 títulos restantes de forma ordenada, extrayendo nuevas herramientas compartidas únicamente cuando 2 o más juegos las necesiten realmente. |
| **Tareas** | Repetir el ciclo de 11 pasos de la Sección 14 por juego; refactorizaciones incrementales de Core/Shared con pruebas de regresión sobre juegos previos; actualización continua de `PROGRESS.md` y Wiki. |
| **Entregables** | Catálogo progresivamente en estado `Disponible`; métricas reales de reutilización y rendimiento. |
| **Criterios de aceptación** | Cada incorporación nueva deja en verde las pruebas de regresión y aislamiento de todos los títulos previamente disponibles. |
| **Riesgos** | Fatiga de contexto o deriva de calidad hacia los últimos títulos (mitigar manteniendo el ritmo de 1 juego a la vez y auditorías de duración). |

---

## Fase 6 — Consolidación y Despliegue

| Atributo | Detalle |
| :--- | :--- |
| **Estado** | Pendiente |
| **Prioridad** | Alta |
| **Estimación de esfuerzo** | **L** (3–5 sesiones) |
| **Dependencias** | Colección de títulos en estado objetivo para release público |
| **Objetivos** | Auditar calidad, seguridad, rendimiento, accesibilidad, SEO/PWA opcional y preparar el despliegue productivo reproducible. |
| **Tareas** | Auditoría integral de bundle/memoria/FPS en móvil; pruebas de regresión completas y migración de guardados antiguos; revisión de accesibilidad WCAG AA; validación de rutas estáticas/fallback SPA; limpieza de assets huérfanos; documentación final y guía de release. |
| **Entregables** | Build de producción verificado, informe de QA/rendimiento/accesibilidad, Wiki consolidada y despliegue aprobado. |
| **Criterios de aceptación** | Cero defectos críticos/altos abiertos, presupuestos de rendimiento cumplidos en todos los módulos y recuperación de partidas probada entre versiones. |
| **Riesgos** | Problemas de compatibilidad en Safari iOS / cuotas `IndexedDB` (mitigar con pruebas reales y manejo de errores de cuota). |
