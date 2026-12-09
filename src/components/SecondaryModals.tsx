import React, { useState } from 'react';
import {
  Clock,
  CreditCard,
  ExternalLink,
  Heart,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  ReceiptText,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { CartItem, MenuCategory, MenuItem, OrderRecord, OrderStatus, StoreConfig } from '../types/store';
import {
  formatBRL,
  formatCompactSchedule,
  formatDisplayPhone,
  formatGroupedHours,
  formatPhoneLink,
} from '../utils/storeUtils';
import { BagContent } from './BagSidebar';

/* ---------- Info Modal ---------- */
export const InfoModal: React.FC<{ config: StoreConfig; onClose: () => void }> = ({
  config,
  onClose,
}) => {
  const hoursList = formatGroupedHours(config.hours);
  const waHref = `https://wa.me/${formatPhoneLink(config.whatsapp)}`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.address)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Informações da loja"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h3 className="font-display text-lg font-bold text-neutral-900">Informações</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          <div>
            <p className="font-semibold text-neutral-900">{config.name}</p>
            <p className="mt-1 text-neutral-600">{config.description}</p>
          </div>

          <div className="space-y-3 border-t border-neutral-100 pt-4">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-neutral-900">{config.address}</p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                >
                  Ver no mapa <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {config.whatsapp && (
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="font-medium text-neutral-900 hover:underline">
                  {formatDisplayPhone(config.whatsapp)}
                </a>
              </div>
            )}

            {config.instagram && (
              <div className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a
                  href={`https://instagram.com/${config.instagram.replace(/^@/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-neutral-900 hover:underline"
                >
                  @{config.instagram.replace(/^@/, '')}
                </a>
              </div>
            )}
          </div>

          <div className="border-t border-neutral-100 pt-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-neutral-900">
              <Clock className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              Horário de funcionamento
            </div>
            <div className="divide-y divide-neutral-100">
              {hoursList.map((row) => (
                <div
                  key={row.label}
                  className={`flex justify-between py-2 text-xs ${
                    row.includesToday ? 'font-bold text-neutral-900' : 'text-neutral-600'
                  }`}
                >
                  <span>
                    {row.label}
                    {row.includesToday ? ' (Hoje)' : ''}
                  </span>
                  <span className="tabular-nums">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-neutral-100 pt-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-neutral-900">
              <CreditCard className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              Formas de pagamento
            </div>
            <p className="text-xs text-neutral-600">
              {[
                config.payments.pix && 'Pix',
                config.payments.card && 'Cartão',
                config.payments.cash && 'Dinheiro',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Categories Modal ---------- */
export const CategoriesModal: React.FC<{
  categories: MenuCategory[];
  onSelectCategory: (categoryId: string) => void;
  onClose: () => void;
}> = ({ categories, onSelectCategory, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Categorias do cardápio"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h3 className="font-display text-lg font-bold text-neutral-900">Categorias</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="divide-y divide-neutral-100 overflow-y-auto px-5 py-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="flex w-full items-center justify-between py-3.5 text-left transition-colors hover:text-[var(--brand)]"
            >
              <div>
                <p className="text-sm font-semibold text-neutral-900">{cat.name}</p>
                {cat.description && <p className="text-xs text-neutral-500">{cat.description}</p>}
              </div>
              <span className="text-xs font-medium text-neutral-500 tabular-nums">
                {cat.items.length} {cat.items.length === 1 ? 'item' : 'itens'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------- Orders History Modal ---------- */
const STATUS_LABELS: Record<OrderStatus, string> = {
  novo: 'Recebido',
  preparo: 'Em preparo',
  pronto: 'Pronto',
  entregue: 'Entregue',
};

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  novo: 'preparo',
  preparo: 'pronto',
  pronto: 'entregue',
  entregue: null,
};

export const OrdersModal: React.FC<{
  orders: OrderRecord[];
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onRepeatOrder: (items: CartItem[]) => void;
  onClose: () => void;
}> = ({ orders, onAdvanceStatus, onRepeatOrder, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Meus pedidos"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h3 className="font-display text-lg font-bold text-neutral-900">Meus pedidos</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {orders.length === 0 ? (
            <div className="py-10 text-center">
              <ReceiptText className="mx-auto h-10 w-10 text-neutral-300" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-medium text-neutral-700">
                Você ainda não fez pedidos neste aparelho
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Seus pedidos confirmados aparecerão aqui para acompanhamento.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const steps: OrderStatus[] = ['novo', 'preparo', 'pronto', 'entregue'];
              const currentIndex = steps.indexOf(order.status);
              const next = NEXT_STATUS[order.status];

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-4 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-neutral-900">
                      Pedido #{order.number}
                    </span>
                    <span className="text-xs font-semibold text-[var(--brand)]">
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  {/* Step progress bar */}
                  <div className="mt-2.5 grid grid-cols-4 gap-1">
                    {steps.map((s, idx) => (
                      <div
                        key={s}
                        className={`h-1.5 rounded-full ${
                          idx <= currentIndex ? 'bg-emerald-600' : 'bg-neutral-200'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-2 text-xs text-neutral-500">{order.scheduleLabel}</p>

                  <div className="mt-2.5 space-y-1 border-t border-neutral-100 pt-2 text-xs text-neutral-700">
                    {order.items.map((it) => (
                      <div key={it.cartKey} className="flex justify-between">
                        <span>
                          {it.quantity}x {it.name}
                        </span>
                        <span className="tabular-nums">{formatBRL(it.unitPrice * it.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-neutral-100 pt-2">
                    <span className="font-bold text-neutral-900 tabular-nums">
                      Total: {formatBRL(order.total)}
                    </span>
                    <div className="flex items-center gap-2">
                      {next && (
                        <button
                          type="button"
                          onClick={() => onAdvanceStatus(order.id, next)}
                          className="rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                        >
                          Avançar etapa
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRepeatOrder(order.items)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand)]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Pedir de novo
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------- Mobile Bag Sheet ---------- */
export const BagSheetModal: React.FC<{
  config: StoreConfig;
  cart: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onQuickAdd: (item: MenuItem) => void;
  onCheckout: () => void;
  onClose: () => void;
}> = (props) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] md:hidden"
      onClick={props.onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sua sacola"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <h3 className="font-display text-lg font-bold text-neutral-900">Sua sacola</h3>
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <BagContent {...props} />
        </div>
      </div>
    </div>
  );
};

/* ---------- Store Footer ---------- */
export const StoreFooter: React.FC<{ config: StoreConfig; onOpenTemplateEditor: () => void }> = ({
  config,
  onOpenTemplateEditor,
}) => {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const waHref = `https://wa.me/${formatPhoneLink(config.whatsapp)}`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.address)}`;
  const compactHours = formatCompactSchedule(config.hours);
  const paymentMethods = [
    config.payments.pix && 'Pix',
    config.payments.cash && 'Dinheiro',
    config.payments.card && 'Cartão',
  ].filter(Boolean) as string[];

  return (
    <footer className="mt-10 pb-28 md:pb-12">
      <div className="mx-auto max-w-[680px] px-4 md:px-6">
        {/* Store Info Card */}
        <div className="rounded-3xl border border-neutral-200 bg-white px-5 py-6 shadow-xs sm:px-7">
          {/* Centered Logo & Title */}
          <div className="flex flex-col items-center text-center">
            <div className="h-[72px] w-[72px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
              {config.logoImage ? (
                <img
                  src={config.logoImage}
                  alt={`Logo de ${config.name}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[var(--brand)] font-display text-2xl font-extrabold text-white">
                  {config.logoText || config.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-neutral-900">{config.name}</h3>
          </div>

          {/* Info Rows */}
          <div className="mt-5 space-y-3 text-sm text-neutral-700">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              <span>{config.address}</span>
            </div>

            {config.whatsapp && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-neutral-700" aria-hidden="true" />
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:underline tabular-nums">
                  {formatDisplayPhone(config.whatsapp)}
                </a>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
              <div className="flex-1 space-y-1">
                {compactHours.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4">
                    <span className="font-bold text-neutral-900">{row.label}</span>
                    <span className="text-neutral-700 tabular-nums">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {config.pickup.enabled && (
              <div className="flex items-center gap-3">
                <Store className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
                <span>Retirada no local</span>
              </div>
            )}

            {paymentMethods.length > 0 && (
              <div className="flex items-center gap-3">
                <CreditCard className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-1.5">
                  {paymentMethods.map((method) => (
                    <span
                      key={method}
                      className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-semibold text-neutral-900"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {config.whatsapp && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-600"
              >
                WhatsApp
              </a>
            )}
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-neutral-900 transition-colors hover:bg-neutral-50"
            >
              Como chegar
            </a>
            {config.instagram && (
              <a
                href={`https://instagram.com/${config.instagram.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-neutral-900 transition-colors hover:bg-neutral-50"
              >
                Instagram
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-bold text-neutral-900 transition-colors hover:bg-neutral-50"
            >
              Privacidade
            </button>
          </div>
        </div>

        {/* Creator Attribution */}
        <div className="mt-5 flex flex-col items-center text-center">
          <p className="inline-flex items-center gap-1.5 text-sm text-neutral-600">
            <span>Feito por</span>
            <strong className="font-bold text-neutral-800">BiositesAi</strong>
            <span>com</span>
            <Heart className="h-4 w-4 fill-red-600 text-red-600" aria-label="amor" />
          </p>

          <div className="mt-3 flex items-center justify-center gap-2.5">
            <a
              href="https://wa.me/5567993174612"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp BiositesAi"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs transition-transform hover:scale-105 hover:bg-emerald-600"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>

          <a
            href="https://wa.me/5567993174612"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 text-xs font-medium text-neutral-600 tabular-nums hover:underline"
          >
            67993174612
          </a>

          <button
            type="button"
            onClick={onOpenTemplateEditor}
            className="mt-3 text-xs font-semibold text-[var(--brand)] hover:underline"
          >
            Clonar ou editar este modelo
          </button>
        </div>
      </div>

      {/* Privacy Modal */}
      {showPrivacy && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
          onClick={() => setShowPrivacy(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Privacidade"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h3 className="font-display text-lg font-bold text-neutral-900">Privacidade</h3>
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                aria-label="Fechar"
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 overflow-y-auto p-5 text-sm leading-relaxed text-neutral-600">
              <p>
                Este cardápio digital pertence a <strong className="text-neutral-900">{config.name}</strong> ({config.address}).
              </p>
              <p>
                Os itens da sua sacola, o histórico de pedidos e as personalizações de modelo ficam guardados apenas no armazenamento local deste aparelho.
              </p>
              <p>
                Ao confirmar um pedido, os dados preenchidos são usados exclusivamente para preparar sua encomenda e enviar o resumo pelo WhatsApp da loja.
              </p>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
