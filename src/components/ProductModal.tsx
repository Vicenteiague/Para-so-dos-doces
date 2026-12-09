import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { CartItem, MenuItem } from '../types/store';
import { formatBRL } from '../utils/storeUtils';
import { ItemVisual } from './ItemVisual';

interface ProductModalProps {
  item: MenuItem;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ item, onClose, onAddToCart }) => {
  const hasSizes = (item.sizes?.length ?? 0) > 0;
  const [selectedSizeIndex, setSelectedSizeIndex] = useState<number>(0);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    (item.addons || []).forEach((group) => {
      if (group.min === 1 && group.options.length > 0) {
        initial[group.id] = [group.options[0].name];
      } else {
        initial[group.id] = [];
      }
    });
    return initial;
  });
  const [observation, setObservation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const basePrice = hasSizes ? item.sizes![selectedSizeIndex]?.price ?? item.price : item.price;

  const addonsTotal = (item.addons || []).reduce((sum, group) => {
    const chosen = selectedAddons[group.id] || [];
    return (
      sum +
      chosen.reduce((gSum, optName) => {
        const opt = group.options.find((o) => o.name === optName);
        return gSum + (opt?.price || 0);
      }, 0)
    );
  }, 0);

  const unitPrice = basePrice + addonsTotal;
  const total = unitPrice * quantity;

  const toggleAddon = (groupId: string, optionName: string, max: number) => {
    setErrorMsg('');
    setSelectedAddons((prev) => {
      const current = prev[groupId] || [];
      if (max === 1) {
        return { ...prev, [groupId]: [optionName] };
      }
      if (current.includes(optionName)) {
        return { ...prev, [groupId]: current.filter((n) => n !== optionName) };
      }
      if (current.length >= max) {
        return { ...prev, [groupId]: [...current.slice(1), optionName] };
      }
      return { ...prev, [groupId]: [...current, optionName] };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const group of item.addons || []) {
      const chosen = selectedAddons[group.id] || [];
      if (chosen.length < group.min) {
        setErrorMsg(`Escolha pelo menos ${group.min} opção em "${group.name}".`);
        return;
      }
    }

    const chosenList = (item.addons || []).flatMap((group) =>
      (selectedAddons[group.id] || []).map((optName) => {
        const opt = group.options.find((o) => o.name === optName);
        return {
          groupName: group.name,
          optionName: optName,
          price: opt?.price || 0,
        };
      }),
    );

    const sizeName = hasSizes ? item.sizes![selectedSizeIndex].name : undefined;
    const cartKey = JSON.stringify({
      id: item.id,
      sizeName,
      chosenList,
      obs: observation.trim(),
    });

    onAddToCart({
      cartKey,
      itemId: item.id,
      name: item.name,
      sizeName,
      selectedAddons: chosenList,
      observation: observation.trim(),
      unitPrice,
      quantity,
      image: item.image,
      motif: item.motif,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
      >
        {/* Top image header */}
        <div className="relative h-52 w-full shrink-0 bg-neutral-100">
          <ItemVisual image={item.image} motif={item.motif} alt={item.name} className="h-full w-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-neutral-800 shadow-sm hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable details */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            {item.badge && (
              <p className="mb-1 text-xs font-semibold text-[var(--brand)]">{item.badge}</p>
            )}
            <h3 className="font-display text-xl font-bold text-neutral-900">{item.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.description}</p>
          </div>

          {/* Sizes */}
          {hasSizes && (
            <div className="space-y-2 border-t border-neutral-100 pt-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-neutral-900">Tamanho / Quantidade</h4>
                <span className="text-xs font-medium text-neutral-500">Obrigatório</span>
              </div>
              <div className="space-y-2">
                {item.sizes!.map((sz, idx) => (
                  <label
                    key={sz.name}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      selectedSizeIndex === idx
                        ? 'border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-neutral-900'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="item-size"
                        checked={selectedSizeIndex === idx}
                        onChange={() => setSelectedSizeIndex(idx)}
                        className="accent-[var(--brand)]"
                      />
                      {sz.name}
                    </span>
                    <span className="tabular-nums">{formatBRL(sz.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Addon Groups */}
          {(item.addons || []).map((group) => {
            const chosen = selectedAddons[group.id] || [];
            return (
              <div key={group.id} className="space-y-2 border-t border-neutral-100 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-display text-sm font-bold text-neutral-900">{group.name}</h4>
                    {group.helper && <p className="text-xs text-neutral-500">{group.helper}</p>}
                  </div>
                  <span className="text-xs font-medium text-neutral-500">
                    {group.min > 0 ? 'Obrigatório' : 'Opcional'}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.options.map((opt) => {
                    const isSelected = chosen.includes(opt.name);
                    return (
                      <label
                        key={opt.name}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                          isSelected
                            ? 'border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-neutral-900'
                            : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type={group.max === 1 ? 'radio' : 'checkbox'}
                            name={`addon-${group.id}`}
                            checked={isSelected}
                            onChange={() => toggleAddon(group.id, opt.name, group.max)}
                            className="accent-[var(--brand)]"
                          />
                          {opt.name}
                        </span>
                        {opt.price > 0 && (
                          <span className="text-xs font-semibold text-neutral-600 tabular-nums">
                            +{formatBRL(opt.price)}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Observation */}
          <div className="border-t border-neutral-100 pt-4">
            <label htmlFor="item-obs" className="block text-sm font-semibold text-neutral-900">
              Alguma observação?
            </label>
            <textarea
              id="item-obs"
              rows={2}
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Ex.: mandar colherzinha, sem canela, embalagem para presente..."
              className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[var(--brand)] focus:bg-white focus:outline-none"
            />
          </div>

          {errorMsg && <p className="text-sm font-medium text-red-600">{errorMsg}</p>}
        </div>

        {/* Bottom action bar */}
        <div className="flex items-center gap-3 border-t border-neutral-200 bg-white px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="flex h-11 items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 px-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 hover:bg-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[24px] text-center text-sm font-bold text-neutral-900 tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              aria-label="Aumentar quantidade"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 hover:bg-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="submit"
            className="flex h-11 flex-1 items-center justify-between rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-95"
          >
            <span>Adicionar</span>
            <span className="tabular-nums">{formatBRL(total)}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
