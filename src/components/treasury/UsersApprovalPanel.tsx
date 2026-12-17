import React, { useState } from 'react';
import { Check, Shield, X } from 'lucide-react';
import type { AppUser, UserStatus } from '../../types';
import { MASTER_ADMIN_EMAIL } from '../../utils/treasury';

interface UsersApprovalPanelProps {
  users: AppUser[];
  onUpdateStatus: (uid: string, status: UserStatus) => Promise<void>;
}

export const UsersApprovalPanel: React.FC<UsersApprovalPanelProps> = ({
  users,
  onUpdateStatus,
}) => {
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const otherUsers = users.filter(
    (u) => u.email.toLowerCase() !== MASTER_ADMIN_EMAIL
  );
  const pendingCount = otherUsers.filter((u) => u.status === 'pending').length;

  const handleAction = async (uid: string, status: UserStatus) => {
    setUpdatingUid(uid);
    try {
      await onUpdateStatus(uid, status);
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="titans-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#C81E2B]" />
          <h3 className="text-sm font-bold">Control de Acceso (Cuentas Google)</h3>
        </div>
        {pendingCount > 0 && (
          <span className="rounded-full bg-[#C81E2B] px-2.5 py-0.5 text-xs font-bold text-white">
            {pendingCount} pendiente{pendingCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {otherUsers.length === 0 ? (
        <div className="px-5 py-6 text-center text-xs text-[#737373] dark:text-[#A3A3A3]">
          Aún no hay otros usuarios registrados solicitando acceso.
        </div>
      ) : (
        <div className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
          {otherUsers.map((u) => {
            const statusBadge =
              u.status === 'approved'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : u.status === 'pending'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-[#C81E2B]/30 bg-[#C81E2B]/10 text-[#C81E2B]';

            return (
              <div
                key={u.uid}
                className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  {u.photoURL ? (
                    <img
                      src={u.photoURL}
                      alt={u.displayName}
                      className="h-8 w-8 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F5] text-xs font-bold dark:bg-[#171717]">
                      {u.email.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold">{u.displayName || u.email}</p>
                    <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                      {u.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadge}`}
                  >
                    {u.status === 'approved'
                      ? 'Aprobado (Solo lectura)'
                      : u.status === 'pending'
                        ? 'Pendiente'
                        : 'Rechazado'}
                  </span>

                  {u.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={updatingUid === u.uid}
                      onClick={() => void handleAction(u.uid, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Aprobar</span>
                    </button>
                  )}

                  {u.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={updatingUid === u.uid}
                      onClick={() => void handleAction(u.uid, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-xs font-semibold text-[#C81E2B] hover:border-[#C81E2B] dark:border-[#262626]"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Rechazar</span>
                    </button>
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
