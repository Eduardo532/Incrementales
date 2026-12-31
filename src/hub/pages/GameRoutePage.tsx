import { ArrowLeft, CheckCircle2, Clock, Layers, Star, Volume2, VolumeX } from 'lucide-react';
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { GameManifest, GameModule, HubBridge } from '../../core/contracts';
import { CORE_SYSTEM_LABELS_ES, GENRE_LABELS_ES } from '../../core/i18n/es';
import { getGameById } from '../../registry';
import { Button, GameThemeBoundary, Panel } from '../../shared';
import { GameCoverArt } from '../assets/covers/GameCoverArt';
import { StatusBadge } from '../components/StatusBadge';
import { useHubStore } from '../store/hubStore';

class GameErrorBoundary extends Component<
  { children: ReactNode; onReturn: () => void },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode; onReturn: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <Panel className="mx-auto max-w-xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Error al ejecutar el juego</h1>
          <p className="mt-2 text-sm text-[var(--hub-text-secondary)]">
            Tu progreso del HUB y de los demás títulos permanece intacto y aislado.
          </p>
          <p className="mt-3 rounded bg-black/30 p-2 font-mono text-xs text-[#FDA4AF]">
            {this.state.message}
          </p>
          <div className="mt-6">
            <Button variant="primary" onClick={this.props.onReturn}>
              Volver al HUB
            </Button>
          </div>
        </Panel>
      );
    }
    return this.props.children;
  }
}

export function GameShellFrame({
  game,
  moduleInstance,
  onReturn,
}: {
  game: GameManifest;
  moduleInstance: GameModule;
  onReturn: () => void;
}) {
  const muted = useHubStore((s) => s.settings.muted);
  const updateSettings = useHubStore((s) => s.updateSettings);
  const pushNotification = useHubStore((s) => s.pushNotification);
  const updateGameProgress = useHubStore((s) => s.updateGameProgress);
  const [saving, setSaving] = useState(false);

  const bridge = useMemo<HubBridge>(
    () => ({
      reportProgress(summary) {
        void updateGameProgress(game.id, summary);
      },
      notify(payload) {
        pushNotification(payload);
      },
      requestReturnToHub() {
        onReturn();
      },
      getGlobalSettings() {
        return useHubStore.getState().settings;
      },
      subscribeGlobalSettings(listener) {
        return useHubStore.subscribe((state, prev) => {
          if (state.settings !== prev.settings) {
            listener(state.settings);
          }
        });
      },
    }),
    [game.id, onReturn, pushNotification, updateGameProgress],
  );

  const moduleRef = useRef(moduleInstance);
  useEffect(() => {
    moduleRef.current = moduleInstance;
    const onVisibility = () => moduleRef.current.setPaused(document.hidden);
    const onPageHide = () => {
      void moduleRef.current.flushSave();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      void moduleRef.current.flushSave();
      moduleRef.current.dispose();
    };
  }, [moduleInstance]);

  const handleExit = async () => {
    setSaving(true);
    try {
      await moduleInstance.flushSave();
    } finally {
      setSaving(false);
      onReturn();
    }
  };

  const Root = moduleInstance.RootComponent as React.ComponentType<{ bridge: HubBridge }>;

  return (
    <div className="flex min-h-[75vh] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] px-3 py-2">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => void handleExit()} disabled={saving}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Guardando...' : 'Volver al HUB'}</span>
          </Button>
          <span className="font-display text-sm font-semibold">{game.title}</span>
        </div>
        <button
          type="button"
          aria-label={muted ? 'Activar audio' : 'Silenciar audio'}
          onClick={() => void updateSettings({ muted: !muted })}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--hub-radius-sm)] border border-[var(--hub-border)] text-[var(--hub-text-secondary)] hover:text-[var(--hub-text-primary)] cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <GameThemeBoundary
        gameId={game.id}
        className="flex-1 overflow-hidden rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)]"
      >
        <Root bridge={bridge} />
      </GameThemeBoundary>
    </div>
  );
}

