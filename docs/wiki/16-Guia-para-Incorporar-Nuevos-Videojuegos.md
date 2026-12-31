# 16 — Guía para Incorporar Nuevos Videojuegos

Esta guía estandariza el flujo de **11 pasos** definido en la Sección 14 del Prompt Maestro para integrar cualquiera de los 10 títulos planificados (o futuros) sin romper la arquitectura ni reescribir el HUB.

---

## Regla previa innegociable

**Ningún videojuego puede comenzar a implementarse sin autorización expresa del propietario.** Una vez terminado un título, tampoco se avanza automáticamente al siguiente.

---

## Flujo paso a paso (11 pasos)

### 1. Revisar su documento de diseño (GDD)
- Abrir `docs/wiki/gdd/GDD-XX-<Titulo>.md`.
- Confirmar que las 16 secciones estén actualizadas y que la tabla por etapas sume **≥30 h reales de juego activo** (sin relleno artificial).
- Si el concepto evoluciona, registrar el motivo del cambio y conservar la intención original.

### 2. Identificar sistemas compartidos reutilizables
- Revisar la matriz opt-in en [`07-Core-y-Sistemas-Compartidos.md`](./07-Core-y-Sistemas-Compartidos.md).
- Seleccionar únicamente los módulos del Core que el título necesite (`math`, `resources`, `incremental`, `roguelite`, `inventory`, `events`, etc.).

### 3. Definir funcionalidades exclusivas del juego
- Separar claramente la **lógica pura exclusiva** (`src/games/<slug>/logic/` — sin React) de la capa visual.
- No promover código al Core de forma especulativa; solo extraerlo si ya lo usan 2+ juegos.

### 4. Diseñar su interfaz (Desktop y Móvil)
- Seguir el flujo de 10 pasos de [`12-Sistema-de-Assets-y-Diseno-Visual.md`](./12-Sistema-de-Assets-y-Diseno-Visual.md).
- Diseñar primero para móvil (`360×800` / `390×844` / `844×390`) y desktop (`1440×900`) respetando la identidad propia del título y `[data-game-theme="<slug>"]`.

### 5. Preparar los assets
- Generar/exportar SVG, WebP/AVIF y audio ligero.
- Guardar **todo asset exclusivo** dentro de `src/games/<slug>/assets/` para que se empaquete únicamente con su chunk diferido.

### 6. Implementar las mecánicas (de vertical slice a campaña completa)
- Copiar la plantilla `src/games/_template/` hacia `src/games/<slug>/`.
- Crear store Zustand vanilla propio y persistencia aislada en `inc_game_<slug>` con `schemaVersion: 1`, backups rotativos y validador.
- Implementar el contenido completo planificado por etapas (evitar dejar contenido "próximamente" sin terminar en un juego marcado como `Disponible`).

### 7. Integrar el juego en el HUB
- Exportar `default` cumpliendo el contrato `GameModule` en `src/games/<slug>/index.ts`.
- Actualizar la entrada correspondiente en `src/registry/catalog.ts`:
  - Añadir `loadModule: () => import('../games/<slug>')`.
  - Cambiar `status` primero a `'in_development'` durante pruebas internas y solo a `'available'` al pasar todos los criterios.
- No es necesario editar `HubHomePage`, filtros ni rutas manualmente.

### 8. Ejecutar las pruebas
- `pnpm typecheck`, `pnpm lint` (comprobando fronteras de imports).
- Tests unitarios de `logic/` y persistencia/migraciones (`fake-indexeddb`).
- Prueba de **aislamiento**: confirmar que modificar o corromper `inc_game_<slug>` no afecta a ningún otro juego ni al HUB.
- Pruebas E2E Playwright (navegación, recarga, retorno al HUB, 5 viewports + horizontal).

### 9. Validar duración mínima y profundidad
- Ejecutar simulaciones automatizadas de balance para perfiles **Casual / Promedio / Optimizador**.
- Completar el protocolo de 6 pasos de [`19-Planificacion-de-Duracion-30h.md`](./19-Planificacion-de-Duracion-30h.md) y documentar resultados reales en el GDD y `20-Balance-y-Progresion.md`.

### 10. Actualizar la Wiki
- Actualizar estado en `10-Catalogo-de-Videojuegos.md`, `11-Documentos-de-Diseno-GDD.md`, `18-Historial-de-Cambios.md` y el GDD del juego (reflejando decisiones finales y pruebas de duración).
- Si se modificó el Core o un contrato, registrar un ADR en `17-Registro-de-Decisiones-Arquitectonicas.md`.

### 11. Registrar el avance en la hoja de ruta
- Actualizar [`docs/PROGRESS.md`](../PROGRESS.md) y [`02-Hoja-de-Ruta.md`](./02-Hoja-de-Ruta.md).
- Informar al propietario y **detenerse** hasta recibir autorización para el siguiente título.

---

## Checklist rápido de integración

- [ ] Slug único `kebab-case` y `data-game-theme` coinciden.
- [ ] `inc_game_<slug>` aislado y exportable/importable con validación `gameId`.
- [ ] `dispose()` cancela loops, timers, listeners y audio.
- [ ] `flushSave()` ejecuta correctamente al volver al HUB o pasar a segundo plano.
- [ ] Bundle del HUB no creció ni descargó assets del juego al iniciar.
- [ ] Cumple los 16 criterios `CA-01`–`CA-16` de [`01-Inicio-y-Vision.md`](./01-Inicio-y-Vision.md).
