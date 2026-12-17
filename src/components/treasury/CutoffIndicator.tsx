import React from 'react';
import { CalendarClock, CheckCircle2, AlertCircle } from 'lucide-react';
import { getCutoffStatus } from '../../utils/treasury';
import { formatDateES } from '../../utils/format';

interface CutoffIndicatorProps {
  monthKey: string;
}

export const CutoffIndicator: React.FC<CutoffIndicatorProps> = ({ monthKey }) => {
  const info = getCutoffStatus(monthKey);

  const badgeStyle =
    info.status === 'upcoming'
      ? 'border-[#E5E5E5] bg-[#F5F5F5] text-[#0A0A0A] dark:border-[#262626] dark:bg-[#171717] dark:text-[#D4D4D4]'
      : info.status === 'due_today'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
        : 'border-[#C81E2B]/40 bg-[#C81E2B]/10 text-[#C81E2B]';

  const Icon =
    info.status === 'upcoming'
      ? CalendarClock
      : info.status === 'due_today'
        ? AlertCircle
        : CheckCircle2;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${badgeStyle}`}
    >
      <Icon className="h-4 w-4 shrink-0 text-[#C81E2B]" />
      <span>{info.label}</span>
      <span className="opacity-60">·</span>
      <span className="font-semibold">Fecha límite: {formatDateES(info.cutoffDate)}</span>
    </div>
  );
};
