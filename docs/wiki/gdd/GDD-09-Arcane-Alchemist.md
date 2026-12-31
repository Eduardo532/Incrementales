# GDD-09 — Arcane Alchemist

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `arcane-alchemist` · **DB:** `inc_game_arcane-alchemist` · **Tema:** `data-game-theme="arcane-alchemist"`

---

## 1. Concepto
Heredas un laboratorio alquímico en ruinas con el objetivo de culminar el *Magnum Opus*. En lugar de consultar una lista plana de recetas, debes **deducir los vectores elementales ocultos de cada ingrediente** mediante experimentación, controlar **curvas térmicas de destilación** y automatizar la producción con homúnculos e instalaciones cada vez más sofisticadas hasta llenar un códice de 150+ fórmulas.

## 2. Género
Incremental / Crafting / Gestión.

## 3. Público objetivo
- **Casual:** disfruta mezclar hierbas, descubrir elixires nuevos y embellecer su laboratorio.
- **Promedio:** lleva notas automáticas de propiedades deducidas, cumple encargos y mejora su destilería.
- **Optimizador:** encuentra rutas de síntesis de mínima impureza, maximiza pureza astronómica y automatiza el códice 100%.

## 4. Mecánicas
- **Recolección y cultivo propio:** invernaderos, extracciones minerales, condensadores de rocío lunar y encargos externos.
- **Deducción elemental real:** cada ingrediente posee 4–5 vectores elementales ocultos (Ignis, Aqua, Terra, Aer, Aether) y nivel de volatilidad; al experimentar, tu cuaderno revela rangos y pistas hasta descubrir la firma exacta.
- **Destilación por curva térmica:** seleccionar secuencia de calor/reposo/presión altera la **pureza y rendimiento** de cada fórmula (desde esencias turbias hasta grado filosofal).
- **Códice de 150+ recetas** con familias (tónicos, catalizadores, transmutaciones, tinturas, elixires prohibitivos) y descubrimiento orgánico.
- **Automatización con homúnculos y aparatos:** una vez descubierta y calibrada una receta, puedes asignarla a un alambique/homúnculo para producción continua.
- **Gestión del laboratorio:** espacio de mesas, ventilación de vapores, cristalización y estabilidad de reactores arcanos.
- **Transmutación / Ascensión (*Gran Destilación*):** reinicio que cristaliza Quintaesencia permanente y abre el nivel siguiente del *Magnum Opus*.

## 5. Bucle principal de juego
- **Micro-bucle (1–5 min):** experimentar combinación en el caldero, registrar pista deducida, ajustar curva térmica o entregar un encargo del gremio.
- **Meso-bucle (30–60 min):** descubrir una familia nueva de recetas, automatizar su cadena en un alambique y ampliar el invernadero.
- **Macro-bucle (4–7 h):** completar los hitos de una etapa alquímica (Nigredo -> Rubedo -> Obra Total) y ejecutar la *Gran Destilación*.

## 6. Sistema de progresión
6 etapas clásicas del *Magnum Opus* (ver Sección 13), **150+ recetas únicas** (sin duplicar simples recolores), 36 ingredientes base/exóticos, 40 mejoras de laboratorio y 50 logros.

## 7. Economía
- **Ingredientes y esencias:** Hierbas, Minerales, Fluidos, Reactivos lunares/solares, Esencias puras (5 elementos).
- **Monedas:** Florines (encargos/venta), Puntos de Tratado (investigación), Impureza/Escoria arcana (sumidero de seguridad), Quintaesencia (meta).
- **Sumideros:** experimentación fallida controlada, cristalización, mantenimiento de homúnculos, cristalería fina y expansión de invernaderos.

## 8. Balance
- Experimentar nunca castiga de forma cruel: incluso un fallo produce pistas sobre vectores elementales y residuos aprovechables.
- El **Cuaderno de Laboratorio** recuerda automáticamente todo lo probado para no obligar al jugador a usar papel externo ni repetir mezclas inútiles.

## 9. Interfaz
- **Desktop (`1440×900`):** mesa de alquimia ilustrada al centro (ingredientes -> caldero -> curva térmica -> frasco resultante), inventario botánico a la izquierda y Códice/Encargos a la derecha.
- **Móvil (`360×800` / `390×844`):** pestañas (`Caldero`, `Invernadero`, `Códice`, `Homúnculos`, `Laboratorio`); selección por toque claro con resumen visual de afinidades conocidas antes de mezclar.
- **Accesibilidad:** los 5 elementos tienen forma geométrica alquímica única además de color (no depende de distinguir verde vs. rojo).

## 10. Dirección artística
- **Estética:** Botica nocturna y vidriería esmeralda — verde bosque profundo, oro antiguo, cristal brillante y magenta arcano para fórmulas raras.
- **Paleta hexadecimal:**
  - Fondo: `#0D1916` · Superficie: `#152823` · Elevada: `#1E3831`
  - Acento latón/oro alquímico: `#D9A441`
  - Acento reactivo raro: `#D946EF`
  - Acento esencia viva: `#10B981` · Texto: `#F2EFE7` / `#A7BDB4`
