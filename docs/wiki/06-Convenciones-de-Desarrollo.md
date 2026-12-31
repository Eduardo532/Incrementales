# 06 — Convenciones de Desarrollo

Estándares obligatorios para mantener coherencia, calidad y facilidad de mantenimiento durante el crecimiento hacia 10 videojuegos.

---

## 1. Convenciones de nombres

| Elemento | Convención | Ejemplo |
| :--- | :--- | :--- |
| Carpetas de juego / slugs | `kebab-case` inmutable | `infinite-foundry`, `chronos-protocol` |
| Bases IndexedDB | `inc_game_<slug>` / `inc_hub_meta_v1` | `inc_game_arcane-alchemist` |
| Atributo de tema CSS | `data-game-theme="<slug>"` | `data-game-theme="kingdoms-of-ash"` |
| Componentes React | `PascalCase.tsx` | `GameShellFrame.tsx`, `HeroSpotlight.tsx` |
| Hooks | `useCamelCase.ts` | `useReducedMotion.ts` |
| Módulos puros / helpers | `camelCase.ts` | `costCurves.ts`, `saveEnvelope.ts` |
| Tipos e interfaces | `PascalCase` sin prefijo `I` | `GameManifest`, `SaveEnvelope` |
| Constantes globales | `UPPER_SNAKE_CASE` | `MAX_BACKUP_SLOTS = 3` |
| Pruebas unitarias | `*.test.ts` / `*.test.tsx` junto al módulo o en `__tests__/` | `bigNum.test.ts` |
| Pruebas E2E | `tests/e2e/<flujo>.spec.ts` | `hub-navigation.spec.ts` |

---

## 2. TypeScript estricto

Configuración prevista en Fase 1:
- `strict: true`
- `noUncheckedIndexedAccess: true`
- `exactOptionalPropertyTypes: true`
- `noImplicitOverride: true`
- `verbatimModuleSyntax: true` (separar `import type` explícitamente)

Prohibiciones:
- No usar `any` (salvo boundaries externos estrechamente validados y comentados con motivo).
- No suprimir errores con `@ts-ignore`; si fuera estrictamente inevitable, usar `@ts-expect-error` con justificación y enlace al issue/motivo.
- No usar `as` para saltar validación de datos importados o recuperados de `IndexedDB` (usar guards o esquemas de validación explícitos).

---

## 3. Reglas de arquitectura y fronteras (ESLint 9)

Se aplicarán mediante `no-restricted-imports` y reglas por carpeta:
- `src/core/**` no importa `react`, `react-dom`, `shared`, `hub`, `registry` ni `games`.
- `src/shared/**` no importa `hub`, `registry` ni `games`.
- `src/games/<slug>/**` no importa otro juego (`src/games/<otro>/**`), ni `hub`, ni `app`.
- `src/hub/**` solo interactúa con juegos a través de `src/registry`.

---

## 4. Idioma del código y documentación

- **Interfaz de usuario, Wiki, GDDs, ADRs y mensajes de commit/PR:** español claro y consistente.
- **Identificadores de código (variables, tipos, archivos de código, claves JSON):** inglés técnico estándar (o identificadores exactos del catálogo como `infinite-foundry`).

---

## 5. Convención de Git y commits

- **Commits semánticos (Conventional Commits):**
  - `docs(fase-0): auditoría, arquitectura y 10 GDDs preliminares`
  - `feat(hub): implementar filtros por género y buscador`
  - `feat(core): añadir wrapper BigNum con break_eternity.js`
  - `fix(persistence): recuperar backup rotativo ante checksum inválido`
  - `test(isolation): verificar independencia entre guardados`
  - `chore(ci): configurar pipeline lint/typecheck/test/build`
- **Ramas:** `main` protegida para estados estables; ramas cortas por fase o funcionalidad (`fase-1/infraestructura`, `game/infinite-foundry-m1`).

---

## 6. Protocolo de autorización (Sección 14 del Prompt Maestro)

Se requiere **aprobación explícita del propietario** antes de:
1. Comenzar a desarrollar un nuevo videojuego.
2. Cambiar significativamente la arquitectura o fronteras de módulos.
3. Eliminar funcionalidades existentes.
4. Incorporar dependencias importantes (`>15 KB` gz o impacto arquitectónico).
5. Modificar decisiones fundamentales de diseño (incluyendo cambios que reduzcan duración real por debajo de 30 h).
6. Ejecutar cambios que puedan comprometer partidas guardadas existentes.

---

## 7. Definición de Terminado (Definition of Done)

Una tarea **NO** está terminada solo porque el código compile. Se considera terminada únicamente cuando:
1. Implementa el alcance solicitado sin botones falsos ni código muerto.
2. Pasa `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` (y `pnpm test:e2e` cuando afecta UI/navegación/persistencia).
3. Respeta las fronteras de módulos y estándares de accesibilidad/responsive.
4. Actualiza documentación afectada (`docs/PROGRESS.md`, ADRs, GDD o Wiki si corresponde).
5. Si es un videojuego completo, incluye evidencia verificable de balance y ≥30 h de juego activo real.
