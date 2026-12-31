export interface AchievementDefinition<TState> {
  id: string;
  title: string;
  description: string;
  hidden?: boolean;
  condition: (state: TState) => boolean;
}

export interface AchievementUnlockRecord {
  id: string;
  unlockedAt: string;
}

export function evaluateAchievements<TState>(
  definitions: readonly AchievementDefinition<TState>[],
  unlockedIds: ReadonlySet<string>,
  state: TState,
): AchievementDefinition<TState>[] {
  return definitions.filter((def) => !unlockedIds.has(def.id) && def.condition(state));
}
