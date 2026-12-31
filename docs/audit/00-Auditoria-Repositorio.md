# Auditoría del Repositorio y Análisis de Riesgos (Fase 0)

> Este documento cubre los **Entregables #1 (Auditoría del repositorio existente)** y **#15 (Identificación de riesgos técnicos y de diseño)** del Prompt Maestro.
> Todos los datos de este informe fueron verificados directamente en el entorno el **31 de diciembre de 2026 (UTC)**.

---

## 1. Estado del repositorio GitHub y local

| Aspecto | Hallazgo verificado | Implicación |
| :--- | :--- | :--- |
| **Repositorio** | `Eduardo532/Incrementales` (`https://github.com/Eduardo532/Incrementales`) | Repositorio público y accesible vía HTTPS |
| **Visibilidad** | `PUBLIC` | Toda documentación y código subidos serán visibles públicamente; evitar secretos o tokens |
| **Rama por defecto** | `main` (`No commits yet`, `defaultBranchRef.name: ""`) | Repositorio virgen (greenfield); no hay código previo que migrar ni sobrescribir |
| **Remoto `origin`** | `https://github.com/Eduardo532/Incrementales.git` (fetch/push) | Configurado correctamente; `branch.main.remote=origin` |
| **Ramas e issues remotos** | `[]` (ninguna rama publicada, ningún issue abierto) | Base limpia para definir convenciones de ramas e issues desde el inicio |
| **Archivos locales previos** | Únicamente `.git/` | No existen archivos obsoletos, configuraciones previas ni código heredado que justifique eliminación |
| **Dependencias instaladas** | Ninguna (no existe `package.json`, `node_modules` ni lockfiles) | Libertad total para seleccionar el stack óptimo y justificado |

---

## 2. Estado de la GitHub Wiki

| Aspecto | Hallazgo verificado |
| :--- | :--- |
| **Habilitada (`hasWikiEnabled`)** | `true` |
| **URL Git de la Wiki** | `https://github.com/Eduardo532/Incrementales.wiki.git` |
| **Rama / Commit actual** | Rama `master`, commit `0fbf9cc8d317599b2ab3c0461cee0b6dacd577e1` |
| **Contenido actual** | Un único archivo `Home.md` con el texto: `"Welcome to the Incrementales wiki!"` |
| **Estado de sincronización** | **NO modificada durante Fase 0.** La documentación completa se prepara en `docs/wiki/` para revisión y publicación tras autorización. |

---

## 3. Entorno de desarrollo y toolchain verificado

| Herramienta | Versión / Ruta verificada | Observación |
| :--- | :--- | :--- |
| **Sistema operativo** | Ubuntu 24.04 Linux (contenedor remoto) | Compatible con todo el stack moderno web |
| **Node.js** | `v22.23.5` | LTS reciente; óptimo para Vite 6, Vitest y ESLint 9 |
| **npm** | `12.2.2` | Disponible |
| **pnpm** | `12.21.0` | Disponible y recomendado como gestor oficial del proyecto |
| **Git / GitHub CLI (`gh`)** | `gh` autenticado como `Eduardo532` (protocolo HTTPS) | Listo para commits, PRs y sincronización Wiki cuando se autorice |
| **Google Chrome** | `/usr/bin/google-chrome` | Disponible para pruebas E2E y verificación visual |
| **Playwright** | `/opt/pyenv/shims/playwright` (presente en entorno Python) | Para el proyecto Node se instalará `@playwright/test` en Fase 1 |

---

## 4. Verificación real de Figma MCP

De acuerdo con la Sección 8.4 del Prompt Maestro, se verificó el acceso real mediante `whoami` de Figma MCP (sin crear archivos ni modificar nada):

- **Usuario autenticado:** `Eduardo Gomez` (`e.gomez03@ufromail.cl`, `user_id: 1275909112206358331`).
- **Capacidades activas:** `code_layers_enabled: true`, `specs_enabled: true`.
- **Planes / equipos disponibles:**

