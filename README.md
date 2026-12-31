# Incrementales — Game Vault

Plataforma web modular de videojuegos incrementales, roguelite, organización, logística, construcción y estrategia, diseñada como un **ecosistema unificado** donde cada título conserva identidad artística, estado, persistencia y progresión independientes sobre una infraestructura tecnológica compartida.

> **Estado actual:** **Fase 0 — Auditoría, Planificación y Arquitectura (completada localmente).**
> Aún no existe código de aplicación, `package.json` ni videojuegos implementados. El inicio de la Fase 1 (Infraestructura) y la implementación de cada título requieren autorización expresa del propietario.

## Documentación principal

Toda la documentación técnica, funcional y de diseño vive fuera de este README, organizada y lista para sincronizarse con la GitHub Wiki:

- **[Portada de la Wiki (`docs/wiki/Home.md`)](./docs/wiki/Home.md)** — Índice maestro de las 20 páginas y los 10 documentos de diseño (GDD).
- **[Auditoría del Repositorio y Riesgos (`docs/audit/00-Auditoria-Repositorio.md`)](./docs/audit/00-Auditoria-Repositorio.md)** — Hallazgos reales del repositorio, entorno, Figma MCP, GitHub Wiki y matriz de riesgos.
- **[Estado y Progreso (`docs/PROGRESS.md`)](./docs/PROGRESS.md)** — Fase actual, tareas completadas, autorizaciones pendientes y resumen de continuidad.
- **[Hoja de Ruta (`docs/wiki/02-Hoja-de-Ruta.md`)](./docs/wiki/02-Hoja-de-Ruta.md)** — Fases 0 a 6 con objetivos, dependencias, riesgos y estimaciones de esfuerzo.
- **[Arquitectura General (`docs/wiki/03-Arquitectura-General.md`)](./docs/wiki/03-Arquitectura-General.md)** — Monolito modular estricto, contratos de integración y aislamiento entre juegos.
- **[Planificación de Duración ≥30h (`docs/wiki/19-Planificacion-de-Duracion-30h.md`)](./docs/wiki/19-Planificacion-de-Duracion-30h.md)** — Marco metodológico y desglose activo vs. pasivo por videojuego.

## Catálogo inicial (todos en estado `Planificado`)

| # | Videojuego | Género | Horas activas mín. | GDD |
| :--- | :--- | :--- | :---: | :--- |
| 01 | **Infinite Foundry** | Incremental / Automatización / Gestión | 36 h | [GDD-01](./docs/wiki/gdd/GDD-01-Infinite-Foundry.md) |
| 02 | **Void Corporation** | Incremental / Gestión Empresarial / Estrategia | 35 h | [GDD-02](./docs/wiki/gdd/GDD-02-Void-Corporation.md) |
| 03 | **Dungeon Rebirth** | Roguelite / Incremental / Exploración | 38 h | [GDD-03](./docs/wiki/gdd/GDD-03-Dungeon-Rebirth.md) |
| 04 | **The Last Expedition** | Roguelite / Supervivencia / Estrategia | 36 h | [GDD-04](./docs/wiki/gdd/GDD-04-The-Last-Expedition.md) |
| 05 | **Perfect Arrangement** | Organización / Puzzle / Clasificación | 34 h | [GDD-05](./docs/wiki/gdd/GDD-05-Perfect-Arrangement.md) |
| 06 | **Warehouse Architect** | Organización / Estrategia / Gestión Logística | 36 h | [GDD-06](./docs/wiki/gdd/GDD-06-Warehouse-Architect.md) |
| 07 | **Kingdoms of Ash** | Estrategia / Construcción / Gestión | 40 h | [GDD-07](./docs/wiki/gdd/GDD-07-Kingdoms-of-Ash.md) |
| 08 | **Neural Network** | Incremental / Estrategia / Ciencia Ficción | 35 h | [GDD-08](./docs/wiki/gdd/GDD-08-Neural-Network.md) |
| 09 | **Arcane Alchemist** | Incremental / Crafting / Gestión | 36 h | [GDD-09](./docs/wiki/gdd/GDD-09-Arcane-Alchemist.md) |
| 10 | **Chronos Protocol** | Estrategia / Roguelite / Gestión Temporal | 38 h | [GDD-10](./docs/wiki/gdd/GDD-10-Chronos-Protocol.md) |

## Estado de integraciones externas

- **GitHub Wiki remota (`Incrementales.wiki.git`):** Habilitada, pero **aún no actualizada**. Contiene solo el commit inicial por defecto (`0fbf9cc`). Las 20 páginas y 10 GDDs están preparados localmente en `docs/wiki/` a la espera de autorización para publicar.
- **Figma MCP:** Conexión autenticada y verificada (`Eduardo Gomez`, planes con asiento `Full`, `code_layers_enabled: true`). **Aún no se han creado archivos ni exportado assets en Figma.**

## Próximo paso

Revisar los entregables de Fase 0 en [`docs/PROGRESS.md`](./docs/PROGRESS.md) y confirmar la autorización para: (1) aprobar el stack tecnológico propuesto, (2) realizar el commit inicial de Fase 0 y sincronizar la Wiki remota, y (3) comenzar la **Fase 1 — Infraestructura**.
