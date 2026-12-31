import { useEffect, useState } from 'react';
import type { GameComponentProps, GameModule, HubBridge } from '../../core/contracts';
import { InfiniteFoundryApp } from './components/InfiniteFoundryApp';
import { FOUNDRY_GAME_ID, createFoundryStorage } from './persistence/storage';
import { buildProgressSummary, createFoundrySessionStore } from './state/foundryStore';

const bridgeRef: { current: HubBridge | null } = { current: null };
let activeStore: ReturnType<typeof createFoundrySessionStore> | null = null;

function ensureStore() {
  if (!activeStore) {
    activeStore = createFoundrySessionStore(bridgeRef);
  }
  return activeStore;
}

function InfiniteFoundryRoot({ bridge }: GameComponentProps) {
  const [store] = useState(() => ensureStore());

  useEffect(() => {
    bridgeRef.current = bridge;
    activeStore = store;
  }, [bridge, store]);

  return <InfiniteFoundryApp bridge={bridge} store={store} />;
}

const infiniteFoundryModule: GameModule = {
  id: FOUNDRY_GAME_ID,
  RootComponent: InfiniteFoundryRoot,
  async readProgressSummary() {
    const storage = createFoundryStorage();
    try {
      const res = await storage.load();
      if (res.status === 'ok' || res.status === 'recovered') {
        return buildProgressSummary(res.envelope.payload);
      }
      return null;
    } finally {
      storage.close();
    }
  },
  async flushSave() {
    if (activeStore) {
      await activeStore.getState().flushSave();
    }
  },
  setPaused(paused: boolean) {
    activeStore?.getState().setPaused(paused);
  },
  dispose() {
    const target = activeStore;
    if (!target) return;
    target.getState().dispose();
    activeStore = null;
    bridgeRef.current = null;
  },
};

export default infiniteFoundryModule;
