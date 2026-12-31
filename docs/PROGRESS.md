# Estado y Progreso del Proyecto — Incrementales

Documento vivo para seguimiento operativo y continuidad entre sesiones (ver Secciones 11.3 y 14.1 del Prompt Maestro).

---

## 1. Resumen ejecutivo de estado

| Campo | Valor actual |
| :--- | :--- |
| **Fase actual** | Fase 0 — Auditoría, Planificación y Arquitectura |
| **Estado de Fase 0** | **Completada localmente** (lista para revisión y aprobación del propietario) |
| **Código de aplicación** | No iniciado (intencionalmente, según Secciones 14 y 17) |
| **Dependencias / `package.json`** | Ninguno creado ni instalado |
| **Videojuegos implementados** | 0 de 10 (todos en estado `Planificado`) |
| **Commits / Push realizados** | Ninguno (`main` aún sin commits locales ni remotos) |
| **GitHub Wiki remota** | **NO actualizada** — contiene solo `Home.md` por defecto (`0fbf9cc`). Contenido preparado localmente en `docs/wiki/` |
| **Figma (archivos / assets)** | **NO creados** — acceso MCP verificado (`whoami`), pendiente elección de equipo y autorización |

---

## 2. Tareas completadas (Fase 0)

- [x] Auditoría completa del repositorio `Eduardo532/Incrementales`, estado Git, GitHub Wiki, toolchain del entorno y conexión Figma MCP ([`docs/audit/00-Auditoria-Repositorio.md`](./audit/00-Auditoria-Repositorio.md)).
- [x] Definición de arquitectura modular estricta, reglas de aislamiento y contratos TypeScript de referencia ([`docs/wiki/03-Arquitectura-General.md`](./wiki/03-Arquitectura-General.md)).
- [x] Definición de estructura de carpetas planificada ([`docs/wiki/04-Estructura-del-Repositorio.md`](./wiki/04-Estructura-del-Repositorio.md)).
- [x] Evaluación y selección justificada del stack tecnológico propuesto ([`docs/wiki/05-Tecnologias-y-Dependencias.md`](./wiki/05-Tecnologias-y-Dependencias.md)).
- [x] Hoja de ruta completa para Fases 0–6 sin fechas arbitrarias ([`docs/wiki/02-Hoja-de-Ruta.md`](./wiki/02-Hoja-de-Ruta.md)).
- [x] Plan de optimización de recursos y tokens de IA ([`docs/wiki/14-Optimizacion-y-Rendimiento.md`](./wiki/14-Optimizacion-y-Rendimiento.md)).
- [x] Catálogo inicial de 10 videojuegos con identidad diferenciada ([`docs/wiki/10-Catalogo-de-Videojuegos.md`](./wiki/10-Catalogo-de-Videojuegos.md)).
- [x] 10 Documentos de Diseño preliminares (GDDs completos con las 16 secciones exigidas y tabla de duración por etapas ≥34h activas cada uno) en `docs/wiki/gdd/`.
- [x] Diseño conceptual y UX del HUB (`Incrementales — Game Vault`) y estrategia responsive mobile-first ([`docs/wiki/09-HUB-y-Navegacion.md`](./wiki/09-HUB-y-Navegacion.md)).
- [x] Plan de identidad visual y flujo real con Figma AI / Figma MCP ([`docs/wiki/12-Sistema-de-Assets-y-Diseno-Visual.md`](./wiki/12-Sistema-de-Assets-y-Diseno-Visual.md)).
- [x] Inventario de sistemas compartidos del Core y matriz de adopción opt-in ([`docs/wiki/07-Core-y-Sistemas-Compartidos.md`](./wiki/07-Core-y-Sistemas-Compartidos.md)).
- [x] Estrategia de persistencia independiente con `IndexedDB` (`idb`), backups rotativos y migraciones ([`docs/wiki/08-Sistema-de-Persistencia.md`](./wiki/08-Sistema-de-Persistencia.md)).
- [x] Estrategia de pruebas y control de calidad ([`docs/wiki/13-Pruebas-y-Control-de-Calidad.md`](./wiki/13-Pruebas-y-Control-de-Calidad.md)).
- [x] Estructura completa de 20 páginas para GitHub Wiki + `Home.md` + `_Sidebar.md`.
- [x] Planificación consolidada de duración mínima de 30 horas reales y marco de balance ([`docs/wiki/19-Planificacion-de-Duracion-30h.md`](./wiki/19-Planificacion-de-Duracion-30h.md), [`docs/wiki/20-Balance-y-Progresion.md`](./wiki/20-Balance-y-Progresion.md)).
- [x] Registro de Decisiones Arquitectónicas (`ADR-001` a `ADR-008`) ([`docs/wiki/17-Registro-de-Decisiones-Arquitectonicas.md`](./wiki/17-Registro-de-Decisiones-Arquitectonicas.md)).
- [x] Identificación de riesgos técnicos y de diseño ([`docs/audit/00-Auditoria-Repositorio.md`](./audit/00-Auditoria-Repositorio.md)).
- [x] Criterios generales de aceptación verificables ([`docs/wiki/01-Inicio-y-Vision.md`](./wiki/01-Inicio-y-Vision.md)).

---

## 3. Tareas pendientes (por fase)

