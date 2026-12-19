import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, MessageCircle, X } from 'lucide-react';
import type { MonthSummary } from '../../types';
import {
  buildPendingWhatsAppMessage,
  buildWhatsAppShareUrl,
} from '../../utils/whatsapp';
import { generateTreasuryCardPng } from '../../utils/treasuryCardImage';

interface WhatsAppShareModalProps {
  open: boolean;
  globalBalance: number;
  monthSummary: MonthSummary;
  onClose: () => void;
}

export const WhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  open,
  globalBalance,
  monthSummary,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [imageCopied, setImageCopied] = useState(false);
  const [imageCopyNote, setImageCopyNote] = useState<string | null>(null);
  const [cardDataUrl, setCardDataUrl] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    setImageCopied(false);
    setImageCopyNote(null);

    void generateTreasuryCardPng({ globalBalance, monthSummary }).then((url) => {
      if (active) setCardDataUrl(url);
    });

    return () => {
      active = false;
    };
  }, [open, globalBalance, monthSummary]);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://titans-flag-football.web.app';
  const message = buildPendingWhatsAppMessage(monthSummary, origin, globalBalance);
  const waUrl = buildWhatsAppShareUrl(message);

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('No se pudo copiar al portapapeles:', err);
    }
  };

  const handleCopyImage = async () => {
    if (!cardDataUrl) return;
    setImageCopyNote(null);
    try {
      const res = await fetch(cardDataUrl);
      const blob = await res.blob();
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        setImageCopied(true);
        setTimeout(() => setImageCopied(false), 2500);
      } else {
        setImageCopyNote('Tu navegador no permite copiar imágenes; usa Descargar PNG.');
      }
    } catch (err) {
      console.error('Error copiando imagen al portapapeles:', err);
      setImageCopyNote('No se pudo copiar la imagen; usa Descargar PNG.');
    }
  };

  const handleDownloadImage = () => {
    if (!cardDataUrl) return;
    const link = document.createElement('a');
    link.href = cardDataUrl;
    link.download = `titans-caja-${monthSummary.monthKey}.png`;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="titans-card max-h-[92vh] w-full max-w-2xl overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#262626] px-5 py-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-[#C81E2B]" />
            <h3 className="text-base font-extrabold">
              Compartir resumen y pendientes por WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Imagen PNG generada con el total de caja */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4D4D4]">
                <ImageIcon className="h-3.5 w-3.5 text-[#C81E2B]" />
                <span>Imagen resumen de caja (para quienes no tienen acceso):</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyImage()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-white"
                >
                  {imageCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>¡Imagen copiada!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copiar imagen</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#C81E2B]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar PNG</span>
                </button>
              </div>
            </div>

            {cardDataUrl && (
              <img
                src={cardDataUrl}
                alt="Resumen actual de caja Titans Flag Football"
                className="w-full rounded-xl border border-[#262626] object-cover"
              />
            )}

            {imageCopyNote && (
              <p className="text-xs text-amber-400">{imageCopyNote}</p>
            )}
          </div>

          {/* Mensaje de texto para WhatsApp */}
          <div className="space-y-2">
            <p className="text-xs text-[#A3A3A3]">
              Mensaje de texto listo para enviar al grupo del equipo:
            </p>

            <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#262626] bg-[#111111] p-4 font-sans text-xs leading-relaxed text-[#D4D4D4]">
              {message}
            </pre>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => void handleCopyText()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#262626] px-4 py-2.5 text-xs font-semibold transition-colors hover:border-white"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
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
