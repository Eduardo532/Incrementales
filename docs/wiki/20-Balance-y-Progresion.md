# 20 — Balance y Progresión

Principios matemáticos, métricas y herramientas de simulación que evitarán tanto el avance trivial como los muros artificiales en los 10 videojuegos.

---

## 1. Curvas matemáticas base (`src/core/incremental/`)

Se emplean familias configurables y acotadas según el rol de cada sistema:

- **Costos de generadores:** `cost(n) = baseCost × growthFactor^n` con `growthFactor` típico entre `1.07` (generadores tempranos) y `1.22` (cuellos de botella de prestigio). Para compras masivas (`×10`, `×100`, `Max`), usar siempre la **fórmula cerrada de serie geométrica** sobre `BigNum` para cálculo instantáneo en `O(1)`.
- **Multiplicadores sin descontrol:** combinar bonos **aditivos dentro de una misma categoría** y **multiplicativos entre categorías distintas** (ej. `tecnología × sinergia × prestigio`), evitando explosiones accidentales que salten etapas enteras en minutos.
- **Curvas de prestigio / reinicio:** fórmula suave sublineal/logarítmica o raíz (`(runValue / threshold)^exponent` con `exponent ∈ [0.35, 0.65]`) que recompense avanzar más allá de la marca previa sin hacer obligatorios 50 reinicios idénticos en una sola etapa.
- **Progresión de XP / niveles:** escalado polinómico moderado en etapas iniciales (`a × lvl^b`) para recompensar feedback frecuente en los primeros 30–60 minutos y estabilizarse en el juego medio.

---

## 2. Presupuestos de ritmo por etapa

| Indicador | Rango saludable objetivo | Señal de alerta (requiere rebalance) |
| :--- | :--- | :--- |
| **Tiempo hasta primera decisión significativa** | `<1 min` | `>3 min` de tutorial o espera |
| **Intervalo entre desbloqueos de micro-mejoras (early)** | `2–6 min` activos | `>12 min` sin progreso visible |
| **Intervalo entre hitos/nuevas mecánicas (mid/late)** | `45–120 min` activos | `>4 h` sin introducir una decisión nueva |
| **Espera pasiva obligatoria sin tarea activa alterna** | `0 min` ideal (máx. `<15 min` en incremental) | `>30 min` mirando un timer sin poder optimizar |
| **Efecto de un primer prestigio** | Acelerar la etapa repetida en `2×–4×` | `<1.3×` (frustrante) o `>50×` (se salta contenido) |

---

## 3. Balance específico para géneros no incrementales

- **Roguelites (`03`, `04`, `10`):**
  - El poder permanente de metaprogresión debe **ampliar opciones y mitigación de RNG**, no volver trivial la habilidad táctica.
  - Objetivo orientativo de victoria por estrato/bioma: `30–50%` en intentos iniciales aprendiendo mecánicas, subiendo a `70%+` con dominio y sinergias.
- **Puzzles y Organización (`05`):**
  - Curva en "dientes de sierra": introducir regla -> tutorial implícito sin penalización -> combinación de 2 reglas -> reto exigente -> respiro creativo -> pico de capítulo.
  - Cada nivel debe poseer **al menos una solución verificada** por solver determinista automatizado antes de integrarse.
- **Estrategia / Logística (`06`, `07`):**
  - Evitar "bola de nieve irreversible" temprana: introducir presiones de mantenimiento, eventos climáticos/políticos y costos de expansión crecientes que obliguen a adaptar la estrategia en cada era/instalación.

---

## 4. Simulaciones automatizadas en Vitest

A partir de la Fase 4, cada juego con economía compleja incluirá `src/games/<slug>/__tests__/balance.sim.ts`, capaz de simular **40+ horas de progresión en pocos segundos** usando ticks sintéticos para los tres perfiles:
- **Casual:** decisiones subóptimas razonables, menor uso de atajos y compra gradual.
- **Promedio:** optimización normal guiada por objetivos en pantalla.
- **Optimizador:** compra eficiente, sinergias y resets oportunos.

Salidas obligatorias del reporte de simulación:
1. Tiempo activo estimado hasta completar cada etapa.
2. Máximo intervalo sin una decisión o desbloqueo relevante.
3. Recursos que se quedan obsoletos demasiado rápido o generan inflación descontrolada.
4. Validación de que el perfil **Optimizador** no termina el juego en menos de 30 h activas por un combo roto.
