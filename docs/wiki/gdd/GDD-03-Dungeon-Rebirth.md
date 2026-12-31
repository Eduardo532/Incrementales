# GDD-03 — Dungeon Rebirth

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `dungeon-rebirth` · **DB:** `inc_game_dungeon-rebirth` · **Tema:** `data-game-theme="dungeon-rebirth"`

---

## 1. Concepto
Desciendes por una catedral subterránea que se reconstruye tras cada caída. En lugar de ser un auto-battler pasivo, el núcleo táctico es **programar reglas condicionales de combate (estilo Gambit)** para tu aventurero, elegir rutas entre salas con riesgo/recompensa y empuñar **reliquias malditas** que alteran profundamente cada expedición mientras reconstruyes el Santuario permanente.

## 2. Género
Roguelite / Incremental / Exploración.

## 3. Público objetivo
- **Casual:** disfruta ver progresar a su héroe, probar equipo nuevo y desbloquear mejoras en el Santuario.
- **Promedio:** optimiza rutas, cambia tácticas frente a jefes y descubre sinergias entre clases y reliquias.
- **Optimizador:** diseña Gambits perfectos, encadena maldiciones para multiplicar botín y supera pactos de ascensión altos.

## 4. Mecánicas
- **Exploración por nodos / salas** (combate, élite, santuario, mercader, evento narrativo, forja, jefe).
- **Combate táctico automatizado + intervención activa:** ejecutas tus reglas Gambit (`SI HP < 35% -> USAR poción`, `SI enemigo tiene escudo -> Habilidad perforante`) con opción de pausa y órdenes manuales críticas.
- **5 clases jugables** con recursos y árboles de run propios (Centinela, Arcanista, Cazador de Sombras, Alquimista de Guerra, Cronomante).
- **Objetos y reliquias aleatorias** (incluidas reliquias malditas con alto beneficio y coste táctico real).
- **Metaprogresión del Santuario:** reconstruyes alas permanentes que desbloquean ranuras Gambit, bancos de runas, mercaderes y modos de dificultad (no meros `+1% ataque`).
- **Enemigos con comportamientos distintos y jefes multifase** con mecánicas telegráficas.
- **Semillas de expedición** reproducibles para desafíos diarios/comparación.

## 5. Bucle principal de juego
- **Micro-bucle (1–4 min):** elegir sala en el mapa, ajustar regla Gambit o equipo antes de entrar, ejecutar combate con intervención táctica puntual y elegir recompensa.
- **Meso-bucle (25–50 min):** completar una expedición (*run*) hasta derrotar al jefe de estrato o retirarse/caer conservando Esencia de Memoria.
- **Macro-bucle (4–7 h):** invertir en el Santuario, desbloquear clases/pactos, vencer un estrato completo y avanzar a la siguiente capa de la catedral.

## 6. Sistema de progresión
6 estratos de dificultad creciente + gestión del Santuario permanente, 5 clases con maestrías propias, 120+ objetos/reliquias, 35+ tipos de enemigos/élites, 12 jefes (2 alternativos por estrato) y 55 logros.

## 7. Economía
- **De expedición (se reinicia en cada run):** Oro de mazmorra, Llaves, Cargas de reliquia, Pociones.
- **Permanente (Santuario):** Esencia de Memoria, Cenizas de Jefe, Runas grabadas, Planos de Santuario.
- **Sumideros:** compras de mercader, purificación/reforja en run, ampliación del Santuario y desbloqueo de ranuras/clases.

## 8. Balance
- La primera victoria del Estrato 1 debe sentirse alcanzable entre intentos 3 y 6 aprendiendo patrones y sinergias.
- Ningún jefe es un muro de estadísticas puras: todos tienen una debilidad o mecánica contrarrestable ajustando el equipo y los Gambits.
- Metaprogresión con tope equilibrado por estrato para conservar la tensión táctica roguelite.

## 9. Interfaz
- **Desktop (`1440×900`):** arena de combate clara en el centro, mapa ramificado lateral/expandible y panel de Gambits/inventario con arrastrar-o-clic sencillo.
- **Móvil (`360×800` / `390×844`):** combate en la mitad superior, barra de acciones rápidas/pausa en el pulgar y pestañas inferiores (`Mapa`, `Gambits`, `Equipo`, `Reliquias`). Todo ordenable con botones `▲/▼` además de arrastre táctil.
- **Accesibilidad:** intenciones enemigas con iconos claros + texto tooltip, log de combate legible con pausas configurables.

## 10. Dirección artística
- **Estética:** Grimorio claroscuro — piedra gótica, vitrales cálidos, cera sellada, metales oxidados y destellos de alquimia/éter.
- **Paleta hexadecimal:**
  - Fondo: `#120E18` · Superficie: `#1E1826` · Elevada: `#2B2235`
  - Acento sangre/peligro: `#E11D48`
  - Acento santuario/oro antiguo: `#F59E0B`
  - Acento arcano/éter: `#14B8A6` · Texto: `#F4F1F7` / `#B4A9C2`
