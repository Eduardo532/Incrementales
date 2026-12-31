# GDD-05 — Perfect Arrangement

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `perfect-arrangement` · **DB:** `inc_game_perfect-arrangement` · **Tema:** `data-game-theme="perfect-arrangement"`

---

## 1. Concepto
Un juego de organización espacial y puzzles táctiles donde ordenas objetos reales (herramientas, libros, cerámica, especias, muestras, electrónica, botánica, reliquias) dentro de contenedores con espacio limitado. Cada capítulo introduce **restricciones físicas y de afinidad distintas** —fragilidad, peso, zonas de luz/humedad, repulsión, apilamiento y orden de extracción— creando satisfacción visual y cerebral sin reloj obligatorio.

## 2. Género
Organización / Puzzle / Clasificación.

## 3. Público objetivo
- **Casual:** busca relajación estética, cero presión temporal y satisfacción al ordenar.
- **Promedio:** disfruta deducir soluciones limpias y mejorar su calificación de armonía.
- **Optimizador:** persigue estrellas de perfección (mínimo espacio, máxima afinidad) y el modo contrarreloj opcional.

## 4. Mecánicas
- **Empaquetado espacial con poliominós** (rotación 90°, espejo opcional cuando el objeto lo permite, encaje preciso).
- **Clasificación por categoría, color, tamaño y etiqueta** con objetivos variables por nivel.
- **Restricciones evolutivas:**
  - *Peso y fragilidad* (los objetos frágiles no pueden ir debajo de pesados).
  - *Afinidades y repulsiones* (ej. líquidos lejos de libros, vidrio protegido por tela, especias juntas).
  - *Zonas especiales* (húmedas, soleadas, frías, acolchadas, bloqueadas).
  - *Orden de extracción* (en capítulos avanzados, los objetos de acceso rápido deben quedar alcanzables por la abertura).
- **Desafíos contrarreloj opcionales** y metas de "Espacio extra libre".
- **Sistema de pistas escalonadas** (sin resolver de golpe: primero señala restricción, luego zona probable).
- **Generador de retos diarios** determinista por semilla (post-campaña).

## 5. Bucle principal de juego
- **Micro-bucle (1–5 min):** leer restricciones, probar colocación, observar feedback inmediato de armonía/conflictos y reajustar piezas.
- **Meso-bucle (15–35 min):** completar una secuencia de 4–6 niveles de dificultad creciente y alcanzar objetivos secundarios.
- **Macro-bucle (3–5 h):** dominar un capítulo entero (20+ puzzles curados) y abrir el siguiente entorno con una regla nueva.

## 6. Sistema de progresión
**8 capítulos temáticos con 20+ puzzles curados cada uno (160+ niveles verificados por solver)**, más 24 desafíos maestro combinados y colección de sellos de perfección. Progresión abierta dentro de cada capítulo (puedes saltar un nivel difícil y volver luego sin bloqueo frustrante).

## 7. Economía
No emplea monedas incrementales: utiliza **Estrellas de Armonía** (1 base por resolver, 2–3 por objetivos de optimización) que desbloquean paletas estéticas de taller, sellos y niveles bonus. Sin vidas ni sistemas de energía.

## 8. Balance
- **100% juego activo** (`0 h` pasivas).
- Curva en dientes de sierra: cada regla nueva entra primero en un puzzle limpio de 4–6 piezas sin texto denso, y escala progresivamente hasta combinaciones exigentes en los últimos niveles del capítulo.
- **Todo nivel debe tener al menos una solución validada por un solver automatizado** antes de publicarse.

## 9. Interfaz
- **Desktop (`1440×900`):** tablero de contenedor centrado con texturas cálidas táctiles, bandeja lateral de objetos con vista previa y lista compacta de restricciones verificadas en vivo (`✓` / `!`).
- **Móvil (`360×800` / `390×844`):** **soporte dual obligatorio**: arrastrar-y-soltar con *pointer events* **y** modo "tocar objeto -> tocar celda" con botón grande de rotar/deshacer para máxima precisión en pantallas pequeñas.
- **Accesibilidad:** alto contraste entre formas y categorías, **ninguna restricción basada solo en color** (cada familia tiene icono y textura propia), teclado completo (`WASD`/flechas + `R` rotar + `Enter` colocar + `Z` deshacer).

## 10. Dirección artística
- **Estética:** Taller artesanal cálido en **modo claro** (contraste intencional dentro del ecosistema oscuro del HUB) — papel algodón, madera de nogal, terracota, verde salvia y cerámicas esmaltadas.
- **Paleta hexadecimal:**
  - Fondo escritorio: `#F7F3EC` (alternativa modo tenue opcional `#1D1B18` para juego nocturno)
  - Superficie contenedor: `#EFE8DC` · Marco madera: `#5C4B3B`
  - Acento terracota: `#D96B43` · Salvia: `#6B9080` · Azul índigo: `#3B5B92` · Texto: `#24201C` / `#665E54`
