import React, { useState } from 'react';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import type { MonthSummary } from '../../types';
import {
  buildPendingWhatsAppMessage,
  buildWhatsAppShareUrl,
} from '../../utils/whatsapp';

interface WhatsAppShareModalProps {
  open: boolean;
  monthSummary: MonthSummary;
  onClose: () => void;
}

export const WhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  open,
  monthSummary,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://titans-flag-football.web.app';
  const message = buildPendingWhatsAppMessage(monthSummary, origin);
  const waUrl = buildWhatsAppShareUrl(message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('No se pudo copiar al portapapeles:', err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="titans-card w-full max-w-lg overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-[#C81E2B]" />
            <h3 className="text-base font-extrabold">
              Compartir pendientes por WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F5F5F5] dark:text-[#A3A3A3] dark:hover:bg-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
            Vista previa del mensaje listo para enviar al grupo del equipo:
          </p>

          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E5E5E5] bg-[#F5F5F5] p-4 font-sans text-xs leading-relaxed text-[#0A0A0A] dark:border-[#262626] dark:bg-[#111111] dark:text-[#D4D4D4]">
            {message}
          </pre>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] px-4 py-2.5 text-xs font-semibold transition-colors hover:border-[#0A0A0A] dark:border-[#262626] dark:hover:border-white"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>¡Mensaje copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copiar mensaje</span>
                </>
              )}
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C81E2B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#A81824]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Abrir WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
