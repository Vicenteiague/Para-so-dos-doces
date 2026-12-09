import React from 'react';
import { Home, List, ReceiptText, ShoppingBag, SlidersHorizontal, Info } from 'lucide-react';

interface TopNavProps {
  storeName: string;
  activeSection: 'inicio' | 'categorias' | 'pedidos' | 'info';
  onNavigate: (tab: 'inicio' | 'categorias' | 'pedidos' | 'info') => void;
  onOpenTemplateEditor: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  storeName,
  activeSection,
  onNavigate,
  onOpenTemplateEditor,
}) => {
  return (
    <header className="sticky top-0 z-30 hidden border-b border-neutral-200/80 bg-white/95 backdrop-blur-sm md:block">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="max-w-[260px] shrink-0 truncate font-display text-base font-bold tracking-tight text-neutral-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {storeName}
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Navegação principal" className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === 'inicio'
                ? 'border-[var(--brand)] text-[var(--brand)]'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Início
          </button>

          <button
            type="button"
            onClick={() => onNavigate('categorias')}
            className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === 'categorias'
                ? 'border-[var(--brand)] text-[var(--brand)]'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            Categorias
          </button>

          <button
            type="button"
            onClick={() => onNavigate('pedidos')}
            className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === 'pedidos'
                ? 'border-[var(--brand)] text-[var(--brand)]'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            Meus pedidos
          </button>

          <button
            type="button"
            onClick={() => onNavigate('info')}
            className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeSection === 'info'
                ? 'border-[var(--brand)] text-[var(--brand)]'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            Informações
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenTemplateEditor}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-transform duration-150 hover:opacity-95 active:scale-[0.98]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Editar modelo
          </button>
        </div>
      </div>
    </header>
  );
};

interface MobileBottomBarProps {
  bagCount: number;
  bagSubtotalFormatted: string;
  activeTab: 'inicio' | 'categorias' | 'pedidos' | 'sacola';
  onTab: (tab: 'inicio' | 'categorias' | 'pedidos' | 'sacola') => void;
  onOpenBag: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  bagCount,
  bagSubtotalFormatted,
  activeTab,
  onTab,
  onOpenBag,
}) => {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 md:hidden">
      {bagCount > 0 && (
        <div className="border-t border-neutral-200 bg-white px-4 py-2">
          <button
            type="button"
            onClick={onOpenBag}
            className="flex w-full items-center justify-between rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity active:opacity-90"
          >
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-black/20 px-1.5 text-xs font-bold tabular-nums">
              {bagCount}
            </span>
            <span>Ver sacola</span>
            <span className="tabular-nums">{bagSubtotalFormatted}</span>
          </button>
        </div>
      )}

      <nav
        aria-label="Atalhos"
        className="grid grid-cols-4 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom,0px)]"
      >
        <button
          type="button"
          onClick={() => onTab('inicio')}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'inicio' ? 'text-[var(--brand)]' : 'text-neutral-500'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Início</span>
        </button>

        <button
          type="button"
          onClick={() => onTab('categorias')}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'categorias' ? 'text-[var(--brand)]' : 'text-neutral-500'
          }`}
        >
          <List className="h-5 w-5" aria-hidden="true" />
          <span>Categorias</span>
        </button>

        <button
          type="button"
          onClick={() => onTab('pedidos')}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'pedidos' ? 'text-[var(--brand)]' : 'text-neutral-500'
          }`}
        >
          <ReceiptText className="h-5 w-5" aria-hidden="true" />
          <span>Pedidos</span>
        </button>

        <button
          type="button"
          onClick={() => onTab('sacola')}
          className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeTab === 'sacola' ? 'text-[var(--brand)]' : 'text-neutral-500'
          }`}
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span>Sacola</span>
          {bagCount > 0 && (
            <span className="absolute top-1.5 right-[26%] inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-bold text-white tabular-nums">
              {bagCount}
            </span>
          )}
        </button>
      </nav>
    </div>
  );
};
