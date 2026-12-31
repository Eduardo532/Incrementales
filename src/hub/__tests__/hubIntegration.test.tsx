import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameManifest, GameModule } from '../../core/contracts';
import { GAME_CATALOG } from '../../registry';
import { TooltipProvider } from '../../shared';
import { HubLayout } from '../components/HubLayout';
import { GameRoutePage, GameShellFrame } from '../pages/GameRoutePage';
import { GlobalStatsPage } from '../pages/GlobalStatsPage';
import { HubHomePage } from '../pages/HubHomePage';
import { useHubStore } from '../store/hubStore';

function renderWithRouter(initialPath: string) {
  return render(
    <TooltipProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <HubLayout>
          <Routes>
            <Route path="/" element={<HubHomePage />} />
            <Route path="/game/:gameId" element={<GameRoutePage />} />
            <Route path="/stats" element={<GlobalStatsPage />} />
          </Routes>
        </HubLayout>
      </MemoryRouter>
    </TooltipProvider>,
  );
}

describe('Integración del HUB principal', () => {
  beforeEach(async () => {
    await useHubStore.getState().resetHubData();
  });

  it('muestra los 10 juegos planificados y filtra por búsqueda y género', async () => {
    const user = userEvent.setup();
    renderWithRouter('/');
    expect(screen.getByText('10 de 10 títulos')).toBeInTheDocument();

    const search = screen.getByLabelText('Buscar videojuegos');
    await user.type(search, 'Chronos');
    expect(screen.getByText('1 de 10 títulos')).toBeInTheDocument();
    expect(screen.getAllByText('Chronos Protocol').length).toBeGreaterThanOrEqual(1);

    await user.clear(search);
    await user.click(screen.getByRole('button', { name: 'Puzzle' }));
    expect(screen.getByText('1 de 10 títulos')).toBeInTheDocument();
    expect(screen.getByText('Perfect Arrangement')).toBeInTheDocument();
  });

  it('permite marcar favoritos y ver ficha honesta de juego Planificado sin botón Jugar falso', async () => {
    const user = userEvent.setup();
    renderWithRouter('/game/void-corporation');

    expect(screen.getByRole('heading', { name: 'Void Corporation' })).toBeInTheDocument();
    expect(screen.getByText(/Proyecto planificado/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /jugar/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Seguir concepto/i }));
    await waitFor(() => {
      expect(useHubStore.getState().favorites).toContain('void-corporation');
    });
  });

  it('muestra Infinite Foundry como Disponible y el resto como Planificado', () => {
    renderWithRouter('/stats');
    expect(screen.getByText('1 disponibles · 9 planificados')).toBeInTheDocument();
  });

  it('muestra estado vacío honesto en /stats cuando aún no hay partidas', () => {
    renderWithRouter('/stats');
    expect(screen.getByText(/Aún no hay estadísticas de partida/i)).toBeInTheDocument();
    expect(screen.getByText('364 h')).toBeInTheDocument();
  });

  it('ejecuta flushSave() y dispose() al salir de GameShellFrame', async () => {
    const user = userEvent.setup();
    const flushSave = vi.fn(async () => {});
    const dispose = vi.fn();
    const onReturn = vi.fn();

    const mockModule: GameModule = {
      id: 'mock-game',
      RootComponent: () => <div>Contenido sintético</div>,
      readProgressSummary: async () => null,
      flushSave,
      setPaused: () => {},
      dispose,
    };
    const mockManifest: GameManifest = {
      ...GAME_CATALOG[0]!,
      id: 'mock-game',
      title: 'Mock Game',
      status: 'available',
    };

    const { unmount } = render(
      <GameShellFrame game={mockManifest} moduleInstance={mockModule} onReturn={onReturn} />,
    );
    expect(screen.getByText('Contenido sintético')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Volver al HUB/i }));
    await waitFor(() => {
      expect(flushSave).toHaveBeenCalled();
      expect(onReturn).toHaveBeenCalled();
    });
    unmount();
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
