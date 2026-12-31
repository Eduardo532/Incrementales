export interface TechNodeDefinition {
  id: string;
  label: string;
  requires: readonly string[];
  exclusiveGroup?: string;
}

export interface MilestoneDefinition<TState> {
  id: string;
  label: string;
  isReached: (state: TState) => boolean;
}

/**
 * Verifica que el árbol tecnológico sea un grafo acíclico dirigido (DAG) válido.
 */
export function validateTechTreeDag(nodes: readonly TechNodeDefinition[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const byId = new Map<string, TechNodeDefinition>();
  for (const node of nodes) {
    if (byId.has(node.id)) {
      errors.push(`Nodo duplicado: ${node.id}`);
    }
    byId.set(node.id, node);
  }
  for (const node of nodes) {
    for (const req of node.requires) {
      if (!byId.has(req)) {
        errors.push(`Prerequisito inexistente "${req}" en "${node.id}"`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string) => {
    if (visited.has(id)) return;
    if (visiting.has(id)) {
      errors.push(`Ciclo detectado involucrando "${id}"`);
      return;
    }
    visiting.add(id);
    const node = byId.get(id);
    if (node) {
      for (const req of node.requires) {
        if (byId.has(req)) visit(req);
      }
    }
    visiting.delete(id);
    visited.add(id);
  };

  for (const node of nodes) {
    visit(node.id);
  }

  return { valid: errors.length === 0, errors };
}

export function canUnlockNode(
  node: TechNodeDefinition,
  unlockedIds: ReadonlySet<string>,
  allNodes: readonly TechNodeDefinition[],
): boolean {
  if (unlockedIds.has(node.id)) return false;
  if (!node.requires.every((req) => unlockedIds.has(req))) return false;
  if (node.exclusiveGroup) {
    const conflict = allNodes.some(
      (other) =>
        other.id !== node.id &&
        other.exclusiveGroup === node.exclusiveGroup &&
        unlockedIds.has(other.id),
    );
    if (conflict) return false;
  }
  return true;
}

export function getAvailableNodes(
  nodes: readonly TechNodeDefinition[],
  unlockedIds: ReadonlySet<string>,
): TechNodeDefinition[] {
  return nodes.filter((node) => canUnlockNode(node, unlockedIds, nodes));
}

export function evaluateMilestones<TState>(
  milestones: readonly MilestoneDefinition<TState>[],
  alreadyUnlocked: ReadonlySet<string>,
  state: TState,
): MilestoneDefinition<TState>[] {
  return milestones.filter((m) => !alreadyUnlocked.has(m.id) && m.isReached(state));
}
