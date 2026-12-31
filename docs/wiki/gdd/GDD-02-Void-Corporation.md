# GDD-02 — Void Corporation

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `void-corporation` · **DB:** `inc_game_void-corporation` · **Tema:** `data-game-theme="void-corporation"`

---

## 1. Concepto
Arrancas con una startup orbital de 4 empleados y un contrato de mensajería lunar; tu objetivo es convertirla en un conglomerado interestelar que domine mercados, patentes y rutas comerciales frente a **corporaciones rivales controladas por IA**. Combina crecimiento incremental con decisiones estratégicas reales de financiación, riesgo de deuda y política de directorio.

## 2. Género
Incremental / Gestión empresarial / Estrategia.

## 3. Público objetivo
- **Casual:** disfruta contratar departamentos, automatizar áreas y expandir oficinas.
- **Promedio:** lee tendencias de mercado, negocia rondas de capital y elige especializaciones.
- **Optimizador:** ejecuta arbitrajes cíclicos, OPAs hostiles precisas y sinergias de patentes.

## 4. Mecánicas
- **Mercados dinámicos con ciclos** (auge, burbuja, contracción, escasez sectorial) simulados por sector.
- **Gestión financiera:** flujo de caja, liquidez, bonos, deuda corporativa y valoración bursátil.
- **Contratación y departamentos:** ejecutivos con rasgos únicos (eficiencia, ética, innovación, agresividad) que automatizan operaciones.
- **I+D y patentes:** investigar tecnologías y decidir si licenciarlas (ingreso seguro), explotarlas en exclusiva o defenderlas ante demandas.
- **Competencia empresarial:** 4 corporaciones IA con agendas distintas que compiten por contratos, roban talento o lanzan guerras de precios.
- **Adquisiciones hostiles / alianzas:** comprar acciones de rivales o fusionar subsidiarias.
- **Cartas de directorio (decisiones estratégicas):** dilemas con consecuencias a corto y largo plazo en reputación, regulación y márgenes.
- **Reestructuración / Escisión (*IPO Interestelar*):** prestigio corporativo que otorga Capital Fundacional y ventajas de gobernanza.

## 5. Bucle principal de juego
- **Micro-bucle (1–5 min):** revisar alertas de mercado, ajustar precios/stock, responder dilema de departamento o cerrar contrato.
- **Meso-bucle (30–60 min):** preparar una licitación, reclutar un ejecutivo clave, registrar una patente y cubrir deuda antes del cierre trimestral.
- **Macro-bucle (4–7 h):** conquistar un sector completo, absorber o superar a un rival y ejecutar expansión planetaria o escisión estratégica.

## 6. Sistema de progresión
6 eras corporativas (Startup -> Regional -> Orbital -> Sistema Solar -> Interplanetaria -> Hegemonía del Vacío), 50+ patentes en 3 áreas (Logística, Biotecnología, Cuántica), 12 tipos de departamentos automatizables y 45 logros.

## 7. Economía
- **Monedas / Activos:** Créditos (`BigNum`), Acciones propias/ajenas, Reputación corporativa, Puntos de Innovación, Influencia Regulatoria, Capital Fundacional (meta).
- **Fuentes:** contratos, márgenes de sector, regalías de patentes, dividendos, revalorización bursátil.
- **Sumideros:** nóminas, intereses de deuda, campañas de marketing, defensa legal, adquisición de rivales e I+D.

## 8. Balance
- La bancarrota blanda protege partidas largas: si cae la liquidez, el directorio exige reestructuración/venta de activos en lugar de borrar 20 h de progreso.
- Los ciclos de mercado están acotados para ofrecer oportunidades rentables en cualquier fase sin penalizar arbitrariamente al jugador offline.

## 9. Interfaz
- **Desktop (`1440×900`):** diseño de terminal financiera neo-noir sobria: barra superior de ticker/liquidez/reputación, lienzo central de sectores y rivales con gráficos limpios (SVG ligero) y panel lateral de decisiones/directorio.
- **Móvil (`360×800` / `390×844`):** pestañas inferiores (`Operar`, `Mercado`, `Equipo`, `I+D`, `Rivales`), tarjetas de decisión tipo carta deslizable/clic con resumen de impacto antes de confirmar.
- **Accesibilidad:** tendencias indicadas con flechas + porcentaje + etiqueta (`Auge`, `Baja`), no solo verde/rojo.

## 10. Dirección artística
- **Estética:** Neo-noir espacial corporativo — obsidiana azulada, latón/oro mate, líneas finas tipo grabado bancario y retratos geométricos estilizados.
- **Paleta hexadecimal:**
  - Fondo: `#0D1021` · Superficie: `#161B33` · Elevada: `#212848`
  - Acento principal: `#D4AF37` (oro fiduciario)
  - Acento alcista / riesgo: `#22C55E` / `#F43F5E` · Texto: `#F3F4F6` / `#9CA3C4`
