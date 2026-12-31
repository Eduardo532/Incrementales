# 12 — Sistema de Assets y Diseño Visual (Figma AI)

> **Entregable #10 (Plan de identidad visual y utilización de Figma AI)** del Prompt Maestro.

---

## 1. Estado real de Figma MCP

Conforme a la Sección 8.4 del Prompt Maestro:
- Se verificó acceso real y autenticado a Figma MCP (`Eduardo Gomez`, planes con asiento `Full`, `code_layers_enabled: true`, `specs_enabled: true`).
- **Archivo real creado en `EDUARDO IGNACIO GOMEZ HAZELDINE's team`:** [Incrementales — Design System & HUB](https://www.figma.com/design/VyZDimmwE2Flgi1VpkCuOr) (`fileKey: VyZDimmwE2Flgi1VpkCuOr`).
  - Página `00 · Foundations`: colecciones de Variables (`Primitives`, `Hub Semantic`, `Spacing & Radii`) con aliases, scopes explícitos, `codeSyntax` WEB (`var(--hub-*)`) y estilos de texto (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
  - Página `01 · Shared Components`: componentes reutilizables `Button`, `StatusBadge`, `GenreChip` y `GameCard`.
  - Página `02 · HUB Desktop (1440)` y `03 · HUB Mobile (390)`: vistas completas compuestas con instancias y validadas mediante capturas reales post-ajuste.
- **Archivo real #2 creado en `EDUARDO IGNACIO GOMEZ HAZELDINE's team`:** [Game 01 — Infinite Foundry](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ) (`fileKey: BcNJddqg1fwdlEUJwzrCqZ`).
  - Página `00 · Forge Foundations`: colección de variables `Foundry Theme` y estilos tipográficos `Barlow Condensed Bold`, `Inter` y `JetBrains Mono`.
  - Página `01 · Forge Components`: componentes `v1` (`TelemetryGauge`, `MachineNodeCard`) + componentes **`v2.0`**: `ObjectiveBanner_v2` (`6:2`), `ResourceRow_v2` (`6:12`), `MachineDockCard_v2` (`6:34`), `ConfirmReforgeModal_v2` (`6:54`).
  - Página `02 · Foundry Desktop (1440)` y `03 · Foundry Mobile (390)`: histórico `v1.0` y `v2 (Brutalist)` (`5:46` y `5:328`).
  - Página **`04 · Foundry v2.0 — Living Foundry` (`7:2`)**: 4 pantallas validadas visualmente post-ajuste — `Desktop Minuto 0 (Unfolding & Tutorial Paso 1)` (`7:3`), `Desktop Etapa 3 (Nave Viva + Tooltip + Loadouts)` (`7:96`), `Mobile Living Foundry (390×844)` (`7:620`) y `Flujos Críticos: Confirmación de Reforja & Bitácora (?)` (`7:696`).
  - Assets WebP reales generados **solo para Game 01**: `src/hub/assets/covers/infinite-foundry-cover.webp` (`1280×800`, `97.97 kB`), más iconografía SVG biselada propia en `src/games/infinite-foundry/assets/FoundryIcons.tsx` (`0` imports de `lucide-react` dentro del juego) y nave viva **Canvas 2D** en tiempo real (`src/games/infinite-foundry/components/FoundryCanvas.tsx`, pool `≤120`/`≤45`, pausa en tab oculta y `prefers-reduced-motion`) desplegados en **`v2.0.0`**.
- Los videojuegos `02`–`10` aún no tienen archivos individuales en Figma ni ilustraciones WebP; conservan sus portadas SVG temporales hasta autorizar cada título en Fase 5.

---

## 2. Arquitectura de tokens e identidad visual

### Tokens del HUB (`src/index.css` con Tailwind v4 `@theme`)
- `--hub-bg: #0B0D12`
- `--hub-surface-1: #131722`
- `--hub-surface-2: #1C2233`
- `--hub-border: rgba(255, 255, 255, 0.08)`
- `--hub-accent: #E8A849`
- `--hub-text-primary: #F4F6FA`
- `--hub-text-secondary: #A5B0C5`
- `--hub-font-display: 'Space Grotesk', sans-serif`
- `--hub-font-body: 'Plus Jakarta Sans', sans-serif`
- `--hub-font-mono: 'JetBrains Mono', monospace`

### Aislamiento por juego (`GameThemeBoundary`)
Cada videojuego define un archivo `src/games/<slug>/theme.css` que **solo** aplica bajo su selector de atributo:

```css
[data-game-theme="infinite-foundry"] {
  --game-bg: #14161A;
  --game-surface: #1F242C;
  --game-accent: #FF6B1A;
  --game-accent-secondary: #38BDF8;
  --game-text: #F2F4F7;
  /* ... */
}
```

De este modo, los componentes de `src/shared/` pueden adaptarse al tema activo sin fugas visuales entre juegos ni hacia el HUB.

---

## 3. Flujo de trabajo de diseño (10 pasos — Sección 8.2)

Se aplicará al HUB en Fase 2 y a cada videojuego antes de programar su interfaz en Fases 4–5:

1. **Brief visual** (ya incluido de forma preliminar en cada GDD).
2. **Referencias e inspiración artística** (Moodboard curado, evitando clichés genéricos de IA).
3. **Paleta cromática y tipografía** verificadas con contraste WCAG AA (`≥4.5:1`).
4. **Wireframes** de flujos clave en Desktop (`1440×900`) y Móvil (`390×844`).
5. **Interfaces de alta fidelidad** en Figma (usando Variables y Auto Layout).
6. **Iconografía, ilustraciones y emblemas** (`generate_vector_illustration`, `generate_image` en Figma MCP o vectores curados).
7. **Estados de interacción** (`default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, `error`).
8. **Verificación de consistencia visual** (capturas vía `get_screenshot`).
9. **Exportación optimizada para web** (SVG/WebP/AVIF/PNG según tipo).
10. **Integración en `src/games/<slug>/assets/`** o `src/hub/assets/` con nombres limpios y control de peso.

### Plan de respaldo sin dependencia absoluta de Figma
Si en algún momento se alcanza un límite de cuota o falla la integración MCP, cada GDD ya documenta **brief visual, paleta hex exacta, tipografías, descripción de composición y prompts de generación**, permitiendo continuar con especificaciones locales sin perder el estándar de calidad.

---

## 4. Estructura sugerida en Figma (a crear en Fase 2+)

- **Archivo 1 — `Incrementales — Design System & HUB`:**
  - Página `00 · Foundations` (Variables, colores, tipografías, espaciados, radios, elevaciones).
  - Página `01 · Shared Components` (botones, tarjetas, modales, badges de estado, tabs, resource pills).
  - Página `02 · HUB Desktop & Tablet`.
  - Página `03 · HUB Mobile & Landscape`.
  - Página `04 · GameShellFrame & States` (planned, maintenance, empty stats, error recovery).
- **Un archivo dedicado por juego** (ej. `Game 01 — Infinite Foundry`) creado únicamente cuando se autorice su desarrollo.

---

## 5. Estándares técnicos de assets

| Tipo de recurso | Formato prioritario | Objetivo de peso | Reglas |
| :--- | :--- | :--- | :--- |
| Iconografía y emblemas | **SVG** limpio (optimizado) | `<4 KB` por icono | ViewBox cuadrado, `currentColor` cuando sea tintable, sin trazos rotos |
| Portadas del HUB (`16:10`) | **AVIF / WebP** (con fallback `<img>` `loading="lazy"`) | `<120 KB` en 1280 px | Aspect ratio fijo para evitar CLS |
| Ilustraciones con transparencia | **WebP alpha** o **PNG** optimizado | `<180 KB` | Recorte limpio, sin halos de fondo |
| Fondos / texturas sutiles | **WebP** o patrones CSS/SVG | `<60 KB` | Baja frecuencia visual para no competir con la legibilidad |
| Fuentes tipográficas | **WOFF2** con `font-display: swap` y subconjunto latino | `<45 KB` por peso | Solo licencias libres (OFL / Apache 2.0); evitar cargar >3 familias por pantalla |
| Efectos y animaciones | CSS `transform`/`opacity`, SVG o Canvas 2D | 60 FPS sin jank | Respetar siempre `prefers-reduced-motion` |

---

## 6. Reglas anti-apariencia genérica ("AI Slop")

- Prohibidos los gradientes neón púrpuras/rosas aleatorios como estilo por defecto.
- Prohibido repetir el mismo layout de "KPI cards arriba + tabla abajo" en todos los juegos.
- Prohibido usar iconos utilitarios `lucide-react` como ilustraciones principales o identidad de cartas/objetos.
- Cada juego debe adaptar la interfaz a su fantasía: plano técnico en *Warehouse Architect*, tablero artesanal cálido en *Perfect Arrangement*, libro de botica en *Arcane Alchemist*, dial relojero en *Chronos Protocol*, etc.
