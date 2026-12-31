import { Link } from 'react-router';
import { Panel } from '../../shared';

export function NotFoundPage() {
  return (
    <Panel className="mx-auto max-w-lg p-8 text-center">
      <p className="font-mono text-xs text-[var(--hub-accent)]">ERROR 404</p>
      <h1 className="mt-2 font-display text-2xl font-bold">Ruta no encontrada</h1>
      <p className="mt-2 text-sm text-[var(--hub-text-secondary)]">
        La dirección solicitada no existe dentro de Incrementales — Game Vault.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--hub-radius-md)] bg-[var(--hub-accent)] px-5 text-sm font-semibold text-[#0B0D12] hover:bg-[var(--hub-accent-hover)]"
        >
          Volver a la biblioteca
        </Link>
      </div>
    </Panel>
  );
}
