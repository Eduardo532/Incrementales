# 18 — Historial de Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

---

## [Sin liberar — Fase 0: Auditoría, Planificación y Arquitectura]

### Añadido
- Auditoría completa del repositorio `Eduardo532/Incrementales`, GitHub Wiki, entorno local y verificación real de Figma MCP (`docs/audit/00-Auditoria-Repositorio.md`), incluyendo la matriz de 14 riesgos técnicos y de diseño (`R-01`–`R-14`).
- Registro vivo de continuidad y estado del proyecto (`docs/PROGRESS.md`).
- Portada concisa en la raíz (`README.md`) enlazando a la documentación estructurada.
- Conjunto completo de **20 páginas Wiki** + `Home.md` + `_Sidebar.md` preparadas localmente en `docs/wiki/`:
  - Visión y 16 criterios generales de aceptación (`01`).
  - Hoja de ruta Fases 0–6 sin fechas arbitrarias (`02`).
  - Arquitectura general, diagrama de capas y contratos TypeScript de referencia (`03`).
  - Estructura actual y objetivo del repositorio (`04`).
  - Evaluación y justificación tecnológica propuesta (`05`).
  - Convenciones de desarrollo, fronteras ESLint y Definition of Done (`06`).
  - Inventario del Core compartido y matriz de adopción opt-in (`07`).
  - Estrategia de persistencia independiente `IndexedDB` por juego (`08`).
  - Diseño conceptual, UX y responsive mobile-first del HUB (`09`).
  - Catálogo maestro de los 10 videojuegos (`10`).
  - Índice y plantilla oficial de 16 secciones para GDDs (`11`).
  - Plan de identidad visual y flujo Figma AI / MCP (`12`).
  - Estrategia de pruebas y matriz responsive Playwright (`13`).
  - Plan de optimización de recursos, tokens IA y presupuestos de rendimiento (`14`).
  - Guía de instalación (`15`).
  - Guía de 11 pasos para incorporar nuevos videojuegos (`16`).
  - Registro de Decisiones Arquitectónicas `ADR-001`–`ADR-008` (`17`).
  - Este historial de cambios (`18`).
  - Planificación consolidada de duración mínima de 30 horas activas (`19`).
  - Marco de balance y progresión (`20`).
- **10 Documentos de Diseño preliminares (GDDs)** completos en `docs/wiki/gdd/` (`GDD-01` a `GDD-10`), cada uno con sus 16 secciones obligatorias, brief visual para Figma AI y tabla de duración por etapas ≥34 h activas reales.

### No realizado (intencionalmente, según alcance de Fase 0)
- No se creó `package.json`, no se instalaron dependencias ni se escribió código fuente de aplicación o videojuegos.
- No se crearon archivos ni exportaron assets en Figma.
- No se realizaron commits ni push al repositorio principal ni a la GitHub Wiki remota.
