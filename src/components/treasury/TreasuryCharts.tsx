import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyChartPoint } from '../../types';
import { formatCurrency } from '../../utils/format';

interface TreasuryChartsProps {
  data: MonthlyChartPoint[];
}

export const TreasuryCharts: React.FC<TreasuryChartsProps> = ({ data }) => {
  const [secondaryMetric, setSecondaryMetric] = useState<'balance' | 'cumplimiento'>(
    'balance'
  );

  const gridColor = '#262626';
  const axisColor = '#A3A3A3';
  const tooltipStyle: React.CSSProperties = {
    backgroundColor: '#141414',
    borderColor: '#262626',
    borderRadius: '0.5rem',
    fontSize: '12px',
    color: '#FFFFFF',
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Gráfico 1: Ingresos vs Egresos */}
      <div className="titans-card p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">Ingresos vs. Egresos</h3>
            <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
              Comparativo mensual desde noviembre 2026
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#16A34A]" />
              Ingresos
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#C81E2B]" />
              Egresos
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={56}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                }
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'ingresos' ? 'Ingresos' : 'Egresos',
                ]}
              />
              <Bar dataKey="ingresos" fill="#16A34A" radius={[4, 4, 0, 0]} maxBarSize={32} />
              <Bar dataKey="egresos" fill="#C81E2B" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico 2: Evolución Balance Acumulado / % Cumplimiento */}
      <div className="titans-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">
              {secondaryMetric === 'balance'
                ? 'Evolución del Balance Acumulado'
                : 'Cumplimiento Mensual de Cuotas (%)'}
            </h3>
            <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
              Histórico desde el día 1 (30 nov 2026)
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-0.5 text-[11px] font-semibold dark:border-[#262626] dark:bg-[#171717]">
            <button
              type="button"
              onClick={() => setSecondaryMetric('balance')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                secondaryMetric === 'balance'
                  ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#0A0A0A] dark:text-white'
                  : 'text-[#737373] dark:text-[#A3A3A3]'
              }`}
            >
              Balance
            </button>
            <button
              type="button"
              onClick={() => setSecondaryMetric('cumplimiento')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                secondaryMetric === 'cumplimiento'
                  ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#0A0A0A] dark:text-white'
                  : 'text-[#737373] dark:text-[#A3A3A3]'
              }`}
            >
              % Cuotas
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="titansCrimsonArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C81E2B" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#C81E2B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={56}
                domain={secondaryMetric === 'cumplimiento' ? [0, 100] : ['auto', 'auto']}
                tickFormatter={(v: number) =>
                  secondaryMetric === 'cumplimiento'
                    ? `${v}%`
                    : v >= 1000
                      ? `${(v / 1000).toFixed(0)}k`
                      : String(v)
                }
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: number) =>
                  secondaryMetric === 'cumplimiento'
                    ? [`${value.toFixed(1)}%`, 'Cumplimiento']
                    : [formatCurrency(value), 'Balance en caja']
                }
              />
              <Area
                type="monotone"
                dataKey={
                  secondaryMetric === 'balance' ? 'balanceAcumulado' : 'cumplimientoPct'
                }
                stroke="#C81E2B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#titansCrimsonArea)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