- **Tipografía:** `Syne` o `Space Grotesk` (cabeceras ejecutivas), `Plus Jakarta Sans` (cuerpo), `JetBrains Mono` (`tabular-nums` en libros contables).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Sleek neo-noir corporate sci-fi illustration of a minimalist obsidian and brass orbital headquarters suspended above a twilight ringed planet, subtle golden window grids #D4AF37, deep midnight indigo atmosphere #0D1021, architectural elegance, crisp high contrast, no text."`
  - *Iconografía:* `"Luxury minimalist geometric vector emblems for 4 rival megacorporations and 6 market sectors, thin crisp gold strokes on deep navy."`

## 11. Sonido
- Feedback sobrio y táctil: sonido de sello/aprobación en contratos, tic de bolsa suave en operaciones, campana discreta al cerrar trimestre o abrir IPO.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (`BigNum`), `time`, `resources`, `incremental`, `progression`, `events`, `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/void-corporation/logic/`):** simulador de precios con reversión a la media + eventos macro, máquina de estados para 4 rivales IA y cálculo de OPAs/dividendos.
- **Persistencia:** `inc_game_void-corporation` (`schemaVersion: 1`); historial bursátil en buffer circular acotado (máx. 40 puntos por sector) para mantener el save ligero.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Progresión pasiva offline **NO** contabilizada en las 35 h activas.)*

| Era / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Startup Orbital** | Sobrevivir los primeros contratos y contratar núcleo | Contratos manuales, caja básica, 3 empleados | Oficina lunar, contabilidad, primeros préstamos | **4 h** | ~1–2 h | Récord de margen sin deuda | Facturación sostenida y departamento Ops | Equilibrar flujo de caja vs. nóminas |
| **2. Expansión Regional** | Dominar 2 sectores y abrir I+D | Mercados dinámicos, marketing, licitación | 4 sectores, patentes T1, primer ejecutivo | **5 h** | ~2–4 h | Guerra de precios opcional por reputación | Controlar 25% de un sector y 6 patentes | Volatilidad de demanda y rivales tempranos |
| **3. Consolidación Orbital** | Automatizar departamentos y emitir acciones | Acciones, dividendos, cartas de directorio | Junta directiva, 2 rivales activos, *IPO* | **6 h** | ~2–4 h | Cotizar con calificación AAA | Completar 1ª *IPO Interestelar* o alianza | Expectativas de accionistas y regulación |
| **4. Sistema Solar** | Gestionar múltiples colonias y licencias | Logística interplanetaria, patentes cruzadas | Mercados Marte/Cinturón, 3er rival IA | **7 h** | ~3–4 h | Arbitraje entre mercados en fases opuestas | 40% cuota global y red de licencias | Litigios de patentes y choques sectoriales |
| **5. Guerra Corporativa** | Neutralizar o absorber a las 4 rivales | Adquisiciones hostiles, fusiones, espionaje ético | Subsidiarias, lobby regulatorio, fondos | **7 h** | ~2–4 h | Fusión pacífica vs. absorción agresiva | Absorber/superar al menos 2 rivales IA | Defensas antidesfalco y crisis de reputación |
| **6. Hegemonía del Vacío** | Estabilizar un imperio multi-estelar | Gobernanza total, megacontratos, macro-crisis | Carta Interestelar, escenarios maestro | **6 h** | ~2–4 h | Lograr monopolio ético (>90% reputación) | Cumplir objetivo de Hegemonía | Equilibrar crecimiento vs. colapso sistémico |
| **TOTAL** | **6 eras corporativas** | **Mercado + IA rival + gobernanza** | **50+ patentes, 45 logros** | **35 h** | **~12–22 h** | **+18 h escenarios** | **Hegemonía del Vacío** | **Ciclos y rivalidades evolutivas** |

- **Perfiles estimados:** Casual `46–54 h` · Promedio **`35 h`** · Optimizador `30–32 h`.

## 14. Distribución de contenido
- **Inicio (0–9 h):** fundamentos financieros, primeros ejecutivos y apertura de mercados.
- **Nudo (9–22 h):** patentes, salida a bolsa, regulación e introducción progresiva de rivales.
- **Fase avanzada (22–35 h+):** guerras de adquisición, crisis globales y escenarios de gobernanza.

## 15. Rejugabilidad
- **3 doctrinas corporativas** (Innovador de Patentes, Conglomerado Industrial, Lobo Financiero) con árboles de directorio diferenciados.
- **Escenarios de reto** (Recesión Permanente, Cero Deuda, 4 Rivales Agresivos).

## 16. Criterios de aceptación
- Rivales IA toman decisiones coherentes y explicables (con log resumido legible).
- Ningún crash o desbordamiento al liquidar deuda, fusionar subsidiarias o usar `BigNum`.
- Datos históricos de gráficas acotados y serializados limpiamente tras recargar.
- Responsive funcional en los 5 viewports y navegación accesible sin depender del color.
- Simulación Vitest respalda `≥30 h` activas incluso en perfil Optimizador.
