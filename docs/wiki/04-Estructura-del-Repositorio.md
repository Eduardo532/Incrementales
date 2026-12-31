# 04 — Estructura del Repositorio

> **Entregable #3 (Estructura de carpetas)** del Prompt Maestro.
> Separa explícitamente **lo que existe hoy (Fase 0)** de **lo planificado para Fases 1–4**.

---

## 1. Estructura actual (Fase 0 completada)

```text
Incrementales/
├── README.md                                  # Entrada concisa y enlaces a la documentación
└── docs/
    ├── PROGRESS.md                            # Estado vivo y continuidad entre sesiones
    ├── audit/
    │   └── 00-Auditoria-Repositorio.md        # Auditoría real y matriz de riesgos
    └── wiki/
        ├── Home.md                            # Portada de la Wiki
        ├── _Sidebar.md                        # Navegación lateral para GitHub Wiki
        ├── 01-Inicio-y-Vision.md              # Visión + criterios generales de aceptación
        ├── ... (hasta 20-Balance-y-Progresion.md)
        └── gdd/
            ├── GDD-01-Infinite-Foundry.md
            ├── ...
            └── GDD-10-Chronos-Protocol.md
```

---

## 2. Estructura objetivo planificada (Fases 1+)

```text
Incrementales/
├── .github/
│   └── workflows/
│       └── ci.yml                             # typecheck, lint, test, build en PRs
├── docs/                                      # Documentación técnica, progreso y espejo Wiki
├── public/
│   ├── favicon.svg
│   └── manifest.webmanifest                   # Metadatos PWA opcionales (Fase 6)
├── tests/
│   ├── e2e/                                   # Pruebas Playwright (HUB, navegación, responsive, recarga)
│   └── fixtures/                              # Guardados de prueba (válidos, antiguos, corruptos)
├── src/
│   ├── main.tsx                               # Entrada mínima de Vite
│   ├── index.css                              # Tailwind CSS v4 (@theme tokens del HUB)
│   ├── app/                                   # Bootstrap, Router v7, ErrorBoundary raíz, Providers
│   ├── core/                                  # Motor compartido puro (sin React ni games/hub)
│   │   ├── contracts/                         # GameManifest, GameModule, HubBridge, SaveEnvelope
│   │   ├── math/                              # Adaptador BigNum (break_eternity.js) y formateadores
│   │   ├── time/                              # Fixed timestep, clock, offline progress acotado
│   │   ├── resources/                         # Registro de recursos, tasas, caps y modificadores
│   │   ├── incremental/                       # Generadores, curvas de costo, bulk buy, prestige helpers
│   │   ├── progression/                       # XP, niveles, hitos, tech-tree resolver, desbloqueos
│   │   ├── roguelite/                         # PRNG con semilla, loot tables, modificadores de run
│   │   ├── inventory/                         # Objetos, categorías, rarezas, filtros y slots
│   │   ├── events/                            # Event bus tipado + motor de eventos condicionados/narrativos
│   │   ├── persistence/                       # idb wrapper, inc_hub_meta_v1, createGameStorage, migraciones
│   │   ├── achievements/                      # Definición y evaluación idempotente de logros
│   │   ├── stats/                             # Contadores, acumulados y series ligeras
│   │   ├── audio/                             # Web Audio API mixer (master/sfx/music/mute)
│   │   ├── settings/                          # Preferencias globales y por juego
│   │   ├── notifications/                     # Cola de toasts/avisos desacoplada
│   │   ├── i18n/                              # Diccionarios base (es inicial, preparado para en)
│   │   └── debug/                             # Herramientas dev (saltar ticks, inspeccionar estado, export)
│   ├── shared/                                # UI reutilizable y accesible (Radix + estilos base)
│   │   ├── components/                        # Button, Panel, Modal, Tooltip, Tabs, ProgressBar, Card,
│   │   │                                      # ResourcePill, InventoryGrid, UpgradeTree, NavBar, Toast
│   │   ├── layout/                            # GameThemeBoundary, ResponsiveSplit, SafeAreaContainer
│   │   └── hooks/                             # useReducedMotion, useKeyboardShortcuts, useMediaQuery
│   ├── registry/                              # Fuente única del catálogo para el HUB
│   │   ├── catalog.ts                         # Array tipado GameManifest[] (10 títulos iniciales)
│   │   └── index.ts                           # Helpers de búsqueda, filtrado y carga diferida
│   ├── hub/                                   # Experiencia principal "Incrementales — Game Vault"
│   │   ├── pages/                             # HubHomePage, StatsPage, SettingsPage, GamePage
│   │   ├── components/                        # HeroSpotlight, GameCard, FilterBar, SearchInput,
│   │   │                                      # PlannedGameSheet, GameShellFrame, MobileBottomNav
│   │   ├── store/                             # Store propio del HUB (favoritos, recientes, resúmenes)
│   │   └── assets/                            # Branding e ilustraciones propias del HUB
│   ├── assets/                                # Assets globales transversales (fuentes locales, iconos UI)
│   └── games/                                 # Cada juego vive aislado en su propia carpeta
│       ├── _template/                         # Plantilla mínima de referencia (no registrada en prod)
│       │   ├── manifest.ts
│       │   ├── index.ts                       # Export default GameModule
│       │   ├── state/
│       │   ├── logic/
│       │   ├── persistence/
│       │   ├── components/
│       │   ├── theme.css
│       │   └── assets/
│       └── <game-slug>/                       # Creado solo cuando se autoriza un título
│           ├── manifest.ts
│           ├── index.ts
│           ├── state/                         # Store Zustand vanilla + tipos exclusivos
│           ├── logic/                         # Reglas puras del juego (testeables sin UI)
│           ├── data/                          # Contenido curado, tablas, eventos, recetas, niveles
│           ├── persistence/                   # Schema, migraciones v1..vN y serialización
│           ├── components/                    # Interfaz propia adaptada a las mecánicas
│           ├── theme.css                      # Variables CSS encapsuladas bajo [data-game-theme]
│           ├── assets/                        # SVG/WebP/AVIF/audio propios del título
│           └── __tests__/                     # Tests unitarios, balance y aislamiento del juego
├── eslint.config.js                           # ESLint 9 flat config con reglas de frontera
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── package.json                               # NO creado aún (Fase 1)
```

---

## 3. Reglas de colocación de archivos

- **Un asset exclusivo de un juego** siempre vive en `src/games/<slug>/assets/`, nunca en `public/` ni en `src/assets/`, para que se empaquete únicamente con su chunk diferido.
- **Un componente compartido** solo entra a `src/shared/` si es genérico, accesible y sirve al menos al HUB o a 2+ videojuegos.
- **La lógica pura de simulación** (`logic/`) no importa React, permitiendo tests rápidos y simulaciones de balance de 30+ horas en segundos dentro de Vitest.
