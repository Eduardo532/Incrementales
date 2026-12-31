# GDD-04 — The Last Expedition

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `the-last-expedition` · **DB:** `inc_game_the-last-expedition` · **Tema:** `data-game-theme="the-last-expedition"`

---

## 1. Concepto
Comandas una caravana de exploración a través de un mundo fracturado compuesto por **5 biomas hostiles** hasta alcanzar la baliza final en la Gran Travesía. Cada hexágono recorrido consume suministros, somete a la tripulación a **clima dinámico y dilemas narrativos con consecuencias duraderas**, y deja **balizas de cartografía permanentes** que enriquecen futuras expediciones.

## 2. Género
Roguelite / Supervivencia / Estrategia.

## 3. Público objetivo
- **Casual:** disfruta la atmósfera de exploración, los dilemas narrativos y descubrir regiones nuevas.
- **Promedio:** planifica rutas óptimas según clima, capacidad de carga y moral.
- **Optimizador:** busca rutas de alto riesgo por reliquias raras con márgenes milimétricos de comida y combustible.

## 4. Mecánicas
- **Mapa hexagonal procedural por bioma** con niebla de guerra, puntos de interés, atajos y zonas de peligro.
- **Supervivencia de recursos tangibles:** raciones, agua, combustible, integridad del vehículo/trineo, botiquines y **moral de la tripulación**.
- **Condiciones ambientales dinámicas:** ventiscas, tormentas de polvo, lluvia ácida, radiación solar, frío extremo que modifican visibilidad y consumo.
- **Tripulación con roles y rasgos:** médico, ingeniero, explorador, diplomático; las decisiones afectan estrés, lealtad y eventos disponibles.
- **Eventos aleatorios y narrativos ramificados** con consecuencias persistentes durante toda la expedición.
- **Equipamiento y mejoras de convoy:** gestionar peso/espacio entre herramientas, blindaje y provisiones.
- **Progresión entre expediciones (Cartografía Permanente):** cada expedición añade datos al Atlas (rutas seguras, alijos descubiertos, diarios) y desbloquea nuevos módulos de inicio y balizas.

## 5. Bucle principal de juego
- **Micro-bucle (2–5 min):** leer pronóstico climático, elegir siguiente hexágono, resolver evento o gestionar acampada (reparar, racionar, explorar o descansar).
- **Meso-bucle (30–60 min):** cruzar un bioma completo y decidir si arriesgarse por ruinas de alto valor o priorizar supervivencia.
- **Macro-bucle (5–7 h):** completar expediciones para cartografiar biomas, desbloquear mejoras de convoy y preparar el asalto a la Gran Travesía.

## 6. Sistema de progresión
5 biomas diferenciados + Gran Travesía final, 18 módulos de convoy, 12 perfiles de especialistas, 140+ eventos narrativos únicos con múltiples desenlaces y 44 logros.

## 7. Economía
- **De expedición:** Raciones, Agua, Combustible, Chatarra/Repuestos, Medicinas, Moral (0–100), Datos de campo.
- **Permanente (Base del Atlas):** Fragmentos de Atlas, Planos de Convoy, Memorias de Campo.
- **Sumideros:** desplazamientos climáticos adversos, reparaciones, rescates, intercambio con asentamientos nómadas y mantenimiento de balizas.

## 8. Balance
- **100% juego activo** (`0 h` pasivas): toda la duración nace de planificación táctica, exploración y toma de decisiones.
- Eventos diseñados para evitar muertes instantáneas injustas ("RNG kill"): siempre existe al menos una salida mitigada con coste de recursos o moral.

## 9. Interfaz
- **Desktop (`1440×900`):** mapa hexagonal táctico protagonista con estética de atlas impreso, barra inferior de recursos/tripulación y tarjetas de dilema narrativo a la derecha.
- **Móvil (`360×800` / `390×844`):** mapa con zoom/pan táctil nativo y selección por toque claro; eventos mostrados en drawer/hoja legible con botones grandes `≥48 px`.
- **Accesibilidad:** iconos y tramas cartográficas distintas para peligros climáticos, tamaño de fuente ajustable en eventos narrativos.

## 10. Dirección artística
- **Estética:** Atlas cartográfico de expedición — pizarra ceniza, líneas topográficas, sellos de latón, hielo glaciar y señalización de rescate naranja.
- **Paleta hexadecimal:**
  - Fondo: `#1A1B1E` · Superficie/mapa oscuro: `#262930` · Pergamino de tarjetas: `#D6C7A9` (texto `#1E1B18` con contraste `>10:1`)
  - Acento clima/escarcha: `#67E8F9`
  - Acento bengala/peligro: `#F97316` · Texto HUD: `#F4F3EE`
