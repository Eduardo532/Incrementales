# 09 — HUB y Navegación (`Incrementales — Game Vault`)

> **Entregable #9 (Diseño conceptual del HUB)** del Prompt Maestro.

---

## 1. Identidad visual: biblioteca editorial de prestigio (anti-dashboard)

El HUB **NO** debe parecer un panel administrativo, un SaaS B2B ni una plantilla genérica de tarjetas iguales. Se diseña como una **bóveda editorial de videojuegos de colección**:

- **Paleta base:**
  - Fondo principal (obsidiana profunda): `#0B0D12`
  - Superficies elevadas: `#131722` y `#1C2233`
  - Borde sutil: `rgba(255, 255, 255, 0.08)`
  - Acento editorial (ámbar-champaña): `#E8A849`
  - Texto primario: `#F4F6FA` (contraste `>14:1` sobre `#0B0D12`)
  - Texto secundario: `#A5B0C5` (contraste `>7.5:1` sobre `#0B0D12`)
- **Tipografía:**
  - Títulos editoriales: `Space Grotesk`
  - Cuerpo y navegación: `Plus Jakarta Sans`
  - Números, métricas y horas: `JetBrains Mono` con `font-variant-numeric: tabular-nums`
- **Iluminación ambiental dinámica:** Al enfocar o seleccionar un juego destacado, un resplandor difuso y sutil en el fondo adopta su `accentColor` (ej. naranja forja en *Infinite Foundry*, cian en *Neural Network*, oro relojero en *Chronos Protocol*), respetando `prefers-reduced-motion`.
- **Tarjetas asimétricas de colección:** Portada ilustrada protagonista (relación `16:10`), insignia de estado nítida, género, duración objetivo real y barra de progreso únicamente cuando existe partida guardada.

---

## 2. Cobertura de las 14 funcionalidades obligatorias (Sección 4.1)

| # | Funcionalidad | Ubicación / Comportamiento en el HUB |
| :--- | :--- | :--- |
| 1 | **Pantalla de inicio atractiva** | Hero panorámico editorial (`HeroSpotlight`) con carrusel/selector curado y composición limpia sin saturación. |
| 2 | **Catálogo de juegos disponibles** | Rejilla adaptable conectada directamente a `src/registry/catalog.ts`. |
| 3 | **Sección de juegos destacados** | Bloque superior con los títulos marcados `featured: true` (mientras no haya títulos jugables, destaca los conceptos insignia con etiqueta clara `Planificado`). |
| 4 | **Categorías y filtros por género** | Chips táctiles horizontales (scroll suave en móvil) combinables con filtro por estado (`Todos`, `Disponible`, `En desarrollo`, `Planificado`, `En mantenimiento`). |
| 5 | **Buscador de videojuegos** | Búsqueda instantánea por título, género y palabras clave de mecánica, con atajo `/` en desktop y botón de limpieza. |
| 6 | **Tarjetas individuales completas** | Imagen/arte representativo (o emblema vectorial temático de alta calidad mientras sea `Planificado`), nombre, tagline, género, estado, disponibilidad y progreso (si existe partida). |
| 7 | **Acceso directo a cada juego** | Clic en tarjeta `Disponible` abre `/game/:id`; clic en `Planificado` abre la ficha de concepto/hoja de ruta (nunca un juego roto). |
| 8 | **Juegos recientemente utilizados** | Franja superior condicional: se oculta elegantemente cuando el usuario aún no ha iniciado ningún juego `Disponible`. |
| 9 | **Configuración general** | Ruta `/settings`: notación numérica, audio maestro, reducción de movimiento, contraste, frecuencia de autoguardado y gestión de copias (`export/import`). |
| 10 | **Estadísticas globales** | Ruta `/stats`: muestra tiempo activo real, logros y progreso consolidado cuando existen datos suficientes; en estado inicial presenta un estado vacío honesto e informativo (sin métricas ficticias). |
| 11 | **Navegación de regreso al HUB** | `GameShellFrame` minimalista y colapsable con botón "Volver al HUB", confirmación/flushing automático de guardado y soporte del botón atrás del navegador. |
| 12 | **Gestión de favoritos** | Botón de marcador (`★`) persistido en `inc_hub_meta_v1` + filtro rápido "Favoritos". |
| 13 | **Indicadores de actualizaciones y novedades** | Insignias reales basadas en `hasUpdateBadge` y panel discreto de novedades/changelog cuando un título recibe mejoras. |
| 14 | **Información sobre contenido desbloqueado** | Barra/contador dentro de tarjetas de juegos con partida (`etapa`, `logros X/Y`, `% completado` y `horas activas`). |

