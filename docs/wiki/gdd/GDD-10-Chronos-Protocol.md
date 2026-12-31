# GDD-10 — Chronos Protocol

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `chronos-protocol` · **DB:** `inc_game_chronos-protocol` · **Tema:** `data-game-theme="chronos-protocol"`

---

## 1. Concepto
Eres el controlador de una Agencia Temporal encargada de evitar que una línea de tiempo de **100 años** colapse en una catástrofe. La pantalla presenta **5 hilos causales interconectados** (Clima, Energía, Política, Ciencia, Sociedad): intervenir en un año envía **ondas de consecuencia deterministas** hacia el futuro, generando efectos mariposa y **paradojas** que deberás contener mientras fijas **Anclas Temporales permanentes** entre reinicios.

## 2. Género
Estrategia / Roguelite / Gestión temporal.

## 3. Público objetivo
- **Casual:** disfruta descubrir historias alternativas, leer el efecto mariposa de sus decisiones y salvar la línea paso a paso.
- **Promedio:** planifica intervenciones con Energía Temporal limitada y gestiona paradojas sin desbordar estabilidad.
- **Optimizador:** encuentra cadenas causales mínimas ("cero paradojas") y desbloquea todas las líneas ocultas.

## 4. Mecánicas
- **Tablero de línea temporal de 100 años** dividido en décadas y **5 hilos causales simultáneos**.
- **Ondas de consecuencia deterministas:** al cambiar un nodo (ej. prohibir una tecnología en 2040), el motor recalcula al instante y previsualiza qué eventos futuros mutan, desaparecen o empeoran.
- **Presupuesto limitado de Energía Temporal y Entropía/Paradoja:** intervenir demasiado en el pasado eleva el riesgo de fractura; debes elegir *qué* salvar y *qué* sacrificar.
- **Rebobinado y bifurcación:** explorar líneas alternativas, comparar dos futuros y fijar **Anclas Temporales** permanentes que persisten al iniciar un nuevo ciclo.
- **Eventos ramificados e investigación de anomalías:** descifrar la causa raíz de cada catástrofe en lugar de solo tapar síntomas.
- **Metaprogresión roguelite:** cada ciclo concluido (éxito o colapso) otorga Datos de Causalidad para desbloquear lentes de visión futura, nuevos protocolos y anclas adicionales.

## 5. Bucle principal de juego
- **Micro-bucle (2–5 min):** inspeccionar nodo crítico, previsualizar onda causal en el futuro, ejecutar o descartar intervención y medir paradoja resultante.
- **Meso-bucle (30–60 min):** recorrer una línea completa de 100 años evitando puntos de quiebre y decidir dónde colocar un Ancla Temporal.
- **Macro-bucle (5–7 h):** resolver el protocolo actual, desbloquear capas ocultas del Archivo Temporal y avanzar al siguiente escenario de crisis.

## 6. Sistema de progresión
6 protocolos temporales progresivos (ver Sección 13), 180+ nodos de evento interconectados, 16 Anclas/herramientas de intervención y 48 logros de causalidad.

## 7. Economía
- **De ciclo:** Energía Temporal (cronos), Estabilidad de la Línea (0–100%), Nivel de Paradoja, Fichas de Investigación de campo.
- **Permanente:** Datos de Causalidad, Sellos de Ancla, Expedientes de Archivo.
- **Sumideros:** rebobinar décadas, investigar causas ocultas, estabilizar paradojas y sellar líneas convergentes.

## 8. Balance
- **100% juego activo** (`0 h` pasivas).
- La previsualización causal elimina frustración injusta: el jugador siempre ve los efectos *conocidos* (y solo los nodos ocultos aún no investigados guardan sorpresas controladas).
- Ningún protocolo tiene solución única rígida: cada crisis permite al menos 2–3 estrategias viables (científica, social, diplomática o de sacrificio táctico).

## 9. Interfaz
- **Desktop (`1440×900`):** cronograma horizontal tipo instrumento relojero de precisión (5 carriles causales × décadas), inspector de evento con previsualización "Antes / Después" a la derecha y medidores de Estabilidad / Paradoja / Energía arriba.
- **Móvil (`360×800` / `390×844`):** en vertical se transforma en **línea de tiempo vertical deslizable** con 5 carriles compactos por iconos y ficha inferior de evento; en horizontal `844×390` muestra el cronograma horizontal completo.
- **Accesibilidad:** cada hilo causal posee icono + forma de línea (continua, discontinua, doble, punteada) además de color.

## 10. Dirección artística
- **Estética:** Relojería suiza de ciencia ficción — azul zafiro nocturno, engranajes de latón pulido, agujas luminosas cian y fracturas rubí para paradojas.
- **Paleta hexadecimal:**
  - Fondo: `#0A0F1C` · Superficie: `#131B2E` · Elevada: `#1D2842`
  - Acento latón/ancla: `#EAB308`
  - Acento flujo temporal: `#22D3EE`
  - Acento paradoja: `#F43F5E` · Texto: `#F8FAFC` / `#94A3B8`
