import React, { useState } from 'react';
import { Info, MapPin, SlidersHorizontal } from 'lucide-react';
import { StoreConfig } from '../types/store';
import { getStoreOpenStatus } from '../utils/storeUtils';

interface StoreHeaderProps {
  config: StoreConfig;
  onOpenInfo: () => void;
  onOpenTemplateEditor: () => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  config,
  onOpenInfo,
  onOpenTemplateEditor,
}) => {
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const status = getStoreOpenStatus(config.hours);

  return (
    <section id="topo" className="mx-auto max-w-[1180px] md:px-6 md:pt-5">
      {/* Cover Banner */}
      <div className="relative h-40 w-full overflow-hidden bg-[var(--brand)] md:h-[260px] md:rounded-2xl md:border md:border-neutral-200/70">
        {config.coverImage && !coverFailed ? (
          <img
            src={config.coverImage}
            alt={`Capa de ${config.name}`}
            referrerPolicy="no-referrer"
            onError={() => setCoverFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--brand)] to-neutral-900 text-white/80">
            <span className="font-display text-2xl font-bold">{config.name}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent"
        />

        {/* Mobile quick button to open template customizer */}
        <button
          type="button"
          onClick={onOpenTemplateEditor}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm backdrop-blur-sm md:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
          Editar modelo
        </button>
      </div>

      {/* Store Identity Card */}
      <div className="relative -mt-6 rounded-t-3xl bg-white px-4 pt-14 pb-5 text-center shadow-[0_1px_0_0_#e5e7eb] md:mt-0 md:rounded-none md:bg-transparent md:px-0 md:pt-5 md:pb-2 md:pl-[164px] md:text-left md:shadow-none">
        {/* Overlapping Logo */}
        <div className="absolute -top-12 left-1/2 h-24 w-24 -translate-x-1/2 overflow-hidden rounded-full border-4 border-white bg-white shadow-md md:-top-14 md:left-0 md:h-36 md:w-36 md:translate-x-0 md:rounded-2xl">
          {config.logoImage && !logoFailed ? (
            <img
              src={config.logoImage}
              alt={`Logo de ${config.name}`}
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--brand)] text-white">
              <span className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                {config.logoText || config.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-900 [text-wrap:balance] md:text-[30px]">
          {config.name}
        </h1>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-neutral-600 md:justify-start">
          <span
            className={`font-semibold ${
              status.isOpen ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {status.label}
          </span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span className="text-neutral-500">{status.detail}</span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-neutral-600">
            <MapPin className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
            {config.address}
          </span>
        </div>

        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-neutral-600 md:mx-0 md:hidden">
          {config.description}
        </p>

        <div className="mt-3 md:hidden">
          <button
            type="button"
            onClick={onOpenInfo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            <Info className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
            Mais informações
          </button>
        </div>
      </div>
    </section>
  );
};