- **Tipografía:** `Fraunces` o `Libre Baskerville` (diarios y eventos), `Inter` (HUD técnico), `JetBrains Mono` (coordenadas, consumo).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Illustrative expedition atlas key art showing a lone tracked convoy traversing a jagged icy canyon under twilight clouds, topographic contour lines overlaid subtly, slate charcoal #1A1B1E, glacial cyan #67E8F9 ice crevasses, glowing rescue flare orange #F97316, muted parchment accents #D6C7A9, painterly realism, no text."`
  - *Iconografía:* `"Stamped cartography icon set for hex map tiles (shelter, storm, ruin, oasis, beacon, crevasse), clean engraved silhouettes."`

## 11. Sonido
- Viento y tormenta sutiles reactivos al clima del bioma, ruido de papel/mapa al abrir el Atlas, clic de brújula al marcar ruta y acordes acústicos sobrios en acampadas.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `resources`, `progression`, `roguelite` (semillas/eventos), `inventory` (carga convoy), `events` (árbol narrativo), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/the-last-expedition/logic/`):** coordenadas hexagonales axiales (`q,r`), generador de biomas con garantía de ruta viable, simulador de clima/moral y motor de consecuencias diferidas.
- **Persistencia:** `inc_game_the-last-expedition` (`schemaVersion: 1`); guardado automático tras **cada movimiento o resolución de evento** para partidas impecables en móvil.

## 13. Estimación de duración

*(Perfil **Promedio**, **100% juego activo**, sin tiempos de espera pasivos.)*

| Bioma / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Páramos de Ceniza** | Aprender supervivencia, ruta y acampada | Hexágonos, clima suave, raciones, moral | Primeros 3 módulos, 2 especialistas, 25 eventos | **5 h** | 0 h | Rescatar colonos perdidos | Alcanzar la 1ª Baliza y cartografiar rutas | Escasez de agua y polvo abrasivo |
| **2. Glaciar de Viento** | Gestionar frío extremo y combustible | Tormentas cíclicas, congelamiento, abrigos | Calefactores, trineo blindado, 28 eventos | **6 h** | 0 h | Explorar grietas con artefactos antiguos | Cruzar la cordillera y activar Baliza 2 | Visibilidad nula y consumo doble en tormenta |
| **3. Cuenca Salina** | Dominar comercio, trueque y desgaste | Asentamientos nómadas, enfermedad, peso | Depósito auxiliar, purificador, 28 eventos | **6 h** | 0 h | Completar encargo diplomático entre clanes | Alcanzar el puerto seco y Baliza 3 | Corrosión de casco y dilemas morales |
| **4. Selva de Esporas** | Combatir toxicidad y fractura de moral | Esporas rotativas, motines, equipo médico | Filtros biológicos, médico avanzado, 30 eventos | **6 h** | 0 h | Mapear laboratorio biológico abandonado | Superar el dosel tóxico y Baliza 4 | Decisiones que dividen la lealtad del equipo |
| **5. Ruinas del Observatorio** | Descifrar tecnología previa y atajos | Eventos encadenados de misterio, radiación | Balizas activas, mapas ocultos, 30 eventos | **6 h** | 0 h | Reunir 5 fragmentos del Diario Original | Desbloquear coordenadas finales | Amenazas simultáneas y rutas trampa |
| **6. La Gran Travesía** | Encadenar 3 biomas continuos hasta la Cumbre | Modo completo, clima extremo, sinergia total | 4 finales según decisiones y tripulación | **7 h** | 0 h | Final oculto con toda la tripulación viva | Alcanzar y encender la Torre Final | Supervivencia sostenida sin reabastecimiento total |
| **TOTAL** | **5 biomas + Travesía** | **Supervivencia hexagonal + dilemas** | **140+ eventos, 18 módulos, 44 logros** | **36 h** | **0 h** | **+25 h finales alternativos** | **Encender la Torre Final** | **Clima + moral + riesgo/recompensa** |

- **Perfiles estimados:** Casual `48–56 h` · Promedio **`36 h`** · Optimizador `30–33 h`.

## 14. Distribución de contenido
- **Inicio (0–11 h):** supervivencia clara y primeras decisiones con peso en los biomas 1 y 2.
- **Nudo (11–29 h):** diplomacia, moral, misterio y sinergias de equipo en los biomas 3–5.
- **Endgame (29–36 h+):** Gran Travesía encadenada, múltiples finales y desafíos climáticos.

## 15. Rejugabilidad
- **4 finales distintos** determinados por lealtad, alianzas y reliquias transportadas.
- **Tripulaciones iniciales variadas**, semillas del Atlas y modificadores de tormenta permanente.

## 16. Criterios de aceptación
- Todo mapa generado posee al menos una ruta alcanzable con los recursos base (verificado en tests unitarios con 500 semillas).
- Eventos narrativos nunca bloquean ni producen bucles de opción inválida.
- Pan/zoom y toque en hexágonos funcionan con fluidez en `360×800` y horizontal `844×390`.
- Guardado atómico tras cada paso verificado tras recargar la página.