- **Tipografía:** `Space Grotesk` (títulos), `Plus Jakarta Sans` (eventos), `JetBrains Mono` (`tabular-nums` en años, probabilidades y paradoja).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Precision sci-fi horology illustration of an intricate brass and sapphire chronometer mechanism floating over five glowing branching timelines, midnight sapphire background #0A0F1C, brass gears #EAB308, luminous cyan temporal threads #22D3EE, crisp ruby paradox fracture #F43F5E, editorial museum poster clarity, zero text."`
  - *Iconografía:* `"Swiss watchmaker-inspired vector glyphs for 5 causal threads (climate leaf, energy spark, politics crown, science atom, society hands) plus temporal anchor and paradox crack symbols."`

## 11. Sonido
- Tictac muy delicado y opcional en cambios de década, resorte metálico al rebobinar, resonancia cristalina al fijar un Ancla Temporal y disonancia breve ante paradoja crítica.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `resources`, `progression`, `roguelite` (PRNG de anomalías y ciclos), `events` (nodos ramificados), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/chronos-protocol/logic/`):** motor de grafo causal DAG determinista (año + hilo -> propagación), simulador de *diff* para previsualización ("Antes/Después") y detector de contradicciones/paradojas.
- **Persistencia:** `inc_game_chronos-protocol` (`schemaVersion: 1`); guarda el vector de intervenciones y anclas activas (muy ligero, `<50 KB`) para reconstruir instantáneamente toda la línea al recargar.

## 13. Estimación de duración

*(Perfil **Promedio**, **100% juego activo**, `0 h` pasivas.)*

| Protocolo / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Protocolo Cenit (Intro)** | Evitar un colapso energético en 100 años | 3 hilos iniciales, previsualización, intervención | Ancla T1, lente +10 años, 25 nodos | **5 h** | 0 h | Completar con 85%+ estabilidad | Alcanzar año 100 sin colapso | Reacciones retardadas de 2 décadas |
| **2. Protocolo Marea** | Contener crisis climática + migratoria | **5 hilos completos**, energía escasa, anomalías | Ancla T2, rebobinado local, 30 nodos | **6 h** | 0 h | Desbloquear ruta de energía limpia | Salvar 4/5 hilos sobre umbral seguro | Eventos ocultos bajo niebla causal |
| **3. Protocolo Cisma** | Resolver fractura política y desinformación | Paradoja activa, investigación de causa raíz | 2 herramientas de contención, 32 nodos | **7 h** | 0 h | Línea alternativa sin alianzas forzadas | Resolver el Cisma con paradoja <40% | Decisiones que invierten efectos previos |
| **4. Protocolo Silicio** | Gestionar singularidad tecnológica temprana | Bifurcación dual (comparar 2 futuros), 3 anclas | Visión profunda, modo comparación, 32 nodos | **7 h** | 0 h | Descubrir 2 finales tecnológicos distintos | Estabilizar sociedad + ciencia a la vez | Bucles de retroalimentación rápida |
| **5. Protocolo Eclipse** | Sobrevivir a crisis simultáneas múltiples | Intervenciones encadenadas, presupuesto crítico | Ancla Maestra, expedientes secretos, 32 nodos | **7 h** | 0 h | Completar sin usar rebobinado | Vencer el Eclipse en al menos 2 rutas | Anomalías que bloquean décadas clave |
| **6. Protocolo Cero (Final)** | Reconciliar una línea fracturada en el tiempo | Todos los sistemas, **3 líneas paralelas** | 5 finales verdaderos, modo Archivo Infinito | **6 h** | 0 h | Reto maestro: 0% paradoja final | Completar la Convergencia Cero | Coherencia simultánea entre ramas |
| **TOTAL** | **6 protocolos temporales** | **Grafo causal determinista + anclas** | **180+ nodos, 16 herramientas, 48 logros** | **38 h** | **0 h** | **+28 h líneas ocultas** | **Convergencia Cero** | **Efecto mariposa y paradojas** |

- **Perfiles estimados:** Casual `50–60 h` · Promedio **`38 h`** · Optimizador `31–34 h`.

## 14. Distribución de contenido
- **Inicio (0–11 h):** comprensión visual de ondas causales y apertura de los 5 hilos.
- **Nudo (11–32 h):** paradojas activas, comparación de futuros y crisis enlazadas.
- **Endgame (32–38 h+):** convergencia de líneas paralelas y búsqueda de finales verdaderos.

## 15. Rejugabilidad
- **5 finales verdaderos** + decenas de epílogos por hilo según decisiones.
- **Desafíos de precisión** (mínimo número de intervenciones, cero rebobinados, paradoja cero).

## 16. Criterios de aceptación
- Grafo causal determinista: misma secuencia de intervenciones siempre produce exactamente el mismo futuro.
- Previsualización "Antes / Después" coincide al 100% con el resultado al confirmar.
- Vista vertical móvil en `360×800` y vista horizontal en `844×390` igualmente claras y táctiles.
- Reconstrucción de línea intacta tras recargar la página.
