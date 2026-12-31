import { Compass, Hammer, PauseCircle, Play } from 'lucide-react';
import type { GameStatus } from '../../core/contracts';
import { STATUS_LABELS_ES } from '../../core/i18n/es';
import { Badge } from '../../shared';

const STATUS_CONFIG: Record<GameStatus, { className: string; Icon: typeof Play }> = {
  available: {
    className: 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/40',
    Icon: Play,
  },
  in_development: {
    className: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/40',
    Icon: Hammer,
  },
  planned: {
    className: 'bg-[#94A3B8]/15 text-[#CBD5E1] border-[#94A3B8]/35',
    Icon: Compass,
  },
  maintenance: {
    className: 'bg-[#FB7185]/15 text-[#FDA4AF] border-[#FB7185]/40',
    Icon: PauseCircle,
  },
};

export function StatusBadge({ status }: { status: GameStatus }) {
  const { className, Icon } = STATUS_CONFIG[status];
  return (
    <Badge className={className}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{STATUS_LABELS_ES[status]}</span>
    </Badge>
  );
}
