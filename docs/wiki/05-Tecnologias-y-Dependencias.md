# 05 — Tecnologías y Dependencias (Propuesta)

> **Entregable #4 (Selección tecnológica justificada)** del Prompt Maestro.
> **Estado:** Todas las dependencias listadas están en estado **`Propuesta pendiente de autorización`**. No se ha creado `package.json` ni instalado ningún paquete en Fase 0.

---

## 1. Matriz de evaluación tecnológica

| Capa | Tecnología propuesta | ¿Por qué es adecuada aquí? | Alternativas evaluadas y descartadas | Impacto en bundle |
| :--- | :--- | :--- | :--- | :--- |
| **Gestor de paquetes** | **`pnpm` 12.x** (verificado `12.21.0`) | Resolución estricta de `node_modules` (evita imports fantasma), instalación rápida y transición natural a workspaces si el proyecto crece. | `npm` (más lento, hoisting permisivo), `yarn` (innecesario estando `pnpm` preinstalado). | N/A (tooling) |
| **Lenguaje** | **TypeScript 5.x** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | Imprescindible para mantener contratos fiables entre 10 juegos, migraciones versionadas y equipos/sesiones largas. | JavaScript puro (alto riesgo de regresiones en refactors y esquemas de guardado). | 0 KB runtime |
| **UI Framework** | **React 19** | Ecosistema maduro, `Suspense`/`React.lazy` nativos para carga diferida por juego, fuerte soporte de accesibilidad y compatibilidad con Figma MCP. | Vue 3 / Svelte 5 (buenas opciones, pero menos ecosistema de testing/Radix/tooling estándar para este tipo de plataforma); Vanilla TS (coste excesivo para 10 UIs complejas). | ~45 KB gz (compartido) |
| **Bundler / Dev Server** | **Vite 6** | Arranque instantáneo, HMR rápido, code splitting automático por `import()` dinámico y soporte limpio para SVG/WebP/assets por módulo. | Webpack (complejidad innecesaria), Next.js (SSR innecesario para una SPA local-first de videojuegos). | N/A (build) |
| **Enrutamiento** | **React Router v7** | Rutas declarativas (`/`, `/game/:gameId`, `/stats`, `/settings`), soporte de `basename` y modo hash si un hosting estático lo requiere. | Router propio (propenso a bugs con historial/atrás móvil), TanStack Router (más pesado para 4 rutas raíz). | ~12–16 KB gz |
| **Estilos y temas** | **Tailwind CSS v4** (`@theme`) + **CSS Custom Properties encapsuladas** (`GameThemeBoundary`) | Velocidad y consistencia para el HUB sin Runtime CSS-in-JS; las variables por `[data-game-theme]` permiten identidades radicalmente distintas por juego sin colisiones. | CSS-in-JS runtime (overhead en juegos con actualizaciones frecuentes), Bootstrap/MUI (estética genérica incompatible con dirección artística). | ~6–12 KB gz CSS |
| **Primitivas accesibles** | **Radix UI headless selectivo** (`dialog`, `tooltip`, `tabs`) | Garantiza focus trap, Escape, ARIA y soporte de teclado real sin imponer estilos visuales; cada juego puede vestirlos completamente distinto. | Componentes de modal/tooltip hechos a mano (alto riesgo de fallos a11y), librerías con opinión visual fuerte (MUI, Ant, Chakra). | ~8–15 KB gz |
| **Iconografía UI** | **`lucide-react`** (solo utilitaria del HUB/controles) | Trazos consistentes y tree-shakeable para navegación, filtros y configuración. **Prohibido** usarla como sustituto de arte/iconografía propia de cada juego. | Paquetes gigantes sin tree-shaking. | ~1–3 KB gz (tree-shaken) |
| **Gestión de estado** | **Zustand v5** (stores vanilla por juego) | Cero boilerplate, selectores finos para evitar re-renders, y modo `createStore` vanilla usable desde loops de simulación sin pasar por React. | Redux Toolkit (ceremonia excesiva y riesgo de store monolítico), React Context para ticks (causa re-renders masivos). | ~1.5 KB gz |
| **Números grandes** | **`break_eternity.js`** (tras adaptador `BigNum`) | Maneja con precisión magnitudes mucho mayores que `Number.MAX_VALUE` (`1.79e308`), indispensable para juegos incrementales profundos (`Infinite Foundry`, `Void Corporation`, `Neural Network`). | `number` nativo (colapsa en `Infinity`), `BigInt` (sin decimales ni exponentes manejables), `break_infinity.js` (techo más bajo si se escala a late-game exponencial). | ~6–8 KB gz (solo en chunks que lo usen) |
| **Persistencia local** | **IndexedDB vía `idb`** (~1.2 KB) | API basada en promesas, asíncrona (no bloquea el hilo principal), cuota amplia para 10 juegos con backups y fácil aislamiento por nombre de DB (`inc_game_<slug>`). | `localStorage` para partidas (límite ~5 MB síncrono, bloquea main thread), Dexie (más pesado para este uso puntual sin consultas relacionales complejas). | ~1.2 KB gz |
| **Audio** | **Web Audio API nativa** (`src/core/audio/`) | Cero dependencias externas, control fino de mezcla/mute y síntesis ligera de feedback táctil para UI y juegos. | Howler.js (se evaluará solo si un juego futuro requiere streaming complejo o sprites extensos). | 0 KB externo |
| **Unit / Integration Tests** | **Vitest** + **`@testing-library/react`** + **`fake-indexeddb`** | Integración nativa con Vite, ejecución rápida de simulaciones de balance y validación real de `IndexedDB` sin navegador. | Jest (más lento y fricción con ESM/Vite). | 0 KB prod |
| **E2E / Responsive** | **`@playwright/test`** | Verifica navegación, recarga, persistencia, accesibilidad básica y 5 viewports reales en Chromium. | Cypress (peor soporte multi-viewport/red/rendimiento moderno). | 0 KB prod |
| **Linting y formato** | **ESLint 9** (flat config) + **Prettier** | Permite blindar mecánicamente las fronteras de arquitectura (`no-restricted-imports`) y mantener código uniforme. | Sin linter de fronteras (riesgo alto de acoplamiento gradual). | 0 KB prod |

---

## 2. Presupuesto orientativo de bundle inicial

- **Carga inicial del HUB (sin ningún juego abierto):** objetivo **`<180 KB` gzipped** de JS total (React + Router + Zustand + `idb` + HUB).
- **`break_eternity.js`:** fuera del chunk inicial del HUB; cargado dinámicamente junto a los juegos incrementales que lo importen.
- **Chunk por videojuego:** objetivo inicial **`<250 KB` gzipped** de JS + datos por título (excluyendo imágenes/audio lazy).

---

## 3. Política de incorporación de nuevas dependencias

Conforme a la Sección 14 del Prompt Maestro, toda dependencia futura con impacto arquitectónico o de bundle >15 KB gz requiere:
1. Justificación escrita (qué problema resuelve y por qué no sirve el Core/plataforma nativa).
2. Verificación de mantenimiento, licencia compatible y tree-shaking.
3. Autorización expresa del propietario y registro en [`17-Registro-de-Decisiones-Arquitectonicas.md`](./17-Registro-de-Decisiones-Arquitectonicas.md).
