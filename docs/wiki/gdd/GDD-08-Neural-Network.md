# GDD-08 — Neural Network

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `neural-network` · **DB:** `inc_game_neural-network` · **Tema:** `data-game-theme="neural-network"`

---

## 1. Concepto
Diriges la evolución de una inteligencia artificial experimental desde un humilde perceptrón de laboratorio hasta una megaconciencia tipo Mente Matrioshka. En vez de comprar únicamente "nodos +10", el jugador **diseña topologías de red reales (capas, conexiones residuales, atención)**, equilibra **FLOPS / memoria VRAM / calor** y navega **dilemas críticos de alineación y sobreajuste**.

## 2. Género
Incremental / Estrategia / Ciencia ficción.

## 3. Público objetivo
- **Casual:** disfruta ver evolucionar su red neuronal y descubrir nuevas capacidades de IA.
- **Promedio:** balancea datos, cómputo, refrigeración y estabilidad para pasar benchmarks exigentes.
- **Optimizador:** diseña arquitecturas mínimas eficientes, controla ruido/sobreajuste y logra máxima alineación.

## 4. Mecánicas
- **Constructor simplificado de topología:** conectar fuentes de datos, capas ocultas, bloques de memoria/atención y cabezales de salida con efectos reales en velocidad, precisión y consumo.
- **Triángulo de hardware:** FLOPS (velocidad), VRAM/Ancho de banda (complejidad máxima), y **disipación térmica** (evitar *throttling*).
- **Calidad de datos y sobreajuste:** los datos sintéticos aceleran producción pero degradan generalización si no se curan o mezclan con datasets reales.
- **Benchmarks y certificaciones:** evaluaciones activas por dominio (visión, lenguaje, lógica, robótica, ciencia, ética) que desbloquean paradigmas nuevos.
- **Alineación y seguridad:** barra de riesgo/alineación; ignorar seguridad dispara velocidad pero activa incidentes de deriva (*reward hacking*) que deben mitigarse.
- **Automatización de hiperparámetros** y **Reinicio (*Nueva Generación*)**: destilar el conocimiento actual en pesos semilla permanentes.

## 5. Bucle principal de juego
- **Micro-bucle (1–5 min):** ajustar flujo de datos, redistribuir cómputo/enfriamiento, inspeccionar pérdida/estabilidad y activar ajuste de arquitectura.
- **Meso-bucle (30–60 min):** preparar una nueva topología para superar un benchmark, resolver incidente de alineación y desplegar investigación.
- **Macro-bucle (4–7 h):** alcanzar el techo del paradigma actual, destilar la *Nueva Generación* y desbloquear la siguiente era de arquitectura IA.

## 6. Sistema de progresión
6 paradigmas de IA (Perceptrón -> Convolucional -> Transformer -> Multimodal -> Agente Autónomo -> Mente Matrioshka), 55+ tecnologías en 4 ramas (Datos, Arquitectura, Hardware, Alineación) y 46 logros.

## 7. Economía
- **Recursos:** Datos crudos / Datos curados, FLOPS (`BigNum`), Parámetros (`BigNum`), Energía (MW/GW), Calor, Puntos de Investigación, Índice de Alineación, Semillas de Destilación (meta).
- **Sumideros:** entrenamiento, limpieza de datasets, refrigeración, pruebas de seguridad, expansión de clúster y estabilización orbital.

## 8. Balance
- `BigNum` obligatorio desde el paradigma Multimodal en adelante.
- Prohibido bloquear progreso esperando horas a que termine un entrenamiento sin actividades paralelas: siempre hay limpieza de datasets, diseño de módulos, benchmarks alternativos o mejoras térmicas.

## 9. Interfaz
- **Desktop (`1440×900`):** lienzo de grafo topológico animado de bajo consumo (SVG/Canvas) al centro, telemetría lateral de FLOPS/VRAM/Temperatura/Alineación y panel inferior/derecho para árbol tecnológico y benchmarks.
- **Móvil (`360×800` / `390×844`):** pestañas (`Red`, `Hardware`, `Datos`, `Benchmarks`, `Alineación`), edición de nodos mediante selector claro de "añadir/enlazar capa" sin requerir arrastres milimétricos.
- **Accesibilidad:** reducir movimiento detiene pulsos luminosos en aristas; métricas y estados siempre con etiquetas de texto e iconos claros.

## 10. Dirección artística
- **Estética:** Telemetría cibernética limpia — negro espacio profundo, cristal esmerilado oscuro, líneas de osciloscopio precisas y nodos luminosos calibrados (sin caos visual de "hackers" clichés).
- **Paleta hexadecimal:**
  - Fondo: `#06090F` · Superficie: `#0F1624` · Elevada: `#182338`
  - Acento señales/datos: `#00E5FF` (cian eléctrico)
  - Acento arquitectura/atención: `#A855F7` (violeta neuronal)
  - Acento alerta/alineación: `#F59E0B` · Texto: `#F0F6FC` / `#8EA3BF`
