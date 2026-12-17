import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Menu, X } from 'lucide-react';
import { TEAM_DATA } from '../config/teamData';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#diferencial', label: 'Diferencial' },
  { href: '#uniforme', label: 'Uniforme' },
  { href: '#patrocinios', label: 'Patrocinios' },
  { href: '#contacto', label: 'Contacto' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#262626] bg-[#0A0A0A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#inicio"
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <BrandLogo variant="compact" />
          <span className="text-sm font-extrabold tracking-wider text-white sm:text-base">
            {TEAM_DATA.brandName}
          </span>
        </a>

        {/* Navegación Desktop */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#A3A3A3] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/tesoreria"
            className="inline-flex items-center gap-2 rounded-lg border border-[#262626] bg-[#171717] px-4 py-2 text-xs font-semibold tracking-wide text-white transition-colors hover:border-[#C81E2B] hover:bg-[#C81E2B]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Acceso Equipo</span>
          </Link>
        </div>

        {/* Controles Móvil */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262626] text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable Móvil */}
      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#0A0A0A] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-[#D4D4D4] hover:bg-[#171717]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/tesoreria"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#C81E2B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A81824]"
            >
              <Lock className="h-4 w-4" />
              <span>Acceso Equipo</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
