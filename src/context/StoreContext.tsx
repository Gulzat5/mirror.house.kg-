import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import type {
  CartItem,
  ConfigOption,
  PricingSettings,
} from '../types/mirror';

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartWeightKg: number;
  hasCustomItemsInCart: boolean;
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateCartQuantity: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  options: ConfigOption[];
  settings: PricingSettings | null;
  configLoading: boolean;
  refreshConfigOptions: () => Promise<void>;
  adminToken: string | null;
  adminEmail: string | null;
  setAdminSession: (token: string | null, email: string | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  myOrderNumbers: string[];
  rememberOrderNumbers: (numbers: string[]) => void;
}

const CART_STORAGE_KEY = 'mirror_house_cart_v1';
const MY_ORDERS_STORAGE_KEY = 'mirror_house_my_orders_v1';
const DEFAULT_MY_ORDERS = ['MR-2026-000104', 'MR-2026-000103', 'MR-2026-000101'];

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [options, setOptions] = useState<ConfigOption[]>([]);
  const [settings, setSettings] = useState<PricingSettings | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  // Security rule: keep admin auth token strictly in React memory, never in localStorage
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [myOrderNumbers, setMyOrderNumbers] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(MY_ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : DEFAULT_MY_ORDERS;
    } catch {
      return DEFAULT_MY_ORDERS;
    }
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const refreshConfigOptions = useCallback(async () => {
    setConfigLoading(true);
    try {
      const data = await api.getConfiguratorOptions();
      setOptions(data.options);
      setSettings(data.settings);
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfigOptions();
  }, [refreshConfigOptions]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage failures
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify(myOrderNumbers));
    } catch {
      // Ignore storage failures
    }
  }, [myOrderNumbers]);

  const rememberOrderNumbers = useCallback((numbers: string[]) => {
    if (!numbers.length) return;
    setMyOrderNumbers((prev) => {
      const normalized = numbers.map((n) => n.trim().toUpperCase()).filter(Boolean);
      const merged = [...normalized, ...prev.filter((p) => !normalized.includes(p.toUpperCase()))];
      return merged;
    });
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'id'>) => {
      const id = `${item.kind}-${item.productId ?? 'custom'}-${Date.now().toString(36)}`;
      setCart((prev) => [...prev, { ...item, id }]);
      showToast(`Добавлено в корзину: ${item.title}`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((id: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.id === id ? { ...c, quantity: Math.min(50, qty) } : c))
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const setAdminSession = useCallback((token: string | null, email: string | null) => {
    setAdminToken(token);
    setAdminEmail(email);
  }, []);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const cartWeightKg =
    Math.round(cart.reduce((acc, item) => acc + item.weightKg * item.quantity, 0) * 10) / 10;
  const hasCustomItemsInCart = cart.some((item) => item.kind === 'CUSTOM');

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        cartWeightKg,
        hasCustomItemsInCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        options,
        settings,
        configLoading,
        refreshConfigOptions,
        adminToken,
        adminEmail,
        setAdminSession,
        toastMessage,
        showToast,
        myOrderNumbers,
        rememberOrderNumbers,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