- **Tipografía:** `Cormorant Garamond` (códice y nombres de elixires), `Plus Jakarta Sans` (controles), `JetBrains Mono` (pureza, grados, tasas).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Rich moody editorial illustration of an ornate botanical alchemy workshop at night, emerald glass alembics #10B981, antique brass instruments #D9A441, glowing magenta philosophical reagent #D946EF swirling inside a crystal retort, deep forest bottle-green shadows #0D1916, warm candle highlights, painterly craft, zero text."`
  - *Iconografía:* `"Elegant antique alchemical symbols for 5 elements (Ignis, Aqua, Terra, Aer, Aether) and laboratory glassware (retort, mortar, vial, greenhouse, homunculus seal), fine brass line art."`

## 11. Sonido
- Burbujeo sutil en destilación, tintineo cristalino al embotellar una fórmula, sonido de mortero/hojas y campana vítrea suave al descubrir una receta nueva.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (`BigNum` para escalado endgame), `time`, `resources`, `incremental`, `progression`, `inventory`, `events` (encargos/lunas), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/arcane-alchemist/logic/`):** motor determinista de vectores elementales, evaluador de curvas térmicas/pureza, grafo de inferencia para pistas del cuaderno y planificador de homúnculos.
- **Persistencia:** `inc_game_arcane-alchemist` (`schemaVersion: 1`); comprime registros del cuaderno como máscaras/índices de recetas conocidas para mantener saves compactos.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Destilación pasiva offline de homúnculos **NO** sumada a las 36 h activas.)*

| Etapa (*Magnum Opus*) | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Calcination (Taller Inicial)** | Recolectar y deducir los 8 ingredientes base | Recolección, mezcla de 2, cuaderno de pistas | 20 recetas T1, mortero, invernadero T1 | **4 h** | ~1 h | Rellenar firmas 100% base | Descubrir 14 recetas y primer encargo | Identificar vectores sin desperdicio |
| **2. Nigredo (Destilación)** | Controlar curvas térmicas y pureza | Alambique, calor/reposo, volatilidad, impureza | 25 recetas T2, cristalización, ventilación | **6 h** | ~2–3 h | Lograr elixir 95% pureza manual | Estabilizar 3 recetas puras y *Destilación T1* | Reacciones que hierven o se descomponen |
| **3. Albedo (Purificación)** | Automatizar con primeros homúnculos | Mezclas de 3, homúnculos asignables, esencias | 28 recetas T3, cultivos lunares, 12 mejoras | **6 h** | ~2–4 h | Encargos nobles con pureza mínima | Automatizar 4 cadenas y abrir sala blanca | Equilibrar suministro de cultivos y vapor |
| **4. Citrinitas (Transmutación)** | Dominar reactivos raros y cadenas largas | Fases de luna/estación, catalizadores, `BigNum` | 30 recetas T4, horno solar, transmutadores | **7 h** | ~2–4 h | Descubrir 5 fórmulas secretas del gremio | Transmutar primer metal noble estable | Volatilidad encadenada y coste energético |
| **5. Rubedo (Obra Roja)** | Síntesis de alta complejidad y laboratorio total | Mezclas de 4+, reactores arcanos, **Destilación T2** | 28 recetas T5, elixires de maestría | **7 h** | ~2–3 h | 6 encargos de Archivo Prohibido | Completar 3 pilares de la Piedra | Gestión de impurezas críticas de alto nivel |
| **6. El Magnum Opus** | Culminar la Gran Obra y completar el Códice | Todas las herramientas, pureza trascendente | 25+ recetas finales (150+ totales), modo libre | **6 h** | ~1–3 h | Códice 100% perfecto grado Oro | Forjar la Piedra Filosofal | Fórmulas de 5 elementos con margen térmico estrecho |
| **TOTAL** | **6 etapas alquímicas** | **Deducción elemental + curvas + homúnculos** | **150+ recetas, 50 logros** | **36 h** | **~10–18 h** | **+22 h códice 100%** | **La Piedra Filosofal** | **Deducción real y pureza** |

- **Perfiles estimados:** Casual `48–58 h` · Promedio **`36 h`** · Optimizador `30–33 h`.

## 14. Distribución de contenido
- **Inicio (0–10 h):** descubrimiento táctil de vectores y primera automatización.
- **Nudo (10–29 h):** homúnculos, fases lunares, transmutaciones y expansión del laboratorio.
- **Endgame (29–36 h+):** fórmulas de 5 elementos, Piedra Filosofal y completado del códice.

## 15. Rejugabilidad
- **Modo semilla alquímica** (los vectores ocultos de ingredientes se permutan de manera consistente para volver a experimentar deducción real sin memorizar guías).
- **Retos de laboratorio compacto** y **códice de perfección grado Oro**.

## 16. Criterios de aceptación
- El cuaderno deduce y actualiza pistas correctamente sin revelar respuestas por error ni ocultar datos ya descubiertos.
- Las 150+ recetas son únicas, verificadas y tienen al menos una ruta reproducible en Vitest.
- Símbolos alquímicos diferenciados por forma + color; operable con toques simples en `360×800`.
- Automatización offline de homúnculos consistente con el cálculo en tiempo real.