---

## 3. Tratamiento de los 4 estados de disponibilidad

| Estado (`GameStatus`) | Distintivo visual (color + icono + texto) | Comportamiento al hacer clic |
| :--- | :--- | :--- |
| **`available`** (*Disponible*) | Verde esmeralda + icono play + "Disponible" | Navega a `/game/:gameId` y carga el módulo diferido |
| **`in_development`** (*En desarrollo*) | Ámbar + icono herramientas + "En desarrollo" | Abre ficha de progreso de desarrollo (sin botón "Jugar" falso) |
| **`planned`** (*Planificado*) | Azul pizarra/gris claro + icono plano + "Planificado" | Abre `PlannedGameSheet` con concepto, mecánicas, paleta prevista, duración ≥30 h y enlace al GDD |
| **`maintenance`** (*En mantenimiento*) | Coral/terracota + icono pausa + "En mantenimiento" | Abre aviso explicando el motivo y permitiendo **exportar respaldo** si existe partida previa |

> **Prohibición estricta:** nunca utilizar únicamente el color para distinguir estados; siempre combinar icono + etiqueta textual.

---

## 4. Mapa de rutas y `GameShellFrame`

- `/` — **Biblioteca principal** (Hero + recientes + favoritos + filtros + catálogo).
- `/game/:gameId` — **Contenedor del juego** (o ficha de estado si no está disponible).
  - En juegos `Disponible`, monta `<GameShellFrame>` con barra mínima superior/flotante (colapsable en móvil para maximizar área de juego) que contiene únicamente: `← HUB`, título del juego, indicador discreto de autoguardado (`Guardado hace 4 s`), botón de silencio rápido y menú de ajustes/exportación.
- `/stats` — **Estadísticas globales** (honestas, vacías hasta haber juego real).
- `/settings` — **Configuración global y backups**.
- `*` — Página 404 estilizada con retorno rápido al HUB.

---

## 5. Estrategia responsive mobile-first (Sección 9)

Diseñada desde `360 px` hacia arriba, nunca adaptada después:

| Dispositivo / Viewport | Layout principal | Navegación | Interacción clave |
| :--- | :--- | :--- | :--- |
| **Android pequeño (`360×800`)** | 1 columna; hero compacto | Barra inferior táctil fija (`Biblioteca`, `Favoritos`, `Stats`, `Ajustes`) | Tap targets `≥44×44 px`, `safe-area-inset-*`, drawers inferiores para filtros y fichas |
| **iOS (`390×844`)** | 1 columna + respiración | Barra inferior táctil con soporte `viewport-fit=cover` | Gestos naturales, sin hover obligatorio |
| **Tablet (`768×1024`)** | 2 columnas equilibradas | Barra superior compacta o rail lateral colapsable | Layout adaptable vertical/horizontal |
| **Laptop (`1280×720`)** | 3 columnas + hero editorial ancho | Navegación superior limpia con buscador visible | Atajos de teclado (`/`, `Esc`) |
| **Desktop (`1440×900`)** | 3–4 columnas (máx. ancho contenido `1400 px`) | Navegación superior editorial + tooltips | Iluminación ambiental y transiciones sutiles |
| **Móvil horizontal (`844×390`)** | Compactación de header; prioridad total al canvas/tablero en `/game/:id` | Botón flotante discreto "Menú HUB" | Sin scroll doble ni elementos tapando controles |

---

## 6. Checklist de accesibilidad (WCAG AA)

- Contraste mínimo `4.5:1` en texto normal y `3:1` en texto grande/iconos interactivos.
- `SkipLink` ("Saltar al catálogo") y foco visible claro (`focus-visible:ring-2`).
- Navegación completa por teclado (Tab, Enter, Space, Escape para cerrar modales/drawers).
- Preferencia `prefers-reduced-motion` detectada y respetada + interruptor manual en `/settings`.
- Etiquetas `aria-label` descriptivas en controles de icono y regiones semánticas (`<header>`, `<main>`, `<nav>`).
