import React, { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import { BagSidebar } from './components/BagSidebar';
import { CheckoutModal } from './components/CheckoutModal';
import { MenuSections } from './components/MenuSections';
import { ProductModal } from './components/ProductModal';
import {
  BagSheetModal,
  CategoriesModal,
  InfoModal,
  OrdersModal,
  StoreFooter,
} from './components/SecondaryModals';
import { StickyFilterBar } from './components/StickyFilterBar';
import { StoreHeader } from './components/StoreHeader';
import { TemplateStudioModal } from './components/TemplateStudioModal';
import { MobileBottomBar, TopNav } from './components/TopNav';
import { DOCES_DA_MI_CONFIG } from './data/presets';
import { CartItem, MenuItem, OrderRecord, OrderStatus, StoreConfig } from './types/store';
import { formatBRL, isSimpleProduct } from './utils/storeUtils';

const CONFIG_STORAGE_KEY = 'seubio_template_config_v4';

export default function App() {
  const [config, setConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoreConfig;
        if (parsed?.name && Array.isArray(parsed.categories)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DOCES_DA_MI_CONFIG;
  });

  const cartStorageKey = `seubio_cart_${config.slug}`;
  const ordersStorageKey = `seubio_orders_${config.slug}`;

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(`seubio_cart_${DOCES_DA_MI_CONFIG.slug}`);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(`seubio_orders_${DOCES_DA_MI_CONFIG.slug}`);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showBagSheet, setShowBagSheet] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Sync brand theme color & document title
  useEffect(() => {
    document.documentElement.style.setProperty('--brand', config.themeColor || '#d61f3c');
    document.title = `${config.name} — Cardápio Digital`;
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  // Persist cart & orders per store slug
  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, cartStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, ordersStorageKey]);

  // Reload cart & orders when preset/slug changes
  const handleConfigChange = (next: StoreConfig) => {
    const slugChanged = next.slug !== config.slug;
    setConfig(next);
    if (slugChanged) {
      try {
        const savedCart = localStorage.getItem(`seubio_cart_${next.slug}`);
        setCart(savedCart ? (JSON.parse(savedCart) as CartItem[]) : []);
        const savedOrders = localStorage.getItem(`seubio_orders_${next.slug}`);
        setOrders(savedOrders ? (JSON.parse(savedOrders) as OrderRecord[]) : []);
      } catch {
        setCart([]);
        setOrders([]);
      }
      setSearchQuery('');
    }
  };

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const addToCart = (incoming: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.cartKey === incoming.cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === incoming.cartKey
            ? { ...c, quantity: Math.min(99, c.quantity + incoming.quantity) }
            : c,
        );
      }
      return [...prev, incoming];
    });
    setSelectedItem(null);
    showToast(`${incoming.name} na sacola`);
  };

  const handleQuickAdd = (item: MenuItem) => {
    if (item.soldOut) return;
    if (!isSimpleProduct(item)) {
      setSelectedItem(item);
      return;
    }
    const singleSize = item.sizes?.length === 1 ? item.sizes[0] : undefined;
    const unitPrice = singleSize ? singleSize.price : item.price;
    const cartKey = JSON.stringify({
      id: item.id,
      sizeName: singleSize?.name,
      chosenList: [],
      obs: '',
    });

    addToCart({
      cartKey,
      itemId: item.id,
      name: item.name,
      sizeName: singleSize?.name,
      selectedAddons: [],
      observation: '',
      unitPrice,
      quantity: 1,
      image: item.image,
      motif: item.motif,
    });
  };

  const handleQuickDecrement = (itemId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.itemId === itemId);
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity - 1 } : c));
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: Math.min(99, c.quantity + delta) } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const handleSelectCategory = (categoryId: string) => {
    setShowCategoriesModal(false);
    setSearchQuery('');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`cat-${categoryId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleOrderCreated = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleAdvanceStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
  };

  const handleRepeatOrder = (items: CartItem[]) => {
    setCart(items);
    setShowOrdersModal(false);
    showToast('Itens do pedido adicionados à sacola');
  };

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const bagSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleNav = (tab: 'inicio' | 'categorias' | 'pedidos' | 'info' | 'sacola') => {
    if (tab === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'categorias') {
      setShowCategoriesModal(true);
    } else if (tab === 'pedidos') {
      setShowOrdersModal(true);
    } else if (tab === 'info') {
      setShowInfoModal(true);
    } else if (tab === 'sacola') {
      setShowBagSheet(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-neutral-900">
      <TopNav
        storeName={config.name}
        activeSection="inicio"
        onNavigate={handleNav}
        onOpenTemplateEditor={() => setShowTemplateEditor(true)}
      />

      <StoreHeader
        config={config}
        onOpenInfo={() => setShowInfoModal(true)}
        onOpenTemplateEditor={() => setShowTemplateEditor(true)}
      />

      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-7 px-4 pt-2 md:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <main className="min-w-0">
          <StickyFilterBar
            categories={config.categories}
            activeCategoryLabel="Lista de categorias"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCategories={() => setShowCategoriesModal(true)}
            onOpenInfo={() => setShowInfoModal(true)}
          />

          <MenuSections
            config={config}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            cart={cart}
            onSelectItem={(item) => setSelectedItem(item)}
            onQuickAdd={handleQuickAdd}
            onQuickDecrement={handleQuickDecrement}
          />
        </main>

        <BagSidebar
          config={config}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onQuickAdd={handleQuickAdd}
          onCheckout={() => setShowCheckout(true)}
        />
      </div>

      <StoreFooter
        config={config}
        onOpenTemplateEditor={() => setShowTemplateEditor(true)}
      />

      <MobileBottomBar
        bagCount={bagCount}
        bagSubtotalFormatted={formatBRL(bagSubtotal)}
        activeTab="inicio"
        onTab={handleNav}
        onOpenBag={() => setShowBagSheet(true)}
      />

      {/* Scroll to top */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Voltar ao topo"
          className={`fixed left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-md transition-transform hover:scale-105 md:right-6 md:bottom-6 md:left-auto ${
            bagCount > 0 ? 'bottom-32' : 'bottom-20'
          }`}
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg md:bottom-8"
        >
          {toastMsg}
        </div>
      )}

      {/* Modals */}
      {selectedItem && (
        <ProductModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={addToCart}
        />
      )}

      {showCategoriesModal && (
        <CategoriesModal
          categories={config.categories}
          onSelectCategory={handleSelectCategory}
          onClose={() => setShowCategoriesModal(false)}
        />
      )}

      {showInfoModal && (
        <InfoModal config={config} onClose={() => setShowInfoModal(false)} />
      )}

      {showOrdersModal && (
        <OrdersModal
          orders={orders}
          onAdvanceStatus={handleAdvanceStatus}
          onRepeatOrder={handleRepeatOrder}
          onClose={() => setShowOrdersModal(false)}
        />
      )}

      {showBagSheet && (
        <BagSheetModal
          config={config}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onQuickAdd={handleQuickAdd}
          onCheckout={() => {
            setShowBagSheet(false);
            setShowCheckout(true);
          }}
          onClose={() => setShowBagSheet(false)}
        />
      )}

      {showCheckout && (
        <CheckoutModal
          config={config}
          cart={cart}
          onClose={() => setShowCheckout(false)}
          onOrderCreated={handleOrderCreated}
        />
      )}

      {showTemplateEditor && (
        <TemplateStudioModal
          config={config}
          onChangeConfig={handleConfigChange}
          onClose={() => setShowTemplateEditor(false)}
        />
      )}
    </div>
  );
}