function PlannedGameDetail({ game }: { game: GameManifest }) {
  const favorites = useHubStore((s) => s.favorites);
  const toggleFavorite = useHubStore((s) => s.toggleFavorite);
  const isFav = favorites.includes(game.id);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[var(--hub-text-secondary)] hover:text-[var(--hub-accent)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Volver al catálogo</span>
      </Link>

      <section className="overflow-hidden rounded-[var(--hub-radius-xl)] border border-[var(--hub-border-strong)] bg-[var(--hub-surface-1)]">
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-[var(--hub-accent)]">
                TÍTULO {game.number}
              </span>
              <StatusBadge status={game.status} />
            </div>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">{game.title}</h1>
            <p className="text-sm leading-relaxed text-[var(--hub-text-secondary)] sm:text-base">
              {game.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {game.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-[var(--hub-border)] bg-[var(--hub-surface-2)] px-3 py-1 text-xs font-medium text-[var(--hub-text-secondary)]"
                >
                  {GENRE_LABELS_ES[g]}
                </span>
              ))}
            </div>
            <div className="rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)]/70 p-4 text-sm text-[var(--hub-text-secondary)]">
              {game.status === 'maintenance' ? (
                <p>
                  <strong className="text-[#FDA4AF]">En mantenimiento:</strong>{' '}
                  {game.maintenanceReason ??
                    'Este título está temporalmente pausado mientras se aplican mejoras.'}
                </p>
              ) : (
                <p>
                  <strong className="text-[var(--hub-text-primary)]">
                    Proyecto planificado (aún no jugable):
                  </strong>{' '}
                  el desarrollo individual comenzará únicamente tras autorización expresa del
                  propietario. Esta ficha refleja su GDD preliminar en{' '}
                  <code className="font-mono text-xs text-[var(--hub-accent)]">{game.gddPath}</code>
                  .
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant={isFav ? 'primary' : 'secondary'}
                aria-pressed={isFav}
                onClick={() => void toggleFavorite(game.id)}
              >
                <Star className="h-4 w-4" fill={isFav ? '#0B0D12' : 'none'} aria-hidden="true" />
                <span>{isFav ? 'En favoritos' : 'Seguir concepto'}</span>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)] aspect-[16/10]">
              <GameCoverArt gameId={game.id} className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)] px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--hub-text-secondary)]">
                <Clock className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
                Duración activa planificada
              </span>
              <span className="font-mono font-semibold tabular-nums text-[var(--hub-text-primary)]">
                {game.estimatedHours.activeMin}–{game.estimatedHours.activeTargetMax} h
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">Mecánicas principales</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--hub-text-secondary)]">
            {game.keyMechanics.map((m) => (
              <li key={m} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hub-accent)]"
                  aria-hidden="true"
                />
                <span>{m}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 font-display text-sm font-semibold text-[var(--hub-text-primary)]">
            Identidad cromática prevista
          </h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {[
              { label: 'Fondo', hex: game.bgColor ?? '#11151D' },
              { label: 'Acento principal', hex: game.accentColor },
              ...(game.secondaryColor ? [{ label: 'Secundario', hex: game.secondaryColor }] : []),
            ].map((sw) => (
              <div
                key={sw.label}
                className="flex items-center gap-2 rounded-[var(--hub-radius-sm)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)] px-2.5 py-1.5"
              >
                <span
                  className="h-4 w-4 rounded-sm border border-white/15"
                  style={{ backgroundColor: sw.hex }}
                  aria-hidden="true"
                />
                <span className="text-xs text-[var(--hub-text-secondary)]">{sw.label}</span>
                <span className="font-mono text-[11px] text-[var(--hub-text-primary)]">
                  {sw.hex}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">
            Etapas de progresión ({game.estimatedHours.activeMin} h activas mín.)
          </h2>
          {game.estimatedHours.passiveNote ? (
            <p className="mt-1 font-mono text-xs text-[var(--hub-text-muted)]">
              {game.estimatedHours.passiveNote}
            </p>
          ) : null}
          <ol className="mt-4 space-y-2.5">
            {(game.stagesPreview ?? []).map((st) => (
              <li
                key={st.stage}
                className="flex items-start justify-between gap-3 rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)]/70 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--hub-text-primary)]">{st.stage}</p>
                  <p className="mt-0.5 text-xs text-[var(--hub-text-secondary)]">{st.summary}</p>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--hub-accent)]">
                  {st.activeHours} h
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-5 pt-4 border-t border-[var(--hub-border)]">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold">
              <Layers className="h-4 w-4 text-[var(--hub-accent)]" aria-hidden="true" />
              Sistemas Core que reutilizará
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {game.coreSystems.map((sys) => (
                <span
                  key={sys}
                  className="rounded-md border border-[var(--hub-border)] bg-[var(--hub-surface-2)] px-2 py-1 font-mono text-[11px] text-[var(--hub-text-secondary)]"
                >
                  {CORE_SYSTEM_LABELS_ES[sys] ?? sys}
                </span>
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function GameRoutePage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const recordRecentPlay = useHubStore((s) => s.recordRecentPlay);
  const game = gameId ? getGameById(gameId) : undefined;
  const [loadState, setLoadState] = useState<{
    gameId: string;
    module: GameModule | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!game || game.status !== 'available' || !game.loadModule) return;
    let cancelled = false;
    const currentId = game.id;
    game
      .loadModule()
      .then((mod) => {
        if (!cancelled) {
          setLoadState({ gameId: currentId, module: mod.default, error: null });
          void recordRecentPlay(currentId);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadState({
            gameId: currentId,
            module: null,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [game, recordRecentPlay]);

  const loadedModule = loadState && game && loadState.gameId === game.id ? loadState.module : null;
  const loadError = loadState && game && loadState.gameId === game.id ? loadState.error : null;

  if (!game) {
    return (
      <Panel className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Juego no encontrado</h1>
        <p className="mt-2 text-sm text-[var(--hub-text-secondary)]">
          No existe ningún título registrado con el identificador solicitado.
        </p>
        <div className="mt-6">
          <Button variant="primary" onClick={() => void navigate('/')}>
            Volver al catálogo
          </Button>
        </div>
      </Panel>
    );
  }

  if (game.status !== 'available' || !game.loadModule) {
    return <PlannedGameDetail game={game} />;
  }

  if (loadError) {
    return (
      <Panel className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-bold">No se pudo cargar {game.title}</h1>
        <p className="mt-2 font-mono text-xs text-[#FDA4AF]">{loadError}</p>
        <div className="mt-6">
          <Button variant="primary" onClick={() => void navigate('/')}>
            Volver al HUB
          </Button>
        </div>
      </Panel>
    );
  }

  if (!loadedModule) {
    return (
      <Panel className="flex min-h-[50vh] items-center justify-center p-8">
        <p className="font-mono text-sm text-[var(--hub-text-secondary)]">
          Cargando {game.title}...
        </p>
      </Panel>
    );
  }

  return (
    <GameErrorBoundary onReturn={() => void navigate('/')}>
      <GameShellFrame
        game={game}
        moduleInstance={loadedModule}
        onReturn={() => void navigate('/')}
      />
    </GameErrorBoundary>
  );
}
