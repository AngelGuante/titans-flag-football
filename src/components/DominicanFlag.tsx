import React from 'react';

interface DominicanFlagProps {
  className?: string;
}

export const DominicanFlag: React.FC<DominicanFlagProps> = ({
  className = 'h-3.5 w-5',
}) => {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-label="Bandera de República Dominicana"
      className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
    >
      {/* Fondo blanco (cruz central) */}
      <rect width="30" height="20" fill="#FFFFFF" />
      {/* Cuadrante superior izquierdo (Azul ultramar) */}
      <rect x="0" y="0" width="12.5" height="8" fill="#002D62" />
      {/* Cuadrante superior derecho (Rojo bermellón) */}
      <rect x="17.5" y="0" width="12.5" height="8" fill="#CE1126" />
      {/* Cuadrante inferior izquierdo (Rojo bermellón) */}
      <rect x="0" y="12" width="12.5" height="8" fill="#CE1126" />
      {/* Cuadrante inferior derecho (Azul ultramar) */}
      <rect x="17.5" y="12" width="12.5" height="8" fill="#002D62" />
      {/* Detalle simplificado del escudo en el centro */}
      <circle cx="15" cy="10" r="2.1" fill="#002D62" />
      <circle cx="15" cy="10" r="1.3" fill="#CE1126" />
      <rect x="14.3" y="9.1" width="1.4" height="1.8" fill="#FFFFFF" />
      <path
        d="M12.6 10.6c.6 1.2 1.5 1.8 2.4 1.8s1.8-.6 2.4-1.8"
        fill="none"
        stroke="#007A3D"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
};
