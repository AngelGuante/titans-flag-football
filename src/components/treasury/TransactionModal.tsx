import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type {
  Player,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../../types';
import {
  EXPENSE_CATEGORIES,
  getPlayerMonthlyFee,
  INCOME_CATEGORIES,
} from '../../utils/treasury';
import { formatCurrency, getTodayIsoDate } from '../../utils/format';

export interface TransactionFormValues {
  type: TransactionType;
  amount: number;
  date: string;
  targetMonth?: string;
  playerId?: string;
  playerName?: string;
  category: TransactionCategory;
  description: string;
}

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  defaultMonth: string;
  monthlyFee: number;
  players: Player[];
  onClose: () => void;
  onSave: (values: TransactionFormValues, editingId?: string) => Promise<void>;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  editingTransaction,
  defaultMonth,
  monthlyFee,
  players,
  onClose,
  onSave,
}) => {
  const [type, setType] = useState<TransactionType>('income');
  const [category, setCategory] = useState<TransactionCategory>('Cuota mensual');
  const [amount, setAmount] = useState<string>(String(monthlyFee));
  const [date, setDate] = useState<string>(getTodayIsoDate());
  const [targetMonth, setTargetMonth] = useState<string>(defaultMonth);
  const [playerId, setPlayerId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingTransaction) {
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setTargetMonth(editingTransaction.targetMonth || defaultMonth);
      setPlayerId(editingTransaction.playerId || '');
      setDescription(editingTransaction.description || '');
    } else {
      const firstActive = players.find((p) => p.active);
      setType('income');
      setCategory('Cuota mensual');
      setAmount(
        String(
          firstActive ? getPlayerMonthlyFee(firstActive, monthlyFee) : monthlyFee
        )
      );
      setDate(getTodayIsoDate());
      setTargetMonth(defaultMonth);
      setPlayerId(firstActive?.id ?? '');
      setDescription('');
    }
  }, [open, editingTransaction, defaultMonth, monthlyFee, players]);

  if (!open) return null;

  const isInitialBalance = type === 'initial_balance';
  const categories =
    type === 'expense'
      ? EXPENSE_CATEGORIES
      : type === 'initial_balance'
        ? (['Saldo inicial'] as TransactionCategory[])
        : INCOME_CATEGORIES;

  const selectedPlayer = players.find((p) => p.id === playerId);
  const effectivePlayerFee = selectedPlayer
    ? getPlayerMonthlyFee(selectedPlayer, monthlyFee)
    : monthlyFee;
  const quickPresets = Array.from(
    new Set([500, 1000, effectivePlayerFee].filter((n) => n > 0))
  ).sort((a, b) => a - b);

  const handlePlayerChange = (nextPlayerId: string) => {
    setPlayerId(nextPlayerId);
    if (!editingTransaction && type === 'income' && category === 'Cuota mensual') {
      const nextPlayer = players.find((p) => p.id === nextPlayerId);
      if (nextPlayer) {
        setAmount(String(getPlayerMonthlyFee(nextPlayer, monthlyFee)));
      }
    }
  };

  const handleTypeChange = (nextType: 'income' | 'expense') => {
    setType(nextType);
    if (nextType === 'income') {
      setCategory('Cuota mensual');
      setAmount(String(monthlyFee));
    } else {
      setCategory('Cancha');
      setPlayerId('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Ingresa un monto válido mayor que RD$ 0.');
      return;
    }

    if (!date) {
      setError('Selecciona una fecha válida.');
      return;
    }

    const requiresPlayerAndMonth = type === 'income' && category === 'Cuota mensual';
    if (requiresPlayerAndMonth) {
      if (!playerId) {
        setError('Selecciona el jugador que realiza el aporte.');
        return;
      }
      if (!targetMonth) {
        setError('Selecciona el mes al que aplica la cuota.');
        return;
      }
    }

    const selectedPlayer = players.find((p) => p.id === playerId);

    setSaving(true);
    try {
      await onSave(
        {
          type,
          amount: numericAmount,
          date,
          targetMonth:
            type === 'income' && (category === 'Cuota mensual' || targetMonth)
              ? targetMonth
              : undefined,
          playerId: selectedPlayer?.id,
          playerName: selectedPlayer?.fullName,
          category,
          description: description.trim(),
        },
        editingTransaction?.id
      );
      onClose();
    } catch (err) {
      console.error('Error guardando movimiento:', err);
      setError('No se pudo guardar el movimiento. Verifica tu conexión o permisos.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="titans-card max-h-[92vh] w-full max-w-lg overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
          <h3 className="text-base font-extrabold">
            {editingTransaction ? 'Editar movimiento' : 'Registrar movimiento'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F5F5F5] dark:text-[#A3A3A3] dark:hover:bg-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          {!isInitialBalance && (
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-1 dark:border-[#262626] dark:bg-[#171717]">
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`rounded-md py-2 text-xs font-bold transition-colors ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white'
                    : 'text-[#737373] dark:text-[#A3A3A3]'
                }`}
              >
                Ingreso / Aporte
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`rounded-md py-2 text-xs font-bold transition-colors ${
                  type === 'expense'
                    ? 'bg-[#C81E2B] text-white'
                    : 'text-[#737373] dark:text-[#A3A3A3]'
                }`}
              >
                Egreso / Salida
              </button>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
              Categoría
            </label>
            <select
              value={category}
              disabled={isInitialBalance}
              onChange={(e) => setCategory(e.target.value as TransactionCategory)}
              className="titans-input"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {type === 'income' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                  Jugador {category === 'Cuota mensual' ? '*' : '(Opcional)'}
                </label>
                <select
                  value={playerId}
                  onChange={(e) => handlePlayerChange(e.target.value)}
                  className="titans-input"
                >
                  <option value="">
                    {category === 'Cuota mensual'
                      ? 'Seleccionar jugador...'
                      : 'Ingreso general del equipo'}
                  </option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} {!p.active ? '(Inactivo)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                  Mes aplicado {category === 'Cuota mensual' ? '*' : '(Opcional)'}
                </label>
                <input
                  type="month"
                  value={targetMonth}
                  onChange={(e) => setTargetMonth(e.target.value)}
                  className="titans-input"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                Monto (RD$) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2000"
                className="titans-input"
              />
              {type === 'income' && category === 'Cuota mensual' && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {quickPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className="rounded border border-[#262626] px-2 py-0.5 text-[11px] font-semibold hover:border-[#C81E2B]"
                    >
                      {formatCurrency(preset)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                Fecha del movimiento *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="titans-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
              Descripción / Nota
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Pago parcial por transferencia, alquiler de cancha..."
              className="titans-input"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-[#C81E2B]/40 bg-[#C81E2B]/10 px-3 py-2 text-xs font-medium text-[#C81E2B]">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#737373] hover:text-[#0A0A0A] dark:border-[#262626] dark:text-[#A3A3A3] dark:hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C81E2B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A81824] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingTransaction ? 'Guardar cambios' : 'Registrar'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
