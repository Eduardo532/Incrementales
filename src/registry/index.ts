import type { GameGenre, GameManifest, GameStatus } from '../core/contracts';
import { GAME_CATALOG, PLATFORM_CHANGELOG } from './catalog';

export { GAME_CATALOG, PLATFORM_CHANGELOG };

export interface CatalogFilterOptions {
  query?: string;
  genre?: GameGenre | 'all';
  status?: GameStatus | 'all';
  favoritesOnly?: boolean;
  favoriteIds?: ReadonlySet<string>;
}

export function getGameById(gameId: string): GameManifest | undefined {
  return GAME_CATALOG.find((game) => game.id === gameId);
}

export function getFeaturedGames(): GameManifest[] {
  const featured = GAME_CATALOG.filter((game) => game.featured);
  return featured.length > 0 ? featured : GAME_CATALOG.slice(0, 3);
}

export function getAllGenres(): GameGenre[] {
  const set = new Set<GameGenre>();
  for (const game of GAME_CATALOG) {
    for (const genre of game.genres) {
      set.add(genre);
    }
  }
  return [...set];
}

export function filterCatalog(
  games: readonly GameManifest[],
  options: CatalogFilterOptions,
): GameManifest[] {
  const q = options.query?.trim().toLowerCase() ?? '';
  return games.filter((game) => {
    if (options.genre && options.genre !== 'all' && !game.genres.includes(options.genre)) {
      return false;
    }
    if (options.status && options.status !== 'all' && game.status !== options.status) {
      return false;
    }
    if (options.favoritesOnly && options.favoriteIds && !options.favoriteIds.has(game.id)) {
      return false;
    }
    if (q) {
      const haystack = [
        game.title,
        game.tagline,
        game.description,
        ...game.genres,
        ...game.keyMechanics,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function getCatalogCounts(): {
  total: number;
  byStatus: Record<GameStatus, number>;
  totalPlannedActiveHours: number;
} {
  const byStatus: Record<GameStatus, number> = {
    available: 0,
    in_development: 0,
    planned: 0,
    maintenance: 0,
  };
  let totalPlannedActiveHours = 0;
  for (const game of GAME_CATALOG) {
    byStatus[game.status] += 1;
    totalPlannedActiveHours += game.estimatedHours.activeMin;
  }
  return {
    total: GAME_CATALOG.length,
    byStatus,
    totalPlannedActiveHours,
  };
}
