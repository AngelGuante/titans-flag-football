import React, { useState } from 'react';
import { Database, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import {
  DEFAULT_MONTHLY_FEE,
  INITIAL_BALANCE_AMOUNT,
  INITIAL_BALANCE_DATE,
} from '../../utils/treasury';

interface InitTreasuryBannerProps {
  onInitialize: () => Promise<void>;
}

export const InitTreasuryBanner: React.FC<InitTreasuryBannerProps> = ({
  onInitialize,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onInitialize();
    } catch (err: unknown) {
      console.error('Error inicializando datos base de tesorería:', err);
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'permission-denied') {
        setError(
          'Permiso denegado en Firestore. Publica las reglas de firestore.rules en Firebase Console (Firestore Database → Reglas) o ejecuta "firebase deploy --only firestore:rules".'
        );
      } else {
        setError(
          'No se pudieron guardar los datos iniciales en Firestore. Verifica tu conexión e intenta nuevamente.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="titans-card space-y-3 p-5">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C81E2B]/10 text-[#C81E2B]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold">
              Inicialización única de Tesorería
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">
              Aún no se han creado los registros base en Firestore. Este botón
              creará la configuración inicial (cuota mensual{' '}
              <strong className="text-white">
                {formatCurrency(DEFAULT_MONTHLY_FEE)}
              </strong>
              ) y el movimiento de saldo inicial por{' '}
              <strong className="text-white">
                {formatCurrency(INITIAL_BALANCE_AMOUNT)}
              </strong>{' '}
              con fecha{' '}
              <strong className="text-white">{INITIAL_BALANCE_DATE}</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleClick()}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C81E2B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A81824] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Inicializar datos base</span>
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-[#C81E2B]/40 bg-[#C81E2B]/10 px-3 py-2 text-xs font-medium text-[#C81E2B]">
          {error}
        </p>
      )}
    </div>
  );
};
