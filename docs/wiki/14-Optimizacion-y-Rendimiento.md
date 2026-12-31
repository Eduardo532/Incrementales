# 14 — Optimización de Recursos, Tokens y Rendimiento

> **Entregable #6 (Plan de optimización de recursos y tokens)** del Prompt Maestro.

---

## 1. Optimización de tokens y contexto de IA (Secciones 11.1–11.3)

El proyecto abarcará 10 videojuegos extensos a lo largo de muchas sesiones; gestionar el contexto de forma disciplinada evita trabajo redundante y regresiones:

| Estrategia | Regla práctica |
| :--- | :--- |
| **Leer antes de actuar, no releer** | Consultar primero [`docs/PROGRESS.md`](../PROGRESS.md) y el ADR/GDD específico; evitar volver a escanear todo el repositorio al inicio de cada sesión. |
| **Desarrollo incremental pequeño** | Implementar por hitos verticales acotados (ej. "motor de recursos + tests") antes de pasar a la siguiente capa. |
| **Ediciones quirúrgicas** | Modificar únicamente los rangos necesarios; prohibido reescribir archivos completos si basta un cambio localizado. |
| **Fuente única de decisiones** | Registrar decisiones técnicas en [`17-Registro-de-Decisiones-Arquitectonicas.md`](./17-Registro-de-Decisiones-Arquitectonicas.md) para no re-debatirlas en sesiones futuras. |
| **Sin código especulativo** | No construir sistemas complejos del Core o vistas de juegos antes de que se autoricen y necesiten realmente. |
| **Cierre limpio de sesión** | Actualizar siempre `docs/PROGRESS.md` con estado exacto, tareas completadas, bloqueos y siguiente paso concreto. |
| **Prioridad de calidad intacta** | Nunca recortar pruebas, accesibilidad, profundidad ni las 30 h reales para ahorrar tokens (Sección 11.4). |

---

## 2. Optimización técnica de la plataforma (Sección 11.4)

### Carga y división de código
- **Lazy loading por juego:** `src/registry/catalog.ts` solo importa metadatos ligeros; el módulo y assets de cada título se descargan bajo demanda con `import()` dinámico.
- **Manual chunks (Vite):** separar `react-vendor` / `router` / `radix` para maximizar caché HTTP entre actualizaciones del HUB o juegos.
- **Aislamiento de `break_eternity.js`:** fuera del bundle del HUB; incluido solo en chunks de juegos que requieran `BigNum`.

### CPU, memoria y batería (especialmente en móvil)
- **Simulación desacoplada de React:** los ticks de simulación corren en stores vanilla Zustand; la UI consume snapshots con throttling (`100–250 ms` para contadores numéricos, evitando 60 re-renders/s de árboles React grandes).
- **Fixed timestep acotado:** `maxDeltaMs` por frame para evitar espirales de muerte si el dispositivo se congela momentáneamente.
- **Pausa real al salir o cambiar de pestaña:** `visibilitychange` pausa render/loops intensivos; al regresar, el tiempo transcurrido se resuelve en **un solo cálculo matemático** (`computeOfflineElapsed`) cuando el juego admite progreso pasivo.
- **Limpieza determinista:** `dispose()` obligatorio al salir de `/game/:id` para liberar `requestAnimationFrame`, `setInterval`, `EventListener`s y nodos Web Audio.
- **Memoización selectiva:** usar selectores atómicos en Zustand y virtualización de listas si inventarios/logs superan ~100 filas visibles.

### Red y assets
- **AVIF / WebP** con `loading="lazy"`, `decoding="async"` y dimensiones explícitas (`width`/`height` o `aspect-ratio`) para cero CLS.
- **SVG optimizados** para iconografía y diagramas vectoriales.
- **Preload selectivo:** solo fuentes esenciales del HUB; nunca precargar portadas o assets de los 10 juegos a la vez si no están en pantalla.

### Almacenamiento local (`IndexedDB`)
- **No guardar cada tick:** escritura debounced (`15–30 s`) más eventos críticos y `pagehide`.
- **Logs / historiales acotados:** mantener buffers circulares pequeños (ej. últimas 50 transacciones o 30 días de mercado) en lugar de historiales infinitos que disparen el tamaño de la partida.
- **3 backups rotativos** en lugar de acumulación ilimitada.

---

## 3. Presupuestos de rendimiento (metas verificables)

| Métrica | Meta objetivo |
| :--- | :--- |
| JS inicial del HUB (gzipped) | **`<180 KB`** |
| CSS inicial del HUB (gzipped) | **`<25 KB`** |
| JS adicional por juego al abrirlo (gzipped) | **`<250 KB`** (salvo datos curados justificados) |
| Cumulative Layout Shift (CLS) | **`<0.05`** |
| Largest Contentful Paint (LCP) en 4G simulado | **`<2.5 s`** |
| Tiempo de lectura de guardado al abrir un juego | **`<150 ms`** |
| Latencia de interacción táctil / clic | **`<50 ms`** (objetivo 60 FPS fluidos en UI) |
