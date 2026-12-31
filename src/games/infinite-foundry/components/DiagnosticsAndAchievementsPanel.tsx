import { useRef, useState } from 'react';
import { formatDuration } from '../../../core/math/formatters';
import { FOUNDRY_ACHIEVEMENTS } from '../data/reforgeAndChallenges';
import type { FoundrySerializedState, PlantEvaluation } from '../logic/types';

export function DiagnosticsAndAchievementsPanel({
  state,
  evaluation,
  onExport,
  onImport,
  onReset,
}: {
  state: FoundrySerializedState;
  evaluation: PlantEvaluation;
  onExport: () => Promise<string | null>;
  onImport: (text: string) => Promise<{ ok: boolean; message: string }>;
  onReset: () => Promise<void>;
}) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = async () => {
    const json = await onExport();
    if (!json) {
      setStatusMsg('Aún no hay partida guardada para exportar.');
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infinite-foundry-${new Date().toISOString().slice(0, 10)}.incsave.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Copia exportada correctamente.');
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const res = await onImport(text);
    setStatusMsg(res.message);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-3.5 space-y-2">
        <h2 className="if-display text-lg font-bold">DIAGNÓSTICO Y TIEMPOS</h2>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
          <div className="rounded bg-black/25 p-2">
            <span className="block text-[10px] text-[var(--if-text-muted)]">Juego activo</span>
            <span>{formatDuration(state.activePlaySeconds)}</span>
          </div>
          <div className="rounded bg-black/25 p-2">
            <span className="block text-[10px] text-[var(--if-text-muted)]">Offline (extra)</span>
            <span>{formatDuration(state.offlineSecondsTotal)}</span>
          </div>
          <div className="rounded bg-black/25 p-2">
            <span className="block text-[10px] text-[var(--if-text-muted)]">Cogeneración</span>
            <span>+{evaluation.cogenBonusMw.toFixed(1)} MW</span>
          </div>
          <div className="rounded bg-black/25 p-2">
            <span className="block text-[10px] text-[var(--if-text-muted)]">Reciclado</span>
            <span>{evaluation.recyclingEfficiencyPercent}%</span>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-[var(--if-border)] bg-[var(--if-surface)] p-3.5 space-y-2.5">
        <h2 className="if-display text-lg font-bold">GUARDADO AISLADO</h2>
        <p className="text-[11px] text-[var(--if-text-muted)]">
          Base local independiente: <code className="font-mono">inc_game_infinite-foundry</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="min-h-[38px] rounded bg-[var(--if-elevated)] border border-[var(--if-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--if-coolant)]"
          >
            Exportar .incsave.json
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[38px] rounded bg-[var(--if-elevated)] border border-[var(--if-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--if-coolant)]"
          >
            Importar respaldo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.incsave.json"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                void onReset();
                setConfirmReset(false);
                setStatusMsg('Partida reiniciada.');
              }}
              className="min-h-[36px] rounded bg-[#EF4444] px-3 text-xs font-bold text-white cursor-pointer"
            >
              Confirmar reinicio
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[36px] rounded bg-[var(--if-elevated)] px-3 text-xs cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-[11px] font-semibold text-[#FCA5A5] underline cursor-pointer"
          >
            Reiniciar solo Infinite Foundry
          </button>
        )}
        {statusMsg ? (
          <p className="font-mono text-[11px] text-[var(--if-coolant)]">{statusMsg}</p>
        ) : null}
      </section>

      <section className="space-y-2">
        <h2 className="if-display text-lg font-bold">
          LOGROS ({state.unlockedAchievements.length}/{FOUNDRY_ACHIEVEMENTS.length})
        </h2>
        <ul className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
          {FOUNDRY_ACHIEVEMENTS.map((a) => {
            const done = state.unlockedAchievements.includes(a.id);
            return (
              <li
                key={a.id}
                className={`rounded border px-3 py-2 text-xs ${
                  done
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[var(--if-text)]'
                    : 'border-[var(--if-border)] bg-[var(--if-surface)] text-[var(--if-text-muted)]'
                }`}
              >
                <p className="font-semibold">
                  {done ? '✓ ' : '○ '}
                  {a.title}
                </p>
                <p className="text-[11px]">{a.description}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
