import { Search, Star, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { GameGenre, GameStatus } from '../../core/contracts';
import { GENRE_LABELS_ES, STATUS_LABELS_ES } from '../../core/i18n/es';
import {
  GAME_CATALOG,
  filterCatalog,
  getAllGenres,
  getFeaturedGames,
  getGameById,
} from '../../registry';
import { Button, useKeyboardShortcut } from '../../shared';
import { GameCoverArt } from '../assets/covers/GameCoverArt';
import { GameCard } from '../components/GameCard';
import { StatusBadge } from '../components/StatusBadge';
import { useHubStore } from '../store/hubStore';

const ALL_STATUSES: Array<GameStatus | 'all'> = [
  'all',
  'available',
  'in_development',
  'planned',
  'maintenance',
];

export function HubHomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<GameGenre | 'all'>('all');
  const [status, setStatus] = useState<GameStatus | 'all'>('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [hoverAccent, setHoverAccent] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const favorites = useHubStore((s) => s.favorites);
  const toggleFavorite = useHubStore((s) => s.toggleFavorite);
  const recentlyPlayed = useHubStore((s) => s.recentlyPlayed);
  const progressByGame = useHubStore((s) => s.progressByGame);

  const favoritesOnly = searchParams.get('fav') === '1';
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const genres = useMemo(() => getAllGenres(), []);
  const featuredGames = useMemo(() => getFeaturedGames(), []);
  const activeFeatured = featuredGames[featuredIndex % featuredGames.length] ?? GAME_CATALOG[0]!;
  const ambientColor = hoverAccent ?? activeFeatured.accentColor;

  const filteredGames = useMemo(
    () =>
      filterCatalog(GAME_CATALOG, {
        query,
        genre,
        status,
        favoritesOnly,
        favoriteIds: favoriteSet,
      }),
    [query, genre, status, favoritesOnly, favoriteSet],
  );

  const recentGames = useMemo(
    () =>
      recentlyPlayed
        .map((item) => getGameById(item.gameId))
        .filter((g): g is NonNullable<typeof g> => g !== undefined),
    [recentlyPlayed],
  );

  useKeyboardShortcut('/', () => searchInputRef.current?.focus());

  const setFavoritesFilter = (enabled: boolean) => {
    const next = new URLSearchParams(searchParams);
    if (enabled) next.set('fav', '1');
    else next.delete('fav');
    setSearchParams(next, { replace: true });
  };

  const activeIsFavorite = favoriteSet.has(activeFeatured.id);

  return (
    <div className="relative space-y-8 sm:space-y-10">
      {/* Resplandor ambiental sutil heredado del juego destacado */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 h-[360px] opacity-20 blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse 60% 55% at 50% 0%, ${ambientColor}, transparent 75%)`,
        }}
      />

      {/* Hero panorámico editorial */}
      <section
        aria-label="Concepto destacado"
        className="overflow-hidden rounded-[var(--hub-radius-xl)] border border-[var(--hub-border-strong)] bg-[var(--hub-surface-1)]"
      >
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-medium tracking-widest uppercase text-[var(--hub-accent)]">
                Destacado · {activeFeatured.number}
              </span>
              <StatusBadge status={activeFeatured.status} />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--hub-text-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
              {activeFeatured.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--hub-text-secondary)] sm:text-base">
              {activeFeatured.description}
            </p>
            <p className="font-mono text-xs tabular-nums text-[var(--hub-text-muted)]">
              Objetivo de diseño: {activeFeatured.estimatedHours.activeMin}–
              {activeFeatured.estimatedHours.activeTargetMax} h reales activas ·{' '}
              {activeFeatured.genres.map((g) => GENRE_LABELS_ES[g]).join(' / ')}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/game/${activeFeatured.id}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--hub-radius-md)] bg-[var(--hub-accent)] px-5 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[var(--hub-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-accent)]"
              >
                {activeFeatured.status === 'available' ? 'Abrir juego' : 'Ver ficha y hoja de ruta'}
              </Link>
              <Button
                variant="secondary"
                aria-pressed={activeIsFavorite}
                onClick={() => void toggleFavorite(activeFeatured.id)}
              >
                <Star
                  className="h-4 w-4"
                  fill={activeIsFavorite ? '#E8A849' : 'none'}
                  color={activeIsFavorite ? '#E8A849' : 'currentColor'}
                  aria-hidden="true"
                />
                <span>{activeIsFavorite ? 'En favoritos' : 'Guardar en favoritos'}</span>
              </Button>
            </div>
            {featuredGames.length > 1 ? (
              <div
                className="flex items-center gap-2 pt-2"
                role="tablist"
                aria-label="Cambiar juego destacado"
              >
                {featuredGames.map((item, idx) => {
                  const selected = idx === featuredIndex % featuredGames.length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setFeaturedIndex(idx);
                        setHoverAccent(null);
                      }}
                      className={`min-h-[36px] rounded-full px-3 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white/12 text-[var(--hub-text-primary)]'
                          : 'text-[var(--hub-text-muted)] hover:text-[var(--hub-text-secondary)]'
                      }`}
                    >
                      {item.number} · {item.title}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)] aspect-[16/10]">
            <GameCoverArt gameId={activeFeatured.id} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Sección condicional de recientes (solo aparece si existe actividad real) */}
      {recentGames.length > 0 ? (
        <section aria-labelledby="recent-heading" className="space-y-4">
          <h2 id="recent-heading" className="font-display text-xl font-semibold">
            Jugados recientemente
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentGames.slice(0, 3).map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favoriteSet.has(game.id)}
                progress={progressByGame[game.id]}
                onToggleFavorite={(id) => void toggleFavorite(id)}
                onHoverAccent={setHoverAccent}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Controles de búsqueda y filtrado */}
      <section aria-label="Filtros del catálogo" className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--hub-text-muted)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar título, género o mecánica... (/)"
              aria-label="Buscar videojuegos"
              className="min-h-[44px] w-full rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] pr-10 pl-10 text-sm text-[var(--hub-text-primary)] placeholder:text-[var(--hub-text-muted)] focus:border-[var(--hub-accent)] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--hub-text-muted)] hover:text-[var(--hub-text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="status-filter">
              Filtrar por estado
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value as GameStatus | 'all')}
              className="min-h-[44px] rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] px-3 text-sm text-[var(--hub-text-primary)] focus:border-[var(--hub-accent)] focus:outline-none"
            >
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === 'all' ? 'Todos los estados' : STATUS_LABELS_ES[st]}
                </option>
              ))}
            </select>

            <Button
              variant={favoritesOnly ? 'primary' : 'secondary'}
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesFilter(!favoritesOnly)}
            >
              <Star
                className="h-4 w-4"
                fill={favoritesOnly ? '#0B0D12' : 'none'}
                aria-hidden="true"
              />
              <span>Favoritos</span>
            </Button>
          </div>
        </div>

        {/* Chips de género deslizables en móvil */}
        <div
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Filtrar por género"
        >
          <button
            type="button"
            aria-pressed={genre === 'all'}
            onClick={() => setGenre('all')}
            className={`min-h-[40px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
              genre === 'all'
                ? 'border-[var(--hub-accent)] bg-[var(--hub-accent)]/15 text-[var(--hub-accent)]'
                : 'border-[var(--hub-border)] bg-[var(--hub-surface-1)] text-[var(--hub-text-secondary)] hover:text-[var(--hub-text-primary)]'
            }`}
          >
            Todos
          </button>
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={genre === g}
              onClick={() => setGenre(g)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                genre === g
                  ? 'border-[var(--hub-accent)] bg-[var(--hub-accent)]/15 text-[var(--hub-accent)]'
                  : 'border-[var(--hub-border)] bg-[var(--hub-surface-1)] text-[var(--hub-text-secondary)] hover:text-[var(--hub-text-primary)]'
              }`}
            >
              {GENRE_LABELS_ES[g]}
            </button>
          ))}
        </div>
      </section>

      {/* Catálogo */}
      <section aria-labelledby="catalog-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="catalog-heading" className="font-display text-xl font-semibold sm:text-2xl">
            Catálogo de videojuegos
          </h2>
          <p className="font-mono text-xs tabular-nums text-[var(--hub-text-muted)]">
            {filteredGames.length} de {GAME_CATALOG.length} títulos
          </p>
        </div>

        {filteredGames.length === 0 ? (
          <div className="rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] p-8 text-center">
            <p className="font-display text-lg font-semibold">
              Ningún título coincide con los filtros actuales
            </p>
            <p className="mt-1 text-sm text-[var(--hub-text-secondary)]">
              Prueba ajustando el buscador, el género o desactiva el filtro de favoritos.
            </p>
            <div className="mt-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setGenre('all');
                  setStatus('all');
                  setFavoritesFilter(false);
                }}
              >
                Restablecer filtros
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favoriteSet.has(game.id)}
                progress={progressByGame[game.id]}
                onToggleFavorite={(id) => void toggleFavorite(id)}
                onHoverAccent={setHoverAccent}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
