import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { CartItem, MenuItem, StoreConfig } from '../types/store';
import { formatBRL, getDisplayPrice } from '../utils/storeUtils';
import { ItemVisual } from './ItemVisual';

interface BagContentProps {
  config: StoreConfig;
  cart: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onQuickAdd: (item: MenuItem) => void;
  onCheckout: () => void;
}

export const BagContent: React.FC<BagContentProps> = ({
  config,
  cart,
  onUpdateQty,
  onRemoveItem,
  onQuickAdd,
  onCheckout,
}) => {
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  // Suggest up to 3 items from categories not currently in the bag
  const cartItemIds = new Set(cart.map((c) => c.itemId));
  const allItems = config.categories.flatMap((c) => c.items);
  const suggestions = allItems
    .filter((it) => !it.soldOut && !cartItemIds.has(it.id))
    .slice(0, 3);

  if (cart.length === 0) {
    return (
      <div className="py-10 text-center">
        <ShoppingBag className="mx-auto h-11 w-11 stroke-[1.4] text-neutral-300" aria-hidden="true" />
        <p className="mt-2.5 text-sm font-medium text-neutral-600">Sua sacola está vazia</p>
        <p className="mt-1 text-xs text-neutral-400">
          Escolha itens do cardápio para montar seu pedido.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="divide-y divide-neutral-100">
        {cart.map((item) => (
          <div key={item.cartKey} className="py-3 first:pt-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-neutral-900">
                  {item.quantity}x {item.name}
                  {item.sizeName ? ` (${item.sizeName})` : ''}
                </p>
                {item.selectedAddons.map((ad, idx) => (
                  <p key={idx} className="text-xs text-neutral-500">
                    {ad.groupName}: {ad.optionName}
                    {ad.price > 0 ? ` (+${formatBRL(ad.price)})` : ''}
                  </p>
                ))}
                {item.observation && (
                  <p className="mt-0.5 text-xs italic text-neutral-500">Obs.: {item.observation}</p>
                )}
              </div>
              <span className="shrink-0 text-sm font-semibold text-neutral-900 tabular-nums">
                {formatBRL(item.unitPrice * item.quantity)}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.cartKey, -1)}
                  aria-label="Diminuir quantidade"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-700 hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[20px] text-center text-xs font-semibold tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.cartKey, 1)}
                  aria-label="Aumentar quantidade"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-700 hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onRemoveItem(item.cartKey)}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Tirar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cross-sell "Peça também" */}
      {suggestions.length > 0 && (
        <div className="border-t border-neutral-100 pt-3">
          <p className="text-xs font-semibold tracking-wide text-neutral-500">Peça também</p>
          <div className="mt-2 space-y-2">
            {suggestions.map((sug) => {
              const p = getDisplayPrice(sug);
              return (
                <div
                  key={sug.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-neutral-100 bg-neutral-50/70 p-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <ItemVisual
                      image={sug.image}
                      motif={sug.motif}
                      alt={sug.name}
                      className="h-9 w-9 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-neutral-800">{sug.name}</p>
                      <p className="text-xs text-neutral-500 tabular-nums">{p.label}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(sug)}
                    className="shrink-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-semibold text-[var(--brand)] hover:border-[var(--brand)]"
                  >
                    + Pedir
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtotal & Checkout CTA */}
      <div className="border-t border-neutral-200 pt-3">
        <div className="flex items-center justify-between text-base font-bold text-neutral-900">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatBRL(subtotal)}</span>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          className="mt-3 w-full rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.99]"
        >
          Continuar pedido
        </button>
      </div>
    </div>
  );
};

export const BagSidebar: React.FC<BagContentProps> = (props) => {
  return (
    <aside aria-label="Informações e sacola" className="hidden space-y-4 md:sticky md:top-20 md:block">
      <div className="rounded-2xl border border-neutral-200 bg-white p-4">
        <p className="text-sm leading-relaxed text-neutral-600">{props.config.description}</p>
      </div>

      <div className="max-h-[calc(100vh-220px)] overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-4">
        <h3 className="mb-3 font-display text-base font-bold text-neutral-900">Sua sacola</h3>
        <BagContent {...props} />
      </div>
    </aside>
  );
};
