import React from 'react';
import {
  ArrowDown,
  Award,
  Check,
  CheckCircle2,
  Compass,
  Crown,
  Dumbbell,
  Eye,
  Flame,
  Globe,
  Handshake,
  Instagram,
  MapPin,
  Megaphone,
  MessageCircle,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { TEAM_DATA } from '../config/teamData';
import { BrandLogo } from '../components/BrandLogo';
import { DominicanFlag } from '../components/DominicanFlag';
import { Navbar } from '../components/Navbar';
import { UniformShowcase } from '../components/UniformShowcase';

const PILLAR_ICONS = [Flame, Shield, Crown];
const DIFFERENTIAL_ICONS = [Dumbbell, Compass, Users, Award, Handshake, Globe];
const BENEFIT_ICONS = [Eye, Megaphone, Trophy, Sparkles, Users, Handshake];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />

      <main>
        {/* 1. HERO SECTION */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-[#262626] py-16 sm:py-24"
        >
          {/* Sutil resplandor atmosférico */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-[#C81E2B]/10 blur-3xl"
          />

          <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
            <BrandLogo variant="hero" className="mb-7" />

            <span className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#262626] bg-[#141414] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#D4D4D4]">
              <DominicanFlag />
              <span>{TEAM_DATA.location}</span>
            </span>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
              {TEAM_DATA.brandName}
            </h1>

            <p className="mt-4 text-sm font-bold uppercase tracking-[0.25em] text-[#C81E2B] sm:text-base">
              {TEAM_DATA.pillarsLine}
            </p>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D4D4D4] sm:text-lg">
              {TEAM_DATA.heroDescription}
            </p>

            {/* Highlights del proyecto (inspiración deportiva limpia) */}
            <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
              {TEAM_DATA.heroHighlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-center gap-2.5 rounded-lg border border-[#262626] bg-[#121212]/90 px-3.5 py-2.5 text-xs font-medium text-[#D4D4D4] sm:text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C81E2B]" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#nosotros"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#262626] bg-[#141414] px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:border-white"
              >
                <span>Conocer más</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
              <a
                href="#patrocinios"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C81E2B]/60 bg-[#C81E2B]/10 px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#C81E2B]"
              >
                <span>Patrocinar al equipo</span>
              </a>
            </div>
          </div>
        </section>

        {/* 2. QUIÉNES SOMOS + CATEGORÍAS + PILARES + MISIÓN / VISIÓN */}
        <section
          id="nosotros"
          className="border-b border-[#262626] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
                Identidad y Proyecto
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Quiénes Somos
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#D4D4D4]">
                {TEAM_DATA.story}
              </p>
            </div>

            {/* Categorías del equipo (Mixto activo + Masculina y Femenina en formación) */}
            <div className="mt-12">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3]">
                  Categorías del Programa
                </h3>
                <span className="text-xs text-[#737373]">
                  Crecimiento progresivo en Santo Domingo
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {TEAM_DATA.categories.map((cat) => {
                  const isActive = cat.status === 'Activo';
                  return (
                    <div
                      key={cat.name}
                      className="group relative overflow-hidden rounded-xl border border-[#262626] bg-[#121212] p-6 transition-colors hover:border-[#404040]"
                    >
                      <Users
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white opacity-[0.03] transition-opacity group-hover:opacity-[0.07]"
                      />
                      <div className="relative flex items-center justify-between gap-2">
                        <h4 className="text-base font-extrabold tracking-tight text-white">
                          {cat.name}
                        </h4>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                            isActive
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                              : 'border-[#C81E2B]/40 bg-[#C81E2B]/10 text-[#C81E2B]'
                          }`}
                        >
                          {cat.status}
                        </span>
                      </div>
                      <p className="relative mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                        {cat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Pilares */}
            <div className="mt-14">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3]">
                Nuestros 3 Pilares
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
                {TEAM_DATA.pillars.map((pillar, index) => {
                  const Icon = PILLAR_ICONS[index] ?? Shield;
                  return (
                    <div
                      key={pillar.title}
                      className="group relative overflow-hidden rounded-xl border border-[#262626] bg-[#141414] p-6 transition-colors hover:border-[#C81E2B]/50"
                    >
                      <Icon
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 text-[#C81E2B] opacity-[0.05] transition-opacity group-hover:opacity-[0.1]"
                      />
                      <div className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#262626] bg-[#1B1B1B] text-[#C81E2B]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h4 className="relative mt-4 text-lg font-bold">
                        {pillar.title}
                      </h4>
                      <p className="relative mt-2 text-sm leading-relaxed text-[#D4D4D4]">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Misión y Visión en dos columnas */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="group relative overflow-hidden rounded-xl border border-[#262626] border-l-2 border-l-[#C81E2B] bg-[#141414] p-6 sm:p-8">
                <Target
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 text-white opacity-[0.03]"
                />
                <div className="relative flex items-center gap-2.5">
                  <Target className="h-5 w-5 text-[#C81E2B]" />
                  <h3 className="text-lg font-bold">Misión</h3>
                </div>
                <p className="relative mt-3 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  {TEAM_DATA.mission}
                </p>
              </div>

              <div className="group relative overflow-hidden rounded-xl border border-[#262626] border-l-2 border-l-[#C81E2B] bg-[#141414] p-6 sm:p-8">
                <Compass
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 text-white opacity-[0.03]"
                />
                <div className="relative flex items-center gap-2.5">
                  <Compass className="h-5 w-5 text-[#C81E2B]" />
                  <h3 className="text-lg font-bold">Visión</h3>
                </div>
                <p className="relative mt-3 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  {TEAM_DATA.vision}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. LO QUE NOS DIFERENCIA (01 AL 06 — DISEÑO EDITORIAL CON ÍCONOS DE FONDO) */}
        <section
          id="diferencial"
          className="border-b border-[#262626] bg-[#0F0F0F] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
                  Estándar Titans
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Lo que nos diferencia
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#A3A3A3] sm:text-right">
                Seis principios que definen cómo entrenamos, competimos y construimos comunidad dentro y fuera del campo.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM_DATA.differentials.map((item, index) => {
                const Icon = DIFFERENTIAL_ICONS[index] ?? Shield;
                return (
                  <article
                    key={item.number}
                    className="group relative overflow-hidden rounded-xl border border-[#262626] bg-[#141414] p-6 transition-all duration-200 hover:border-[#C81E2B]/60 hover:bg-[#171717]"
                  >
                    {/* Ícono marca de agua en el fondo */}
                    <Icon
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 text-white opacity-[0.035] transition-all duration-300 group-hover:scale-105 group-hover:text-[#C81E2B] group-hover:opacity-[0.09]"
                    />

                    <div className="relative flex items-center justify-between">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#262626] bg-[#1C1C1C] text-[#C81E2B]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold tracking-widest text-[#737373] transition-colors group-hover:text-[#C81E2B]">
                        {item.number}
                      </span>
                    </div>

                    <h3 className="relative mt-5 text-lg font-bold leading-snug text-white">
                      {item.title}
                    </h3>
                    <p className="relative mt-2.5 text-sm leading-relaxed text-[#A3A3A3]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. UNIFORME OFICIAL TITANS */}
        <UniformShowcase />

        {/* 5. PATROCINADORES (BENEFICIOS Y TABLA COMPARATIVA) */}
        <section
          id="patrocinios"
          className="border-b border-[#262626] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
                Alianzas Estratégicas
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Patrocina a Titans Flag Football
              </h2>
              <p className="mt-3 text-base text-[#D4D4D4]">
                Acompaña el crecimiento de una franquicia deportiva estructurada desde el día uno en República Dominicana.
              </p>
            </div>

            {/* 6 tarjetas de beneficios con ícono de fondo */}
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM_DATA.sponsorshipBenefits.map((benefit, index) => {
                const Icon = BENEFIT_ICONS[index] ?? TrendingUp;
                return (
                  <div
                    key={benefit.id}
                    className="group relative overflow-hidden rounded-xl border border-[#262626] bg-[#141414] p-6 transition-colors hover:border-[#C81E2B]/50"
                  >
                    <Icon
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-4 -right-4 h-24 w-24 text-white opacity-[0.03] transition-opacity group-hover:text-[#C81E2B] group-hover:opacity-[0.08]"
                    />
                    <div className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#262626] bg-[#1B1B1B] text-[#C81E2B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="relative mt-4 text-base font-bold text-white">
                      {benefit.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-[#A3A3A3]">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Tabla comparativa Titán / Oro / Plata (sin montos en RD$) */}
            <div className="mt-14">
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight">
                    Niveles de Patrocinio
                  </h3>
                  <p className="mt-1 text-sm text-[#A3A3A3]">
                    Comparativa oficial de beneficios por categoría.
                  </p>
                </div>
              </div>

              <div className="titans-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#262626] bg-[#171717]">
                        <th className="px-5 py-4 font-bold text-white">
                          Beneficio / Alcance
                        </th>
                        <th className="px-5 py-4 font-extrabold uppercase tracking-wider text-[#C81E2B]">
                          Titán
                        </th>
                        <th className="px-5 py-4 font-bold uppercase tracking-wider text-white">
                          Oro
                        </th>
                        <th className="px-5 py-4 font-bold uppercase tracking-wider text-[#A3A3A3]">
                          Plata
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#262626]">
                      {TEAM_DATA.sponsorshipTiers.map((row) => (
                        <tr
                          key={row.feature}
                          className="transition-colors hover:bg-[#171717]/60"
                        >
                          <td className="px-5 py-3.5 font-semibold text-white">
                            {row.feature}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-[#D4D4D4]">
                            <span className="inline-flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#C81E2B]" />
                              {row.titan}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-[#D4D4D4]">
                            {row.oro}
                          </td>
                          <td className="px-5 py-3.5 text-[#A3A3A3]">
                            {row.plata}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#262626] bg-[#141414] p-5 sm:flex-row sm:items-center">
                <p className="text-sm leading-relaxed text-[#D4D4D4]">
                  <strong className="text-white">Nota:</strong>{' '}
                  {TEAM_DATA.sponsorshipNote}
                </p>
                <a
                  href={TEAM_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C81E2B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A81824]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Solicitar dossier / contacto</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CONTACTO */}
        <section id="contacto" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
                Contacto Oficial
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Conecta con Titans Flag Football
              </h2>
              <p className="mt-3 text-sm text-[#D4D4D4] sm:text-base">
                Para pruebas deportivas, alianzas comerciales o información general del proyecto.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#262626] bg-[#141414] p-5">
                <UserCheck className="h-5 w-5 text-[#C81E2B]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                  Responsable del proyecto
                </p>
                <p className="mt-1 font-bold">{TEAM_DATA.director}</p>
              </div>

              <a
                href={TEAM_DATA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-[#262626] bg-[#141414] p-5 transition-colors hover:border-[#C81E2B]"
              >
                <MessageCircle className="h-5 w-5 text-[#C81E2B]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                  Teléfono / WhatsApp
                </p>
                <p className="mt-1 font-bold">{TEAM_DATA.whatsappDisplay}</p>
              </a>

              <a
                href={TEAM_DATA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-[#262626] bg-[#141414] p-5 transition-colors hover:border-[#C81E2B]"
              >
                <Instagram className="h-5 w-5 text-[#C81E2B]" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                  Instagram oficial
                </p>
                <p className="mt-1 font-bold">{TEAM_DATA.instagramHandle}</p>
              </a>

              <div className="rounded-xl border border-[#262626] bg-[#141414] p-5">
                <div className="flex items-center justify-between">
                  <MapPin className="h-5 w-5 text-[#C81E2B]" />
                  <DominicanFlag className="h-4 w-6" />
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                  Ubicación
                </p>
                <p className="mt-1 font-bold">{TEAM_DATA.location}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#262626] bg-[#0A0A0A] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <BrandLogo variant="compact" />
            <div>
              <p className="text-sm font-extrabold tracking-wider">
                {TEAM_DATA.brandName}
              </p>
              <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#A3A3A3] sm:justify-start">
                <span>{TEAM_DATA.pillarsLine}</span>
                <span>·</span>
                <DominicanFlag className="h-3 w-4" />
                <span>{TEAM_DATA.location}</span>
              </p>
            </div>
          </div>
          <p className="text-xs text-[#A3A3A3]">
            © {new Date().getFullYear()} {TEAM_DATA.brandName}. Dirección: {TEAM_DATA.director}.
          </p>
        </div>
      </footer>
    </div>
  );
};
