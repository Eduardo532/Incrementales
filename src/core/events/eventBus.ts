type EventListener<TPayload> = (payload: TPayload) => void;

export class TypedEventBus<TEventMap extends Record<string, unknown>> {
  private readonly listeners = new Map<keyof TEventMap, Set<EventListener<unknown>>>();

  on<K extends keyof TEventMap>(event: K, listener: EventListener<TEventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as EventListener<unknown>);
    return () => {
      this.listeners.get(event)?.delete(listener as EventListener<unknown>);
    };
  }

  once<K extends keyof TEventMap>(event: K, listener: EventListener<TEventMap[K]>): () => void {
    const unsubscribe = this.on(event, (payload) => {
      unsubscribe();
      listener(payload);
    });
    return unsubscribe;
  }

  emit<K extends keyof TEventMap>(event: K, payload: TEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of [...set]) {
      listener(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

export interface ScheduledEvent<TState> {
  id: string;
  cooldownSeconds: number;
  condition: (state: TState) => boolean;
  onTrigger: (state: TState) => void;
}

export class EventScheduler<TState> {
  private readonly events: ScheduledEvent<TState>[];
  private readonly lastTriggered = new Map<string, number>();
  private elapsedSeconds = 0;

  constructor(events: readonly ScheduledEvent<TState>[]) {
    this.events = [...events];
  }

  tick(deltaSeconds: number, state: TState): string[] {
    if (deltaSeconds <= 0) return [];
    this.elapsedSeconds += deltaSeconds;
    const fired: string[] = [];
    for (const ev of this.events) {
      const prev = this.lastTriggered.get(ev.id) ?? -Infinity;
      if (this.elapsedSeconds - prev < ev.cooldownSeconds) continue;
      if (ev.condition(state)) {
        this.lastTriggered.set(ev.id, this.elapsedSeconds);
        ev.onTrigger(state);
        fired.push(ev.id);
      }
    }
    return fired;
  }
}
