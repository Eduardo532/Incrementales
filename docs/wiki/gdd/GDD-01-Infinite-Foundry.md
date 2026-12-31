# GDD-01 — Infinite Foundry

> **Estado:** `v2.0.0 implementado y verificado (Living Foundry)`
> **Slug:** `infinite-foundry` · **DB:** `inc_game_infinite-foundry` (`schemaVersion: 2`) · **Tema:** `data-game-theme="infinite-foundry"`
> **Figma:** [`Game 01 — Infinite Foundry`](https://www.figma.com/design/BcNJddqg1fwdlEUJwzrCqZ) (`fileKey: BcNJddqg1fwdlEUJwzrCqZ`) — página **`04 · Foundry v2.0 — Living Foundry`** (`7:2`)

> **Nota metodológica obligatoria:** Esta especificación `v2.0` surge de la auditoría profunda de diseño, UX, referentes del género (*Factorio*, *shapez 2*, *Satisfactory*, *Dyson Sphere Program*, *(the) Gnorp Apologue*, *Factory Town Idle*, *Incremental Factory*, *A Dark Room*, *Universal Paperclips*) y reseñas verificadas de jugadores. **El mismo ciclo de auditoría e investigación externa se repetirá desde cero para cada futuro título (`02`–`10`) únicamente cuando se autorice su desarrollo.**

---

## 1. Concepto

Diriges una **fundición viva en corte arquitectónico** que nace como un único crisol subterráneo y evoluciona hasta encender una megafundición solar en órbita. El jugador observa su nave latir en **Canvas 2D** desde el subsuelo mineral hasta las torres de refrigeración y el Anillo Helios en el horizonte.

El gancho diferenciador no es acumular números ni tarjetas administrativas, sino **equilibrar cadenas limpias con calor óptimo (`42–78 °C`), red eléctrica MW, reciclaje de escoria en circuito cerrado, módulos enchufables y logística Tierra → Órbita** bajo una curva de descubrimiento progresivo (*unfolding*).

## 2. Género

Incremental activo / Automatización viva / Gestión termodinámica e industrial.

## 3. Público objetivo

- **Casual:** disfruta ver crecer la nave viva, seguir objetivos claros sin lectura pesada y completar entregas a su ritmo.
- **Promedio:** busca dominar ratios limpios, mantener la Zona Óptima térmica (`+18%`), gestionar módulos/presets y avanzar hacia el Proyecto Helios.
- **Optimizador:** persigue `0` desperdicio de escoria, Loadouts especializados, doctrinas excluyentes óptimas, eventos dinámicos y los `9` desafíos estructurales.

## 4. Mecánicas (`v2.0 — Living Foundry`)

### 4.1. Control manual único y evolutivo (sin duplicación)

- Se elimina la antigua tríada manual (`Extraer Mineral`, `Cargar Carbón`, `Prensar Hierro`) que duplicaba a `M-01`, `M-02` y `M-03` y provocaba clics silenciosos sin efecto.
- **1 solo actuador diegético integrado en el crisol:**
  - **Etapa 1 inicial (antes de automatizar):** `Forjar Hierro (+2 Fe)` produce hierro directo en cada golpe con pistón, chispas y sonido metálico.
  - **Tras automatizar la primera cadena (`Extractor + Alto Horno`):** muta en nombre, icono y rol a **`Soplo de Fuelle (+40% vel. · 8 s)`**, que acelera la planta temporalmente y ayuda a sostener la Zona Óptima (`42–78 °C`).
  - **Etapas 4–6:** evoluciona a **`Pulso de Catalizador / Magnético`** para sincronizar picos de reciclaje, contratos urgentes o estabilidad de plasma.

### 4.2. Solver proporcional continuo y diagnóstico humano

- Sustituye el corte binario `0/100%` de `v1.x` por **escalado proporcional continuo** (`factor = min(1, disponible / requerido)`).
- Toda máquina limitada muestra **porcentaje real, causa y déficit exacto** (ej. `78% · Falta Carbón (-0.5/s)`).
- Las cintas, partículas y velocidad de rotación del Canvas 2D se acoplan al caudal real (`0/s` = cinta detenida).

### 4.3. Termodinámica positiva, escoria y válvulas contextuales

- **Zona Óptima Térmica (`42–78 °C`):** otorga `+18%` global (ampliable con I+D), convirtiendo el calor en un puzle de equilibrio positivo.
- **Escoria reciclable:** subproducto que obstruye por encima de `65%`, reprocesable en Recicladores T1/T2 hacia mineral, hierro, cobre y silicio.
- **Válvulas contextuales (`Purgar -18 °C` y `Limpiar ESC`):** salen de la cabecera fija y solo aparecen sobre la nave viva cuando existe calor elevado (`>60 °C`) o escoria (`>10%`), evitando logros vacíos en `0`.

### 4.4. Profundidad activa (módulos, loadouts, eventos y sobretiempo)

- **Módulos Enchufables:** ranuras de especialización en máquinas/sectores para asignar mejoras fabricables o ganadas (`+Velocidad`, `-Calor`, `Filtro de Escoria`, `Recuperador de Ciencia`).
- **Loadouts / Presets de planta (1 clic):** configuraciones guardadas de encendido y overclock (`Modo Acero`, `Modo Ciencia`, `Modo Frío`, personalizables).
- **Eventos Dinámicos mitigables (no punitivos):** *Veta rica* (`×2` extracción con más calor), *Pico de demanda de red*, *Veta impura* (más escoria reciclable), *Contratos urgentes* y *Ventanas de lanzamiento / tormenta solar* en órbita.
- **Banco de Sobretiempo Offline:** además de la producción pasiva acotada (máx. `8 h`), parte del tiempo offline puede almacenarse como **Presión de Vapor** para activar velocidad **`×2` / `×3`** durante el juego activo.

### 4.5. Automatización PLC visual y *Reforja* segura

- **Reglas PLC (`SI → ENTONCES`) corregidas:** la regla de alivio térmico opera explícitamente en **`°C`** (no `%`). Presentación visual simple sin sintaxis de programación.
- **Arranque neutral `"Estándar"`:** se elimina la filosofía oculta `gigaplant` del segundo 0 (`v1.x`). Las filosofías (`Estándar`, `Gigaplanta`, `Circuito Verde`, `Enjambre Compacto`) solo se activan tras elegirlas al Reforjar; se corrige la descripción de `Circuito Verde` (`OC máx. 150%`).
- **Modal obligatorio de confirmación para *Reforja* e inicio de *Desafíos*:** muestra ganancia exacta (`+ND`), lista verde **Se conserva** (`Reglas PLC`, `Núcleos de Diseño`, `Planos permanentes`, `Logros`, `Progreso Helios`) y lista roja **Se reinicia** (`Máquinas de etapa`, `Recursos en tolvas`, `Árbol I+D temporal`).
- **Conservación de automatizaciones desde la 1ª Reforja** para evitar recliqueo tedioso.

### 4.6. Coherencia total UI ↔ lógica

- Se corrigen en `v2.0` todas las discrepancias detectadas en la auditoría (`green_circuit`, `rule_vent_heat`, `met_ultra_dies` y `ene_helios_core`). Toda etiqueta numérica debe generarse desde las constantes reales de simulación y validarse mediante tests unitarios.

## 5. Bucle principal de juego

- **Arranque semilla (`0–3 min`):** golpear el crisol (`Forjar Hierro`) → comprar `1× Extractor` y verlo brotar en Canvas 2D → cerrar `Alto Horno` → ver mutar el botón a `Soplo de Fuelle` → investigar el 1er nodo I+D y entrar en Zona Óptima.
- **Micro-bucle (`1–5 min`):** observar la nave viva (cintas, humo, resplandor) → detectar déficit/evento → intervenir (fuelle, válvula, módulo, loadout o construcción) → cobrar progreso inmediato en la Barra de Meta.
- **Meso-bucle (`20–60 min`):** completar un Objetivo de Etapa / contrato → desbloquear un nuevo subsistema (*unfolding*) → reequilibrar ratios limpios y guardar un nuevo Loadout.
- **Macro-bucle (`3–6 h`):** ensamblar una fase visible del **Anillo Orbital Helios** y decidir cuándo ejecutar una **Reforja** estratégica (con vista previa de conservación).

## 6. Sistema de progresión, *unfolding* y tutorial

### 6.1. Revelación progresiva (*Unfolding* estricto)

- **Min `0–2`:** solo cabecera mínima, Barra de Meta (`10 Fe`), tolva `Hierro [Fe]` y el taller subterráneo con el crisol único. Sin `MW`, sin `ESC`, sin `ND`, sin contratos ni `I+D`.
- **Min `2–8`:** se revelan `Extractor`, `Carbón`, `Alto Horno`, `Soplo de Fuelle`, pestaña `I+D` (`3` nodos E1), manómetro `°C`, visor `ESC` y Bitácora `?`.
- **Etapa 2 (`1–4 h`):** `Acero`, `Cobre`, `Reciclador T1`, `Contratos` (filtrados estrictamente a etapas descubiertas), `1ª Reforja` (con modal de confirmación y planos).
- **Etapa 3 (`4–10 h`):** `RED MW`, `Caldera`, `Cogeneración`, `Silicio`, `Circuitos`, `Módulos Enchufables` y `Loadouts`.
- **Etapa 4 (`10–17 h`):** `Catalizadores`, `Aleaciones Térmicas`, `Circuito Cerrado T2` y `PLC visual`.
- **Etapa 5 (`17–25 h`):** `Ascensor Orbital` (`t/s`), zona `ÓRBITA °C`, `Radiadores`, `Solar Orbital` y `Microconductores`.
- **Etapa 6 (`25–35 h+`):** `Plasma`, `Hiper-Criogenia`, `5` fases visibles de `Proyecto Helios`, doctrinas excluyentes y `9` desafíos estructurales (`+20 h` opcionales).

### 6.2. Tutorial interactivo "Aprender Haciendo" (6 pasos) + Bitácora `?`

No bloquea botones ajenos, no impone esperas artificiales, es **saltable en 1 clic** y se apoya en la **Bitácora de Ingeniería (`?`)** re-abrible con mini-diagramas animados (modelo *Factorio FFF #361*):

1. **Encender el Crisol:** *"Pulsa el crisol para forjar tus primeros lingotes de Hierro (6 Fe restantes)."* → al llegar a `10 Fe` desbloquea `Extractor`.
2. **Mecanizar la Extracción:** *"Construye tu primer Extractor para producir sin clicar."* → la máquina brota en Canvas 2D con cinta en movimiento.
3. **Cerrar la Cadena:** *"Añade un Alto Horno y alimenta su tolva para automatizar el Hierro."* → el crisol muta a `Soplo de Fuelle`.
4. **Primera Investigación:** *"Abre I+D e investiga tu primera mejora de fundición."* → se ilumina la red del circuito y aparece la Barra de Meta E1→E2.
5. **Calor Óptimo y Escoria:** *"Entre 42°C y 78°C la planta rinde +18%. Vigila la escoria: podrás reciclarla en Etapa 2."* → aparece el manómetro verde y la válvula contextual.
6. **Hito y Contratos:** *"¡Etapa 2 abierta! Usa Contratos para convertir excedentes en Ciencia."* → fin del guiado; se activan tarjetas contextuales no bloqueantes por cada nuevo subsistema (E2–E6).

## 7. Economía (`14` recursos industriales + `1` meta oculto = `15` totales)

Se depuran los `18` recursos de `v1.x` eliminando/fusionando `3` eslabones puente sin decisión propia (**`Placas → Acero`**, **`Polímeros → Catalizadores`**, **`Materia Orbital → Capacidad de carga t/s del Ascensor Orbital`**). Cada recurso industrial participa en al menos `2` destinos estratégicos y utiliza **múltiplos limpios** (`1`, `1.5`, `2`, `3`, `4` /s).

| Grupo | Recurso | Etapa | Cambio desde `v1.x` | Usos y sumideros principales |
| :--- | :--- | :---: | :--- | :--- |
| Primarios | Mineral Bruto (`MIN`) | 1 | Conservado | Altos hornos, refinería de cobre, arco de silicio. |
| Primarios | Carbón / Combustible (`CRB`) | 1 | Conservado | Hornos, acero y calderas MW (tensión fundir vs. energía). |
| Primarios | Lingotes de Hierro (`Fe`) | 1 | Conservado | Moneda constructiva T1–T2, acero, análisis inicial. |
| Subproducto | Escoria Residual (`ESC`) | 1 | Conservado | Obstrucción `>65%`; insumo de Recicladores T1/T2. |
| Progreso | Ciencia Industrial (`I+D`) | 1 | Conservado | Árbol tecnológico, módulos y fase final de Helios. |
| Intermedios | Acero Estructural (`AC`) | 2 | **Absorbe `Placas`** | Construcción T2–T3, aleaciones, contratos y Helios F1. |
| Intermedios | Cobre Refinado (`Cu`) | 2 | Conservado | Circuitos, catalizadores, red eléctrica y contratos. |
| Intermedios | Silicio Puro (`Si`) | 3 | Conservado | Circuitos, colectores solares orbitales y reciclaje T2. |
| Intermedios | Circuitos de Control (`CIR`) | 3 | Conservado | Módulos enchufables, drones, subida por ascensor y Helios F3. |
| Avanzados | Catalizadores (`CAT`) | 4 | **Absorbe `Polímeros`** | Circuito cerrado T2, aleaciones, hiper-criogenia y Helios F2. |
| Avanzados | Aleaciones Térmicas (`AT`) | 4 | Conservado | Subida por ascensor (`t/s`), blindajes, megafundición y Helios F1–F2. |
| Orbitales | Microconductores (`MC`) | 5 | Conservado (`MO` pasa a `t/s`) | Cámaras de plasma, hiper-criogenia, contratos y Helios F3/F5. |
| Estelares | Plasma Estabilizado (`PLS`) | 6 | Conservado | Megafundición Helios, contratos finales y Helios F3–F4. |
| Estelares | Núcleo Estelar (`NE`) | 6 | Conservado | Culminación del Proyecto Helios (F4–F5) y desafíos maestros. |
| Meta | Núcleos de Diseño (`ND`) | 2+ | Oculto hasta Etapa 2 | Moneda permanente de *Reforja* y desafíos. |

> **Logística orbital (`t/s`):** En lugar de un recurso puente `Materia Orbital`, el **Ascensor Orbital** dispone de una **capacidad de carga en `t/s`** que el jugador reparte entre subir `Aleaciones Térmicas`, `Circuitos` y `Catalizadores` hacia la órbita.

## 8. Balance

- `BigNum` obligatorio desde Etapa 4 para evitar desbordamientos.
- Primer prestigio (*Reforja*) accesible al cierre de Etapa 2 (`~3.5–4.5 h` activas), acelerando `2.5×–3.5×` el arranque mientras conserva automatizaciones.
- Ningún cuello de botella debe bloquear decisiones activas por más de `15 min` (siempre habrá contratos, eventos, módulos, presets o investigación paralela).
- **Validación honesta:** `balance.sim.test.ts` ejecuta bots estratégicos reales sobre `stepFoundry()` (`simStepSec = 120`, `efficiencySleepSec = 0/40/120`): **Optimizador `38.67 h`** (`maxGap = 360 s`), **Promedio `61.42 h`** (`maxGap = 480 s`) y **Casual `100.40 h`** (`maxGap = 720 s`), todos completando Helios `5/5`.

## 9. Interfaz

- **Desktop (`1440×900` / `1280×720`):**
  - Cabecera compacta progresiva con **Barra de Objetivo Activo (`ObjectiveBanner_v2`)**, instrumentos desbloqueados (`RED MW`, `TIERRA °C`, `ESCORIA`, `SOBRETIEMPO`), `?` (Bitácora), audio y ajustes.
  - Izquierda (`260 px`): inventario solo con recursos descubiertos (`ResourceRow_v2`); al *hover* o clic despliega **Popover de Balance** con `Bruto`, `Consumo`, `Neto`, `Tiempo hasta lleno/vacío` y `Usos`.
  - Centro (`~55–60%`): **Ventana Viva de Planta (Canvas 2D en corte arquitectónico)** arriba + controles diegéticos (`Forjar` / `Soplo de Fuelle` + válvulas contextuales) + **Muelle de Máquinas (`MachineDockCard_v2`)** con selector `×1/×10/MAX` y **Loadouts**.
  - Derecha (`340 px`): pestañas progresivas (`I+D` con prerrequisitos navegables `"Requiere: X → [Ir]"`, `Contratos`, `PLC`, `Reforja`, `Más`).
- **Móvil (`360×800` / `390×844` / `844×390`):**
  - Escenario vivo compacto (`~30%` superior, expandible) siempre visible sobre barra inferior fija de `4` pestañas táctiles (`Planta`, `Recursos`, `I+D`, `Gestión`, `≥44×44 px`).
  - Sin dependencia de `hover`: tocar un recurso/máquina abre un ***Bottom Sheet*** de desglose con cierre `≥44×44 px`.
- **Estados claros de botones:** Disponible (naranja `#FF6B1A`), Falta recurso (barra interna + **`ETA` en segundos**), Bloqueado I+D (nombre exacto + **`[Ir]`**), Cuello parcial (ámbar + `%` y déficit), Crítico (rojo + trama rayada WCAG + acción sugerida).
- **Accesibilidad:** contraste WCAG AA `≥4.5:1`, tipografía mínima `12 px` en prosa (`11 px` en etiquetas técnicas), nunca solo color, atajos (`Espacio`, `1–4`, `?`), `prefers-reduced-motion` y toggle manual **`Modo Alto Rendimiento`**.

## 10. Dirección artística — *"Forja Brutalista Viva"*

- **Concepto:** corte transversal de ingeniería (*cutaway technical plate*) que evoluciona desde penumbra minera ámbar (E1–E2), pasando por azul eléctrico industrial (E3–E4), hasta cielo nocturno índigo con el Anillo Helios dorado (E5–E6).
- **Paleta y jerarquía lumínica:**
  - Chasis tranquilo: `#0E1014` → `#161A22` · Superficies limpias (sin remaches en microtarjetas): `#1C212A` / `#242B36`.
  - Foco térmico / acción ejecutable ahora: `#FF6B1A` → `#FFB347` (reservado al crisol y CTAs activos).
  - Energía / Criogenia / I+D: `#38BDF8` · Óptimo: `#22C55E` · Escoria/alerta: `#FACC15` · Crítico: `#EF4444`.
- **Tipografía:** `Barlow Condensed` (títulos de sector), `Plus Jakarta Sans` (prosa legible y tutorial), `JetBrains Mono` (`tabular-nums` en cifras).
- **Iconografía y assets:** reutilización y evolución de `FoundryIcons.tsx` (`0` iconos `lucide-react`) + ilustraciones WebP existentes (`infinite-foundry-cover.webp`, `forge-hearth-bg.webp`) + sprites/vectores animados de corte lateral en Canvas 2D.
- **Referencias exactas en Figma (`BcNJddqg1fwdlEUJwzrCqZ`):**
  - Componentes `v2.0` en `01 · Forge Components` (`1:2`): `ObjectiveBanner_v2` (`6:2`), `ResourceRow_v2` (`6:12`), `MachineDockCard_v2` (`6:34`), `ConfirmReforgeModal_v2` (`6:54`).
  - Pantallas en `04 · Foundry v2.0 — Living Foundry` (`7:2`):
    - `v2.0 — Desktop Minuto 0 (Unfolding & Tutorial Paso 1)` (`7:3`)
    - `v2.0 — Desktop Etapa 3 (Nave Viva + Tooltip + Loadouts)` (`7:96`)
    - `v2.0 — Mobile Living Foundry (390×844)` (`7:620`)
    - `v2.0 — Flujos Críticos: Confirmación de Reforja & Bitácora (?)` (`7:696`)

## 11. Sonido (Web Audio API procedural)

Sustituye los tonos puros de `v1.x` por síntesis procedural inspirada en *Factorio FFF #396* (sin MP3 pesados):

- **Golpe de forja/yunque:** oscilador triangular grave con caída rápida de pitch + ruido paso-banda metálico (`800–2200 Hz`) y variación aleatoria `±6%`.
- **Purga de vapor (`°C`):** ruido blanco filtrado paso-banda con barrido descendente (`2400 → 600 Hz`, `400 ms`).
- **Relé / compra:** clic doble seco (`15 ms`) de alta prioridad.
- **Hito / Fase Helios:** acorde de quinta industrial filtrado paso-bajo (`1.2 s`).
- **Ambiente opcional de planta (apagado por defecto en móvil):** zumbido grave filtrado (`80–220 Hz`) modulado por el ritmo real de producción (*activity matching*), con **agregación de voces**, **prioridad UI** y controles separados (`Maestro`, `Efectos`, `Ambiente`, mute en 1 clic).

## 12. Requisitos técnicos

- **Core reutilizado:** `contracts`, `math` (`BigNum`), `time`, `resources`, `incremental`, `progression`, `inventory` (módulos enchufables), `events` (eventos dinámicos y contratos), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Renderizado Canvas 2D:** loop `requestAnimationFrame` **desacoplado de React** (el motor lógico corre a `200 ms`; el canvas lee velocidades vía `ref`), pool fijo de partículas (`≤120` desktop / `≤45` móvil), pausa automática en `document.hidden === true` y modo estático bajo `prefers-reduced-motion`.
- **Persistencia y migración:** `inc_game_infinite-foundry` con **`schemaVersion: 2`** y migración segura desde `schemaVersion: 1` (conservando progreso previo con backup `pre-migration-v2`, convirtiendo `plates → steel`, `polymers → catalysts`, `orbitalMatter → alloys` y reseteando `philosophy` inicial si `reforgeCount === 0`).
- **Lógica exclusiva (`src/games/infinite-foundry/logic/`):** solver de flujo proporcional con déficit explícito, motor de módulos enchufables, evaluador de loadouts, scheduler de eventos dinámicos, estado de tutorial/bitácora y banco de sobretiempo.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Tiempo pasivo offline y Sobretiempo complementario **NO** sumados al mínimo de `35 h` activas.)*

| Etapa | Objetivos | Nuevo verbo / paradigma | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Eventos / desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Taller Artesanal** | Forjar, mecanizar extracción y primera I+D | Crisol manual único → automatización → `Soplo de Fuelle` | Extractor, Carbonera, Alto Horno, Banco I+D, 3 techs | **3.5 h** | ~1 h | Récords de eficiencia inicial | `80 Fe` o 1ª tech E2 | Entorno seguro (tutorial 6 pasos) |
| **2. Fundición Mecanizada** | Cadenas multipaso, escoria y 1ª Reforja | **Escoria + Reciclador T1 + Contratos** | Acero, Cobre, Reciclador T1, **1ª Reforja** | **5.5 h** | ~2–4 h | Primeros desafíos compactos | `12` techs y 1ª Reforja opcional | *Veta impura* (+escoria) |
| **3. Red Eléctrica y Calor** | Equilibrar MW y Zona Óptima térmica | **Red MW + Módulos Enchufables + Loadouts** | Caldera, Cogeneración, Torres, Silicio, Circuitos | **6.0 h** | ~3–5 h | Retos de cero apagones | `25+ MW` positivos y cadena CIR | *Picos de demanda MW* |
| **4. Química y Circuito Cerrado** | Cerrar bucles y automatizar sin programar | **Catalizadores + Reciclaje T2 + PLC visual** | Aleaciones Térmicas, Drones, PLC `SI→ENTONCES` | **7.0 h** | ~4–6 h | Optimizar reciclado `85%+` | `25+` techs y circuito cerrado | *Contratos urgentes* |
| **5. Complejo Orbital** | Logística Tierra → Órbita en vacío | **Ascensor Orbital (`t/s`) + doble zona `°C`** | Radiadores de Vacío, Solar Orbital, Microconductores | **7.0 h** | ~3–5 h | Entregas orbitales limitadas | Anillo primario estable | *Ventanas / tormentas solares* |
| **6. Megafundición Estelar** | Plasma y las 5 fases visibles de Helios | **Plasma + Hiper-Criogenia + Doctrinas** | Cámara de Plasma, Núcleo Estelar, Proyecto Helios | **6.0 h** | ~2–4 h | 9 desafíos maestros | Completar **5 fases Helios** | *Fluctuaciones de ignición* |
| **TOTAL** | **6 etapas completas** | **6 cambios de paradigma reales** | **14 recursos + ND, módulos, 48 logros** | **35 h** | **~15–25 h** | **+20 h post-Helios** | **Proyecto Helios** | **Sin esperas muertas `>15 min`** |

- **Perfiles objetivo de diseño:** Casual `46–55 h` · Promedio **`35 h`** · Optimizador `30–32 h`.
- **Resultados medidos con bots reales (`stepFoundry()`, `simStepSec = 120`, Helios `5/5`):** Optimizador **`38.67 h`** (`maxGap = 360 s`), Promedio **`61.42 h`** (`maxGap = 480 s`), Casual **`100.40 h`** (`maxGap = 720 s`); `STAGE_CAP_MULT = { 1: 1, 2: 3, 3: 10, 4: 40, 5: 180, 6: 1200 }`. *(Playtest humano ≥30 h pendiente.)*

## 14. Distribución de contenido

- **Inicio (`0–9 h`):** *unfolding* limpio, tutorial de 6 pasos, escoria/reciclaje y primera *Reforja* con planos.
- **Nudo (`9–22 h`):** energía MW, Zona Óptima térmica, módulos enchufables, Loadouts, química y PLC visual.
- **Avanzada / Endgame (`22–35 h+`):** logística Tierra-Órbita (`t/s`), plasma, 5 fases Helios visibles y desafíos estructurales.

## 15. Rejugabilidad

- **9 desafíos estructurales** que alteran leyes físicas (ej. *Planta Compacta*, *Cero Escoria*, *Energía Limpia*, *Gravedad Pesada*).
- **3 filosofías de *Reforja* diferenciadas mecánicamente** (*Gigaplanta*, *Circuito Verde*, *Enjambre Compacto*) + perfil inicial neutral *Estándar*.
- **Doctrinas excluyentes** de alto impacto en Etapas 2, 4 y 6.

## 16. Criterios de aceptación

### Estado actual desplegado (`v1.1.0` en `bca640d`)

- [x] Persistencia aislada `inc_game_infinite-foundry`, `BigNum` y recuperación de respaldo verificados.
- [x] Responsive `v1.1.0` verificado en Playwright (6 viewports) e iconografía SVG propia (`0` `lucide-react`).

### Criterios cumplidos en `v2.0.0` (`Living Foundry`)

- [x] **Cero duplicación manual:** 1 solo actuador evolutivo (`Forjar Hierro` → `Soplo de Fuelle` → `Pulso`), sin clics silenciosos fallidos.
- [x] **Unfolding y tutorial:** arranque en `Min 0` con solo `Hierro`, crisol y Barra de Meta; tutorial interactivo de 6 pasos saltable + Bitácora `?` con mini-esquemas.
- [x] **Nave viva Canvas 2D:** cintas/partículas/máquinas acopladas al caudal real a `60 FPS`, pool acotado (`≤120`/`≤45`), pausa en tab oculta y `prefers-reduced-motion`.
- [x] **Economía y solver:** `14` recursos industriales + `ND` oculto, ratios limpios, solver proporcional continuo con déficit específico y migración `schemaVersion: 1 → 2` probada en Vitest (`isolation.test.ts`).
- [x] **Coherencia UI ↔ código:** tests unitarios verificando que las 4 inconsistencias previas (`green_circuit`, `rule_vent_heat`, `met_ultra_dies`, `ene_helios_core`) quedaron resueltas (`plantSolver.test.ts`).
- [x] **Profundidad activa:** Módulos Enchufables, Loadouts/Presets, Eventos Dinámicos mitigables y Banco de Sobretiempo Offline operativos.
- [x] **Reforja segura:** perfil inicial `"Estándar"` neutral, modal obligatorio de confirmación (`ConfirmReforgeModal.tsx`) y conservación de automatizaciones desde la 1ª Reforja.
- [x] **Simulación real de duración ≥30 h:** `balance.sim.test.ts` ejecutando bots reales sobre `stepFoundry()` (**Optimizador `38.67 h`**, **Promedio `61.42 h`**, **Casual `100.40 h`**, todos Helios `5/5`, brechas `≤12 min`).
- [x] **Audio procedural Web Audio API:** ruido filtrado para vapor, golpe metálico con variación `±6%`, agregación de voces (`maxVoices = 6`), prioridad UI y ambiente opcional (`foundryAudio.ts`).
- [x] **Primeros 15 min automatizados y Playwright 6 viewports:** bot de `900 s` (`machines=66`, `techs=9`, `optTemp=true`, `gap=30s`, `stage=2`) + **Playwright 12/12** (`1440×900`, `1280×720`, `768×1024`, `360×800`, `390×844`, `844×390`) con *bottom sheets* táctiles en móvil *(playtest humano ciego adicional recomendado)*.
