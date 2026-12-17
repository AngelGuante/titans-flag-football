import React, { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Settings, UserCheck, UserX, X } from 'lucide-react';
import type { Player } from '../../types';
import { formatMonthLabel, getCurrentMonthKey } from '../../utils/format';

interface RosterManagerModalProps {
  open: boolean;
  players: Player[];
  monthlyFee: number;
  onClose: () => void;
  onSavePlayer: (
    data: {
      fullName: string;
      positionOrNumber?: string;
      phone?: string;
      active: boolean;
      startMonth: string;
    },
    editingId?: string
  ) => Promise<void>;
  onTogglePlayerActive: (player: Player) => Promise<void>;
  onUpdateMonthlyFee: (fee: number) => Promise<void>;
}

export const RosterManagerModal: React.FC<RosterManagerModalProps> = ({
  open,
  players,
  monthlyFee,
  onClose,
  onSavePlayer,
  onTogglePlayerActive,
  onUpdateMonthlyFee,
}) => {
  const [tab, setTab] = useState<'roster' | 'settings'>('roster');
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [fullName, setFullName] = useState('');
  const [positionOrNumber, setPositionOrNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [startMonth, setStartMonth] = useState(getCurrentMonthKey());
  const [active, setActive] = useState(true);
  const [feeInput, setFeeInput] = useState(String(monthlyFee));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFeeInput(String(monthlyFee));
    setError(null);
  }, [open, monthlyFee]);

  if (!open) return null;

  const resetPlayerForm = () => {
    setEditingPlayer(null);
    setFullName('');
    setPositionOrNumber('');
    setPhone('');
    setStartMonth(getCurrentMonthKey());
    setActive(true);
    setError(null);
  };

  const startEditPlayer = (player: Player) => {
    setEditingPlayer(player);
    setFullName(player.fullName);
    setPositionOrNumber(player.positionOrNumber ?? '');
    setPhone(player.phone ?? '');
    setStartMonth(player.startMonth || getCurrentMonthKey());
    setActive(player.active);
    setError(null);
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError('El nombre completo del jugador es obligatorio.');
      return;
    }
    if (!startMonth) {
      setError('Indica el mes de inicio en el roster.');
      return;
    }

    setSaving(true);
    try {
      await onSavePlayer(
        {
          fullName: fullName.trim(),
          positionOrNumber: positionOrNumber.trim() || undefined,
          phone: phone.trim() || undefined,
          active,
          startMonth,
        },
        editingPlayer?.id
      );
      resetPlayerForm();
    } catch (err) {
      console.error('Error guardando jugador:', err);
      setError('No se pudo guardar el jugador.');
    } finally {
      setSaving(false);
    }
  };

  const handleFeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number(feeInput);
    if (!parsed || parsed <= 0) {
      setError('Ingresa una cuota mensual válida mayor a 0.');
      return;
    }
    setSaving(true);
    try {
      await onUpdateMonthlyFee(parsed);
    } catch (err) {
      console.error('Error actualizando cuota:', err);
      setError('No se pudo actualizar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  const sortedPlayers = players
    .slice()
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="titans-card flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
          <div className="flex items-center gap-4">
            <h3 className="text-base font-extrabold">Roster y Configuración</h3>
            <div className="inline-flex rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-0.5 text-xs font-semibold dark:border-[#262626] dark:bg-[#171717]">
              <button
                type="button"
                onClick={() => setTab('roster')}
                className={`rounded-md px-2.5 py-1 ${
                  tab === 'roster'
                    ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#0A0A0A] dark:text-white'
                    : 'text-[#737373] dark:text-[#A3A3A3]'
                }`}
              >
                Roster ({players.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('settings')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                  tab === 'settings'
                    ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#0A0A0A] dark:text-white'
                    : 'text-[#737373] dark:text-[#A3A3A3]'
                }`}
              >
                <Settings className="h-3 w-3" />
                Cuota
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F5F5F5] dark:text-[#A3A3A3] dark:hover:bg-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          {tab === 'roster' ? (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handlePlayerSubmit(e)}
                className="titans-surface space-y-3 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#C81E2B]">
                    {editingPlayer ? 'Editar jugador' : 'Nuevo jugador en el roster'}
                  </p>
                  {editingPlayer && (
                    <button
                      type="button"
                      onClick={resetPlayerForm}
                      className="text-xs font-semibold text-[#737373] hover:text-[#0A0A0A] dark:text-[#A3A3A3] dark:hover:text-white"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nombre completo *"
                    className="titans-input"
                  />
                  <input
                    type="text"
                    value={positionOrNumber}
                    onChange={(e) => setPositionOrNumber(e.target.value)}
                    placeholder="Posición / Número (opcional)"
                    className="titans-input"
                  />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Teléfono (opcional)"
                    className="titans-input"
                  />
                  <div>
                    <input
                      type="month"
                      value={startMonth}
                      onChange={(e) => setStartMonth(e.target.value)}
                      title="Mes de ingreso al roster"
                      className="titans-input"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      className="h-4 w-4 accent-[#C81E2B]"
                    />
                    <span>Jugador activo (cuenta para meta mensual)</span>
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E2B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A81824] disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    <span>{editingPlayer ? 'Actualizar' : 'Agregar jugador'}</span>
                  </button>
                </div>

                {error && (
                  <p className="text-xs font-medium text-[#C81E2B]">{error}</p>
                )}
              </form>

              <div className="divide-y divide-[#E5E5E5] rounded-xl border border-[#E5E5E5] dark:divide-[#262626] dark:border-[#262626]">
                {sortedPlayers.length === 0 ? (
                  <p className="p-6 text-center text-sm text-[#737373] dark:text-[#A3A3A3]">
                    No hay jugadores registrados todavía.
                  </p>
                ) : (
                  sortedPlayers.map((player) => (
                    <div
                      key={player.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{player.fullName}</span>
                          {!player.active && (
                            <span className="rounded bg-[#E5E5E5] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#737373] dark:bg-[#262626] dark:text-[#A3A3A3]">
                              Inactivo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                          Desde {formatMonthLabel(player.startMonth, true)}
                          {player.positionOrNumber ? ` · ${player.positionOrNumber}` : ''}
                          {player.phone ? ` · ${player.phone}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditPlayer(player)}
                          title="Editar jugador"
                          className="rounded-lg border border-[#E5E5E5] p-1.5 text-[#737373] hover:text-[#0A0A0A] dark:border-[#262626] dark:text-[#A3A3A3] dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onTogglePlayerActive(player)}
                          title={player.active ? 'Desactivar jugador' : 'Activar jugador'}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                            player.active
                              ? 'border-[#E5E5E5] text-[#737373] hover:border-[#C81E2B] hover:text-[#C81E2B] dark:border-[#262626] dark:text-[#A3A3A3]'
                              : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {player.active ? (
                            <>
                              <UserX className="h-3.5 w-3.5" />
                              <span>Desactivar</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Activar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleFeeSubmit(e)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A3A3A3]">
                  Cuota mensual fija por jugador activo (RD$)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={feeInput}
                  onChange={(e) => setFeeInput(e.target.value)}
                  className="titans-input max-w-xs"
                />
                <p className="mt-2 text-xs text-[#737373] dark:text-[#A3A3A3]">
                  Este valor se guarda en <code>settings/treasury</code> y se usa para
                  calcular la meta esperada mensual y el saldo pendiente de cada jugador.
                </p>
              </div>

              {error && (
                <p className="text-xs font-medium text-[#C81E2B]">{error}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C81E2B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A81824] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Guardar cuota mensual</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
