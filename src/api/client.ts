import { mockServer } from './mockServer';
import type {
  AdminLoginResponse,
  Category,
  ConfigOption,
  ConfiguratorOptionsPayload,
  CreateOrderPayload,
  DeliveryMethod,
  MirrorConfig,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PriceBreakdown,
  PricingSettings,
  Product,
  SavedDesign,
} from '../types/mirror';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function httpJson<T>(path: string, init?: RequestInit, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Ошибка сервера (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  getCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
    return USE_MOCK ? mockServer.getCatalog() : httpJson('/api/catalog');
  },

  getProduct(slugOrId: string): Promise<Product | null> {
    return USE_MOCK ? mockServer.getProductBySlug(slugOrId) : httpJson(`/api/products/${slugOrId}`);
  },

  getConfiguratorOptions(): Promise<ConfiguratorOptionsPayload> {
    return USE_MOCK ? mockServer.getConfiguratorOptions() : httpJson('/api/configurator/options');
  },

  calculatePrice(config: MirrorConfig): Promise<PriceBreakdown> {
    return USE_MOCK
      ? mockServer.calculatePrice(config)
      : httpJson('/api/configurator/price', { method: 'POST', body: JSON.stringify(config) });
  },

  getCheckoutMethods(): Promise<{
    deliveryMethods: DeliveryMethod[];
    paymentMethods: PaymentMethod[];
  }> {
    return USE_MOCK ? mockServer.getCheckoutMethods() : httpJson('/api/checkout/methods');
  },

  saveDesign(config: MirrorConfig): Promise<SavedDesign> {
    return USE_MOCK
      ? mockServer.saveDesign(config)
      : httpJson('/api/designs', { method: 'POST', body: JSON.stringify(config) });
  },

  getDesign(code: string): Promise<SavedDesign | null> {
    return USE_MOCK ? mockServer.getDesign(code) : httpJson(`/api/designs/${code}`);
  },

  createOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
    return USE_MOCK
      ? mockServer.createOrder(payload)
      : httpJson('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
  },

  trackOrder(orderNumber: string, phone: string): Promise<OrderRecord> {
    if (USE_MOCK) return mockServer.trackOrder(orderNumber, phone);
    const params = new URLSearchParams({ number: orderNumber, phone });
    return httpJson(`/api/orders/status?${params.toString()}`);
  },

  getOrdersByNumbers(orderNumbers: string[]): Promise<OrderRecord[]> {
    if (USE_MOCK) return mockServer.getOrdersByNumbers(orderNumbers);
    const params = new URLSearchParams({ numbers: orderNumbers.join(',') });
    return httpJson(`/api/orders/by-numbers?${params.toString()}`);
  },

  findOrdersByPhone(phone: string): Promise<OrderRecord[]> {
    if (USE_MOCK) return mockServer.findOrdersByPhone(phone);
    const params = new URLSearchParams({ phone });
    return httpJson(`/api/orders/by-phone?${params.toString()}`);
  },

  getAdminSetupStatus(): Promise<{ needsFirstRunSetup: boolean }> {
    return USE_MOCK
      ? mockServer.getAdminSetupStatus()
      : Promise.resolve({ needsFirstRunSetup: false });
  },

  setupAdminPassword(email: string, password: string): Promise<AdminLoginResponse> {
    return mockServer.setupAdminPassword(email, password);
  },

  adminLogin(email: string, password: string): Promise<AdminLoginResponse> {
    return USE_MOCK
      ? mockServer.adminLogin(email, password)
      : httpJson('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },

  adminLogout(): Promise<void> {
    return USE_MOCK ? mockServer.adminLogout() : Promise.resolve();
  },

  adminGetOrders(token: string | null): Promise<OrderRecord[]> {
    return USE_MOCK
      ? mockServer.adminGetOrders(token)
      : httpJson('/api/admin/orders', undefined, token);
  },

  adminUpdateOrderStatus(
    token: string | null,
    orderId: number,
    status: OrderStatus,
    note: string
  ): Promise<OrderRecord> {
    return USE_MOCK
      ? mockServer.adminUpdateOrderStatus(token, orderId, status, note)
      : httpJson(
          `/api/admin/orders/${orderId}/status`,
          { method: 'PATCH', body: JSON.stringify({ status, note }) },
          token
        );
  },

  adminGetAllCatalog(token: string | null): Promise<{
    categories: Category[];
    products: Product[];
  }> {
    return USE_MOCK
      ? mockServer.adminGetAllCatalog(token)
      : httpJson('/api/admin/catalog', undefined, token);
  },

  adminSaveProduct(token: string | null, product: Product): Promise<Product> {
    return USE_MOCK
      ? mockServer.adminSaveProduct(token, product)
      : httpJson('/api/admin/products', { method: 'POST', body: JSON.stringify(product) }, token);
  },

  adminSaveCategory(token: string | null, category: Category): Promise<Category> {
    return USE_MOCK
      ? mockServer.adminSaveCategory(token, category)
      : httpJson('/api/admin/categories', { method: 'POST', body: JSON.stringify(category) }, token);
  },

  adminSaveConfigOption(token: string | null, option: ConfigOption): Promise<ConfigOption> {
    return USE_MOCK
      ? mockServer.adminSaveConfigOption(token, option)
      : httpJson(
          `/api/admin/config-options/${option.id}`,
          { method: 'PUT', body: JSON.stringify(option) },
          token
        );
  },

  adminSavePricingSettings(
    token: string | null,
    settings: PricingSettings
  ): Promise<PricingSettings> {
    return USE_MOCK
      ? mockServer.adminSavePricingSettings(token, settings)
      : httpJson(
          '/api/admin/pricing-settings',
          { method: 'PUT', body: JSON.stringify(settings) },
          token
        );
  },
};
