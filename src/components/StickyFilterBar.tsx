import React from 'react';
import { ChevronDown, Info, Search, X } from 'lucide-react';
import { MenuCategory } from '../types/store';

interface StickyFilterBarProps {
  categories: MenuCategory[];
  activeCategoryLabel: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCategories: () => void;
  onOpenInfo: () => void;
}

export const StickyFilterBar: React.FC<StickyFilterBarProps> = ({
  categories,
  activeCategoryLabel,
  searchQuery,
  onSearchChange,
  onOpenCategories,
  onOpenInfo,
}) => {
  return (
    <div className="sticky top-0 z-20 -mx-4 bg-[#f4f5f7]/95 px-4 py-3 backdrop-blur-sm md:top-16 md:mx-0 md:px-0 md:pt-4 md:pb-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenCategories}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 text-sm font-semibold text-neutral-800 transition-colors hover:border-neutral-300 md:flex-none md:min-w-[215px]"
        >
          <span className="truncate">{activeCategoryLabel || 'Lista de categorias'}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenInfo}
          className="hidden h-11 shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-sm font-semibold text-neutral-800 whitespace-nowrap transition-colors hover:border-neutral-300 md:inline-flex"
        >
          <Info className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
          Mais informações
        </button>

        <label className="relative flex h-11 min-w-[200px] flex-1 items-center rounded-xl border border-neutral-200 bg-white px-3 focus-within:border-[var(--brand)] md:ml-auto md:max-w-[300px]">
          <Search className="mr-2 h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Busque por um produto"
            aria-label="Buscar no cardápio"
            className="w-full bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
              className="ml-1 rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
      </div>

      {/* Quick horizontal category anchor pills on desktop */}
      {categories.length > 0 && !searchQuery && (
        <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="shrink-0 rounded-lg border border-neutral-200/90 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 whitespace-nowrap transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              {cat.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
