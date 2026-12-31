# 13 — Pruebas y Control de Calidad

> **Entregable #12 (Estrategia de pruebas)** del Prompt Maestro.

---

## 1. Pirámide de pruebas del proyecto

```mermaid
flowchart TB
    E2E["E2E y Responsive (Playwright): HUB, navegación, recarga, 5 viewports"]
    INT["Integración (Vitest + RTL + fake-indexeddb): aislamiento, migraciones, flujos de juego"]
    UNIT["Unitarias (Vitest): math BigNum, recursos, curvas, PRNG, lógica pura de cada juego"]
    STAT["Análisis estático: tsc --strict, ESLint 9 fronteras, Prettier, auditoría de enlaces Wiki"]
    STAT --> UNIT --> INT --> E2E
```

---

## 2. Cobertura por tipo de prueba

| Tipo | Herramienta | Qué verifica exactamente | Umbral / Objetivo |
| :--- | :--- | :--- | :--- |
| **Análisis estático** | `tsc --noEmit`, ESLint 9, Prettier | Tipado estricto, ausencia de `any`, cumplimiento de fronteras (`core`, `shared`, `hub`, `games`) | 0 errores, 0 warnings críticos |
| **Unitarias del Core** | Vitest | `BigNum` (límites `>1e308`, `NaN`, redondeo), `resources`, `incremental` (`bulkBuy`), `time`, `roguelite` (determinismo por semilla) | ≥85% líneas/ramas en módulos críticos |
| **Unitarias de juego** | Vitest | Reglas puras en `src/games/<slug>/logic/` y simulaciones aceleradas de balance de progresión | Reglas centrales y condiciones de victoria/derrota cubiertas |
| **Persistencia y migraciones** | Vitest + `fake-indexeddb` | Guardado/carga, `checksum` inválido -> fallback a backup, migración `v1 -> v2 -> v3`, importación cruzada rechazada (`gameId` distinto) | 100% de rutas de recuperación probadas |
| **Aislamiento entre juegos** | Vitest + ESLint | Modificar/corromper/borrar `inc_game_A` deja intacto `inc_game_B` e `inc_hub_meta_v1`; sin fugas de memoria o timers tras `dispose()` | Obligatorio en cada juego nuevo |
| **Componentes e integración UI** | `@testing-library/react` | Filtros, buscador, favoritos, modales accesibles (Escape/foco), estados de disponibilidad sin botones rotos | Flujos principales del HUB y de cada juego |
| **Navegación y recarga (E2E)** | `@playwright/test` | Carga de `/`, navegación a `/game/:id`, retorno limpio, recarga tras progreso, botón atrás móvil | 0 errores de consola / 0 peticiones fallidas |
| **Responsive y móvil** | Playwright (matriz viewports) | Sin scroll horizontal, textos legibles, controles `≥44×44 px`, barras/drawers funcionales | Ver matriz de abajo |
| **Rendimiento y bundle** | Vite build report + Playwright | Peso gzipped del chunk inicial y de cada juego; ausencia de re-renders descontrolados en idle | HUB `<180 KB` gz JS inicial |
| **Accesibilidad** | Teclado manual + `axe-core` (opcional en E2E) | Contraste AA, foco visible, ARIA, `prefers-reduced-motion`, alternativas al color | 0 violaciones críticas/serias |

---

## 3. Matriz responsive obligatoria (Playwright)

1. **Desktop:** `1440×900`
2. **Laptop:** `1280×720`
3. **Tablet vertical:** `768×1024`
4. **Android móvil:** `360×800`
5. **iOS móvil:** `390×844`
6. **Orientación horizontal móvil:** `844×390` (prioritario para verificar pantallas de juego en `/game/:id`)

---

## 4. Verificaciones obligatorias antes de aceptar un videojuego (Sección 13)

- [ ] No interfiere con ningún otro juego (DB, store, estilos ni listeners).
- [ ] Funciona correctamente tras recargar la página (`F5`) y al volver desde segundo plano.
- [ ] Los errores de almacenamiento o archivos importados corruptos no destruyen el progreso válido.
- [ ] No descarga código ni assets antes de que el usuario abra ese juego desde el HUB.
- [ ] Es realmente jugable en pantallas táctiles `360×800` y horizontal `844×390`.
- [ ] La simulación de balance y pruebas con perfiles (Casual / Promedio / Optimizador) respaldan **≥30 h activas reales**.
- [ ] Sin errores en consola ni advertencias de React (keys, hydration, memory leaks).

---

## 5. Estrategia de regresión

Cada vez que se modifica `src/core/`, `src/shared/` o `src/registry/`:
1. Se ejecuta la suite completa del Core y del HUB.
2. Se ejecutan los tests de contrato y persistencia de **todos** los juegos que estén en estado `available`.
3. En CI (`.github/workflows/ci.yml`), los merges a `main` exigirán `typecheck`, `lint`, `test` y `build` en verde (y E2E en PRs de UI/rutas/releases).
