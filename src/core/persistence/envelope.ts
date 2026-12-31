import type { SaveEnvelope } from '../contracts';
import { computeChecksum } from './checksum';

export const SAVE_FORMAT_VERSION = 1 as const;
const MAX_IMPORT_BYTES = 8 * 1024 * 1024; // 8 MiB límite defensivo

export function createSaveEnvelope<TPayload>(params: {
  gameId: string;
  schemaVersion: number;
  appVersion: string;
  activePlaySeconds: number;
  payload: TPayload;
  savedAt?: string;
}): SaveEnvelope<TPayload> {
  const serializedPayload = JSON.stringify(params.payload);
  return {
    formatVersion: SAVE_FORMAT_VERSION,
    gameId: params.gameId,
    schemaVersion: params.schemaVersion,
    appVersion: params.appVersion,
    savedAt: params.savedAt ?? new Date().toISOString(),
    activePlaySeconds: Math.max(0, Math.floor(params.activePlaySeconds)),
    checksum: computeChecksum(serializedPayload),
    payload: params.payload,
  };
}

export type EnvelopeVerificationResult<TPayload> =
  { ok: true; envelope: SaveEnvelope<TPayload> } | { ok: false; reason: string };

export function verifySaveEnvelope<TPayload>(
  raw: unknown,
  expectedGameId: string,
): EnvelopeVerificationResult<TPayload> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, reason: 'El guardado no es un objeto válido.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.formatVersion !== SAVE_FORMAT_VERSION) {
    return { ok: false, reason: 'Versión de formato no compatible.' };
  }
  if (obj.gameId !== expectedGameId) {
    return {
      ok: false,
      reason: `Identificador de juego no coincide (esperado "${expectedGameId}", recibido "${String(obj.gameId)}").`,
    };
  }
  if (typeof obj.schemaVersion !== 'number' || !Number.isInteger(obj.schemaVersion)) {
    return { ok: false, reason: 'schemaVersion inválido.' };
  }
  if (typeof obj.checksum !== 'string' || typeof obj.savedAt !== 'string') {
    return { ok: false, reason: 'Metadatos de integridad incompletos.' };
  }
  if (obj.payload === undefined) {
    return { ok: false, reason: 'Payload ausente.' };
  }

  let serializedPayload: string;
  try {
    serializedPayload = JSON.stringify(obj.payload);
  } catch {
    return { ok: false, reason: 'El payload no es serializable a JSON.' };
  }
  const expectedChecksum = computeChecksum(serializedPayload);
  if (obj.checksum !== expectedChecksum) {
    return { ok: false, reason: 'Checksum inválido: posible corrupción o alteración.' };
  }

  return {
    ok: true,
    envelope: raw as SaveEnvelope<TPayload>,
  };
}

export function serializeSaveExport<TPayload>(envelope: SaveEnvelope<TPayload>): string {
  return JSON.stringify(envelope, null, 2);
}

export function parseSaveImport<TPayload>(
  jsonText: string,
  expectedGameId: string,
): EnvelopeVerificationResult<TPayload> {
  if (jsonText.length === 0 || jsonText.length > MAX_IMPORT_BYTES) {
    return { ok: false, reason: 'El archivo está vacío o supera el tamaño máximo permitido.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, reason: 'El contenido no es JSON válido.' };
  }
  return verifySaveEnvelope<TPayload>(parsed, expectedGameId);
}
