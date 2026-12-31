import { Clock, Star } from 'lucide-react';
import { Link } from 'react-router';
import type { GameManifest, GameProgressSummary } from '../../core/contracts';
import { GENRE_LABELS_ES } from '../../core/i18n/es';
import { formatDuration } from '../../core/math/formatters';
import { ProgressBar } from '../../shared';
import { GameCoverArt } from '../assets/covers/GameCoverArt';
import { StatusBadge } from './StatusBadge';

export interface GameCardProps {
  game: GameManifest;
  isFavorite: boolean;
  progress?: GameProgressSummary | undefined;
  onToggleFavorite: (gameId: string) => void;
  onHoverAccent?: (color: string) => void;
}

export function GameCard({
  game,
  isFavorite,
  progress,
  onToggleFavorite,
  onHoverAccent,
}: GameCardProps) {
  return (
    <article
      onMouseEnter={() => onHoverAccent?.(game.accentColor)}
      onFocus={() => onHoverAccent?.(game.accentColor)}
      className="group relative flex flex-col overflow-hidden rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] transition-colors hover:border-[var(--hub-border-strong)]"
    >
      <Link
        to={`/game/${game.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--hub-accent)]"
        aria-label={`Ver ${game.title} (${game.status === 'available' ? 'Disponible' : 'Ficha de proyecto'})`}
      >
        <GameCoverArt
          gameId={game.id}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-[var(--hub-radius-sm)] bg-[#0B0D12]/80 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--hub-text-primary)] backdrop-blur-xs">
          {game.number}
        </span>
        {game.hasUpdateBadge ? (
          <span className="absolute top-3 right-3 rounded-full bg-[var(--hub-accent)] px-2.5 py-0.5 text-[10px] font-bold text-[#0B0D12]">
            {game.hasUpdateBadge}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={game.status} />
          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[var(--hub-text-secondary)]">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {game.estimatedHours.activeMin} h mín.
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-semibold leading-snug text-[var(--hub-text-primary)]">
            <Link
              to={`/game/${game.id}`}
              className="hover:text-[var(--hub-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--hub-accent)] rounded-xs"
            >
              {game.title}
            </Link>
          </h3>
          <p className="text-sm leading-relaxed text-[var(--hub-text-secondary)] line-clamp-2">
            {game.tagline}
          </p>
        </div>

        {progress ? (
          <div className="mt-auto space-y-1.5 pt-2 border-t border-[var(--hub-border)]">
            <div className="flex items-center justify-between text-xs text-[var(--hub-text-secondary)]">
              <span className="truncate">{progress.stageLabel}</span>
              <span className="font-mono tabular-nums text-[var(--hub-text-primary)]">
                {Math.round(progress.completionPercent)}%
              </span>
            </div>
            <ProgressBar
              value={progress.completionPercent}
              label={`Progreso de ${game.title}`}
              accentColor={game.accentColor}
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--hub-text-muted)]">
              <span>{formatDuration(progress.activePlaySeconds)} activos</span>
              <span>
                Logros {progress.achievementsUnlocked}/{progress.achievementsTotal}
              </span>
            </div>
          </div>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-[var(--hub-border)]">
          <p className="truncate font-mono text-[11px] text-[var(--hub-accent)]">
            {game.genres
              .slice(0, 2)
              .map((g) => GENRE_LABELS_ES[g])
              .join(' · ')}
          </p>
          <button
            type="button"
            aria-label={
              isFavorite ? `Quitar ${game.title} de favoritos` : `Añadir ${game.title} a favoritos`
            }
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(game.id)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-transparent text-[var(--hub-text-secondary)] transition-colors hover:border-[var(--hub-border)] hover:bg-white/5 hover:text-[var(--hub-accent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--hub-accent)]"
          >
            <Star
              className="h-4 w-4"
              fill={isFavorite ? '#E8A849' : 'none'}
              color={isFavorite ? '#E8A849' : 'currentColor'}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
