import { CartItem, MenuItem, OpeningHour, OrderRecord, StoreConfig } from '../types/store';

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function getDisplayPrice(item: MenuItem): { label: string; basePrice: number; hasFrom: boolean } {
  if (item.sizes && item.sizes.length > 0) {
    const min = Math.min(...item.sizes.map((s) => s.price));
    return {
      label: formatBRL(min),
      basePrice: min,
      hasFrom: item.sizes.length > 1,
    };
  }
  return {
    label: formatBRL(item.price),
    basePrice: item.price,
    hasFrom: false,
  };
}

export function isSimpleProduct(item: MenuItem): boolean {
  const hasMultipleSizes = (item.sizes?.length ?? 0) > 1;
  const hasMandatoryAddon = (item.addons ?? []).some((g) => g.min > 0);
  return !hasMultipleSizes && !hasMandatoryAddon;
}

const DAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DAY_NAMES_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export function getDayNameShort(day: number): string {
  return DAY_NAMES_SHORT[day] ?? '';
}

export function getDayNameFull(day: number): string {
  return DAY_NAMES_FULL[day] ?? '';
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getStoreOpenStatus(hours: OpeningHour[], now = new Date()): {
  isOpen: boolean;
  label: string;
  detail: string;
} {
  const day = now.getDay();
  const currentMin = now.getHours() * 60 + now.getMinutes();
  const todayRule = hours.find((h) => h.day === day);

  if (todayRule) {
    const openMin = toMinutes(todayRule.open);
    const closeMin = toMinutes(todayRule.close);
    if (currentMin >= openMin && currentMin < closeMin) {
      return {
        isOpen: true,
        label: 'Aberto agora',
        detail: `Fecha às ${todayRule.close}`,
      };
    }
    if (currentMin < openMin) {
      return {
        isOpen: false,
        label: 'Fechado agora',
        detail: `Abre hoje às ${todayRule.open}`,
      };
    }
  }

  // Find next open day
  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = (day + offset) % 7;
    const rule = hours.find((h) => h.day === nextDay);
    if (rule) {
      const when = offset === 1 ? 'amanhã' : DAY_NAMES_SHORT[nextDay];
      return {
        isOpen: false,
        label: 'Fechado agora',
        detail: `Abre ${when} às ${rule.open}`,
      };
    }
  }

  return {
    isOpen: false,
    label: 'Fechado agora',
    detail: 'Consulte horários',
  };
}

export function formatGroupedHours(hours: OpeningHour[]): { label: string; value: string; includesToday: boolean }[] {
  const today = new Date().getDay();
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];
  return orderedDays.map((day) => {
    const rule = hours.find((h) => h.day === day);
    return {
      label: DAY_NAMES_FULL[day],
      value: rule ? `${rule.open} às ${rule.close}` : 'Fechado',
      includesToday: day === today,
    };
  });
}

export function formatCompactSchedule(hours: OpeningHour[]): { label: string; value: string }[] {
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];
  const rows: { startDay: number; endDay: number; value: string }[] = [];

  for (const day of orderedDays) {
    const rule = hours.find((h) => h.day === day);
    const val = rule ? `${rule.open} às ${rule.close}` : 'Fechado';
    const prev = rows[rows.length - 1];
    if (prev && prev.value === val) {
      prev.endDay = day;
    } else {
      rows.push({ startDay: day, endDay: day, value: val });
    }
  }

  return rows.map((r) => ({
    label:
      r.startDay === r.endDay
        ? DAY_NAMES_SHORT[r.startDay]
        : `${DAY_NAMES_SHORT[r.startDay]} a ${DAY_NAMES_SHORT[r.endDay]}`,
    value: r.value,
  }));
}

export function getScheduleSlots(config: StoreConfig, dayOffset: number, now = new Date()): string[] {
  const target = new Date(now);
  target.setDate(now.getDate() + dayOffset);
  const day = target.getDay();
  const rule = config.hours.find((h) => h.day === day);
  if (!rule) return [];

  const openMin = toMinutes(rule.open);
  const closeMin = toMinutes(rule.close);
  const interval = Math.max(15, config.scheduling.intervalMinutes || 30);
  const minNow = dayOffset === 0 ? now.getHours() * 60 + now.getMinutes() + config.scheduling.prepMinutes : openMin;

  const slots: string[] = [];
  for (let m = openMin; m <= closeMin; m += interval) {
    if (m >= minNow) {
      const hh = String(Math.floor(m / 60)).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      slots.push(`${hh}:${mm}`);
    }
  }
  return slots;
}

export function formatPhoneLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('55') ? digits : `55${digits}`;
}

export function formatDisplayPhone(phone: string): string {
  const d = phone.replace(/\D/g, '');
  if (d.length === 11) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  if (d.length === 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return phone;
}

export function buildWhatsAppOrderMessage(order: OrderRecord, storeName: string): string {
  const lines: string[] = [
    `*Novo Pedido #${order.number} — ${storeName}*`,
    '',
    `*Cliente:* ${order.customerName}`,
    `*WhatsApp:* ${order.customerPhone}`,
    `*Tipo:* ${order.fulfillment === 'entrega' ? 'Entrega' : 'Retirada no local'}`,
  ];

  if (order.fulfillment === 'entrega' && order.address) {
    lines.push(`*Endereço:* ${order.address}`);
  }
  lines.push(`*Quando:* ${order.scheduleLabel}`);
  lines.push('');
  lines.push('*Itens:*');

  order.items.forEach((item: CartItem) => {
    const sizeTxt = item.sizeName ? ` (${item.sizeName})` : '';
    lines.push(`• ${item.quantity}x ${item.name}${sizeTxt} — ${formatBRL(item.unitPrice * item.quantity)}`);
    item.selectedAddons.forEach((ad) => {
      lines.push(`  _Sabor/Adicional: ${ad.optionName}_`);
    });
    if (item.observation) {
      lines.push(`  _Obs: ${item.observation}_`);
    }
  });

  lines.push('');
  lines.push(`Subtotal: ${formatBRL(order.subtotal)}`);
  if (order.deliveryFee > 0) {
    lines.push(`Taxa de entrega: ${formatBRL(order.deliveryFee)}`);
  }
  if (order.discount > 0) {
    lines.push(`Desconto (${order.couponCode}): -${formatBRL(order.discount)}`);
  }
  lines.push(`*Total: ${formatBRL(order.total)}*`);
  const payLabel = order.paymentMethod === 'pix' ? 'Pix' : order.paymentMethod === 'cartao' ? 'Cartão' : 'Dinheiro';
  lines.push(`*Pagamento:* ${payLabel}${order.changeFor ? ` (Troco para ${order.changeFor})` : ''}`);

  return lines.join('\n');
}
