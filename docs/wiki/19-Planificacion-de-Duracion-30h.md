# 19 — Planificación de Duración Mínima de 30 Horas

> **Entregable #14 (Plan de duración mínima de 30 horas para cada videojuego)** del Prompt Maestro.

---

## 1. Regla obligatoria e innegociable

**Cada uno de los 10 videojuegos debe ofrecer un mínimo de 30 horas REALES de experiencia jugable activa de forma individual** (no sumadas entre la plataforma). Preferentemente se apunta a **40–60 horas** para quienes profundicen en sistemas y contenido adicional opcional para completistas.

---

## 2. Distinción estricta: tiempo activo vs. pasivo

| Tipo de tiempo | Definición operativa | ¿Cuenta hacia el mínimo de 30 h? |
| :--- | :--- | :---: |
| **Tiempo de juego activo** | El jugador toma decisiones estratégicas, resuelve puzzles, diseña layouts, explora, combate, experimenta recetas, reconfigura redes o gestiona crisis y eventos. | **SÍ** |
| **Tiempo de progresión pasiva** | El juego genera recursos o avanza automáticamente mientras el usuario no interviene (o con la pestaña cerrada / offline). | **NO** (se documenta por separado como complemento) |

---

## 3. Prohibiciones explícitas contra duración artificial (Sección 7.3)

Ningún GDD ni implementación puede inflar duración mediante:
- Temporizadores que obliguen a esperar sin decisiones nuevas disponibles.
- Costos de mejora desproporcionados creados solo para frenar el avance.
- Repetición obligatoria de tareas idénticas sin evolución mecánica.
- Misiones de relleno que no aporten nuevas reglas o desafíos.
- Bloqueos arbitrarios o sistemas de energía limitadores ("stamina").
- Farmeo excesivo sin recompensas proporcionales.
- Contenido duplicado presentado como novedad.

---

## 4. Tabla maestra consolidada (10 videojuegos)

*(Estimaciones preliminares de diseño para **jugador promedio** sin exploits ni scripts externos. El desglose completo por etapas figura en la Sección 13 de cada GDD.)*

| # | Videojuego | Etapas principales | Activas mín. (campaña/progresión completa) | Pasivas típicas (complemento, NO sumadas) | Casual | Optimizador | Extras / Rejugabilidad (post-mínimo) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **01** | [Infinite Foundry](./gdd/GDD-01-Infinite-Foundry.md) | 6 etapas | **36 h** | ~18–30 h offline | 48–56 h | 30–32 h | +20 h (desafíos de eficiencia, megaproductos) |
| **02** | [Void Corporation](./gdd/GDD-02-Void-Corporation.md) | 6 eras | **35 h** | ~12–22 h offline | 46–54 h | 30–32 h | +18 h (escenarios hostiles, monopolios) |
| **03** | [Dungeon Rebirth](./gdd/GDD-03-Dungeon-Rebirth.md) | 6 estratos + Santuario | **38 h** | ~2–4 h (opcional) | 50–60 h | 31–34 h | +30 h (5 clases, pactos de ascensión) |
| **04** | [The Last Expedition](./gdd/GDD-04-The-Last-Expedition.md) | 5 biomas + Gran Travesía | **36 h** | 0 h (solo activo) | 48–56 h | 30–33 h | +25 h (finales alternativos, tormentas extremas) |
| **05** | [Perfect Arrangement](./gdd/GDD-05-Perfect-Arrangement.md) | 8 capítulos (160+ puzzles) | **34 h** | 0 h (solo activo) | 46–54 h | 30–32 h | +15 h (medallas perfección, contrarreloj opcional) |
| **06** | [Warehouse Architect](./gdd/GDD-06-Warehouse-Architect.md) | 6 instalaciones | **36 h** | ~6–12 h opcional | 46–54 h | 30–33 h | +20 h (contratos SLA, rediseños óptimos) |
| **07** | [Kingdoms of Ash](./gdd/GDD-07-Kingdoms-of-Ash.md) | 5 eras | **40 h** | ~4–8 h opcional | 52–65 h | 32–36 h | +35 h (4 dinastías, árboles de leyes divergentes) |
| **08** | [Neural Network](./gdd/GDD-08-Neural-Network.md) | 6 paradigmas IA | **35 h** | ~16–26 h offline | 45–55 h | 30–32 h | +20 h (arquitecturas de alineación, benchmarks) |
| **09** | [Arcane Alchemist](./gdd/GDD-09-Arcane-Alchemist.md) | 6 etapas (*Magnum Opus*) | **36 h** | ~10–18 h offline | 48–58 h | 30–33 h | +22 h (códice 100%, elixires prohibidos) |
| **10** | [Chronos Protocol](./gdd/GDD-10-Chronos-Protocol.md) | 6 protocolos temporales | **38 h** | 0 h (solo activo) | 50–60 h | 31–34 h | +28 h (líneas ocultas, cero paradojas) |

> **Observación de margen de seguridad:** Los mínimos planificados oscilan entre **34 h y 40 h activas**, asegurando que incluso un **jugador experimentado u optimizador** alcance al menos **30–36 h reales** sin caer por debajo del umbral obligatorio.

---

## 5. Cómo garantiza cada género que esas horas sean reales

- **Incrementales (01, 02, 08, 09):** Cada etapa introduce **un subsistema mecánico distinto** (no solo un número más grande): redes térmicas/reciclaje (`01`), IA rival/patentes/OPA (`02`), topologías y sobreajuste (`08`), deducción de vectores ocultos y curvas térmicas (`09`). Mientras algo produce pasivamente, el jugador optimiza, experimenta, investiga o reconfigura cadenas.
- **Roguelites (03, 04, 10):** Enemigos, eventos y causalidades exigen planificación y adaptación continua; la metaprogresión desbloquea mecánicas y estrategias nuevas (no meros `+2% daño`).
- **Organización y Logística (05, 06):** Progresión basada en variedad real de restricciones espaciales, reglas de interacción y simulación de flujos con feedback visual inmediato (mapas de calor, cuellos de botella).
- **Estrategia / Construcción (07):** Interdependencia entre geografía, población, estaciones, política interna, diplomacia y guerra en 5 eras con crisis y reformas distintas.

---

## 6. Protocolo obligatorio de validación (6 pasos — Sección 7.7)

Ningún juego se declarará terminado sin documentar en su GDD:
1. **Estimación desglosada** por etapa, separando activo vs. pasivo y actividades opcionales.
2. **Simulaciones de progresión** en Vitest con tres perfiles parametrizados (Casual, Promedio, Optimizador).
3. **Detección de muros muertos y cuellos de botella** (ninguna espera sin decisiones activas >15 min).
4. **Auditoría de variedad mecánica:** verificar que cada etapa aporte al menos 1 nueva decisión sistémica.
5. **Ajuste de balance** basado en datos de prueba y playtests reales.
6. **Reporte final de duración** publicado en el GDD y en `18-Historial-de-Cambios.md`.
