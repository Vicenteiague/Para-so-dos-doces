export type VisualMotif =
  | 'copo-morango'
  | 'copo-ferrero'
  | 'copo-kitkat'
  | 'copo-pudim'
  | 'copo-prestigio'
  | 'copo-uva'
  | 'copo-maracuja'
  | 'copo-tentacao'
  | 'fatia-floresta'
  | 'fatia-brownie-ninho'
  | 'fatia-brownie'
  | 'bolo-gelado'
  | 'brownie-supremo'
  | 'tortinha-ninho'
  | 'tortinha-choc'
  | 'torta-holandesa'
  | 'banoffee'
  | 'potinho-prestigio'
  | 'potinho-maracuja'
  | 'cone-trufado'
  | 'pao-de-mel'
  | 'quadrado-brownie'
  | 'bombom-uva'
  | 'pudim-ninho'
  | 'salgadinhos'
  | 'burger'
  | 'cafe'
  | 'bebida';

export interface ItemSize {
  name: string;
  price: number;
}

export interface AddonOption {
  name: string;
  description?: string;
  price: number;
}

export interface AddonGroup {
  id: string;
  name: string;
  helper?: string;
  min: number;
  max: number;
  options: AddonOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  motif: VisualMotif;
  badge?: string;
  featured?: boolean;
  soldOut?: boolean;
  sizes?: ItemSize[];
  addons?: AddonGroup[];
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  items: MenuItem[];
}

export interface OpeningHour {
  day: number; // 0 = Domingo ... 6 = Sábado
  open: string; // HH:mm
  close: string; // HH:mm
}

export interface ShowcaseReel {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  linkedItemId?: string;
  image?: string;
  motif: VisualMotif;
}

export interface CouponRule {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder?: number;
  label: string;
}

export interface StoreConfig {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  themeColor: string;
  coverImage: string;
  logoImage?: string;
  logoText: string;
  address: string;
  whatsapp: string;
  instagram: string;
  hours: OpeningHour[];
  pickup: {
    enabled: boolean;
    estimate: string;
  };
  delivery: {
    enabled: boolean;
    fee: number;
    freeAbove: number;
    minOrder: number;
    estimate: string;
  };
  scheduling: {
    enabled: boolean;
    intervalMinutes: number;
    daysAhead: number;
    prepMinutes: number;
  };
  payments: {
    pix: boolean;
    pixKey?: string;
    card: boolean;
    cash: boolean;
  };
  highlightsTitle: string;
  reelsTitle: string;
  reelsEnabled: boolean;
  reels: ShowcaseReel[];
  coupons: CouponRule[];
  categories: MenuCategory[];
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  sizeName?: string;
  selectedAddons: { groupName: string; optionName: string; price: number }[];
  observation: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  motif: VisualMotif;
}

export type OrderStatus = 'novo' | 'preparo' | 'pronto' | 'entregue';

export interface OrderRecord {
  id: string;
  number: string;
  createdAt: string;
  status: OrderStatus;
  fulfillment: 'retirada' | 'entrega';
  scheduleLabel: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  paymentMethod: 'pix' | 'cartao' | 'dinheiro';
  changeFor?: string;
  couponCode?: string;
  discount: number;
  deliveryFee: number;
  subtotal: number;
  total: number;
  items: CartItem[];
}
