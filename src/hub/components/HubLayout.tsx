import { BarChart3, Bell, Library, Settings, Star, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { PLATFORM_CHANGELOG } from '../../registry';
import { Modal, SkipLink } from '../../shared';
import { useHubStore } from '../store/hubStore';

const NAV_ITEMS = [
  { to: '/', label: 'Biblioteca', Icon: Library, end: true },
  { to: '/stats', label: 'Estadísticas', Icon: BarChart3, end: false },
  { to: '/settings', label: 'Ajustes', Icon: Settings, end: false },
] as const;

export function HubLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith('/game/');
  const [changelogOpen, setChangelogOpen] = useState(false);
  const seenUpdates = useHubStore((s) => s.seenUpdates);
  const markUpdatesSeen = useHubStore((s) => s.markUpdatesSeen);
  const notifications = useHubStore((s) => s.notifications);
  const dismissNotification = useHubStore((s) => s.dismissNotification);
  const favoritesCount = useHubStore((s) => s.favorites.length);

  const hasUnread = PLATFORM_CHANGELOG.some((entry) => !seenUpdates.includes(entry.id));

  const openChangelog = () => {
    setChangelogOpen(true);
    void markUpdatesSeen(PLATFORM_CHANGELOG.map((entry) => entry.id));
  };

  return (
    <div
      className={`min-h-screen bg-[var(--hub-bg)] text-[var(--hub-text-primary)] ${
        isGameRoute ? 'pb-4' : 'pb-20'
      } md:pb-8`}
    >
      <SkipLink />

      <header className="sticky top-0 z-30 border-b border-[var(--hub-border)] bg-[var(--hub-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-accent)] rounded-md"
          >
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="h-8 w-8 shrink-0"
              width={32}
              height={32}
            />
            <div className="leading-tight">
              <span className="block font-display text-sm font-bold tracking-wider sm:text-base">
                INCREMENTALES
              </span>
              <span className="hidden font-mono text-[10px] tracking-widest text-[var(--hub-accent)] sm:block">
                GAME VAULT
              </span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-2 md:flex">
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex min-h-[40px] items-center gap-2 rounded-[var(--hub-radius-md)] px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--hub-accent)] ${
                    isActive
                      ? 'bg-[var(--hub-accent)]/15 text-[var(--hub-accent)]'
                      : 'text-[var(--hub-text-secondary)] hover:bg-white/5 hover:text-[var(--hub-text-primary)]'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/?fav=1"
              aria-label={`Ver favoritos (${favoritesCount})`}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] px-3 text-xs font-medium text-[var(--hub-text-secondary)] hover:border-[var(--hub-border-strong)] hover:text-[var(--hub-accent)]"
            >
              <Star className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">{favoritesCount}</span>
            </Link>
            <button
              type="button"
              onClick={openChangelog}
              aria-label="Abrir novedades y actualizaciones"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] text-[var(--hub-text-secondary)] hover:border-[var(--hub-border-strong)] hover:text-[var(--hub-text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--hub-accent)]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {hasUnread ? (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[var(--hub-accent)]"
                />
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>

      {/* Barra inferior táctil en móvil (<768px), oculta dentro de /game/* para no solapar controles del juego */}
      {!isGameRoute ? (
        <nav
          aria-label="Navegación móvil"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--hub-border)] bg-[var(--hub-surface-1)]/95 backdrop-blur-md md:hidden"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="grid grid-cols-4">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  isActive ? 'text-[var(--hub-accent)]' : 'text-[var(--hub-text-secondary)]'
                }`
              }
            >
              <Library className="h-4 w-4" aria-hidden="true" />
              <span>Biblioteca</span>
            </NavLink>
            <Link
              to="/?fav=1"
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-[var(--hub-text-secondary)] hover:text-[var(--hub-accent)]"
            >
              <Star className="h-4 w-4" aria-hidden="true" />
              <span>Favoritos</span>
            </Link>
            <NavLink
              to="/stats"
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  isActive ? 'text-[var(--hub-accent)]' : 'text-[var(--hub-text-secondary)]'
                }`
              }
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Stats</span>
            </NavLink>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  isActive ? 'text-[var(--hub-accent)]' : 'text-[var(--hub-text-secondary)]'
                }`
              }
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>Ajustes</span>
            </NavLink>
          </div>
        </nav>
      ) : null}

      {/* Modal de novedades */}
      <Modal
        open={changelogOpen}
        onOpenChange={setChangelogOpen}
        title="Novedades de la plataforma"
        description="Registro real de hitos completados en Incrementales — Game Vault."
      >
        <ul className="space-y-3">
          {PLATFORM_CHANGELOG.map((entry) => (
            <li
              key={entry.id}
              className="rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)] p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[var(--hub-accent)]">
                  {entry.version}
                </span>
                <span className="font-mono tabular-nums text-[var(--hub-text-muted)]">
                  {entry.date}
                </span>
              </div>
              <h3 className="mt-1 font-display text-sm font-semibold text-[var(--hub-text-primary)]">
                {entry.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--hub-text-secondary)]">
                {entry.summary}
              </p>
            </li>
          ))}
        </ul>
      </Modal>

      {/* Pila de notificaciones (toasts) */}
      {notifications.length > 0 ? (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 flex w-[min(90vw,340px)] flex-col gap-2 md:bottom-4"
        >
          {notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-start justify-between gap-3 rounded-[var(--hub-radius-md)] border border-[var(--hub-border-strong)] bg-[var(--hub-surface-2)] p-3 shadow-xl"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--hub-text-primary)]">{n.title}</p>
                {n.body ? (
                  <p className="mt-0.5 text-xs text-[var(--hub-text-secondary)]">{n.body}</p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Cerrar notificación"
                onClick={() => dismissNotification(n.id)}
                className="text-[var(--hub-text-secondary)] hover:text-[var(--hub-text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
