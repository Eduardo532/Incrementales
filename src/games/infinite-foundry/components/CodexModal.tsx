import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { ControlGlyph } from '../assets/FoundryIcons';
import { CODEX_ENTRIES, type CodexEntry } from '../data/codex';

function CodexDiagram({ kind }: { kind: CodexEntry['diagram'] }) {
  if (kind === 'thermal') {
    return (
      <svg viewBox="0 0 360 118" className="h-[112px] w-full" aria-hidden="true">
        <rect x="0" y="0" width="90" height="88" fill="rgba(56,189,248,0.1)" />
        <rect x="90" y="0" width="120" height="88" fill="rgba(34,197,94,0.16)" />
        <rect x="210" y="0" width="80" height="88" fill="rgba(250,204,21,0.12)" />
        <rect x="290" y="0" width="70" height="88" fill="rgba(239,68,68,0.16)" />
        <polyline
          points="0,56 90,56 90,26 210,26 210,62 290,62 290,78 360,78"
          fill="none"
          stroke="#F2F4F7"
          strokeWidth="2.5"
        />
        <circle cx="150" cy="26" r="5" fill="#22C55E" stroke="#0E1014" strokeWidth="2" />
        <g fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle">
          <text x="45" y="102" fill="#7DD3FC">
            &lt;42°C
          </text>
          <text x="45" y="114" fill="#9AA7B8">
            100%
          </text>
          <text x="150" y="102" fill="#4ADE80" fontWeight="700">
            42–78°C
          </text>
          <text x="150" y="114" fill="#4ADE80">
            +18% BONUS
          </text>
          <text x="250" y="102" fill="#FDE047">
            78–96°C
          </text>
          <text x="250" y="114" fill="#FDE047">
            -8%
          </text>
          <text x="325" y="102" fill="#FCA5A5">
            &gt;96°C
          </text>
          <text x="325" y="114" fill="#FCA5A5">
            CRÍTICO
          </text>
        </g>
      </svg>
    );
  }

  if (kind === 'chains') {
    return (
      <svg viewBox="0 0 360 88" className="h-[88px] w-full" aria-hidden="true">
        <rect x="12" y="22" width="84" height="44" rx="4" fill="#1C212A" stroke="#64748B" />
        <rect x="138" y="22" width="84" height="44" rx="4" fill="#1C212A" stroke="#FF6B1A" />
        <rect x="264" y="22" width="84" height="44" rx="4" fill="#1C212A" stroke="#22C55E" />
        <line x1="96" y1="44" x2="138" y2="44" stroke="#38BDF8" strokeWidth="2.5" />
        <line x1="222" y1="44" x2="264" y2="44" stroke="#FFB347" strokeWidth="2.5" />
        <g fontFamily="JetBrains Mono, monospace" fontSize="10" textAnchor="middle" fill="#F2F4F7">
          <text x="54" y="42">
            MIN + CRB
          </text>
          <text x="54" y="56" fill="#9AA7B8">
            Extractores
          </text>
          <text x="180" y="42">
            ALTO HORNO
          </text>
          <text x="180" y="56" fill="#FFB347">
            Fuelle +40%
          </text>
          <text x="306" y="42">
            HIERRO [Fe]
          </text>
          <text x="306" y="56" fill="#4ADE80">
            Expansión
          </text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 84" className="h-[80px] w-full" aria-hidden="true">
      <rect x="16" y="18" width="100" height="48" rx="4" fill="#1C212A" stroke="#38BDF8" />
      <rect x="134" y="18" width="92" height="48" rx="4" fill="#1C212A" stroke="#FACC15" />
      <rect x="244" y="18" width="100" height="48" rx="4" fill="#1C212A" stroke="#22C55E" />
      <line x1="116" y1="42" x2="134" y2="42" stroke="#9AA7B8" strokeWidth="2" />
      <line x1="226" y1="42" x2="244" y2="42" stroke="#22C55E" strokeWidth="2" />
      <g fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle" fill="#F2F4F7">
        <text x="66" y="40">
          {kind === 'slag'
            ? 'ESCORIA >65%'
            : kind === 'power'
              ? 'SUMINISTRO MW'
              : kind === 'modules'
                ? 'MÓDULOS'
                : 'TIERRA'}
        </text>
        <text x="66" y="55" fill="#9AA7B8">
          {kind === 'slag'
            ? 'Obstruye flujo'
            : kind === 'power'
              ? 'Balance red'
              : kind === 'modules'
                ? 'Ranura E3/E4+'
                : 'AT · CIR · CAT'}
        </text>
        <text x="180" y="40">
          {kind === 'slag'
            ? 'RECICLADOR'
            : kind === 'power'
              ? 'RATIO %'
              : kind === 'modules'
                ? 'LOADOUT'
                : 'ASCENSOR'}
        </text>
        <text x="180" y="55" fill="#FDE047">
          {kind === 'slag'
            ? 'T1 / T2'
            : kind === 'power'
              ? 'Sin corte 0%'
              : kind === 'modules'
                ? '1 clic'
                : 'Capacidad t/s'}
        </text>
        <text x="294" y="40">
          {kind === 'slag'
            ? 'MIN/Fe/Cu'
            : kind === 'power'
              ? 'COGENERA'
              : kind === 'modules'
                ? 'ESTRATEGIA'
                : 'ÓRBITA'}
        </text>
        <text x="294" y="55" fill="#4ADE80">
          {kind === 'slag'
            ? 'Circuito cerrado'
            : kind === 'power'
              ? 'Calor -> MW'
              : kind === 'modules'
                ? 'Adaptable'
                : 'MC / PLS / NE'}
        </text>
      </g>
    </svg>
  );
}

export function CodexModal({
  open,
  onOpenChange,
  readIds,
  onMarkRead,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  readIds: string[];
  onMarkRead: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(CODEX_ENTRIES[0]!.id);
  const entry = CODEX_ENTRIES.find((c) => c.id === selectedId) ?? CODEX_ENTRIES[0]!;
  const isRead = readIds.includes(entry.id);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75" />
        <Dialog.Content
          data-game-theme="infinite-foundry"
          className="fixed top-1/2 left-1/2 z-50 max-h-[88vh] w-[min(94vw,660px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-[#38BDF8] bg-[#161A22] shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[var(--if-border-strong)] bg-[#11151C] px-4 py-3">
            <div className="flex items-center gap-2">
              <ControlGlyph kind="help" className="h-4 w-4 text-[#38BDF8]" />
              <Dialog.Title className="if-display text-xl font-bold tracking-wider text-[#38BDF8]">
                BITÁCORA DE INGENIERÍA
              </Dialog.Title>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[10px] text-[var(--if-text-muted)] sm:inline">
                Atajo: [?]
              </span>
              <Dialog.Close
                aria-label="Cerrar bitácora"
                className="if-switch flex h-11 w-11 items-center justify-center text-[var(--if-text)] cursor-pointer"
              >
                <ControlGlyph kind="close" className="h-4 w-4" />
              </Dialog.Close>
            </div>
          </div>

          <Dialog.Description className="sr-only">
            Guía interactiva de mecánicas de Infinite Foundry v2.0 con mini-diagramas.
          </Dialog.Description>

          <div className="grid max-h-[calc(88vh-68px)] grid-cols-1 overflow-y-auto sm:grid-cols-[200px_1fr]">
            <nav
              aria-label="Temas de la bitácora"
              className="flex flex-row gap-1 overflow-x-auto border-b border-[var(--if-border)] bg-[#12161D] p-2 sm:flex-col sm:border-r sm:border-b-0"
            >
              {CODEX_ENTRIES.map((item) => {
                const active = item.id === entry.id;
                const done = readIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(item.id)}
                    className={`min-h-[40px] shrink-0 rounded border px-2.5 text-left font-mono text-[11px] cursor-pointer ${
                      active
                        ? 'border-[#38BDF8] bg-[#38BDF8]/14 text-[#7DD3FC]'
                        : 'border-transparent text-[var(--if-text-muted)] hover:bg-white/5 hover:text-[var(--if-text)]'
                    }`}
                  >
                    <span className={done ? 'text-[#4ADE80]' : 'text-[#64748B]'}>
                      {done ? '✓ ' : '○ '}
                    </span>
                    {item.shortTitle}
                  </button>
                );
              })}
            </nav>

            <div className="space-y-4 p-4">
              <h3 className="if-display text-2xl font-bold leading-none text-[var(--if-text)]">
                {entry.title}
              </h3>
              <div className="if-recess p-2.5">
                <CodexDiagram kind={entry.diagram} />
              </div>
              <p className="text-xs leading-relaxed text-[var(--if-text)]">{entry.summary}</p>
              <p className="rounded border border-[#38BDF8]/25 bg-[#38BDF8]/8 px-3 py-2 font-mono text-[11px] text-[#7DD3FC]">
                {entry.example}
              </p>
              <button
                type="button"
                onClick={() => onMarkRead(entry.id)}
                disabled={isRead}
                className={`min-h-[42px] rounded border px-4 font-mono text-xs font-bold cursor-pointer ${
                  isRead
                    ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#4ADE80]'
                    : 'border-[#22C55E] bg-[#22C55E]/20 text-[#4ADE80] hover:bg-[#22C55E]/30'
                }`}
              >
                {isRead ? '✓ Tema leído' : '✓ Marcar como leído'}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
