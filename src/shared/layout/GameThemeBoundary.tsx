import type { ReactNode } from 'react';

export interface GameThemeBoundaryProps {
  gameId: string;
  children: ReactNode;
  className?: string;
}

/**
 * Encapsula las CSS Custom Properties y estilos propios de cada videojuego
 * para evitar fugas visuales hacia el HUB u otros títulos.
 */
export function GameThemeBoundary({ gameId, children, className }: GameThemeBoundaryProps) {
  return (
    <div
      data-game-theme={gameId}
      className={className}
      style={{ isolation: 'isolate', minHeight: '100%' }}
    >
      {children}
    </div>
  );
}
