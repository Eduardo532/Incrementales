import type { GameModule, HubBridge } from '../../core/contracts';
import './theme.css';

function TemplateRoot({ bridge }: { bridge: HubBridge }) {
  return (
    <section
      style={{
        backgroundColor: 'var(--game-bg)',
        color: 'var(--game-text)',
        minHeight: '60vh',
        padding: '2rem',
      }}
    >
      <h1>Plantilla de Videojuego</h1>
      <p>Este módulo sirve únicamente como referencia arquitectónica.</p>
      <button type="button" onClick={() => bridge.requestReturnToHub()}>
        Volver al HUB
      </button>
    </section>
  );
}

const templateModule: GameModule = {
  id: 'template-sample',
  RootComponent: TemplateRoot,
  async readProgressSummary() {
    return null;
  },
  async flushSave() {
    // Vaciar aquí el store/autoguardado real hacia inc_game_<slug>
  },
  setPaused(_paused: boolean) {
    void _paused;
  },
  dispose() {
    // Liberar rAF, timers, listeners y AudioNodes
  },
};

export default templateModule;
