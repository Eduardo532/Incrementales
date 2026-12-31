# GDD-06 — Warehouse Architect

> **Estado:** `Planificado` (diseño preliminar Fase 0 — **NO implementado**).
> **Slug:** `warehouse-architect` · **DB:** `inc_game_warehouse-architect` · **Tema:** `data-game-theme="warehouse-architect"`

---

## 1. Concepto
Diseñas, operas y expandes una red de almacenes logísticos desde un depósito local hasta un megacentro automatizado con robots AMR y muelles *cross-docking*. El corazón del juego es la **simulación espacial real de flujos**: cada estantería, pasillo, cámara fría o estación de empaque modifica los recorridos, los **mapas de calor de congestión** y tu capacidad para cumplir contratos SLA exigentes sin pérdidas.

## 2. Género
Organización / Estrategia / Gestión logística.

## 3. Público objetivo
- **Casual:** disfruta trazar pasillos ordenados, ver trabajar a empleados/robots y atender pedidos.
- **Promedio:** reorganiza zonas según demanda estacional para evitar atascos y caducidad.
- **Optimizador:** minimiza distancia recorrida por pedido, domina *cross-docking* sin almacenaje y persigue 99.9% de SLA.

## 4. Mecánicas
- **Distribución espacial en cuadrícula** (muelles de recepción/despacho, estanterías ligeras/pesadas, cámaras frías, zonas peligrosas, empaque, estaciones de carga).
- **Mapas de calor de tráfico en tiempo real:** identifican cuellos de botella en pasillos y colas de carga.
- **Gestión de inventario y rotación** (FEFO/FIFO para perecederos y control de volumen/peso).
- **Optimización de rutas:** separación de flujos de entrada/salida, zonas ABC (alta rotación cerca del muelle) y reglas *cross-docking*.
- **Personal y flota autónoma:** contratar operarios (picking/empaque/mantenimiento) y desplegar carretillas y robots AMR con baterías y rutas configurables.
- **Contratos SLA y penalizaciones:** pedidos con ventanas horarias, prioridad y requisitos térmicos.
- **Expansión empresarial multi-instalación:** 6 centros progresivos con arquitecturas y restricciones únicas.

## 5. Bucle principal de juego
- **Micro-bucle (2–6 min):** observar atasco en el mapa de calor, mover estantería/zona o reasignar operario/AMR y validar mejora en el tiempo de ciclo.
- **Meso-bucle (30–60 min):** aceptar contratos mayores, reestructurar el layout durante un valle de demanda y ampliar muelles.
- **Macro-bucle (5–7 h):** certificar la instalación actual alcanzando sus metas SLA/eficiencia y desbloquear la siguiente planta logística.

## 6. Sistema de progresión
6 instalaciones crecientes (ver Sección 13), árbol tecnológico logístico de 42 nodos (Almacenaje, Automatización, Cadena de Frío, Software WMS) y 40 logros de eficiencia y seguridad.

## 7. Economía
- **Recursos:** Capital (`$`), Capacidad de palés, Energía (kW), Horas-hombre/AMR, Puntuación de Servicio (SLA %), Materiales especiales (frío/riesgo).
- **Fuentes:** cumplimiento de pedidos, bonos por entrega anticipada, contratos recurrentes.
- **Sumideros:** alquiler/expansión, salarios, mantenimiento, electricidad de cámaras frías, penalizaciones por retraso o merma.

## 8. Balance
- Las penalizaciones por errores de diseño alertan pronto mediante colas visibles antes de provocar quiebra súbita.
- Reorganizar estanterías tiene coste reducido o nulo en modo planificación para incentivar experimentar con el diseño espacial (el alma del juego).

## 9. Interfaz
- **Desktop (`1440×900`):** plano arquitectónico tipo *blueprint* en el centro con capas alternables (`Normal`, `Tráfico`, `Temperatura`, `Rutas`), barra de herramientas de construcción abajo y panel de pedidos/KPIs a la derecha.
- **Móvil (`360×800` / `390×844`):** pan/zoom con 2 dedos o botones `+/-`, pincel de toque único para trazar pasillos/zonas, menú inferior desplegable de capas y contratos. Se recomienda horizontal `844×390` pero es plenamente operable en vertical.
- **Accesibilidad:** mapas de calor con escala perceptible para daltonismo + etiquetas numéricas en cuellos de botella.

## 10. Dirección artística
- **Estética:** Plano técnico logístico (*blueprint*) de ingeniería industrial — azul pizarra, líneas de cota precisas, amarillo seguridad y señalética clara de almacén.
- **Paleta hexadecimal:**
  - Fondo: `#111827` · Superficie plano: `#1B2434` · Retícula: `rgba(59, 130, 246, 0.16)`
  - Acento seguridad: `#FACC15` (amarillo vial)
  - Acento flujo/plan: `#3B82F6` (azul técnico)
  - Acento frío/alerta: `#38BDF8` / `#FB7185` · Texto: `#F9FAFB` / `#9CA3AF`
