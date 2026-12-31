import { Download, RotateCcw, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { sharedAudio } from '../../core/audio/audioEngine';
import type { NumberNotation } from '../../core/contracts';
import { formatPlainNumber } from '../../core/math/formatters';
import { Button, Modal, Panel } from '../../shared';
import { useHubStore } from '../store/hubStore';

export function GlobalSettingsPage() {
  const settings = useHubStore((s) => s.settings);
  const updateSettings = useHubStore((s) => s.updateSettings);
  const exportHubMeta = useHubStore((s) => s.exportHubMeta);
  const resetHubData = useHubStore((s) => s.resetHubData);
  const pushNotification = useHubStore((s) => s.pushNotification);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleExport = () => {
    const content = exportHubMeta();
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incrementales-hub-meta-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification({
      title: 'Respaldo exportado',
      body: 'Metadatos del HUB descargados.',
      tone: 'success',
    });
  };

  const handleTestSound = () => {
    const played = sharedAudio.playSuccess();
    pushNotification({
      title: played ? 'Audio reproducido' : 'Audio silenciado o no disponible',
      tone: played ? 'info' : 'warning',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Configuración global</h1>
        <p className="text-sm text-[var(--hub-text-secondary)]">
          Preferencias compartidas entre el HUB y los futuros videojuegos (persistidas localmente en{' '}
          <code className="font-mono text-xs text-[var(--hub-accent)]">inc_hub_meta_v1</code>).
        </p>
      </header>

      <Panel className="space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Notación numérica</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(['standard', 'scientific', 'engineering'] as NumberNotation[]).map((notation) => (
            <button
              key={notation}
              type="button"
              aria-pressed={settings.notation === notation}
              onClick={() => void updateSettings({ notation })}
              className={`min-h-[56px] rounded-[var(--hub-radius-md)] border px-4 py-2 text-left transition-colors cursor-pointer ${
                settings.notation === notation
                  ? 'border-[var(--hub-accent)] bg-[var(--hub-accent)]/12 text-[var(--hub-text-primary)]'
                  : 'border-[var(--hub-border)] bg-[var(--hub-surface-2)] text-[var(--hub-text-secondary)] hover:border-[var(--hub-border-strong)]'
              }`}
            >
              <span className="block text-sm font-semibold capitalize">
                {notation === 'standard'
                  ? 'Estándar'
                  : notation === 'scientific'
                    ? 'Científica'
                    : 'Ingeniería'}
              </span>
              <span className="font-mono text-xs tabular-nums text-[var(--hub-accent)]">
                {formatPlainNumber(1_245_000_000, notation)}
              </span>
            </button>
          ))}
        </div>
      </Panel>

      <Panel className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold">Accesibilidad y lectura</h2>
        </div>

        <label className="flex min-h-[48px] items-center justify-between gap-4 cursor-pointer">
          <div>
            <span className="block text-sm font-medium">Reducir movimiento</span>
            <span className="block text-xs text-[var(--hub-text-secondary)]">
              Desactiva animaciones decorativas y transiciones continuas.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) => void updateSettings({ reducedMotion: e.target.checked })}
            className="h-5 w-5 accent-[#E8A849]"
          />
        </label>

        <label className="flex min-h-[48px] items-center justify-between gap-4 border-t border-[var(--hub-border)] pt-4 cursor-pointer">
          <div>
            <span className="block text-sm font-medium">Alto contraste</span>
            <span className="block text-xs text-[var(--hub-text-secondary)]">
              Refuerza bordes y legibilidad de textos secundarios.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(e) => void updateSettings({ highContrast: e.target.checked })}
            className="h-5 w-5 accent-[#E8A849]"
          />
        </label>
      </Panel>

      <Panel className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Audio (Web Audio API)</h2>
          <Button variant="secondary" size="sm" onClick={handleTestSound}>
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Probar sonido</span>
          </Button>
        </div>

        <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm font-medium">Silenciar todo el audio</span>
          <input
            type="checkbox"
            checked={settings.muted}
            onChange={(e) => void updateSettings({ muted: e.target.checked })}
            className="h-5 w-5 accent-[#E8A849]"
          />
        </label>

        <div className="space-y-3">
          <label className="block text-sm">
            <div className="flex justify-between">
              <span>Volumen maestro</span>
              <span className="font-mono tabular-nums text-[var(--hub-text-secondary)]">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => void updateSettings({ masterVolume: Number(e.target.value) })}
              className="mt-1.5 w-full accent-[#E8A849]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between">
              <span>Intervalo de autoguardado (segundos)</span>
              <span className="font-mono tabular-nums text-[var(--hub-text-secondary)]">
                {settings.autosaveIntervalSeconds} s
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={settings.autosaveIntervalSeconds}
              onChange={(e) =>
                void updateSettings({ autosaveIntervalSeconds: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-[#E8A849]"
            />
          </label>
        </div>
      </Panel>

      <Panel className="space-y-4 p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Datos locales y respaldos</h2>
        <p className="text-sm text-[var(--hub-text-secondary)]">
          Cada videojuego utiliza su propia base de datos{' '}
          <code className="font-mono text-xs">IndexedDB</code> aislada (
          <code className="font-mono text-xs">inc_game_&lt;slug&gt;</code>) con 3 copias de respaldo
          rotativas. Limpiar datos del navegador borrará el progreso local; se recomienda exportar
          respaldos periódicamente.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Exportar metadatos del HUB</span>
          </Button>
          <Button variant="danger" onClick={() => setConfirmResetOpen(true)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restablecer preferencias del HUB</span>
          </Button>
        </div>
      </Panel>

      <Modal
        open={confirmResetOpen}
        onOpenChange={setConfirmResetOpen}
        title="Restablecer metadatos del HUB"
        description="Esta acción limpia favoritos, novedades vistas y ajustes globales. No borra las bases independientes de ningún videojuego."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={() => setConfirmResetOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              void resetHubData();
              setConfirmResetOpen(false);
              pushNotification({ title: 'Preferencias restablecidas', tone: 'info' });
            }}
          >
            Confirmar restablecimiento
          </Button>
        </div>
      </Modal>
    </div>
  );
}
