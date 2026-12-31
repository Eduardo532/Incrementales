# GDD-07 — Kingdoms of Ash

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `kingdoms-of-ash` · **DB:** `inc_game_kingdoms-of-ash` · **Tema:** `data-game-theme="kingdoms-of-ash"`

---

## 1. Concepto
Tras el cataclismo de ceniza, lideras uno de los cuatro linajes sobrevivientes para reconstruir un reino en un mapa vivo de provincias, estaciones cambiantes y facciones rivales. Cada distrito depende de **bonificaciones reales de adyacencia geográfica**, mientras **cuatro estamentos internos** (Nobleza, Gremio, Clero, Pueblo) evalúan tus leyes, tributos, diplomacia y campañas militares.

## 2. Género
Estrategia / Construcción / Gestión.

## 3. Público objetivo
- **Casual:** disfruta ver florecer un reino, construir distritos y resolver crónicas políticas.
- **Promedio:** equilibra economía, alimento invernal, diplomacia y defensa fronteriza.
- **Optimizador:** diseña adyacencias territoriales perfectas, manipula equilibrios de estamentos y domina las 4 dinastías.

## 4. Mecánicas
- **Construcción por adyacencia de distritos:** granjas cerca de ríos, forjas cerca de vetas volcánicas, mercados en cruces, murallas en desfiladeros.
- **Ciclo estacional real** (Primavera, Verano, Otoño, Invierno) que altera cosechas, consumo de leña, rutas militares y eventos.
- **Gestión de población y bienestar:** vivienda, salud, educación, impuestos y migración.
- **4 estamentos políticos internos** con lealtad y peso: cada ley favorece a unos y tensiona a otros, pudiendo desatar reformas o rebeliones.
- **Árbol de leyes y tecnología divergente** (decisiones excluyentes: ej. Feudalismo vs. República Mercantil, Guardia Profesional vs. Milicia).
- **Diplomacia y facciones externas:** tratados comerciales, alianzas defensivas, espionaje, tributos y anexión.
- **Administración militar táctica por turnos/campaña:** composición de ejércitos, suministros, moral y terreno (sin microgestión frenética innecesaria).
- **Eventos históricos y políticos ramificados** que recuerdan decisiones tomadas eras atrás.

## 5. Bucle principal de juego
- **Micro-bucle (3–8 min):** avanzar estación/turno, construir o mejorar distrito, responder petición de estamento o ajustar rutas comerciales.
- **Meso-bucle (45–90 min):** preparar el invierno, negociar tratado o campaña fronteriza y promulgar una ley clave de era.
- **Macro-bucle (6–9 h):** superar la crisis mayor de la era actual y ascender a la siguiente era histórica hasta consolidar el Reino de Ceniza.

## 6. Sistema de progresión
5 eras históricas (Aldea de Ceniza -> Ciudadela -> Reino -> Imperio Fragmentado -> Era del Fénix), **4 dinastías jugables** con mecánicas iniciales distintas, 60+ tecnologías/leyes y 52 logros históricos.

## 7. Economía
- **Recursos:** Oro/Impuestos, Alimento, Madera/Piedra, Hierro/Ceniza Forjada, Leña/Energía, Ciencia/Crónicas, Mano de Obra, Estabilidad/Legitimidad.
- **Fuentes:** distritos, rutas comerciales, tributos diplomáticos, saqueos controlados.
- **Sumideros:** consumo invernal, salarios militares, mantenimiento urbano, reformas legales y expediciones de reconstrucción.

## 8. Balance
- El juego penaliza el descuido con crisis manejables (huelgas, invierno duro, incursiones) que invitan a reaccionar y negociar en lugar de destruir una partida de 30 horas por un solo mal turno.
- Mantenimiento progresivo de edificios y corrupción administrativa frenan la "bola de nieve" trivial en eras avanzadas.

## 9. Interfaz
- **Desktop (`1440×900`):** mapa territorial de regiones/distritos en el centro, barra superior de recursos/estación/estamentos y cajón derecho para construcción, leyes, diplomacia y ejército.
- **Móvil (`360×800` / `390×844`):** mapa táctil con pan/zoom y toque directo sobre parcela; menú inferior contextual de 5 iconos (`Mapa`, `Leyes`, `Diplomacia`, `Ejército`, `Crónicas`).
- **Accesibilidad:** iconos heráldicos únicos para cada facción y estamento; vista alternativa simplificada de texto para eventos políticos largos.

## 10. Dirección artística
- **Estética:** Tapiz heráldico volcánico — pergamino oscuro, piedra basáltica, pan de oro envejecido, carmesí real y verde bosque profundo.
- **Paleta hexadecimal:**
  - Fondo: `#141214` · Superficie: `#211C1E` · Elevada: `#2E272A`
  - Acento corona/oro: `#C89B3C`
  - Acento guerra/carmesí: `#9F1239`
  - Acento tierra/prosperidad: `#2E6F40` · Texto: `#F5EFE6` / `#B8ADA0`