### Autorizaciones requeridas antes de avanzar
1. **Stack y dependencias:** Aprobar el stack propuesto en [`05-Tecnologias-y-Dependencias.md`](./wiki/05-Tecnologias-y-Dependencias.md) (`pnpm`, TypeScript 5.x, React 19, Vite 6, React Router v7, Tailwind CSS v4, Radix UI headless selectivo, Zustand v5, `break_eternity.js`, `idb`, Vitest, Playwright, ESLint 9, Prettier).
2. **Arquitectura y carpetas:** Confirmar el monolito modular estricto (`src/app`, `core`, `shared`, `registry`, `hub`, `games`, `assets`).
3. **Git y Wiki remota:** Autorizar el commit inicial de Fase 0 en `main` y la publicación de `docs/wiki/` en `https://github.com/Eduardo532/Incrementales.wiki.git` (convirtiendo enlaces relativos cuando corresponda al formato de GitHub Wiki).
4. **Figma:** Indicar el equipo donde crear el archivo del Design System y HUB para Fase 2 (`EDUARDO IGNACIO GOMEZ HAZELDINE's team`, `progra avanzada`, `UX2026` o `UX2026_2`).

### Fase 1 — Infraestructura (pendiente)
- [ ] Inicializar `package.json`, `pnpm-lock.yaml`, `tsconfig.json` estricto y `vite.config.ts`.
- [ ] Configurar ESLint 9 flat config con reglas de fronteras entre módulos y Prettier.
- [ ] Crear esqueletos de `src/app`, `src/core/contracts`, `src/registry`, `src/hub`, `src/shared` y `src/games/_template`.
- [ ] Configurar React Router v7, sistema de configuración global e infraestructura Vitest/Playwright.

### Fase 2 — HUB (pendiente)
- [ ] Crear Design System y prototipos de alta fidelidad del HUB en Figma (si se autoriza).
- [ ] Implementar identidad visual "Incrementales — Game Vault", catálogo de los 10 títulos en estado `Planificado`, filtros, buscador, destacados, recientes, favoritos, novedades, estadísticas vacías elegantes, ficha de proyecto planificado y configuración global.
- [ ] Verificar responsividad en los 5 viewports objetivo y accesibilidad WCAG AA.

### Fase 3 — Core compartido (pendiente)
- [ ] Implementar módulos Core (`time`, `math`, `resources`, `incremental`, `progression`, `roguelite`, `inventory`, `events`, `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`).
- [ ] Implementar componentes accesibles en `src/shared`.
- [ ] Cubrir con pruebas unitarias, de persistencia (`fake-indexeddb`) y herramientas de depuración.

### Fases 4–6 — Videojuegos, expansión y consolidación (pendientes)
- [ ] Esperar selección expresa del primer videojuego autorizado (Fase 4). No iniciar ningún título sin autorización.

---

## 4. Decisiones clave tomadas (resumen)

Ver detalle completo en [`docs/wiki/17-Registro-de-Decisiones-Arquitectonicas.md`](./wiki/17-Registro-de-Decisiones-Arquitectonicas.md):
- `ADR-001`: Stack web moderno basado en React 19 + TypeScript 5.x + Vite 6 + `pnpm`.
- `ADR-002`: Monolito modular estricto con carga diferida por juego y fronteras ESLint.
- `ADR-003`: Stores Zustand v5 aislados por juego y modo vanilla para loops de simulación.
- `ADR-004`: Persistencia `IndexedDB` vía `idb` con una base de datos independiente por juego (`inc_game_<slug>`).
- `ADR-005`: `break_eternity.js` encapsulado tras el adaptador `BigNum` en `src/core/math/`.
- `ADR-006`: Tailwind CSS v4 para el HUB + CSS Custom Properties encapsuladas vía `GameThemeBoundary`.
- `ADR-007`: Radix UI headless selectivo (`dialog`, `tooltip`, `tabs`) para accesibilidad real.
- `ADR-008`: Flujo Figma MCP real y documentado con verificación honesta y respaldo mediante specs.

---

## 5. Problemas o bloqueos detectados

- **Sin bloqueos técnicos.** El repositorio está limpio y el entorno cuenta con todas las herramientas necesarias (`node`, `pnpm`, `git`, `gh`, `google-chrome`, `playwright`, Figma MCP).
- **Nota sobre Figma `team`:** El usuario tiene 6 planes listados en Figma MCP (4 con asiento `Full` y 2 con asiento `View`). No se creará ningún archivo hasta que el propietario elija el equipo destino.
- **Nota sobre enlaces GitHub Wiki:** Los archivos locales en `docs/wiki/` usan enlaces relativos `.md` para que funcionen localmente y en GitHub Web. Al publicar en `Incrementales.wiki.git`, se deberá verificar la convención de rutas (sin subcarpetas problemáticas o aplanando GDDs si la navegación Wiki así lo requiere).

---

## 6. Resumen de continuidad para futuras sesiones

Al retomar este proyecto en una nueva sesión:
1. Leer **este archivo** (`docs/PROGRESS.md`) primero para no repetir la auditoría de Fase 0.
2. Verificar con `git status` si ya se realizó el commit inicial o cambios posteriores.
3. Si el usuario aprueba la Fase 1, consultar [`02-Hoja-de-Ruta.md`](./wiki/02-Hoja-de-Ruta.md), [`04-Estructura-del-Repositorio.md`](./wiki/04-Estructura-del-Repositorio.md) y [`05-Tecnologias-y-Dependencias.md`](./wiki/05-Tecnologias-y-Dependencias.md).
4. Recordar la regla de contención: **no implementar ningún videojuego sin autorización expresa**.
