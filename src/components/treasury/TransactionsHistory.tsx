import React, { useMemo, useState } from 'react';
import { Pencil, Search, Trash2, Receipt } from 'lucide-react';
import type { Transaction } from '../../types';
import { formatCurrency, formatDateES, formatMonthLabel } from '../../utils/format';

interface TransactionsHistoryProps {
  transactions: Transaction[];
  availableMonths: string[];
  isAdmin: boolean;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => Promise<void>;
}

export const TransactionsHistory: React.FC<TransactionsHistoryProps> = ({
  transactions,
  availableMonths,
  isAdmin,
  onEdit,
  onDelete,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (typeFilter === 'income' && tx.type === 'expense') return false;
        if (typeFilter === 'expense' && tx.type !== 'expense') return false;
        if (monthFilter !== 'all') {
          const matchesDate = tx.date.startsWith(monthFilter);
          const matchesTarget = tx.targetMonth === monthFilter;
          if (!matchesDate && !matchesTarget) return false;
        }
        if (query) {
          const haystack = [
            tx.playerName ?? '',
            tx.category,
            tx.description,
            tx.createdByName,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, typeFilter, monthFilter, search]);

  const handleDelete = async (tx: Transaction) => {
    const ok = window.confirm(
      `¿Eliminar este movimiento (${tx.category} · ${formatCurrency(tx.amount)})?`
    );
    if (!ok) return;
    setDeletingId(tx.id);
    try {
      await onDelete(tx);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="titans-card overflow-hidden">
      <div className="border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#C81E2B]" />
            <h3 className="text-sm font-bold">Historial de Movimientos</h3>
            <span className="rounded-full bg-[#F5F5F5] px-2 py-0.5 text-xs font-semibold text-[#737373] dark:bg-[#171717] dark:text-[#A3A3A3]">
              {filtered.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filtro de tipo */}
            <div className="inline-flex rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-0.5 text-xs font-medium dark:border-[#262626] dark:bg-[#171717]">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'income', label: 'Ingresos' },
                  { id: 'expense', label: 'Egresos' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTypeFilter(opt.id)}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    typeFilter === opt.id
                      ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#0A0A0A] dark:text-white'
                      : 'text-[#737373] dark:text-[#A3A3A3]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Filtro de mes */}
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filtrar movimientos por mes"
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] outline-none focus:border-[#C81E2B] dark:border-[#262626] dark:bg-[#111111] dark:text-white"
            >
              <option value="all">Todos los meses</option>
              {availableMonths
                .slice()
                .reverse()
                .map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#A3A3A3]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por jugador, categoría o concepto..."
            className="titans-input pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-[#737373] dark:text-[#A3A3A3]">
          No hay movimientos que coincidan con los filtros seleccionados.
        </div>
      ) : (
        <div className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
          {filtered.map((tx) => {
            const isExpense = tx.type === 'expense';
            const isInitial = tx.type === 'initial_balance';

            return (
              <div
                key={tx.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                        isExpense
                          ? 'bg-[#C81E2B]/10 text-[#C81E2B]'
                          : isInitial
                            ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {tx.category}
                    </span>
                    {tx.playerName && (
                      <span className="text-sm font-bold">{tx.playerName}</span>
                    )}
                    <span className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                      {formatDateES(tx.date)}
                    </span>
                    {tx.targetMonth && (
                      <span className="rounded border border-[#E5E5E5] px-1.5 py-0.5 text-[11px] text-[#737373] dark:border-[#262626] dark:text-[#A3A3A3]">
                        Mes: {formatMonthLabel(tx.targetMonth, true)}
                      </span>
                    )}
                  </div>

                  {tx.description && (
                    <p className="mt-1 text-sm text-[#737373] dark:text-[#D4D4D4]">
                      {tx.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`text-base font-extrabold ${
                      isExpense
                        ? 'text-[#C81E2B]'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {isExpense ? '-' : '+'}
                    {formatCurrency(tx.amount)}
                  </span>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(tx)}
                        title="Editar movimiento"
                        className="rounded-lg p-1.5 text-[#737373] transition-colors hover:bg-[#F5F5F5] hover:text-[#0A0A0A] dark:text-[#A3A3A3] dark:hover:bg-[#171717] dark:hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === tx.id}
                        onClick={() => void handleDelete(tx)}
                        title="Eliminar movimiento"
                        className="rounded-lg p-1.5 text-[#737373] transition-colors hover:bg-[#C81E2B]/10 hover:text-[#C81E2B] disabled:opacity-50 dark:text-[#A3A3A3]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
