# GDD-01 — Infinite Foundry

> **Estado:** `Disponible · v1.0.0` (implementado en Fase 4 — desplegable en GitHub Pages).
> **Slug:** `infinite-foundry` · **DB:** `inc_game_infinite-foundry` · **Tema:** `data-game-theme="infinite-foundry"`
> **Figma:** [`Game 01 — Infinite Foundry`](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ) (`fileKey: BcNJddqg1fwdlEUJwzrCqZ`)

---

## 1. Concepto
Diriges una fundición autónoma que nace como un taller manual de carbón y chatarra y evoluciona hasta convertirse en una megafundición orbital capaz de forjar aleaciones exóticas y colectores estelares. El gancho diferenciador no es solo escalar números, sino **diseñar cadenas interdependientes con equilibrio térmico, energético y reciclaje de residuos** donde cada expansión exige replantear la eficiencia real de la planta.

## 2. Género
Incremental / Automatización / Gestión industrial.

## 3. Público objetivo
- **Casual:** disfruta ver crecer las líneas de fundición y optimizar de forma relajada.
- **Promedio:** busca equilibrar insumos, energía y calor para desbloquear la siguiente era industrial.
- **Optimizador:** persigue ratios exactos 1:1 sin desperdicio, overclocking seguro y prestigios mínimos en desafíos de eficiencia.

## 4. Mecánicas
- Producción manual inicial que cede paso a cadenas automatizadas multipaso.
- **Recursos interdependientes** (mineral -> lingotes -> placas -> circuitos -> metamateriales) con subproductos (escoria, calor residual).
- **Gestión energética y térmica:** cada máquina genera calor; superar umbrales reduce rendimiento o exige refrigeración/cogeneración.
- **Reciclaje en circuito cerrado:** reprocesar chatarra y escoria multiplica el margen sin depender de esperar más mineral.
- **Automatización programable:** reglas simples de prioridad ("si almacén >80%, desviar a investigación").
- **Investigación tecnológica** con ramas excluyentes temporales (eficiencia energética vs. producción bruta vs. reciclaje).
- **Reinicios con bonificaciones permanentes (*Reforja*)** que desbloquean planos orbitales y arquitecturas de planta distintas.
- **Desafíos de optimización** (cero escoria, límite de potencia, planta compacta).

## 5. Bucle principal de juego
- **Micro-bucle (1–5 min):** inspeccionar cuello de botella, ajustar asignaciones de hornos/refrigeración, activar mejora o recalibrar ruta de reciclaje.
- **Meso-bucle (30–90 min):** completar una cadena nueva, desbloquear investigación clave y reequilibrar la red eléctrica tras un pico de consumo.
- **Macro-bucle (4–8 h):** alcanzar el hito de etapa, decidir el momento óptimo de *Reforja* para obtener Núcleos de Diseño y abrir la siguiente capa industrial.

## 6. Sistema de progresión
6 etapas industriales consecutivas (ver Sección 13), árbol tecnológico de 65+ nodos en 4 ramas (Metalurgia, Energía, Automatización, Orbital), 3 rangos de *Reforja* permanente y 48 logros declarativos vinculados a hitos de diseño (no solo a cifras astronómicas).

## 7. Economía
- **Primarios:** Mineral bruto, Carbón/Combustible, Agua/Refrigerante, Chatarra.
- **Intermedios:** Hierro/Cobre, Acero, Silicio, Polímeros, Aleaciones térmicas, Microconductores.
- **Endgame / Meta:** Materia orbital, Plasma estabilizado, Puntos de Ciencia, Núcleos de Diseño (moneda de *Reforja*).
- **Sumideros:** mantenimiento energético, investigación, expansión de módulos, contratos de fundición y catalizadores de estabilidad térmica.

## 8. Balance
- `BigNum` obligatorio desde Etapa 4 para evitar desbordamientos.
- Primer prestigio (*Reforja*) accesible en torno a las 4–5 h activas, acelerando `2.5×–3.5×` la etapa inicial mientras abre la Etapa 3 con mecánicas nuevas.
- Ningún cuello de botella debe bloquear decisiones por más de 15 min: siempre existen optimizaciones de ratios, contratos laterales o investigación secundaria activos.

## 9. Interfaz
- **Desktop (`1440×900` / `1280×720`):** vista de **esquema de planta en bloques conectados** al centro, barra lateral izquierda de recursos/energía/calor y panel derecho contextual (inspector de línea, árbol tecnológico o contratos).
- **Móvil (`360×800` / `390×844`):** pestañas inferiores táctiles (`Planta`, `Cadenas`, `I+D`, `Reforja`), nodos apilados expandibles con controles `±`/`×1`/`×10`/`Max` `≥44×44 px` y cabecera fija ultracompacta de balance energético/térmico.
- **Accesibilidad:** alertas térmicas con icono + patrón rayado + texto (no solo rojo/verde), navegación por teclado y `prefers-reduced-motion` que sustituye partículas de chispas por indicadores estáticos.

