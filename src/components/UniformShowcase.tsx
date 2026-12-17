import React, { useState } from 'react';
import { ArrowRight, Check, Flag, Hash, Layers, Shirt } from 'lucide-react';
import { TEAM_DATA } from '../config/teamData';

type UniformCategory = 'masculino' | 'femenino';
type UniformAngle = 'frontal' | '34' | 'espalda';

const UNIFORM_IMAGES: Record<UniformCategory, Record<UniformAngle, string>> = {
  masculino: {
    frontal: '/uniforme-m-frente.png',
    '34': '/uniforme-m-34.png',
    espalda: '/uniforme-m-espalda.png',
  },
  femenino: {
    frontal: '/uniforme-f-frente.png',
    '34': '/uniforme-f-34.png',
    espalda: '/uniforme-f-espalda.png',
  },
};

const CATEGORY_OPTIONS: { id: UniformCategory; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'femenino', label: 'Femenino' },
];

const ANGLE_OPTIONS: { id: UniformAngle; label: string }[] = [
  { id: 'frontal', label: 'Frontal' },
  { id: '34', label: '3/4' },
  { id: 'espalda', label: 'Espalda' },
];

const SPEC_ICONS = [Shirt, Flag, Hash, Layers];

export const UniformShowcase: React.FC = () => {
  const [category, setCategory] = useState<UniformCategory>('masculino');
  const [angle, setAngle] = useState<UniformAngle>('frontal');

  const activeSrc = UNIFORM_IMAGES[category][angle];

  return (
    <section
      id="uniforme"
      className="border-b border-[#262626] bg-[#0A0A0A] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* Columna izquierda: Visor interactivo sin caja/sin marco (Opción A) */}
          <div className="flex flex-col items-center">
            <div className="relative flex w-full max-w-[440px] items-center justify-center">
              {/* Halo radial sutil detrás del maniquí */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 inset-y-8 rounded-full bg-white/[0.05] blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-16 bottom-16 top-16 rounded-full bg-[#C81E2B]/[0.05] blur-3xl"
              />

              {/* Sombra elíptica suave bajo los spikes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 h-6 w-52 rounded-full bg-black/90 blur-md"
              />

              {/* Stack de imágenes para transición suave sin parpadeo */}
              <div className="relative aspect-[4/5] max-h-[540px] w-full">
                {(Object.keys(UNIFORM_IMAGES) as UniformCategory[]).map((cat) =>
                  (Object.keys(UNIFORM_IMAGES[cat]) as UniformAngle[]).map((ang) => {
                    const src = UNIFORM_IMAGES[cat][ang];
                    const isActive = src === activeSrc;
                    return (
                      <img
                        key={src}
                        src={src}
                        alt={`Uniforme Oficial Titans — ${cat} vista ${ang}`}
                        className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-300 ${
                          isActive
                            ? 'opacity-100'
                            : 'pointer-events-none opacity-0'
                        }`}
                      />
                    );
                  })
                )}
              </div>
            </div>

            {/* Selectores minimalistas tipo píldora */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {/* Selector 1: Categoría */}
              <div
                role="group"
                aria-label="Categoría de uniforme"
                className="inline-flex items-center rounded-full border border-[#262626] bg-[#141414] p-1"
              >
                {CATEGORY_OPTIONS.map((opt) => {
                  const selected = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategory(opt.id)}
                      aria-pressed={selected}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-white text-[#0A0A0A]'
                          : 'text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Selector 2: Ángulo */}
              <div
                role="group"
                aria-label="Ángulo de vista"
                className="inline-flex items-center rounded-full border border-[#262626] bg-[#141414] p-1"
              >
                {ANGLE_OPTIONS.map((opt) => {
                  const selected = angle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAngle(opt.id)}
                      aria-pressed={selected}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[#C81E2B] text-white'
                          : 'text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Columna derecha: Especificaciones del equipamiento */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C81E2B]">
              IDENTIDAD EN CAMPO
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Uniforme Oficial Titans
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#D4D4D4]">
              {TEAM_DATA.uniformDescription}
            </p>

            <div className="mt-8 space-y-4">
              {TEAM_DATA.uniformSpecs.map((spec, idx) => {
                const Icon = SPEC_ICONS[idx] ?? Check;
                return (
                  <div
                    key={spec.title}
                    className="flex items-start gap-3.5 rounded-xl border border-[#262626] bg-[#121212] p-4 transition-colors hover:border-[#3A3A3A]"
                  >
                    <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#1A1A1A] text-[#C81E2B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {spec.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3] sm:text-sm">
                        {spec.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#patrocinios"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262626] bg-[#141414] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#C81E2B] hover:text-[#C81E2B]"
              >
                <span>Ver espacios de marca en el uniforme</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
