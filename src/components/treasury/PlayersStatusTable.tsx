import React, { useState } from 'react';
import { ChevronRight, Users, X } from 'lucide-react';
import type { MonthSummary, Player, Transaction } from '../../types';
import { formatCurrency, formatDateES, formatMonthLabel } from '../../utils/format';
import { getPlayerHistoricalSummary } from '../../utils/treasury';
import { CountryFlag, getCountryLabel } from '../CountryFlag';

interface PlayersStatusTableProps {
  monthSummary: MonthSummary;
  transactions: Transaction[];
  monthlyFee: number;
}

export const PlayersStatusTable: React.FC<PlayersStatusTableProps> = ({
  monthSummary,
  transactions,
  monthlyFee,
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const selectedHistory = selectedPlayer
    ? getPlayerHistoricalSummary(selectedPlayer.id, transactions)
    : null;

  const { monthKey, playerStatuses, expectedGoal, duesCollected, totalPendingDues } =
    monthSummary;

  return (
    <>
      <div className="titans-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#C81E2B]" />
            <h3 className="text-sm font-bold">
              Aportes por Jugador — {formatMonthLabel(monthKey)}
            </h3>
          </div>
          <span className="text-xs text-[#A3A3A3]">
            Cuota base: <strong className="text-white">{formatCurrency(monthlyFee)}</strong> ·
            Toca un jugador para ver su historial
          </span>
        </div>

        {playerStatuses.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-[#A3A3A3]">
            No hay jugadores activos configurados para {formatMonthLabel(monthKey)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#262626] bg-[#171717] text-xs uppercase tracking-wider text-[#A3A3A3]">
                  <th className="px-5 py-3 font-semibold">Jugador</th>
                  <th className="px-5 py-3 font-semibold">Cuota</th>
                  <th className="px-5 py-3 font-semibold">Aportado</th>
                  <th className="px-5 py-3 font-semibold">Pendiente</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 text-right font-semibold">Historial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262626]">
                {playerStatuses.map((item) => {
                  const isCustomFee = item.expectedFee !== monthlyFee;
                  const statusClass =
                    item.status === 'Al día'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : item.status === 'Parcial'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : 'border-[#C81E2B]/30 bg-[#C81E2B]/10 text-[#C81E2B]';

                  return (
                    <tr
                      key={item.player.id}
                      onClick={() => setSelectedPlayer(item.player)}
                      className="cursor-pointer transition-colors hover:bg-[#171717]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <CountryFlag country={item.player.country} />
                          <div>
                            <p className="font-semibold text-white">
                              {item.player.fullName}
                            </p>
                            {item.player.positionOrNumber && (
                              <p className="text-xs text-[#A3A3A3]">
                                {item.player.positionOrNumber}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[#D4D4D4]">
                        <div className="flex items-center gap-1.5">
                          <span>{formatCurrency(item.expectedFee)}</span>
                          {isCustomFee && (
                            <span className="rounded bg-[#262626] px-1.5 py-0.5 text-[10px] font-semibold text-[#A3A3A3]">
                              Especial
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-emerald-400">
                        {formatCurrency(item.contributed)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-white">
                        {formatCurrency(item.pending)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <ChevronRight className="inline h-4 w-4 text-[#A3A3A3]" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#262626] bg-[#171717] text-xs font-bold uppercase tracking-wider">
                  <td className="px-5 py-3.5 text-[#A3A3A3]">
                    Total ({playerStatuses.length} jugadores)
                  </td>
                  <td className="px-5 py-3.5 text-white">
                    {formatCurrency(expectedGoal)}
                  </td>
                  <td className="px-5 py-3.5 text-emerald-400">
                    {formatCurrency(duesCollected)}
                  </td>
                  <td className="px-5 py-3.5 text-[#FCA5A5]">
                    {formatCurrency(totalPendingDues)}
                  </td>
                  <td colSpan={2} className="px-5 py-3.5 text-right text-[#A3A3A3]">
                    {monthSummary.completionPct.toFixed(0)}% completado
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Modal de historial individual del jugador */}
      {selectedPlayer && selectedHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPlayer(null)}
        >
          <div
            className="titans-card w-full max-w-lg overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#262626] px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C81E2B]">
                  Historial del Jugador
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <CountryFlag country={selectedPlayer.country} className="h-4 w-6" />
                  <h4 className="text-lg font-extrabold">{selectedPlayer.fullName}</h4>
                </div>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  {getCountryLabel(selectedPlayer.country)} · Activo desde{' '}
                  {formatMonthLabel(selectedPlayer.startMonth)}
                  {selectedPlayer.positionOrNumber
                    ? ` · ${selectedPlayer.positionOrNumber}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlayer(null)}
                className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#262626] bg-[#171717] px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                Total histórico aportado
              </p>
              <p className="mt-1 text-2xl font-black text-white">
                {formatCurrency(selectedHistory.totalContributed)}
              </p>
            </div>

            <div className="max-h-80 overflow-y-auto px-5 py-4">
              {selectedHistory.history.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#A3A3A3]">
                  Este jugador aún no registra aportes.
                </p>
              ) : (
                <ul className="divide-y divide-[#262626]">
                  {selectedHistory.history.map((tx) => (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{tx.category}</p>
                        <p className="text-xs text-[#A3A3A3]">
                          Fecha: {formatDateES(tx.date)}
                          {tx.targetMonth
                            ? ` · Mes aplicado: ${formatMonthLabel(tx.targetMonth)}`
                            : ''}
                        </p>
                        {tx.description && (
                          <p className="mt-0.5 text-xs text-[#A3A3A3]">
                            {tx.description}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-bold text-emerald-400">
                        +{formatCurrency(tx.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
