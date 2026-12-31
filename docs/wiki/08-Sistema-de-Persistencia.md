# 08 — Sistema de Persistencia Independiente

> **Entregable #16 (Estrategia de persistencia independiente)** del Prompt Maestro.

---

## 1. Principio arquitectónico: aislamiento físico por base de datos

Para garantizar que un error, reinicio o migración en un juego **jamás** pueda corromper otro título ni el catálogo del HUB, cada unidad posee su propia base de datos **`IndexedDB`** (gestionada mediante el wrapper ligero `idb`):

| Base de datos | Propietario | Contenido almacenado |
| :--- | :--- | :--- |
| **`inc_hub_meta_v1`** | HUB (`src/hub`) | Favoritos, orden de recientes, resúmenes ligeros (`GameProgressSummary`) cacheados por `gameId`, avisos de novedades vistos y ajustes globales no críticos. |
| **`inc_game_<slug>`** | Juego individual (ej. `inc_game_infinite-foundry`) | Partida activa (`active`), ranuras de guardado manual opcionales (`slots`), 3 backups rotativos automáticos (`backups`) y metadatos de migración. |
| **`localStorage`** *(mínimo)* | Arranque síncrono | Únicamente flags diminutos para evitar parpadeos al cargar (`inc_pref_reduced_motion`, `inc_pref_lang`, `inc_pref_notation`). **Prohibido guardar partidas aquí.** |

---

## 2. Formato de sobre de guardado (`SaveEnvelope`)

Todo estado persistido se envuelve en una estructura verificable antes de escribirse en `IndexedDB`:

```ts
export interface SaveEnvelope<TPayload> {
  formatVersion: 1;          // Versión del contenedor del Core
  gameId: string;            // Debe coincidir con el slug propietario (ej. "infinite-foundry")
  schemaVersion: number;     // Versión interna del esquema de datos del juego
  appVersion: string;        // SemVer de la build que generó el guardado
  savedAt: string;           // Marca ISO 8601 UTC
  activePlaySeconds: number; // Tiempo activo registrado (para validación y estadísticas)
  checksum: string;          // Hash SHA-256 (Web Crypto API) o FNV-1a rápido de fallback del payload serializado
  payload: TPayload;         // Datos puros JSON-safe del juego (BigNum serializados como string)
}
```

> **Serialización de `BigNum`:** Se guardan siempre como cadena canónica (ej. `"1.24e450"`) y se validan/rehidratan al cargar, evitando `NaN`, `Infinity` o pérdida de precisión.

---

## 3. Object stores dentro de cada `inc_game_<slug>`

- `meta`: información ligera (`schemaVersion`, `lastSavedAt`, `lastBackupSlot`).
- `saves`: clave `"auto"` (autoguardado) y opcionalmente `"slot-1"`, `"slot-2"`, etc. para juegos con guardado manual (ej. `Kingdoms of Ash`, `The Last Expedition`).
- `backups`: anillo rotativo de los **últimos 3 estados válidos** (`"backup-0"`, `"backup-1"`, `"backup-2"`).

---

## 4. Pipeline de guardado automático y seguro

1. **Disparadores de autoguardado:**
   - Guardado debounced cada `15–30 s` tras cambios significativos (configurable en ajustes globales).
   - Guardado inmediato en hitos críticos (prestigio, fin de expedición, compra importante, resolución de nivel).
   - Guardado forzado en `visibilitychange` (al pasar a segundo plano), `pagehide` y antes de desmontar el juego (`flushSave()`).
2. **Protocolo de escritura segura:**
   - Serializar y calcular `checksum` en memoria.
   - Si ya existe un `"auto"` válido previo y difiere lo suficiente en tiempo/estado, rotarlo a `backups` antes de sobrescribir.
   - Escribir el nuevo sobre en una transacción atómica `readwrite` de `IndexedDB`.
   - Capturar errores de cuota (`QuotaExceededError`): avisar al usuario sin destruir el guardado previo ni bloquear la partida.

---

## 5. Migraciones versionadas

Cuando un juego evoluciona su esquema de datos (por ejemplo, de `schemaVersion: 1` a `2`):
1. Antes de migrar, el Core **copia obligatoriamente el sobre original** a un slot de backup etiquetado (`pre-migration-v1`).
2. Aplica una cadena pura y determinista de migradores: `v1 -> v2 -> v3`.
3. Ejecuta un validador de integridad del esquema resultante (`validatePayload`).
4. Si la migración o validación falla, **no sobrescribe** la base de datos: revierte al backup íntegro y muestra un modal claro con opción de **Exportar copia de seguridad bruta** o **Reintentar/Reiniciar juego**.

---

## 6. Detección de corrupción y recuperación ante errores

Al abrir un juego, la secuencia de lectura verifica:
1. Estructura válida del `SaveEnvelope`.
2. Coincidencia exacta `envelope.gameId === expectedGameId`.
3. Recálculo y comparación de `checksum`.
4. Validación estructural del `payload`.

Si falla `"auto"`:
- Intenta validar `backup-0`, luego `backup-1`, luego `backup-2`.
- Si encuentra uno íntegro, **informa al usuario con transparencia** (mostrando la fecha del backup) y permite restaurarlo o descargar el archivo dañado para soporte.
- Si ningún backup es legible, ofrece iniciar partida nueva sin borrar automáticamente el registro corrupto hasta confirmación explícita (y nunca afecta a otros juegos ni al HUB).

---

## 7. Exportación e importación de partidas

- **Exportación:** Descarga un archivo `.incsave.json` (o cadena base64 comprimida opcional) con el `SaveEnvelope` completo. Disponible tanto dentro del juego como desde el panel de gestión de datos en `/settings` del HUB.
- **Importación:**
  - Valida JSON, tamaño máximo razonable, `formatVersion`, `checksum` y coincidencia estricta de `gameId` (rechaza importar una partida de `Void Corporation` dentro de `Infinite Foundry`).
  - Soporta migración si el archivo importado es de un `schemaVersion` anterior y rechaza con mensaje claro si proviene de una versión futura incompatible.
  - Muestra un resumen previo (etapa, tiempo jugado, fecha) y exige confirmación antes de sobrescribir (creando primero backup del estado actual).

---

## 8. Límites conocidos y privacidad

- Todos los datos se almacenan **100% de forma local** en el navegador del usuario; en Fase 0–3 no existe backend ni telemetría externa.
- Se advertirá en `/settings` que limpiar los datos del navegador elimina `IndexedDB`, recomendando exportar copias periódicas para partidas largas (30+ horas).
- En Fase 1/3 se evaluará solicitar `navigator.storage.persist()` de forma discreta cuando el usuario ya tenga progreso relevante.
