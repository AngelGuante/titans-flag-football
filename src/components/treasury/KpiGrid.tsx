import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, Target } from 'lucide-react';
import type { MonthSummary } from '../../types';
import type { GlobalSummary } from '../../utils/treasury';
import { formatCurrency, formatMonthLabel } from '../../utils/format';

interface KpiGridProps {
  globalSummary: GlobalSummary;
  monthSummary: MonthSummary;
  monthlyFee: number;
}

export const KpiGrid: React.FC<KpiGridProps> = ({
  globalSummary,
  monthSummary,
  monthlyFee,
}) => {
  const monthLabel = formatMonthLabel(monthSummary.monthKey);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Balance Global */}
      <div className="titans-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Balance Global en Caja
          </span>
          <Wallet className="h-4 w-4 text-[#C81E2B]" />
        </div>
        <p className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
          {formatCurrency(globalSummary.globalBalance)}
        </p>
        <p className="mt-2 text-xs text-[#A3A3A3]">
          Incluye saldo inicial ({formatCurrency(globalSummary.totalInitialBalance)})
        </p>
      </div>

      {/* Total Ingresado */}
      <div className="titans-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Ingresos ({monthLabel})
          </span>
          <ArrowUpRight className="h-4 w-4 text-emerald-400" />
        </div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight">
          {formatCurrency(monthSummary.monthIncome)}
        </p>
        <p className="mt-2 text-xs text-[#A3A3A3]">
          Histórico acumulado: {formatCurrency(globalSummary.totalIncome)}
        </p>
      </div>

      {/* Total Egresos */}
      <div className="titans-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Egresos ({monthLabel})
          </span>
          <ArrowDownRight className="h-4 w-4 text-[#C81E2B]" />
        </div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight">
          {formatCurrency(monthSummary.monthExpenses)}
        </p>
        <p className="mt-2 text-xs text-[#A3A3A3]">
          Histórico acumulado: {formatCurrency(globalSummary.totalExpenses)}
        </p>
      </div>

      {/* Cuotas del mes: Pagado vs Pendiente por cobrar */}
      <div className="titans-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
            Cuotas {monthLabel}
          </span>
          <Target className="h-4 w-4 text-[#C81E2B]" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="text-2xl font-extrabold tracking-tight">
            {monthSummary.completionPct.toFixed(0)}%
          </p>
          <span className="text-xs font-medium text-[#A3A3A3]">
            Meta: {formatCurrency(monthSummary.expectedGoal)}
          </span>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
          <div
            className="h-full rounded-full bg-[#C81E2B] transition-all duration-300"
            style={{ width: `${Math.min(100, monthSummary.completionPct)}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-emerald-400">
            Pagado: {formatCurrency(monthSummary.duesCollected)}
          </span>
          <span className="font-semibold text-[#FCA5A5]">
            Pendiente: {formatCurrency(monthSummary.totalPendingDues)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#737373]">
          {monthSummary.eligiblePlayersCount} jugadores activos (base{' '}
          {formatCurrency(monthlyFee)})
        </p>
      </div>
    </div>
  );
};