## 10. Dirección artística
- **Estética:** Forja brutalista moderna — acero cepillado, manómetros analógicos, chispas de fundición controladas y esquemas técnicos precisos.
- **Paleta hexadecimal:**
  - Fondo: `#14161A` · Superficie: `#1F242C` · Elevada: `#2A313C`
  - Acento térmico principal: `#FF6B1A` (naranja fundición)
  - Acento refrigeración/energía: `#38BDF8` (azul plasma)
  - Alerta / óptimo: `#FACC15` / `#22C55E` · Texto: `#F2F4F7` / `#A7B0BF`
- **Tipografía:** `Barlow Condensed` (títulos industriales), `Inter` (UI legible), `JetBrains Mono` (`tabular-nums` en ratios y temperaturas).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Editorial industrial sci-fi key art of an enormous subterranean steel foundry transitioning upward into an orbital ring smelter, dark slate steel #14161A, molten amber-orange #FF6B1A conduits contrasted against cool blue plasma #38BDF8 cooling towers, dramatic rim lighting, crisp architectural geometry, zero text."`
  - *Iconografía:* `"Flat geometric monoline industrial glyph set (ingot, turbine, heat sink, slag recycler, orbital beam), 24x24 grid, chamfered corners, brushed steel style."`

## 11. Sonido
- Feedback táctil sutil sintetizado vía Web Audio API: golpe metálico seco al accionar prensa, siseo suave de vapor al purgar calor, clic mecánico en mejoras, acorde industrial grave al completar una *Reforja*.
- Ambiente opcional de zumbido de fábrica muy filtrado, desactivado por defecto en móvil o cuando `mute` está activo.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (`BigNum`), `time`, `resources`, `incremental`, `progression`, `inventory` (parcial para módulos), `events` (contratos), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/infinite-foundry/logic/`):** solver de flujo de cadenas dirigidas, balance térmico/energético por nodo y reglas automáticas de desvío.
- **Persistencia:** `inc_game_infinite-foundry` (`schemaVersion: 1`), `BigNum` serializado como string, sin guardar historiales infinitos de producción.
- **Rendimiento:** cálculo de grafo topológico solo cuando cambia la estructura o ratios (dirty flag); UI con throttling `150 ms`.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Tiempo pasivo offline complementario **NO** sumado al mínimo de 36 h activas.)*

| Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Taller Artesanal** | Establecer producción base manual y primeros hornos | Clic/prensa manual, mineral -> hierro, combustible, mejoras base | Hornos T1, trituradora, prensa, contratos locales | **4 h** | ~1–2 h | Récords de eficiencia manual | Lograr automatización de acero y 100% suministro | Evitar parar hornos por falta de carbón |
| **2. Fundición Mecanizada** | Construir cadenas multipaso y controlar escoria | Cadenas enlazadas, almacenes, vapor inicial, primer reciclador | Acero, cobre, placas, reciclador T1, **1ª Reforja** | **6 h** | ~3–5 h | Primeros 3 desafíos de fábrica compacta | Completar 1ª *Reforja* y 12 tecnologías | Balance de subproductos (escoria obstruye líneas) |
| **3. Red Eléctrica** | Migrar a energía eléctrica y gestión térmica real | Generadores/consumo MW, calor por módulo, refrigeración líquida | Silicio, circuitos, turbinas de cogeneración, overclock | **6 h** | ~4–6 h | Modo "Cero apagones" durante contratos pico | Estabilizar 10 MW positivos y cadena de circuitos | Sobrecarga térmica y picos por overclock |
| **4. Química y Reciclaje** | Cerrar bucles de materiales y automatizar prioridades | Reactores químicos, reglas `if/then`, polímeros y catalizadores | Aleaciones térmicas, reciclaje circuito cerrado, drones | **7 h** | ~4–6 h | Optimizar ratio 1:1 en línea de catalizadores | 85%+ eficiencia de reciclaje y rama química | Degradación de catalizadores y rutas cruzadas |
| **5. Complejo Orbital** | Lanzar ascensor espacial y fabricar en microgravedad | Costes de lanzamiento, doble zona (Tierra/Órbita), `BigNum` alto | Microconductores orbitales, colectores solares, *Reforja* T2 | **7 h** | ~4–6 h | Contratos corporativos con límite de masa | Ensamblar el anillo fundidor primario | Logística entre dos zonas térmicas distintas |
| **6. Megafundición Estelar** | Forjar megamateriales y culminar el Horizonte de Energía | Plasma estabilizado, hiper-enfriamiento, sincronización total | Núcleo Estelar, planos infinitos, *Reforja* T3 | **6 h** | ~2–5 h | 6 desafíos maestros (cero escoria, sin overclock) | Completar el Proyecto Helios (final de campaña) | Estabilidad extrema y máxima eficiencia de cadena |
| **TOTAL** | **6 etapas completas** | **Automatización térmica integral** | **65+ tecnologías, 48 logros** | **36 h** | **~18–30 h** | **+20 h desafíos/endgame** | **Proyecto Helios** | **Curva creciente sin esperas muertas** |

- **Perfiles estimados:** Casual `48–56 h` · Promedio **`36 h`** · Optimizador `30–32 h`.

## 14. Distribución de contenido
- **Inicio (0–10 h):** aprendizaje táctil de cadenas y primera *Reforja*.
- **Nudo (10–23 h):** energía, calor, química y automatización programable (pico de decisiones de ingeniería).
- **Fase avanzada / Endgame (23–36 h+):** logística Tierra-Órbita, megafundición y retos opcionales de maestría.

## 15. Rejugabilidad
- **9 desafíos estructurales** (cambian reglas físicas, ej. "sin almacenes", "calor ×2", "solo energía solar").
- **3 filosofías de *Reforja*** (Gigaplanta, Circuito Verde, Enjambre Compacto) que permiten completar el juego con diseños radicalmente distintos.

## 16. Criterios de aceptación
- [x] Solver de grafo (`logic/plantSolver.ts`) sin ciclos infinitos ni fugas `NaN`/`Infinity` en `BigNum`, verificado en `plantSolver.test.ts` (6 tests).
- [x] Cadenas y recetas evaluadas en tiempo real y en simulación offline acotada (`MAX_OFFLINE_SECONDS = 28800`, 8 h).
- [x] Responsive verificado en Playwright en los 6 viewports (`1440×900`, `1280×720`, `768×1024`, `360×800`, `390×844`, `844×390`) mediante `tests/e2e/infinite-foundry.spec.ts`.
- [x] Modelo analítico-estratégico (`balance.sim.test.ts`) verifica duración ≥30 h activas (**Optimizador `31.0 h`** · **Promedio `35.6 h`** · **Casual `49.4 h`**, brecha media `≤15 min`) y costos del árbol tecnológico (`>200 000` Ciencia, 5 fases de Helios). *Nota honesta: esta validación es analítica/estructural; el playtest humano completo de ≥30 h sigue pendiente.*
- [x] Aislamiento completo de `inc_game_infinite-foundry`, recuperación/respaldo y retorno limpio al HUB (`isolation.test.ts` + E2E con recarga).

### Resumen de implementación (`v1.0.0`)
- **Datos (`data/`):** `resources.ts` (16 recursos + `slag` + `designCores`), `machines.ts` (27 módulos en 6 etapas, Tierra y Órbita), `techTree.ts` (66 nodos DAG en 4 ramas, 3 grupos de doctrina excluyente), `reforgeAndChallenges.ts` (3 filosofías, 18 mejoras permanentes, 9 desafíos estructurales, 5 fases Helios, 48 logros), `contracts.ts` (12 plantillas).
- **Lógica/estado/persistencia:** `logic/{types,initialState,plantSolver}.ts`, `persistence/storage.ts`, `state/foundryStore.ts` (loop `200 ms`/`1000 ms`, `inFlightSave`, `StrictMode`-safe).
- **UI y tema (`v1.1.0` rediseño brutalista):** `theme.css` (`[data-game-theme="infinite-foundry"]` con chasis de acero cepillado, placas biseladas, rejilla blueprint, actuadores mecánicos y LEDs), `assets/FoundryIcons.tsx` (18 glifos de recurso + 27 glifos de máquina + 17 controles, **0** imports de `lucide-react`), `assets/forge-hearth-bg.webp` (`46.1 KB`), portada HUB `infinite-foundry-cover.webp` (`95.7 KB`), puente de telemetría con manómetro analógico de aguja/vúmetro `RED MW`/visor de escoria, prensa hidráulica animada, esquema SVG conectado de planta por etapa y árbol de circuito I+D. Lazy chunk: `38.68 KB` JS gz + `1.70 KB` CSS gz (`bignum-vendor` `12.85 KB` gz excluido del HUB).
