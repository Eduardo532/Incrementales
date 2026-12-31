export interface StatsTrackerSnapshot {
  activePlaySeconds: number;
  counters: Record<string, number>;
  highScores: Record<string, number>;
}

export class StatsTracker {
  private activePlaySeconds = 0;
  private readonly counters = new Map<string, number>();
  private readonly highScores = new Map<string, number>();

  addActiveTime(deltaSeconds: number): void {
    if (deltaSeconds > 0 && Number.isFinite(deltaSeconds)) {
      this.activePlaySeconds += deltaSeconds;
    }
  }

  increment(key: string, amount = 1): number {
    const next = (this.counters.get(key) ?? 0) + amount;
    this.counters.set(key, next);
    return next;
  }

  recordMax(key: string, value: number): boolean {
    const prev = this.highScores.get(key) ?? -Infinity;
    if (value > prev) {
      this.highScores.set(key, value);
      return true;
    }
    return false;
  }

  getSnapshot(): StatsTrackerSnapshot {
    return {
      activePlaySeconds: Math.floor(this.activePlaySeconds),
      counters: Object.fromEntries(this.counters.entries()),
      highScores: Object.fromEntries(this.highScores.entries()),
    };
  }

  hydrate(snapshot: Partial<StatsTrackerSnapshot>): void {
    this.activePlaySeconds = Math.max(0, snapshot.activePlaySeconds ?? 0);
    this.counters.clear();
    for (const [k, v] of Object.entries(snapshot.counters ?? {})) {
      if (Number.isFinite(v)) this.counters.set(k, v);
    }
    this.highScores.clear();
    for (const [k, v] of Object.entries(snapshot.highScores ?? {})) {
      if (Number.isFinite(v)) this.highScores.set(k, v);
    }
  }
}