- **Tipografía:** `IBM Plex Sans` (UI técnica limpia), `IBM Plex Mono` (`tabular-nums` en tiempos de ciclo, palés y SLA).
- **Brief y prompts para Figma AI:**
  - *Portada HUB (16:10):* `"Crisp isometric architectural blueprint illustration of a modern high-efficiency logistics warehouse hub, autonomous yellow AMR robots moving along glowing blue guide tracks #3B82F6, safety yellow accents #FACC15, refrigerated cyan bays, deep navy slate background #111827, technical precision diorama, zero text."`
  - *Iconografía:* `"Technical CAD-style vector icons for warehouse modules (loading dock, pallet rack, cold room, packing belt, AMR charger, heat map layer), 2px uniform stroke."`

## 11. Sonido
- Ambiente discreto de cinta transportadora y pitido suave de escáner; alertas diferenciadas para muelle saturado o cámara fría sin energía. Todo configurable y silenciable.

## 12. Requisitos técnicos
- **Core reutilizado:** `contracts`, `math` (parcial), `time`, `resources`, `incremental` (parcial), `progression`, `inventory`, `events` (picos de demanda), `persistence`, `achievements`, `stats`, `audio`, `settings`, `notifications`, `i18n`, `debug`.
- **Lógica exclusiva (`src/games/warehouse-architect/logic/`):** pathfinding ligero sobre grid (`A*` con caché de rutas/flow field), acumulación de mapa de calor de tráfico, colas de muelle y simulación térmica de perecederos.
- **Persistencia:** `inc_game_warehouse-architect` (`schemaVersion: 1`); serializa la planta por coordenadas compactas para mantener saves rápidos y pequeños.

## 13. Estimación de duración

*(Perfil **Promedio**, sin exploits. El tiempo pasivo opcional de estabilizar contratos **NO** suma a las 36 h activas.)*

| Instalación / Etapa | Objetivos | Mecánicas disponibles | Contenido desbloqueable | Activas | Pasivas (extra) | Actividades opcionales | Criterios para avanzar | Nuevos desafíos |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1. Depósito Local** | Dominar flujo entrada -> estante -> salida | Grid básico, muelles, operarios, zonas ABC | Estanterías T1/T2, carretillas, WMS básico | **4 h** | ~1 h | Lograr 0% congestión en hora punta | Certificar 95% SLA en 3 contratos | Pasillos demasiado estrechos |
| **2. Centro Regional** | Gestionar picos estacionales y variedad SKU | Mapa de calor, múltiples muelles, empaque | Etiquetado rápido, bandas cortas, 6 contratos | **6 h** | ~1–2 h | Rediseñar sin pausar operaciones | Superar campaña de temporada alta | Congestión cruzada entrada/salida |
| **3. Nave de Cadena de Frío** | Integrar perecederos y control térmico | Cámaras frías, rotación FEFO, cortes eléctricos | Sensores térmicos, generadores backup, aislantes | **6 h** | ~1–2 h | Certificación médica (0% merma) | 97% SLA con 40% mercancía fría | Pérdida de frío por puertas abiertas |
| **4. Hub Cross-Docking** | Despachar cargas directas sin almacenar | Flujo directo, sincronización de ventanas, turnos | Muelles de transferencia, clasificación rápida | **7 h** | ~1–3 h | Batir récord de tiempo muelle-a-muelle | Procesar pico de 200 pedidos/ciclo | Llegadas asincrónicas y buffer escaso |
| **5. Planta Automatizada AMR** | Desplegar flota robótica y estaciones de carga | Robots AMR, tráfico inteligente, baterías, energía | Racks altos, software WMS avanzado, rutas unidireccionales | **7 h** | ~1–2 h | Planta híbrida 90% automatizada | Reducir coste por pedido en 45% | Bloqueos mutuos (*deadlocks*) de AMRs |
| **6. Megacentro Intermodal** | Coordinar tren/puerto/camión y carga peligrosa | Multi-transporte, zonas hazmat, estrés total | Escenarios maestro, contratos globales SLA 99% | **6 h** | ~1–2 h | 5 auditorías extremas opcionales | Certificar la Megaplanta Intermodal | Interacción simultánea de todas las reglas |
| **TOTAL** | **6 instalaciones** | **Simulación espacial + AMR + SLA** | **42 tecnologías, 40 logros** | **36 h** | **~6–12 h** | **+20 h contratos maestros** | **Megacentro certificado** | **Congestión, frío y deadlocks** |

- **Perfiles estimados:** Casual `46–54 h` · Promedio **`36 h`** · Optimizador `30–33 h`.

## 14. Distribución de contenido
- **Inicio (0–10 h):** principios de layout y lectura del mapa de calor.
- **Nudo (10–29 h):** cadena de frío, *cross-docking* y automatización robótica AMR.
- **Endgame (29–36 h+):** logística intermodal y auditorías de máxima eficiencia.

## 15. Rejugabilidad
- **Rediseño libre de plantas** buscando récords de eficiencia espacial y tiempo de ciclo.
- **6 contratos de desafío especial** (terreno en L, pico permanente, presupuesto limitado, cero accidentes).

## 16. Criterios de aceptación
- Pathfinding sin *deadlocks* irrecuperables y ejecución fluida (60 FPS en grid medio en móvil).
- Capas de visualización (`Tráfico`, `Temperatura`, `Rutas`) con alternativa legible para daltonismo.
- Reorganización de layout con deshacer/rehacer de seguridad y guardado fiable tras recarga.
- Simulación y pruebas confirman ≥30 h activas sin depender de esperas pasivas.
