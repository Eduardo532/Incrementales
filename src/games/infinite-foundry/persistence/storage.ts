import { createGameStorage } from '../../../core/persistence/gameStorage';
import { isValidFoundryState } from '../logic/initialState';
import type { FoundrySerializedState } from '../logic/types';

export const FOUNDRY_GAME_ID = 'infinite-foundry';
export const FOUNDRY_SCHEMA_VERSION = 1;
export const FOUNDRY_APP_VERSION = '1.0.0';

export function createFoundryStorage() {
  return createGameStorage<FoundrySerializedState>({
    gameId: FOUNDRY_GAME_ID,
    schemaVersion: FOUNDRY_SCHEMA_VERSION,
    appVersion: FOUNDRY_APP_VERSION,
    validate: isValidFoundryState,
  });
}