- **Tipografía:** `Cinzel` (títulos de estrato y jefes), `Inter` (lectura táctica), `JetBrains Mono` (daño, turnos, semillas).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Atmospheric dark fantasy roguelite illustration of an endless gothic cathedral descending into glowing subterranean chambers, obsidian stone #120E18, warm amber torchlight #F59E0B, crimson rune seals #E11D48, misty teal abyssal glow #14B8A6, painterly woodcut-inspired clarity, no text."`
  - *Iconografía:* `"Engraved gothic relic and enemy intent icons (shield break, bleed, curse, heal, stun, boss crown), crisp silhouette vector art."`

## 11. Sonido
- Impactos diferenciados por tipo de arma/estado, sonido de pergamino al abrir eventos o configurar Gambits, campana grave al entrar a sala de jefe y música/ambiente coral discreto opcional.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (parcial), `time`, `resources`, `incremental` (Santuario), `progression`, `roguelite` (PRNG semilla + loot ponderado), `inventory`, `events`, `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/dungeon-rebirth/logic/`):** motor de combate por turnos determinista, evaluador de reglas Gambit con prioridades y generador de grafo de salas conectado.
- **Persistencia:** `inc_game_dungeon-rebirth` (`schemaVersion: 1`); guarda tanto la meta-progresión como la expedición en curso sala por sala (permite recargar sin perder la run).

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Progresión pasiva mínima opcional —ej. recolección pasiva del Santuario— **NO** sumada.)*

| Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Cripta de Ceniza (Estrato 1)** | Dominar combate, rutas y primeros Gambits | Exploración, 3 slots Gambit, loot básico | Centinela y Arcanista, wing básica de Santuario | **4 h** | — | Descubrir eventos secretos y élite opcional | Derrotar a uno de los 2 jefes de Estrato 1 | Gestión de pociones y telegráficos |
| **2. Catacumbas del Eco (Estrato 2)** | Desbloquear sinergias y reliquias malditas | Reliquias malditas, forja en run, estados alterados | Cazador de Sombras, runas T1, 6 nuevos enemigos | **5 h** | ~0.5 h | Run sin purificar maldiciones | Vencer jefe de Estrato 2 y 3 alas del Santuario | Enemigos que escudan/curan y sangrado |
| **3. Nave de los Vitrales (Estrato 3)** | Ampliar Gambits condicionales y clases avanzadas | 6 slots Gambit, bifurcaciones de clase, mercader | Alquimista de Guerra, reliquias raras, jefes dobles | **6 h** | ~0.5 h | Coleccionar recetas de forja en mazmorra | Completar Estrato 3 con al menos 2 clases | Inmunidades rotativas y control de tiempo |
| **4. Relicario Sumergido (Estrato 4)** | Enfrentar élites coordinadas y jefes multifase | Sinergias elementales, contratos de riesgo | Cronomante, ranura de reliquia extra, Pactos T1 | **6 h** | ~1 h | Probar semillas curadas de desafío | Superar jefe multifase de Estrato 4 | Terreno que altera costos y curación |
| **5. Campanario Invertido (Estrato 5)** | Dominar combinaciones de maldición + build | 8 slots Gambit, meta-runas combinables | Artefactos únicos, banco de builds guardadas | **6 h** | ~1 h | Completar 3 pactos de dificultad simultáneos | Derrotar al Guardián de las Campanas | Enemigos que contraatacan reglas repetidas |
| **6. Corazón del Renacer (Estrato 6)** | Conquistar la catedral y cerrar el ciclo | Todas las mecánicas, jefes de fase 3, pactos | Final verdadero, modo Ascensión infinita | **7 h** | ~1 h | Jefes alternativos ocultos | Vencer al Arquitecto del Renacer | Gestión simultánea de maldición, recursos y fase |
| **7. Consolidación del Santuario** | Completar historia del Santuario y pruebas de clase | Revisión transversal de builds y pactos | 5 maestrías de clase, códice de reliquias | **4 h** | — | Desafíos de semilla semanal local | Cerrar arco principal de las 5 alas | Sinergias cruzadas entre clases |
| **TOTAL** | **6 estratos + Santuario** | **Roguelite táctico + Gambits** | **5 clases, 120+ objetos, 55 logros** | **38 h** | **~2–4 h** | **+30 h Ascensión/clases** | **Final verdadero + Santuario** | **Jefes multifase y anti-patrón** |

- **Perfiles estimados:** Casual `50–60 h` · Promedio **`38 h`** · Optimizador `31–34 h`.

## 14. Distribución de contenido
- **Inicio (0–9 h):** aprendizaje de mapa, Gambits básicos y desbloqueo de clases/Santuario.
- **Nudo (9–27 h):** explosión de combinaciones de reliquias malditas, nuevas clases y élites coordinadas.
- **Endgame (27–38 h+):** Estrato 6, final verdadero y escalada de Pactos de Ascensión.

## 15. Rejugabilidad
- **5 clases × múltiples arquetipos** + **10 Pactos de Ascensión** acumulables.
- **Semillas reproducibles** y modo de retos sin meta-bonos (*Purista*).

## 16. Criterios de aceptación
- Motor de combate 100% determinista bajo misma semilla + mismos Gambits/acciones.
- Expedición en curso restaurable intacta tras recargar el navegador.
- Editor Gambit operable con comodidad mediante táctil (`▲/▼` + selector) y teclado.
- Simulación de balance comprueba que ninguna clase sea inviable o trivialice el juego (<30 h).
