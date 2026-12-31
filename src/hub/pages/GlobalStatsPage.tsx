import { BarChart3, Clock, Layers, Trophy } from 'lucide-react';
import { Link } from 'react-router';
import { formatDuration } from '../../core/math/formatters';
import { getCatalogCounts } from '../../registry';
import { Panel } from '../../shared';
import { useHubStore } from '../store/hubStore';

export function GlobalStatsPage() {
  const counts = getCatalogCounts();
  const progressByGame = useHubStore((s) => s.progressByGame);
  const favorites = useHubStore((s) => s.favorites);

  const entries = Object.values(progressByGame);
  const totalActiveSeconds = entries.reduce((sum, item) => sum + item.activePlaySeconds, 0);
  const totalAchievements = entries.reduce((sum, item) => sum + item.achievementsUnlocked, 0);
  const hasRealSessionData = entries.length > 0 && totalActiveSeconds > 0;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Estadísticas globales</h1>
        <p className="text-sm text-[var(--hub-text-secondary)]">
          Resumen verificado de tu actividad real y del estado actual del catálogo.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--hub-text-secondary)]">
            <Layers className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
            <span>Títulos registrados</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">{counts.total}</p>
          <p className="mt-1 text-xs text-[var(--hub-text-muted)]">
            {counts.byStatus.available} disponibles · {counts.byStatus.planned} planificados
          </p>
        </Panel>
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--hub-text-secondary)]">
            <Clock className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
            <span>Horas activas planificadas</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
            {counts.totalPlannedActiveHours} h
          </p>
          <p className="mt-1 text-xs text-[var(--hub-text-muted)]">≥34 h mínimas por juego</p>
        </Panel>
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--hub-text-secondary)]">
            <BarChart3 className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
            <span>Tiempo activo jugado</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
            {hasRealSessionData ? formatDuration(totalActiveSeconds) : '—'}
          </p>
          <p className="mt-1 text-xs text-[var(--hub-text-muted)]">
            {hasRealSessionData ? 'Tiempo verificado' : 'Sin partidas iniciadas aún'}
          </p>
        </Panel>
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-xs text-[var(--hub-text-secondary)]">
            <Trophy className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
            <span>Logros / Favoritos</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
            {hasRealSessionData ? totalAchievements : favorites.length}
          </p>
          <p className="mt-1 text-xs text-[var(--hub-text-muted)]">
            {hasRealSessionData ? 'Logros desbloqueados' : 'Conceptos marcados favoritos'}
          </p>
        </Panel>
      </div>

      {!hasRealSessionData ? (
        <Panel className="p-8 text-center">
          <h2 className="font-display text-xl font-semibold">Aún no hay estadísticas de partida</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--hub-text-secondary)]">
            Las 10 propuestas del catálogo se encuentran actualmente en estado{' '}
            <strong>Planificado</strong>. Cuando autorices e implementemos el primer videojuego,
            esta sección consolidará automáticamente tu tiempo activo real, hitos y logros sin
            inventar métricas.
          </p>
          <div className="mt-5">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--hub-radius-md)] bg-[var(--hub-accent)] px-5 text-sm font-semibold text-[#0B0D12] hover:bg-[var(--hub-accent-hover)]"
            >
              Explorar catálogo
            </Link>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
