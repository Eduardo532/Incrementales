# 01 — Inicio y Visión del Proyecto

> Incluye el **Entregable #17 (Criterios generales de aceptación)** del Prompt Maestro.

---

## 1. Visión del ecosistema

**Incrementales — Game Vault** es una plataforma web que actúa como **HUB centralizado** para una colección progresiva de **10 videojuegos independientes** de los géneros incremental/idle, roguelite, organización y clasificación, logística, construcción y estrategia.

**Principio rector:** construir una **plataforma y un ecosistema de juegos**, no diez repositorios aislados ni una aplicación monolítica rígida. Cada título debe sentirse como una obra completa, original y diferenciada, aprovechando una infraestructura compartida para persistencia, precisión numérica, accesibilidad, audio, depuración y navegación.

---

## 2. Jerarquía de prioridades (Sección 18 del Prompt Maestro)

En toda decisión de diseño o ingeniería prevalece estrictamente este orden:

1. **Calidad de la experiencia de juego**
2. **Profundidad y duración real del contenido** (≥30 h activas por título)
3. **Originalidad de las mecánicas**
4. **Calidad visual y artística** (identidad propia, sin apariencia de plantilla genérica)
5. **Arquitectura y mantenibilidad** (contratos claros y aislamiento verificable)
6. **Rendimiento y optimización** (carga diferida y fluidez en móvil)
7. **Documentación** (Wiki, ADRs, GDDs y registro de progreso)
8. **Velocidad de desarrollo**

Nunca se sacrifica profundidad, identidad o mantenibilidad por avanzar más rápido. Tampoco se confunde tiempo de espera pasivo con entretenimiento activo ni cantidad de botones con profundidad sistémica.

---

## 3. Reglas de gobernanza del proyecto

- Los videojuegos **se desarrollan uno a la vez**, únicamente tras autorización expresa del propietario.
- Ningún juego planificado se muestra como jugable ni contiene botones simulados.
- El Core compartido es **opt-in**: ningún juego está obligado a adoptar sistemas que no necesita.
- La validación de diseño, balance y ≥30 h activas se exige antes de dar cualquier título por terminado.

---

## 4. Criterios generales de aceptación (Entregable #17)

Los siguientes criterios aplican a la plataforma y a cada entrega de fase o videojuego:

| # | Criterio | Cómo se verifica |
| :--- | :--- | :--- |
| **CA-01** | **Arquitectura modular y escalable** | Fronteras verificadas por ESLint 9 (`no-restricted-imports`) sin ciclos ni imports prohibidos entre `core`, `hub`, `shared` y `games/*`. |
| **CA-02** | **Código mantenible y tipado estricto** | `tsc --noEmit` en modo estricto (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) sin `any` injustificados ni errores. |
| **CA-03** | **Diseño visual profesional y original** | Revisión visual de captura en Desktop y móvil contra el brief en Figma; sin plantillas genéricas tipo dashboard administrativo. |
| **CA-04** | **Interfaz completamente responsive** | Pruebas Playwright sin overflow horizontal ni tap targets `<44×44 px` en `1440×900`, `1280×720`, `768×1024`, `360×800`, `390×844` y modo horizontal. |
| **CA-05** | **Navegación funcional** | Rutas `/`, `/game/:gameId`, `/stats`, `/settings` y retorno limpio al HUB (incluyendo botón atrás del navegador y recarga de página). |
| **CA-06** | **Sistemas compartidos reutilizables** | Módulos Core desacoplados de React con contratos TypeScript documentados y tests unitarios en verde. |
| **CA-07** | **Persistencia preparada para múltiples juegos** | Una base `IndexedDB` por juego (`inc_game_<slug>`) + `inc_hub_meta_v1`, sobre versionado con `checksum`, 3 backups rotativos e importación/exportación validada. |
| **CA-08** | **Independencia total de estados** | Pruebas de integración que comprueban que mutar, reiniciar o corromper el guardado del Juego A no altera al Juego B ni al HUB. |
| **CA-09** | **Documentación técnica actualizada** | `docs/PROGRESS.md`, ADRs, changelog y páginas de `docs/wiki/` coherentes con el código real y sin enlaces rotos. |
| **CA-10** | **Pruebas verificables** | `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build` y `pnpm test:e2e` ejecutados con reporte real antes de cerrar cualquier tarea. |
| **CA-11** | **Integración sencilla de nuevos títulos** | Registrar un nuevo juego solo requiere crear `src/games/<slug>/` y añadir una entrada tipada en `src/registry/catalog.ts`. |
| **CA-12** | **Ausencia de funcionalidades ficticias** | Cero botones sin acción, estadísticas inventadas o juegos `Planificado` que aparenten estar listos para jugar. |
| **CA-13** | **Identidad artística diferenciada por juego** | Cada juego define su propio `GameThemeBoundary`, paleta cromática, tipografía, iconografía y layout específico. |
| **CA-14** | **Planificación de contenido y progresión** | Cada título cuenta con GDD completo (16 secciones) antes de iniciar su implementación. |
| **CA-15** | **Mínimo de 30 horas reales de juego activo** | Tabla por etapas separando tiempo activo vs. pasivo, simulación de progresión y pruebas con perfiles Casual / Promedio / Optimizador. |
| **CA-16** | **Accesibilidad base WCAG AA** | Contraste ≥4.5:1 en texto normal, foco visible, navegación por teclado, etiquetas ARIA, alternativas al color y respeto a `prefers-reduced-motion`. |
