import { useRef, useState } from 'react';
import { formatDuration } from '../../../core/math/formatters';
import { ControlGlyph } from '../assets/FoundryIcons';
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
      <section className="if-plate space-y-2.5 p-3.5">
        <h2 className="if-display text-lg font-bold tracking-wider">REGISTRO DE PLANTA</h2>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
          <div className="if-recess p-2">
            <span className="block text-[9px] tracking-widest text-[var(--if-text-muted)]">
              ACTIVO REAL
            </span>
            <span className="text-[var(--if-text)]">{formatDuration(state.activePlaySeconds)}</span>
          </div>
          <div className="if-recess p-2">
            <span className="block text-[9px] tracking-widest text-[var(--if-text-muted)]">
              OFFLINE EXTRA
            </span>
            <span className="text-[var(--if-coolant)]">
              {formatDuration(state.offlineSecondsTotal)}
            </span>
          </div>
          <div className="if-recess p-2">
            <span className="block text-[9px] tracking-widest text-[var(--if-text-muted)]">
              COGENERACIÓN
            </span>
            <span className="text-[#4ADE80]">+{evaluation.cogenBonusMw.toFixed(1)} MW</span>
          </div>
          <div className="if-recess p-2">
            <span className="block text-[9px] tracking-widest text-[var(--if-text-muted)]">
              RECICLADO
            </span>
            <span className="text-[var(--if-accent-hot)]">
              {evaluation.recyclingEfficiencyPercent}%
            </span>
          </div>
        </div>
      </section>

      <section className="if-plate space-y-2.5 p-3.5">
        <div className="flex items-center gap-2">
          <ControlGlyph kind="vault" className="h-4 w-4 text-[var(--if-coolant)]" />
          <h2 className="if-display text-lg font-bold tracking-wider">BÓVEDA AISLADA</h2>
        </div>
        <p className="text-[11px] text-[var(--if-text-muted)]">
          Almacén independiente:{' '}
          <code className="if-recess px-1.5 py-0.5 font-mono text-[10px]">
            inc_game_infinite-foundry
          </code>
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="if-switch inline-flex min-h-[40px] items-center gap-1.5 px-3 font-mono text-[10px] font-bold cursor-pointer"
          >
            <ControlGlyph kind="download" className="h-3.5 w-3.5 text-[var(--if-coolant)]" />
            Exportar .incsave
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="if-switch inline-flex min-h-[40px] items-center gap-1.5 px-3 font-mono text-[10px] font-bold cursor-pointer"
          >
            <ControlGlyph kind="upload" className="h-3.5 w-3.5 text-[var(--if-accent-hot)]" />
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
              className="min-h-[38px] bg-[#EF4444] px-3 font-mono text-[10px] font-bold text-white cursor-pointer"
            >
              Confirmar reinicio
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="if-switch min-h-[38px] px-3 font-mono text-[10px] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="font-mono text-[10px] font-bold text-[#FCA5A5] underline cursor-pointer"
          >
            Reiniciar solo Infinite Foundry
          </button>
        )}
        {statusMsg ? (
          <p className="font-mono text-[10px] text-[var(--if-coolant)]">{statusMsg}</p>
        ) : null}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--if-border)] pb-1">
          <h2 className="if-display text-lg font-bold tracking-wider">
            PLACAS Y LOGROS ({state.unlockedAchievements.length}/{FOUNDRY_ACHIEVEMENTS.length})
          </h2>
        </div>
        <ul className="max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
          {FOUNDRY_ACHIEVEMENTS.map((a) => {
            const done = state.unlockedAchievements.includes(a.id);
            return (
              <li
                key={a.id}
                className={`if-plate-sm flex items-start gap-2 px-3 py-2 text-xs ${
                  done ? 'border-[#22C55E]/45 text-[var(--if-text)]' : 'text-[var(--if-text-muted)]'
                }`}
              >
                <span
                  className={`mt-0.5 shrink-0 ${done ? 'text-[#4ADE80]' : 'text-[#525d70]'}`}
                  aria-hidden="true"
                >
                  <ControlGlyph kind="medal" className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold leading-snug">{a.title}</p>
                  <p className="text-[11px] leading-snug">{a.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
