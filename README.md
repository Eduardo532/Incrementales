# Incrementales — Game Vault

Plataforma web modular de videojuegos incrementales, roguelite, organización, logística, construcción y estrategia, diseñada como un **ecosistema unificado** donde cada título conserva identidad artística, estado, persistencia y progresión independientes sobre una infraestructura tecnológica compartida.

> **Estado actual:** **Fases 0, 1, 2, 3 y 4 completadas** (Infraestructura, HUB `Game Vault`, Core Compartido, **Juego 01 `Infinite Foundry` v1.0.0** y despliegue automático en **GitHub Pages**).
> **Web en vivo:** [https://eduardo532.github.io/Incrementales/](https://eduardo532.github.io/Incrementales/) · **Videojuegos implementados:** `1` de `10` (`02`–`10` permanecen en estado `Planificado`).

## Documentación principal

Toda la documentación técnica, funcional y de diseño vive fuera de este README, organizada y lista para sincronizarse con la GitHub Wiki:

- **[Portada de la Wiki (`docs/wiki/Home.md`)](./docs/wiki/Home.md)** — Índice maestro de las 20 páginas y los 10 documentos de diseño (GDD).
- **[Auditoría del Repositorio y Riesgos (`docs/audit/00-Auditoria-Repositorio.md`)](./docs/audit/00-Auditoria-Repositorio.md)** — Hallazgos reales del repositorio, entorno, Figma MCP, GitHub Wiki y matriz de riesgos.
- **[Estado y Progreso (`docs/PROGRESS.md`)](./docs/PROGRESS.md)** — Fase actual, tareas completadas, autorizaciones pendientes y resumen de continuidad.
- **[Hoja de Ruta (`docs/wiki/02-Hoja-de-Ruta.md`)](./docs/wiki/02-Hoja-de-Ruta.md)** — Fases 0 a 6 con objetivos, dependencias, riesgos y estimaciones de esfuerzo.
- **[Arquitectura General (`docs/wiki/03-Arquitectura-General.md`)](./docs/wiki/03-Arquitectura-General.md)** — Monolito modular estricto, contratos de integración y aislamiento entre juegos.
- **[Planificación de Duración ≥30h (`docs/wiki/19-Planificacion-de-Duracion-30h.md`)](./docs/wiki/19-Planificacion-de-Duracion-30h.md)** — Marco metodológico y desglose activo vs. pasivo por videojuego.

## Catálogo inicial (`1` disponible · `9` planificados)

| # | Videojuego | Estado | Género | Horas activas mín. | GDD |
| :--- | :--- | :---: | :--- | :---: | :--- |
| 01 | **Infinite Foundry** | `Disponible · v1.0.0` | Incremental / Automatización / Gestión | 36 h | [GDD-01](./docs/wiki/gdd/GDD-01-Infinite-Foundry.md) |
| 02 | **Void Corporation** | `Planificado` | Incremental / Gestión Empresarial / Estrategia | 35 h | [GDD-02](./docs/wiki/gdd/GDD-02-Void-Corporation.md) |
| 03 | **Dungeon Rebirth** | `Planificado` | Roguelite / Incremental / Exploración | 38 h | [GDD-03](./docs/wiki/gdd/GDD-03-Dungeon-Rebirth.md) |
| 04 | **The Last Expedition** | `Planificado` | Roguelite / Supervivencia / Estrategia | 36 h | [GDD-04](./docs/wiki/gdd/GDD-04-The-Last-Expedition.md) |
| 05 | **Perfect Arrangement** | `Planificado` | Organización / Puzzle / Clasificación | 34 h | [GDD-05](./docs/wiki/gdd/GDD-05-Perfect-Arrangement.md) |
| 06 | **Warehouse Architect** | `Planificado` | Organización / Estrategia / Gestión Logística | 36 h | [GDD-06](./docs/wiki/gdd/GDD-06-Warehouse-Architect.md) |
| 07 | **Kingdoms of Ash** | `Planificado` | Estrategia / Construcción / Gestión | 40 h | [GDD-07](./docs/wiki/gdd/GDD-07-Kingdoms-of-Ash.md) |
| 08 | **Neural Network** | `Planificado` | Incremental / Estrategia / Ciencia Ficción | 35 h | [GDD-08](./docs/wiki/gdd/GDD-08-Neural-Network.md) |
| 09 | **Arcane Alchemist** | `Planificado` | Incremental / Crafting / Gestión | 36 h | [GDD-09](./docs/wiki/gdd/GDD-09-Arcane-Alchemist.md) |
| 10 | **Chronos Protocol** | `Planificado` | Estrategia / Roguelite / Gestión Temporal | 38 h | [GDD-10](./docs/wiki/gdd/GDD-10-Chronos-Protocol.md) |

## Estado de integraciones externas

- **GitHub Pages (CI/CD):** Despliegue automático desde `main` con `.github/workflows/deploy-pages.yml` y fallback SPA en [https://eduardo532.github.io/Incrementales/](https://eduardo532.github.io/Incrementales/).
- **GitHub Wiki remota:** Publicada y sincronizada en [Incrementales Wiki](https://github.com/Eduardo532/Incrementales/wiki) desde `docs/wiki/`.
- **Figma (`EDUARDO IGNACIO GOMEZ HAZELDINE's team`):**
  - HUB: [Incrementales — Design System & HUB](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr)
  - Juego 01: [Game 01 — Infinite Foundry](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ)

## Próximo paso

Consultar [`docs/PROGRESS.md`](./docs/PROGRESS.md) y elegir qué **segundo videojuego** (`02`–`10`) autorizar para iniciar la **Fase 5**.