- **Tipografía:** `DM Serif Display` (títulos de capítulo), `Plus Jakarta Sans` (objetivos), `JetBrains Mono` (puntuación/tiempo opcional).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Overhead cozy editorial illustration of a wooden artisan cabinet neatly packed with ceramic jars, brass compasses, folded linen, botanical glass vials and clothbound books, warm cream linen background #F7F3EC, terracotta #D96B43, sage green #6B9080, indigo #3B5B92, soft natural daylight shadows, tactile miniature diorama feel, no text."`
  - *Iconografía:* `"Tactile top-down vector props (book, bottle, box, teacup, plant, camera, wrench), subtle warm shading, clear silhouettes for puzzle readability."`

## 11. Sonido
- Paisaje sonoro muy placentero (ASMR sutil): clic de madera al encajar pieza, tintineo suave en vidrio, susurro de papel en libros, acorde armónico cálido al cumplir todas las restricciones. Totalmente desactivable.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `progression` (capítulos/estrellas), `roguelite` (solo PRNG de reto diario), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/perfect-arrangement/logic/`):** motor de grillas poliominó, evaluador de reglas compuestas (fragilidad, afinidad, zonas, extracción) y **solver de verificación** ejecutado en tests Vitest.
- **Persistencia:** `inc_game_perfect-arrangement` (`schemaVersion: 1`); almacena estado por nivel, mejor solución guardada y progreso en curso si se sale a mitad de puzzle.

## 13. Estimación de duración

*(Perfil **Promedio**, **100% juego activo**, `0 h` pasivas. Incluye resolver 160+ puzzles curados y metas secundarias básicas.)*

| Capítulo | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Cajón de Estudio** | Introducir rotación, encaje y clasificación | Poliominós, rotación 90°, categorías | 20 puzzles, tema escritorio | **3 h** | 0 h | Perfección de alineación por color | Resolver ≥14/20 puzzles | Espacios irregulares |
| **2. Alacena de Cocina** | Dominar peso y fragilidad en vertical | Regla frágil/pesado, apilado frontal | 20 puzzles, sellos de cerámica | **4 h** | 0 h | Contrarreloj opcional (5 retos) | Resolver ≥14/20 puzzles | Frágiles con formas en L/T |
| **3. Botica y Especias** | Resolver afinidades y repulsiones | Adyacencia positiva/negativa | 20 puzzles, tema botica clara | **4 h** | 0 h | Máxima armonía sin conflictos | Resolver ≥14/20 puzzles | Olores/líquidos incompatibles |
| **4. Valija de Viaje** | Optimizar orden de extracción | Regla de acceso libre hasta borde | 20 puzzles, sellos de expedición | **4 h** | 0 h | Bonus "todo a mano" | Resolver ≥14/20 puzzles | Bloqueo por objetos grandes |
| **5. Taller de Óptica** | Adaptarse a zonas de luz y humedad | Celdas protegidas, acolchadas, frías | 20 puzzles, lentes y carretes | **4 h** | 0 h | Resolver con 2+ celdas libres extra | Resolver ≥14/20 puzzles | Zonas mutables por puerta |
| **6. Archivo de Cartas** | Combinar extracción + afinidad + forma | Reglas triples en tableros mayores | 22 puzzles, cofres sellados | **5 h** | 0 h | Retos de archivo nocturno | Resolver ≥16/22 puzzles | Piezas con doble etiqueta |
| **7. Cámara de Reliquias** | Resolver tableros asimétricos con piezas fijas | Obstáculos fijos, piezas ancladas | 22 puzzles, vitrina museo | **5 h** | 0 h | Estrellas oro en las 6 vitrinas | Resolver ≥16/22 puzzles | Simetrías forzadas opcionales |
| **8. La Colección Maestra** | Integrar todas las restricciones del juego | Todas las reglas combinadas + multi-cajón | 24 puzzles finales + retos diarios | **5 h** | 0 h | 24 retos maestro + semilla diaria | Completar la galería final | Organización simultánea en 2 bandejas |
| **TOTAL** | **8 capítulos (168 puzzles)** | **Empaquetado espacial con reglas reales** | **168 niveles verificados + sellos** | **34 h** | **0 h** | **+15 h medallas/diarios** | **Galería Maestra** | **Interacción real de restricciones** |

- **Perfiles estimados:** Casual `46–54 h` · Promedio **`34 h`** · Optimizador `30–32 h`.

## 14. Distribución de contenido
- **Inicio (0–7 h):** satisfacción inmediata y dominio de forma/fragilidad.
- **Nudo (7–24 h):** afinidades, extracción, zonas ambientales y tableros dobles.
- **Endgame (24–34 h+):** puzzles con obstáculos fijos, doble bandeja, perfección y generador diario.

## 15. Rejugabilidad
- **3 estrellas por puzzle** (solución base, armonía máxima, eficiencia espacial).
- **Modo contrarreloj opcional** y **retos diarios deterministas** por semilla (sin afectar la campaña base).

## 16. Criterios de aceptación
- 100% de los 168 puzzles curados verificados como resolubles por solver automático en Vitest.
- Controles táctiles ("tocar para colocar" + arrastre) y de teclado (`WASD`, `R`, `Z`) sin solapamientos en `360×800`.
- Alternativa visual clara al color en todas las restricciones y categorías.
- Progreso de puzzle parcial persistido al recargar o volver al HUB.
