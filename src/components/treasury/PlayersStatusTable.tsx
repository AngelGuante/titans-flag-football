import React, { useState } from 'react';
import { ChevronRight, Users, X } from 'lucide-react';
import type { Player, PlayerMonthSummary, Transaction } from '../../types';
import { formatCurrency, formatDateES, formatMonthLabel } from '../../utils/format';
import { getPlayerHistoricalSummary } from '../../utils/treasury';

interface PlayersStatusTableProps {
  monthKey: string;
  playerStatuses: PlayerMonthSummary[];
  transactions: Transaction[];
  monthlyFee: number;
}

export const PlayersStatusTable: React.FC<PlayersStatusTableProps> = ({
  monthKey,
  playerStatuses,
  transactions,
  monthlyFee,
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const selectedHistory = selectedPlayer
    ? getPlayerHistoricalSummary(selectedPlayer.id, transactions)
    : null;

  return (
    <>
      <div className="titans-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#C81E2B]" />
            <h3 className="text-sm font-bold">
              Aportes por Jugador — {formatMonthLabel(monthKey)}
            </h3>
          </div>
          <span className="text-xs text-[#737373] dark:text-[#A3A3A3]">
            Cuota mensual: <strong>{formatCurrency(monthlyFee)}</strong> · Toca un
            jugador para ver su historial
          </span>
        </div>

        {playerStatuses.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-[#737373] dark:text-[#A3A3A3]">
            No hay jugadores activos configurados para {formatMonthLabel(monthKey)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F5F5F5] text-xs uppercase tracking-wider text-[#737373] dark:border-[#262626] dark:bg-[#171717] dark:text-[#A3A3A3]">
                  <th className="px-5 py-3 font-semibold">Jugador</th>
                  <th className="px-5 py-3 font-semibold">Aportado</th>
                  <th className="px-5 py-3 font-semibold">Pendiente</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 text-right font-semibold">Historial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
                {playerStatuses.map((item) => {
                  const statusClass =
                    item.status === 'Al día'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : item.status === 'Parcial'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-[#C81E2B]/30 bg-[#C81E2B]/10 text-[#C81E2B]';

                  return (
                    <tr
                      key={item.player.id}
                      onClick={() => setSelectedPlayer(item.player)}
                      className="cursor-pointer transition-colors hover:bg-[#F5F5F5]/70 dark:hover:bg-[#171717]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">{item.player.fullName}</p>
                        {item.player.positionOrNumber && (
                          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                            {item.player.positionOrNumber}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(item.contributed)}
                      </td>
                      <td className="px-5 py-3.5 font-medium">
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
                        <ChevronRight className="inline h-4 w-4 text-[#737373] dark:text-[#A3A3A3]" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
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
            <div className="flex items-start justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C81E2B]">
                  Historial del Jugador
                </p>
                <h4 className="mt-1 text-lg font-extrabold">
                  {selectedPlayer.fullName}
                </h4>
                <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                  Activo desde {formatMonthLabel(selectedPlayer.startMonth)}
                  {selectedPlayer.positionOrNumber
                    ? ` · ${selectedPlayer.positionOrNumber}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlayer(null)}
                className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F5F5F5] dark:text-[#A3A3A3] dark:hover:bg-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#E5E5E5] bg-[#F5F5F5] px-5 py-4 dark:border-[#262626] dark:bg-[#171717]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                Total histórico aportado
              </p>
              <p className="mt-1 text-2xl font-black text-[#0A0A0A] dark:text-white">
                {formatCurrency(selectedHistory.totalContributed)}
              </p>
            </div>

            <div className="max-h-80 overflow-y-auto px-5 py-4">
              {selectedHistory.history.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#737373] dark:text-[#A3A3A3]">
                  Este jugador aún no registra aportes.
                </p>
              ) : (
                <ul className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
                  {selectedHistory.history.map((tx) => (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{tx.category}</p>
                        <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                          Fecha: {formatDateES(tx.date)}
                          {tx.targetMonth
                            ? ` · Mes aplicado: ${formatMonthLabel(tx.targetMonth)}`
                            : ''}
                        </p>
                        {tx.description && (
                          <p className="mt-0.5 text-xs text-[#737373] dark:text-[#A3A3A3]">
                            {tx.description}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-bold text-emerald-600 dark:text-emerald-400">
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
