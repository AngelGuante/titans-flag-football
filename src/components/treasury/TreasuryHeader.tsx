import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldCheck, Eye } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { TEAM_DATA } from '../../config/teamData';

export const TreasuryHeader: React.FC = () => {
  const { profile, firebaseUser, isAdmin, logout } = useAuth();

  const displayName =
    profile?.displayName || firebaseUser?.displayName || firebaseUser?.email || 'Miembro';
  const photoURL = profile?.photoURL || firebaseUser?.photoURL || '';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white/95 backdrop-blur-md dark:border-[#262626] dark:bg-[#0A0A0A]/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-xs font-medium text-[#737373] transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-[#262626] dark:text-[#A3A3A3] dark:hover:border-white dark:hover:text-white"
            title="Volver al sitio público"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Inicio</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <BrandLogo variant="compact" />
            <div>
              <p className="text-xs font-extrabold tracking-wider sm:text-sm">
                {TEAM_DATA.shortName} · TESORERÍA
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#737373] dark:text-[#A3A3A3]">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#C81E2B]">
                    <ShieldCheck className="h-3 w-3" />
                    Administrador
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    Solo lectura
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-lg border border-[#262626] bg-[#141414] px-2.5 py-1 md:flex">
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                className="h-6 w-6 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C81E2B] text-[11px] font-bold text-white">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="max-w-[140px] truncate text-xs font-medium">
              {displayName}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#C81E2B] hover:text-[#C81E2B] dark:border-[#262626] dark:text-white dark:hover:border-[#C81E2B] dark:hover:text-[#C81E2B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
};