| Equipo | Plan / Tier | Asiento | Rol | Apto para crear Design System |
| :--- | :--- | :--- | :--- | :---: |
| `EDUARDO IGNACIO GOMEZ HAZELDINE's team` | `student` | `Full` | `admin` | Sí |
| `progra avanzada` | `starter` | `Full` | `admin` | Sí |
| `UX2026` | `student` | `Full` | `admin` | Sí |
| `UX2026_2` | `student` | `Full` | `admin` | Sí |
| `Proyecto Aplicacion` | `starter` | `View` | `admin` | No (solo lectura) |
| `Equipo Inicial de Eduardo` | `starter` | `View` | `admin` | No (solo lectura) |

- **Herramientas Figma MCP disponibles:** `create_new_file`, `use_figma`, `generate_figma_design`, `generate_image`, `generate_vector_illustration`, `generate_diagram`, `download_assets`, `get_design_context`, `get_variable_defs`, `get_screenshot`, entre otras.
- **Estado honesto actual:** **Todavía NO se han creado archivos en Figma, ni wireframes, ni exportado assets.** El trabajo visual real en Figma iniciará únicamente cuando el propietario seleccione el equipo destino y autorice la Fase 2.

---

## 5. Necesidades clave derivadas de la auditoría

1. **Partir de cero con rigor arquitectónico:** Al no existir código previo, la prioridad es blindar las fronteras entre `core`, `hub`, `shared` y `games` desde el día 1 mediante reglas estáticas (ESLint) antes de acumular deuda técnica.
2. **Estrategia de documentación dual (local + Wiki):** Aprovechar que `hasWikiEnabled: true` manteniendo `docs/wiki/` versionado en el repositorio principal (fuente de verdad en PRs) y sincronizable hacia `Incrementales.wiki.git`.
3. **Persistencia robusta desde la base:** Ningún juego debe compartir clave o tabla con otro; diseñar `IndexedDB` por videojuego antes del primer título evita migraciones destructivas posteriores.
4. **Identidad anti-plantilla:** Definir tokens propios del HUB y límites de tema por juego (`GameThemeBoundary`) para garantizar que los 10 títulos puedan convivir sin verse homogéneos ni como paneles administrativos.
5. **Control estricto de alcance y duración:** Mantener los 10 juegos en estado `Planificado` hasta recibir autorización explícita, exigiendo un diseño con ≥30 horas reales de juego activo verificable antes de implementar cada uno.

---

## 6. Matriz de riesgos técnicos y de diseño (Entregable #15)