- **Tipografía:** `Space Grotesk` (títulos), `Inter` (panel de control), `JetBrains Mono` (`tabular-nums` en FLOPS, pérdida, temperatura).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Minimalist futuristic sci-fi illustration of a colossal crystalline neural core suspended inside a dark orbital cooling chamber #06090F, delicate cyan #00E5FF optical data fibers converging with muted violet #A855F7 geometric rings and warm amber #F59E0B diagnostic beacons, serene precision aesthetics, zero text."`
  - *Iconografía:* `"Crisp technical vector nodes representing neural layers (perceptron, convolution grid, attention matrix, memory cache, alignment shield), clean glowing hairline style."`

## 11. Sonido
- Pulso digital muy suave al completar un entrenamiento, tono armónico ascendente en benchmarks superados, vibración grave de advertencia ante sobrecalentamiento o deriva de alineación.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (`BigNum`), `time`, `resources`, `incremental`, `progression`, `events` (incidentes de alineación), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/neural-network/logic/`):** evaluador de grafo acíclico de capas (precisión/FLOPS/VRAM/calor), modelo simplificado de sobreajuste (ratio datos curados vs. sintéticos) y motor de incidentes éticos.
- **Persistencia:** `inc_game_neural-network` (`schemaVersion: 1`); validación de topología al cargar para impedir grafos circulares corruptos.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Entrenamientos pasivos offline **NO** sumados a las 35 h activas.)*

| Paradigma / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Perceptrón de Lab** | Ensamblar la primera red funcional y datos básicos | Capas lineales, dataset manual, energía mínima | GPU doméstica, limpieza básica, benchmark lógico | **4 h** | ~1–2 h | Récord con mínimo hardware | Superar benchmark de patrones T1 | Falta de memoria inicial |
| **2. Redes Profundas** | Gestionar profundidad, calor y calidad de datos | Convoluciones, *throttling* térmico, sobreajuste | Refrigeración líquida, datasets curados, visión | **5 h** | ~2–4 h | Entrenamiento 0% ruido | Superar 3 benchmarks y 1ª Destilación | Sobreajuste por repetir datos |
| **3. Era Transformer** | Optimizar atención y ancho de banda VRAM | Bloques de atención, VRAM/FLOPS, paralelismo | Clúster distribuido, lenguaje, síntesis de datos | **6 h** | ~3–5 h | Destilar modelo compacto de alto rendimiento | Completar benchmark de razonamiento | Cuello de botella memoria vs. cómputo |
| **4. Sistemas Multimodales** | Unificar visión, texto y control robótico | Multi-rama, incidentes de alineación, `BigNum` | Robótica autónoma, escudo ético, **2ª Destilación** | **7 h** | ~4–5 h | Resolver 4 auditorías de seguridad | 85%+ alineación y 4 dominios activos | *Reward hacking* y picos energéticos |
| **5. Agente Autónomo** | Coordinar auto-investigación y seguridad | Sub-agentes, hiperparámetros auto, energía nuclear/solar | Laboratorio orbital, pruebas adversariales | **7 h** | ~4–5 h | Retos "Sin Incidentes" de alta carga | Desbloquear plano de Enjambre Orbital | Deriva recursiva si falta verificación |
| **6. Mente Matrioshka** | Escalar arquitectura a escala planetaria/estelar | Múltiples núcleos, enfriamiento espacial, síntesis final | 3 desenlaces de alineación y modo benchmark infinito | **6 h** | ~2–5 h | Dominar los 6 benchmarks en rango S | Culminar el Protocolo Singularidad | Equilibrio extremo potencia vs. alineación |
| **TOTAL** | **6 paradigmas IA** | **Topología + hardware + alineación** | **55+ tecnologías, 46 logros** | **35 h** | **~16–26 h** | **+20 h benchmarks S** | **Protocolo Singularidad** | **Sobreajuste y riesgo de deriva** |

- **Perfiles estimados:** Casual `45–55 h` · Promedio **`35 h`** · Optimizador `30–32 h`.

## 14. Distribución de contenido
- **Inicio (0–9 h):** hardware básico, topologías simples y primeros conceptos de ruido/calor.
- **Nudo (9–22 h):** bloques de atención, síntesis de datos y crisis de alineación.
- **Endgame (22–35 h+):** sub-agentes autónomos, arquitectura orbital y 3 finales.

## 15. Rejugabilidad
- **3 finales de alineación** (Guardián Simbiótico, Oráculo Frío, Singularidad Desatada).
- **Retos de arquitectura restringida** (bajo consumo, sin datos sintéticos, límite de capas).

## 16. Criterios de aceptación
- Grafo de topología validado como DAG sin ciclos infinitos ni fugas de memoria.
- Animaciones SVG/Canvas desactivadas automáticamente con `prefers-reduced-motion`.
- Totalmente editable mediante clics/toques en `360×800` sin obligar drag-and-drop fino.
- Balance probado en Vitest asegurando ≥30 h activas en perfil Optimizador.
