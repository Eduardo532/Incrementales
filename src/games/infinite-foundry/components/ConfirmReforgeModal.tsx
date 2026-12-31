import * as Dialog from '@radix-ui/react-dialog';
import { ControlGlyph } from '../assets/FoundryIcons';
import {
  REFORGE_PHILOSOPHIES,
  type ChallengeDef,
  type ReforgePhilosophyId,
} from '../data/reforgeAndChallenges';

export function ConfirmReforgeModal({
  open,
  onOpenChange,
  gainCores,
  selectedPhilosophy,
  onSelectPhilosophy,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gainCores: number;
  selectedPhilosophy: ReforgePhilosophyId;
  onSelectPhilosophy: (id: ReforgePhilosophyId) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75" />
        <Dialog.Content
          data-game-theme="infinite-foundry"
          className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(94vw,520px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-[#FF6B1A] bg-[#161A22] p-5 shadow-2xl focus:outline-none"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#FFB347]">
                PROTOCOLO DE PRESTIGIO
              </p>
              <Dialog.Title className="if-display text-2xl font-bold leading-tight text-[var(--if-text)]">
                CONFIRMAR REFORJA DE PLANTA
              </Dialog.Title>
            </div>
            <span className="rounded border border-[#E8A849]/60 bg-[#E8A849]/15 px-3 py-1 font-mono text-sm font-bold text-[#FDE047]">
              +{gainCores} ND
            </span>
          </div>

          <Dialog.Description className="mt-1.5 text-xs text-[var(--if-text-muted)]">
            Revisa exactamente qué se conserva y qué se reinicia antes de fundir la planta actual.
          </Dialog.Description>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded border border-[#22C55E]/50 bg-[#22C55E]/10 p-3">
              <p className="font-mono text-[10px] font-bold tracking-wider text-[#4ADE80]">
                ✓ SE CONSERVA
              </p>
              <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--if-text)]">
                <li>• Reglas PLC y Loadouts</li>
                <li>• Módulos fabricados (al inventario)</li>
                <li>• Núcleos de Diseño y Planos</li>
                <li>• Logros y progreso Helios</li>
              </ul>
            </div>
            <div className="rounded border border-[#EF4444]/50 bg-[#EF4444]/10 p-3">
              <p className="font-mono text-[10px] font-bold tracking-wider text-[#FCA5A5]">
                ↻ SE REINICIA
              </p>
              <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--if-text)]">
                <li>• Máquinas actuales de etapa</li>
                <li>• Recursos y saldo en tolvas</li>
                <li>• Árbol I+D temporal</li>
                <li>• Contratos entregados</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <p className="font-mono text-[10px] tracking-wider text-[var(--if-text-muted)]">
              ELIGE FILOSOFÍA PARA EL PRÓXIMO CICLO
            </p>
            {REFORGE_PHILOSOPHIES.map((p) => {
              const selected = selectedPhilosophy === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectPhilosophy(p.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded border px-3 py-2 text-left cursor-pointer ${
                    selected
                      ? 'border-[#E8A849] bg-[#E8A849]/14'
                      : 'border-[var(--if-border)] bg-[var(--if-surface-2)] hover:border-[var(--if-border-strong)]'
                  }`}
                >
                  <span className="text-xs font-bold text-[var(--if-text)]">{p.name}</span>
                  <span className="text-right font-mono text-[10px] text-[var(--if-text-muted)]">
                    <span className="text-[#4ADE80]">{p.bonusLabel}</span>
                    {p.tradeoffLabel ? ` · ${p.tradeoffLabel}` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Dialog.Close className="if-switch min-h-[44px] flex-1 px-4 text-xs font-bold text-[var(--if-text)] cursor-pointer">
              Cancelar
            </Dialog.Close>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
              className="if-actuator min-h-[44px] flex-1 px-4 text-xs font-bold tracking-wide cursor-pointer"
            >
              Ejecutar Reforja (+{gainCores} ND)
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmChallengeModal({
  challenge,
  onClose,
  onConfirm,
}: {
  challenge: ChallengeDef | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}) {
  return (
    <Dialog.Root open={challenge !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75" />
        <Dialog.Content
          data-game-theme="infinite-foundry"
          className="fixed top-1/2 left-1/2 z-50 max-h-[88vh] w-[min(94vw,480px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-[#FACC15] bg-[#161A22] p-5 shadow-2xl focus:outline-none"
        >
          {challenge ? (
            <>
              <div className="flex items-start gap-2.5">
                <ControlGlyph kind="warn" className="mt-1 h-5 w-5 shrink-0 text-[#FACC15]" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#FDE047]">
                    DESAFÍO ESTRUCTURAL · META E{challenge.goalStage}
                  </p>
                  <Dialog.Title className="if-display text-2xl font-bold leading-tight text-[var(--if-text)]">
                    INICIAR: {challenge.name}
                  </Dialog.Title>
                </div>
              </div>

              <Dialog.Description className="mt-2 text-xs text-[var(--if-text-muted)]">
                {challenge.ruleSummary} Al confirmar, las máquinas y recursos de etapa se
                reiniciarán para este reto. Se conservan PLC, Loadouts, módulos, logros y planos.
              </Dialog.Description>

              <p className="mt-3 rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-3 py-2 font-mono text-[11px] font-bold text-[#4ADE80]">
                Recompensa permanente: {challenge.rewardLabel} (+{challenge.rewardCores} ND)
              </p>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="if-switch min-h-[44px] flex-1 px-4 text-xs font-bold text-[var(--if-text)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirm(challenge.id);
                    onClose();
                  }}
                  className="if-actuator min-h-[44px] flex-1 px-4 text-xs font-bold cursor-pointer"
                >
                  Confirmar e iniciar
                </button>
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
