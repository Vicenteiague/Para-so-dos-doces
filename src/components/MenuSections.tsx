import React, { useState } from 'react';
import { Minus, Play, Plus, SearchX, X } from 'lucide-react';
import { CartItem, MenuCategory, MenuItem, ShowcaseReel, StoreConfig } from '../types/store';
import { formatBRL, getDisplayPrice, isSimpleProduct } from '../utils/storeUtils';
import { ItemVisual } from './ItemVisual';

interface MenuSectionsProps {
  config: StoreConfig;
  searchQuery: string;
  onClearSearch: () => void;
  cart: CartItem[];
  onSelectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onQuickDecrement: (itemId: string) => void;
}

export const MenuSections: React.FC<MenuSectionsProps> = ({
  config,
  searchQuery,
  onClearSearch,
  cart,
  onSelectItem,
  onQuickAdd,
  onQuickDecrement,
}) => {
  const [activeReel, setActiveReel] = useState<ShowcaseReel | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Quantity per itemId in cart
  const qtyByItem = cart.reduce<Record<string, number>>((acc, c) => {
    acc[c.itemId] = (acc[c.itemId] || 0) + c.quantity;
    return acc;
  }, {});

  // Featured items
  const allItems = config.categories.flatMap((c) => c.items);
  const featuredItems = allItems.filter((item) => item.featured && !item.soldOut);

  // Filtered categories
  const filteredCategories: MenuCategory[] = config.categories
    .map((cat) => {
      if (!normalizedQuery) return cat;
      const matchesCat = cat.name.toLowerCase().includes(normalizedQuery);
      const items = matchesCat
        ? cat.items
        : cat.items.filter(
            (it) =>
              it.name.toLowerCase().includes(normalizedQuery) ||
              it.description.toLowerCase().includes(normalizedQuery),
          );
      return { ...cat, items };
    })
    .filter((cat) => cat.items.length > 0);

  const handleOpenLinkedItem = (itemId?: string) => {
    setActiveReel(null);
    if (!itemId) return;
    const found = allItems.find((i) => i.id === itemId);
    if (found) onSelectItem(found);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Vertical Video / Story Showcase ("Nosso cardápio") */}
      {!normalizedQuery && config.reelsEnabled && config.reels.length > 0 && (
        <section aria-label={config.reelsTitle} className="pt-2">
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-900">
            {config.reelsTitle}
          </h2>
          <div className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
            {config.reels.map((reel) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => setActiveReel(reel)}
                className="group relative aspect-[9/16] w-[42%] max-w-[190px] shrink-0 snap-start overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-900 text-left focus-visible:outline-2"
              >
                <ItemVisual
                  image={reel.image}
                  motif={reel.motif}
                  alt={reel.title}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/15"
                />
                <span className="absolute top-2.5 right-2.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white tabular-nums backdrop-blur-xs">
                  {reel.duration}
                </span>
                <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/90 bg-black/50 text-white transition-transform duration-150 group-hover:scale-105">
                  <Play className="ml-0.5 h-5 w-5 fill-white" aria-hidden="true" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="line-clamp-2 font-display text-xs font-semibold leading-snug">
                    {reel.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured Highlights ("Destaques da casa") */}
      {!normalizedQuery && featuredItems.length > 0 && (
        <section aria-label={config.highlightsTitle}>
          <h2 className="font-display text-xl font-bold tracking-tight text-neutral-900">
            {config.highlightsTitle}
          </h2>
          <div className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
            {featuredItems.map((item) => {
              const price = getDisplayPrice(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="group flex w-[68%] max-w-[248px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md md:w-[calc((100%-24px)/3)] md:max-w-none"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                    <ItemVisual
                      image={item.image}
                      motif={item.motif}
                      alt={item.name}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <h3 className="line-clamp-1 font-display text-sm font-semibold text-neutral-900">
                      {item.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                      {item.description}
                    </p>
                    <div className="mt-auto pt-2.5 text-sm font-bold text-neutral-900 tabular-nums">
                      {price.hasFrom ? `A partir de ${price.label}` : price.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Category Menu Lists */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-12 text-center">
          <SearchX className="mx-auto h-10 w-10 text-neutral-300" aria-hidden="true" />
          <h3 className="mt-3 font-display text-base font-semibold text-neutral-900">
            Nenhum produto encontrado
          </h3>
          <p className="mt-1 text-sm text-neutral-500">
            Não encontramos resultados para &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-4 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
          >
            Limpar busca
          </button>
        </div>
      ) : (
        filteredCategories.map((cat) => (
          <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-28">
            <div className="mb-3">
              <h2 className="font-display text-xl font-bold tracking-tight text-neutral-900">
                {cat.name}
              </h2>
              {cat.description && (
                <p className="mt-0.5 text-sm text-neutral-500">{cat.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {cat.items.map((item) => {
                const price = getDisplayPrice(item);
                const qty = qtyByItem[item.id] || 0;
                const simple = isSimpleProduct(item);

                return (
                  <div
                    key={item.id}
                    onClick={() => !item.soldOut && onSelectItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !item.soldOut) {
                        e.preventDefault();
                        onSelectItem(item);
                      }
                    }}
                    className={`group relative flex cursor-pointer items-stretch justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-3.5 text-left transition-all duration-150 hover:border-neutral-300 hover:shadow-sm ${
                      item.soldOut ? 'cursor-not-allowed opacity-60' : ''
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        {(item.badge || item.soldOut) && (
                          <div className="mb-1 flex items-center gap-2 text-xs font-semibold">
                            {item.soldOut ? (
                              <span className="text-red-700">Esgotado</span>
                            ) : (
                              <span className="text-[var(--brand)]">{item.badge}</span>
                            )}
                          </div>
                        )}
                        <h3 className="font-display text-[15px] font-semibold leading-snug text-neutral-900">
                          {item.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-neutral-500">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-baseline gap-1.5 font-display text-[15px] font-bold text-neutral-900 tabular-nums">
                        {price.hasFrom && (
                          <span className="text-xs font-medium text-neutral-500">A partir de</span>
                        )}
                        <span>{price.label}</span>
                      </div>
                    </div>

                    <div className="relative h-[108px] w-[108px] shrink-0">
                      <ItemVisual
                        image={item.image}
                        motif={item.motif}
                        alt={item.name}
                        className="h-full w-full rounded-xl"
                      />

                      {!item.soldOut && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-1.5 bottom-1.5 flex items-center"
                        >
                          {qty > 0 && simple ? (
                            <div className="flex h-8 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-1 shadow-sm">
                              <button
                                type="button"
                                onClick={() => onQuickDecrement(item.id)}
                                aria-label={`Tirar uma unidade de ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--brand)] hover:bg-neutral-100"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[18px] text-center text-xs font-bold text-neutral-900 tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onQuickAdd(item)}
                                aria-label={`Adicionar mais uma unidade de ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--brand)] hover:bg-neutral-100"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onQuickAdd(item)}
                              aria-label={`Adicionar ${item.name} à sacola`}
                              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-[var(--brand)] shadow-sm transition-transform hover:scale-105 active:scale-95"
                            >
                              <Plus className="h-4 w-4 stroke-[2.5]" />
                              {qty > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-bold text-white tabular-nums">
                                  {qty}
                                </span>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}

      {/* Reel Spotlight Modal */}
      {activeReel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setActiveReel(null)}
        >
          <div
            className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-neutral-950 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveReel(null)}
              aria-label="Fechar apresentação"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-[9/14] w-full overflow-hidden">
              <ItemVisual
                image={activeReel.image}
                motif={activeReel.motif}
                alt={activeReel.title}
                className="h-full w-full"
              />
            </div>

            <div className="space-y-3 bg-neutral-950 p-5">
              <div className="text-xs font-medium text-neutral-400">
                {config.name} · {activeReel.duration}
              </div>
              <h3 className="font-display text-lg font-bold leading-snug">{activeReel.title}</h3>
              <p className="text-sm text-neutral-300">{activeReel.subtitle}</p>
              {activeReel.linkedItemId && (
                <button
                  type="button"
                  onClick={() => handleOpenLinkedItem(activeReel.linkedItemId)}
                  className="w-full rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                >
                  Pedir este item ·{' '}
                  {formatBRL(
                    getDisplayPrice(
                      allItems.find((i) => i.id === activeReel.linkedItemId) || allItems[0],
                    ).basePrice,
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