| ID | Riesgo | Categoría | Prob. | Impacto | Señal temprana | Mitigación arquitectónica / de diseño |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **R-01** | **Acoplamiento cruzado entre juegos o con el HUB** | Arquitectura | Media | Alto | Un juego importa helpers/estado de otro o el HUB lee estructuras internas | Reglas `no-restricted-imports` en ESLint 9; contratos estrictos en `src/core/contracts`; pruebas automáticas de aislamiento |
| **R-02** | **Inflación del bundle inicial** al crecer hacia 10 juegos | Rendimiento | Alta | Alto | `index.js` supera `200 KB` gzipped o carga código de juegos no abiertos | `React.lazy` + dynamic imports obligatorios por módulo en `src/registry`; chunking manual de vendors en Vite; presupuestos en CI |
| **R-03** | **Corrupción o pérdida de partidas guardadas** | Datos / UX | Media | Crítico | Errores tras recarga, esquemas incompatibles al actualizar o cuota llena | Una DB `IndexedDB` por juego (`inc_game_<slug>`), sobre con `checksum`, 3 backups rotativos, migraciones puras y exportación/importación validada |
| **R-04** | **Precisión numérica / `Infinity` / `NaN`** en incrementales | Motor / Core | Alta | Alto | Valores que exceden `1.79e308` o errores de redondeo en multiplicadores | Encapsular `break_eternity.js` en `src/core/math/BigNum`; prohibir aritmética JS nativa en economías incrementales; tests de propiedades |
| **R-05** | **Duración inflada artificialmente ("timer waiting")** | Diseño | Alta | Crítico | Progresión detenida >15 min sin decisiones nuevas o etapas repetitivas | Requisito obligatorio de tabla de etapas activo vs. pasivo en cada GDD, simulaciones automatizadas de balance y prohibiciones de la Sección 7.3 |
| **R-06** | **Regresiones de rendimiento por ticks de simulación en React** | Rendimiento | Alta | Alto | Re-renders a 60 FPS en listas grandes o consumo excesivo de batería móvil | Simulación en stores vanilla Zustand + `requestAnimationFrame`/fixed timestep con `dt` acotado; throttling de snapshots UI (`100–250 ms`); pausa al ocultarse la pestaña |
| **R-07** | **Fuga visual / estética genérica "dashboard IA"** | Visual / UX | Media | Alto | Todos los juegos comparten tarjetas, botones o tonos del HUB | `GameThemeBoundary` obligatorio, paletas/tipografías propias por GDD, dirección artística explícita y flujo Figma AI antes de implementar cada UI |
| **R-08** | **Jugabilidad móvil deficiente** (tap targets, drag & drop, tablas) | UX / Responsive | Alta | Alto | Elementos `<44×44 px`, scroll horizontal o hover-only interactions | Enfoque mobile-first desde Fase 2, soporte táctil/puntero (`pointer events` + clic-para-colocar en puzzles), pruebas Playwright en 5 viewports |
| **R-09** | **Sobrecarga de alcance ("feature creep") al intentar varios juegos** | Gestión | Media | Alto | Cambios simultáneos en múltiples juegos o sistemas especulativos | Regla estricta de un juego a la vez previa autorización, Core mínimo opt-in y matriz de adopción documentada |
| **R-10** | **Desincronización entre `docs/wiki/` y GitHub Wiki remota** | Documentación | Media | Bajo | Enlaces rotos o páginas desactualizadas en la Wiki pública | Mantener `docs/wiki/` como fuente de verdad, validar enlaces automáticamente y usar un script de sincronización dedicado cuando se autorice |
| **R-11** | **Incompatibilidad de `pnpm` / Vite con rutas en GitHub Pages** | Despliegue | Baja | Medio | Pantalla blanca o rutas 404 al recargar `/game/:id` en hosting estático | Configurar `basename` parametrizable y evaluar `HashRouter` vs. fallback `404.html` antes de desplegar |
| **R-12** | **Límites de cuota o permisos en Figma MCP** | Herramientas | Baja | Medio | Errores de rate-limit o intento de escribir en equipo `View` | Usar únicamente equipos con asiento `Full`, conservar siempre specs/briefs locales en los GDDs y Wiki como respaldo |
| **R-13** | **Falta de accesibilidad (contraste, teclado, movimiento reducido)** | Accesibilidad | Media | Medio | Modales sin focus trap, información solo por color o animaciones forzadas | Primitivas Radix UI headless, soporte `prefers-reduced-motion`, iconografía/formas redundantes al color y auditorías axe/teclado |
| **R-14** | **Desgaste de contexto / consumo innecesario de tokens IA** | Proceso | Media | Medio | Re-análisis repetidos del repo o reescrituras completas de archivos grandes | Protocolo en `docs/PROGRESS.md`, decisiones en ADRs y ediciones quirúrgicas descritas en `14-Optimizacion-y-Rendimiento.md` |

---

## 7. Conclusión de la auditoría

El repositorio `Eduardo532/Incrementales` es un punto de partida ideal (*greenfield* limpio, con GitHub Wiki habilitada y Figma MCP operativo). No existen restricciones heredadas ni archivos que requieran migración o eliminación. Todo está en condiciones óptimas para aprobar la arquitectura propuesta y, una vez autorizado por el propietario, iniciar la **Fase 1 (Infraestructura)**.
