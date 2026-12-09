import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, MessageCircle, Store, Truck, X } from 'lucide-react';
import { CartItem, OrderRecord, StoreConfig } from '../types/store';
import {
  buildWhatsAppOrderMessage,
  formatBRL,
  formatPhoneLink,
  getDayNameShort,
  getScheduleSlots,
} from '../utils/storeUtils';

interface CheckoutModalProps {
  config: StoreConfig;
  cart: CartItem[];
  onClose: () => void;
  onOrderCreated: (order: OrderRecord) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  config,
  cart,
  onClose,
  onOrderCreated,
}) => {
  const defaultFulfillment = config.pickup.enabled ? 'retirada' : 'entrega';
  const [fulfillment, setFulfillment] = useState<'retirada' | 'entrega'>(defaultFulfillment);
  const [whenMode, setWhenMode] = useState<'agora' | 'agendar'>('agora');
  const [dayOffset, setDayOffset] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'cartao' | 'dinheiro'>(
    config.payments.pix ? 'pix' : config.payments.card ? 'cartao' : 'dinheiro',
  );
  const [changeFor, setChangeFor] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const deliveryFee =
    fulfillment === 'entrega'
      ? config.delivery.freeAbove > 0 && subtotal >= config.delivery.freeAbove
        ? 0
        : config.delivery.fee
      : 0;

  const activeCoupon = config.coupons.find(
    (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase(),
  );
  const discount = activeCoupon
    ? activeCoupon.type === 'percent'
      ? (subtotal * activeCoupon.value) / 100
      : activeCoupon.value
    : 0;

  const total = Math.max(0, subtotal + deliveryFee - discount);

  const dayOptions = useMemo(() => {
    const out: { offset: number; label: string }[] = [];
    const now = new Date();
    for (let i = 0; i < Math.min(7, config.scheduling.daysAhead || 7); i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      const slots = getScheduleSlots(config, i, now);
      if (slots.length > 0) {
        out.push({
          offset: i,
          label: i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : `${getDayNameShort(d.getDay())} ${d.getDate()}/${d.getMonth() + 1}`,
        });
      }
    }
    return out;
  }, [config]);

  const timeSlots = useMemo(() => getScheduleSlots(config, dayOffset), [config, dayOffset]);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCouponCode('');
      setCouponFeedback('');
      return;
    }
    const found = config.coupons.find((c) => c.code.toUpperCase() === code);
    if (!found) {
      setAppliedCouponCode('');
      setCouponFeedback('Cupom não encontrado.');
      return;
    }
    if (found.minOrder && subtotal < found.minOrder) {
      setAppliedCouponCode('');
      setCouponFeedback(`Pedido mínimo de ${formatBRL(found.minOrder)} para este cupom.`);
      return;
    }
    setAppliedCouponCode(found.code);
    setCouponFeedback(`Cupom ${found.code} aplicado (${found.label}).`);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Informe o seu nome.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (fulfillment === 'entrega' && !address.trim()) {
      setErrorMsg('Informe o endereço completo para entrega.');
      return;
    }
    if (whenMode === 'agendar' && !selectedSlot) {
      setErrorMsg('Escolha um horário para o agendamento.');
      return;
    }

    const dayLabel = dayOptions.find((d) => d.offset === dayOffset)?.label || 'Hoje';
    const scheduleLabel =
      whenMode === 'agora'
        ? fulfillment === 'retirada'
          ? `Hoje · Retirada em ${config.pickup.estimate}`
          : `Hoje · Entrega em ${config.delivery.estimate}`
        : `Agendado: ${dayLabel} às ${selectedSlot}`;

    const order: OrderRecord = {
      id: `${Date.now()}`,
      number: String(Math.floor(1000 + Math.random() * 9000)),
      createdAt: new Date().toISOString(),
      status: 'novo',
      fulfillment,
      scheduleLabel,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: fulfillment === 'entrega' ? address.trim() : undefined,
      paymentMethod,
      changeFor: paymentMethod === 'dinheiro' && changeFor.trim() ? changeFor.trim() : undefined,
      couponCode: activeCoupon?.code,
      discount,
      deliveryFee,
      subtotal,
      total,
      items: cart,
    };

    setConfirmedOrder(order);
    onOrderCreated(order);
  };

  if (confirmedOrder) {
    const waText = encodeURIComponent(buildWhatsAppOrderMessage(confirmedOrder, config.name));
    const waUrl = `https://wa.me/${formatPhoneLink(config.whatsapp)}?text=${waText}`;

    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pedido confirmado"
          className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl"
        >
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
            <h3 className="mt-3 font-display text-xl font-bold text-neutral-900">
              Pedido #{confirmedOrder.number} registrado
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              {confirmedOrder.scheduleLabel}
            </p>
          </div>

          <div className="mt-5 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
            {confirmedOrder.items.map((item) => (
              <div key={item.cartKey} className="flex justify-between gap-2">
                <span className="text-neutral-700">
                  {item.quantity}x {item.name}
                  {item.sizeName ? ` (${item.sizeName})` : ''}
                </span>
                <span className="font-semibold text-neutral-900 tabular-nums">
                  {formatBRL(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-neutral-900">
              <span>Total</span>
              <span className="tabular-nums">{formatBRL(confirmedOrder.total)}</span>
            </div>
          </div>

          {confirmedOrder.paymentMethod === 'pix' && config.payments.pixKey && (
            <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-3.5 text-sm">
              <p className="font-semibold text-neutral-900">Chave Pix para pagamento</p>
              <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2 font-mono text-xs text-neutral-800">
                <span className="truncate">{config.payments.pixKey}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(config.payments.pixKey || '');
                    setCopiedPix(true);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold text-[var(--brand)]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedPix ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 space-y-2.5">
            {config.whatsapp && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Enviar resumo no WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
            >
              Voltar ao cardápio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleConfirm}
        role="dialog"
        aria-modal="true"
        aria-label="Finalizar pedido"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Voltar"
              className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-bold text-neutral-900">Finalizar pedido</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Fulfillment choice */}
          <div>
            <p className="mb-2 text-xs font-semibold text-neutral-500">Como deseja receber?</p>
            <div className="grid grid-cols-2 gap-2.5">
              {config.pickup.enabled && (
                <button
                  type="button"
                  onClick={() => setFulfillment('retirada')}
                  className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition-colors ${
                    fulfillment === 'retirada'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-800'
                  }`}
                >
                  <Store className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-bold">Retirada</div>
                    <div className="text-xs text-neutral-500">{config.pickup.estimate}</div>
                  </div>
                </button>
              )}

              {config.delivery.enabled && (
                <button
                  type="button"
                  onClick={() => setFulfillment('entrega')}
                  className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition-colors ${
                    fulfillment === 'entrega'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-800'
                  }`}
                >
                  <Truck className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-bold">Entrega</div>
                    <div className="text-xs text-neutral-500">
                      {config.delivery.fee === 0 ? 'Grátis' : formatBRL(config.delivery.fee)}
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* When */}
          {config.scheduling.enabled && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-neutral-500">Quando?</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setWhenMode('agora')}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                    whenMode === 'agora'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  Agora / Hoje
                </button>
                <button
                  type="button"
                  onClick={() => setWhenMode('agendar')}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                    whenMode === 'agendar'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  Agendar horário
                </button>
              </div>

              {whenMode === 'agendar' && (
                <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                    {dayOptions.map((d) => (
                      <button
                        key={d.offset}
                        type="button"
                        onClick={() => {
                          setDayOffset(d.offset);
                          setSelectedSlot('');
                        }}
                        className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                          dayOffset === d.offset
                            ? 'border-[var(--brand)] bg-white text-[var(--brand)]'
                            : 'border-neutral-200 bg-white text-neutral-700'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {timeSlots.slice(0, 12).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums ${
                          selectedSlot === slot
                            ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                            : 'border-neutral-200 bg-white text-neutral-700'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Customer info */}
          <div className="space-y-3">
            <div>
              <label htmlFor="ck-name" className="block text-xs font-semibold text-neutral-600">
                Seu nome
              </label>
              <input
                id="ck-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nome completo"
                className="mt-1 h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ck-phone" className="block text-xs font-semibold text-neutral-600">
                WhatsApp
              </label>
              <input
                id="ck-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="(18) 99999-9999"
                className="mt-1 h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>

            {fulfillment === 'entrega' ? (
              <div>
                <label htmlFor="ck-addr" className="block text-xs font-semibold text-neutral-600">
                  Endereço de entrega
                </label>
                <input
                  id="ck-addr"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número, bairro e complemento"
                  className="mt-1 h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-600">
                Retirada no balcão: <strong className="text-neutral-900">{config.address}</strong>
              </div>
            )}
          </div>

          {/* Coupon */}
          {config.coupons.length > 0 && (
            <div>
              <label htmlFor="ck-coupon" className="block text-xs font-semibold text-neutral-600">
                Cupom de desconto (teste: {config.coupons[0].code})
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="ck-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Digite o código"
                  className="h-10 flex-1 rounded-xl border border-neutral-200 px-3 text-sm uppercase focus:border-[var(--brand)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-4 text-xs font-semibold text-neutral-800 hover:bg-neutral-100"
                >
                  Aplicar
                </button>
              </div>
              {couponFeedback && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    appliedCouponCode ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {couponFeedback}
                </p>
              )}
            </div>
          )}

          {/* Payment */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral-600">Forma de pagamento</p>
            <div className="flex flex-wrap gap-2">
              {config.payments.pix && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pix')}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold ${
                    paymentMethod === 'pix'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  Pix
                </button>
              )}
              {config.payments.card && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cartao')}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold ${
                    paymentMethod === 'cartao'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  Cartão
                </button>
              )}
              {config.payments.cash && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('dinheiro')}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold ${
                    paymentMethod === 'dinheiro'
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  Dinheiro
                </button>
              )}
            </div>
            {paymentMethod === 'dinheiro' && (
              <input
                type="text"
                value={changeFor}
                onChange={(e) => setChangeFor(e.target.value)}
                placeholder="Precisa de troco para quanto? (Opcional)"
                className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            )}
          </div>

          {/* Totals */}
          <div className="space-y-1.5 border-t border-neutral-200 pt-3 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBRL(subtotal)}</span>
            </div>
            {fulfillment === 'entrega' && (
              <div className="flex justify-between text-neutral-600">
                <span>Taxa de entrega</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}
                </span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Desconto ({appliedCouponCode})</span>
                <span className="tabular-nums">-{formatBRL(discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-bold text-neutral-900">
              <span>Total</span>
              <span className="tabular-nums">{formatBRL(total)}</span>
            </div>
          </div>

          {errorMsg && <p className="text-sm font-medium text-red-600">{errorMsg}</p>}
        </div>

        <div className="border-t border-neutral-200 bg-white px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))]">
          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
          >
            Confirmar pedido · {formatBRL(total)}
          </button>
        </div>
      </form>
    </div>
  );
};