- **Tipografía:** `Cormorant Garamond` o `Cinzel` (crónicas y títulos), `Plus Jakarta Sans` (controles), `JetBrains Mono` (números de balance).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Rich painterly strategy game key art of a medieval stone citadel rising from dark volcanic terraces, golden banners #C89B3C, crimson royal seals #9F1239, emerald pine valleys #2E6F40, warm ember ash drifting over charcoal basalt #141214, tapestry-inspired grand illustration, zero text."`
  - *Iconografía:* `"Heraldic medieval vector emblems for 4 royal estates and 4 dynasties (crown, anvil, chalice, sheaf), weathered gold and crimson palette."`

## 11. Sonido
- Percusión y cuerdas discretas en transiciones de era, sello de cera al firmar leyes, viento suave en invierno, murmullo de plaza en primavera. Totalmente opcional/silenciable.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `time` (modo turnos con pausa total o tick opcional), `resources`, `progression`, `events` (árbol político), `persistence` (**múltiples slots manuales + autoguardado**), `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/kingdoms-of-ash/logic/`):** cálculo de adyacencia territorial, IA diplomática de facciones vecinas, resolvedor de campañas por fases/terreno y memoria causal de leyes/estamentos.
- **Persistencia:** `inc_game_kingdoms-of-ash` (`schemaVersion: 1`) con soporte de `"auto"` + 3 guardados manuales (`slot-1`..`slot-3`).

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. Progresión pasiva mínima opcional **NO** contada dentro de las 40 h activas.)*

| Era / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Aldea de Ceniza** | Sobrevivir los primeros 2 inviernos y fundar distritos | Adyacencia básica, estaciones, vivienda, comida | 6 distritos T1, 8 leyes tempranas, exploración | **6 h** | ~0.5 h | Cartografiar ruinas cercanas | 500 población y primer mercado | Primer invierno severo y escasez de leña |
| **2. Ciudadela Consolidada** | Equilibrar estamentos y abrir comercio | 4 estamentos, rutas comerciales, impuestos, muralla | Gremios, milicia, 2 facciones vecinas, 12 leyes | **8 h** | ~1 h | Resolver disputa sucesoria local | Legitimidad estable y alianza comercial | Demandas enfrentadas Nobleza vs. Pueblo |
| **3. Reino en Disputa** | Expandir fronteras y fijar doctrina legal | Leyes divergentes, diplomacia, campañas, espionaje | 3 facciones nuevas, asedios, universidad | **9 h** | ~1 h | Unificación pacífica vs. conquista | Controlar 5 provincias y reformar corona | Guerras de desgaste y líneas de suministro |
| **4. Imperio Fragmentado** | Gestionar corrupción, fe/ciencia y crisis mayor | Edificios magistrales, crisis de ceniza, vasallos | Red de acueductos, armada, 18 leyes avanzadas | **9 h** | ~1 h | Vencer coalición rival sin perder provincias | Superar la Segunda Lluvia de Ceniza | Rebeliones regionales y déficit presupuestario |
| **5. Era del Fénix** | Consolidar el legado político y cultural | Gran Proyecto de Era, diplomacia continental, legado | 4 finales según gobierno y alianzas | **8 h** | ~0.5 h | Monumento nacional perfecto | Completar el Gran Proyecto y la crónica final | Cumplimiento simultáneo económico, militar y social |
| **TOTAL** | **5 eras históricas** | **Adyacencia + política + guerra** | **4 dinastías, 60+ leyes, 52 logros** | **40 h** | **~4–8 h** | **+35 h otras dinastías** | **Crónica de la Era del Fénix** | **Estamentos y crisis evolutivas** |

- **Perfiles estimados:** Casual `52–65 h` · Promedio **`40 h`** · Optimizador `32–36 h`.

## 14. Distribución de contenido
- **Inicio (0–14 h):** fundamentos territoriales, inviernos y política interna.
- **Nudo (14–32 h):** expansión continental, leyes excluyentes y crisis de ceniza.
- **Endgame (32–40 h+):** unificación, diplomacia de imperio y desenlaces políticos.

## 15. Rejugabilidad
- **4 dinastías** (Forjadores, Navegantes, Custodios, Eruditos) con bonos y crisis exclusivas.
- **Ramas de leyes divergentes** que alteran radicalmente estética de eventos y condiciones de victoria.

## 16. Criterios de aceptación
- Fórmulas de adyacencia y mantenimiento transparentes en tooltip antes de construir.
- Múltiples slots manuales de guardado + autoguardado probados tras recarga.
- IA diplomática y eventos sin contradicciones lógicas (no resucitar facciones derrotadas).
- Operable cómodamente en móvil táctil (`360×800`) y desktop.
