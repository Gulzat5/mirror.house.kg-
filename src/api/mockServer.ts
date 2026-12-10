import {
  INITIAL_CATEGORIES,
  INITIAL_CONFIG_OPTIONS,
  INITIAL_DELIVERY_METHODS,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_METHODS,
  INITIAL_PRICING_SETTINGS,
  INITIAL_PRODUCTS,
} from '../data/seedData';
import { paymentProvider } from '../lib/paymentProvider';
import {
  calculateDeliveryPrice,
  calculateMirrorPrice,
  validateMirrorConfig,
} from '../lib/priceCalculator';
import type {
  AdminLoginResponse,
  Category,
  ConfigOption,
  ConfiguratorOptionsPayload,
  CreateOrderPayload,
  DeliveryMethod,
  MirrorConfig,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PriceBreakdown,
  PricingSettings,
  Product,
  SavedDesign,
} from '../types/mirror';

const STORAGE_KEY = 'mirror_house_mock_db_v2';

interface MockDatabase {
  categories: Category[];
  products: Product[];
  options: ConfigOption[];
  settings: PricingSettings;
  deliveryMethods: DeliveryMethod[];
  paymentMethods: PaymentMethod[];
  orders: OrderRecord[];
  designs: SavedDesign[];
  nextOrderSeq: number;
  adminPasswordConfigured: boolean;
  adminPassHash: string | null;
  seedVersion?: number;
}

const CURRENT_SEED_VERSION = 2;

function getDefaultDb(): MockDatabase {
  return {
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    options: INITIAL_CONFIG_OPTIONS,
    settings: INITIAL_PRICING_SETTINGS,
    deliveryMethods: INITIAL_DELIVERY_METHODS,
    paymentMethods: INITIAL_PAYMENT_METHODS,
    orders: INITIAL_ORDERS,
    designs: [],
    nextOrderSeq: 105,
    adminPasswordConfigured: false,
    adminPassHash: null,
    seedVersion: CURRENT_SEED_VERSION,
  };
}

function loadDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultDb();
    const parsed = JSON.parse(raw) as Partial<MockDatabase>;
    const def = getDefaultDb();
    let orders = parsed.orders ?? def.orders;
    let seedVersion = parsed.seedVersion ?? 1;
    let migrated = false;

    if (seedVersion < CURRENT_SEED_VERSION) {
      const existingNumbers = new Set(orders.map((o) => o.number));
      const missingSeeds = INITIAL_ORDERS.filter((o) => !existingNumbers.has(o.number));
      if (missingSeeds.length > 0) {
        orders = [...orders, ...missingSeeds];
      }
      seedVersion = CURRENT_SEED_VERSION;
      migrated = true;
    }

    const db: MockDatabase = {
      categories: parsed.categories ?? def.categories,
      products: parsed.products ?? def.products,
      options: parsed.options ?? def.options,
      settings: parsed.settings ?? def.settings,
      deliveryMethods: parsed.deliveryMethods ?? def.deliveryMethods,
      paymentMethods: parsed.paymentMethods ?? def.paymentMethods,
      orders,
      designs: parsed.designs ?? def.designs,
      nextOrderSeq: parsed.nextOrderSeq ?? def.nextOrderSeq,
      adminPasswordConfigured: Boolean(parsed.adminPasswordConfigured),
      adminPassHash: parsed.adminPassHash ?? null,
      seedVersion,
    };
    if (migrated) saveDb(db);
    return db;
  } catch {
    return getDefaultDb();
  }
}

function saveDb(db: MockDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-9);
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

let activeAdminSessionToken: string | null = null;

function assertAdminAuth(token: string | null): void {
  if (!token || !activeAdminSessionToken || token !== activeAdminSessionToken) {
    throw new Error('Требуется авторизация администратора');
  }
}

export const mockServer = {
  async getCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
    const db = loadDb();
    const catMap = new Map(db.categories.map((c) => [c.id, c.name]));
    return {
      categories: db.categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
      products: db.products
        .filter((p) => p.active)
        .map((p) => ({ ...p, categoryName: catMap.get(p.categoryId) ?? 'Зеркала' })),
    };
  },

  async getProductBySlug(slugOrId: string): Promise<Product | null> {
    const db = loadDb();
    const found = db.products.find(
      (p) => p.active && (p.slug === slugOrId || String(p.id) === slugOrId)
    );
    if (!found) return null;
    const cat = db.categories.find((c) => c.id === found.categoryId);
    return { ...found, categoryName: cat?.name ?? 'Зеркала' };
  },

  async getConfiguratorOptions(): Promise<ConfiguratorOptionsPayload> {
    const db = loadDb();
    return {
      options: db.options.filter((o) => o.active).sort((a, b) => a.sortOrder - b.sortOrder),
      settings: db.settings,
    };
  },

  async calculatePrice(config: MirrorConfig): Promise<PriceBreakdown> {
    const db = loadDb();
    const errors = validateMirrorConfig(config, db.settings);
    if (errors.length > 0) {
      throw new Error(errors[0]);
    }
    return calculateMirrorPrice(config, db.options, db.settings);
  },

  async getCheckoutMethods(): Promise<{
    deliveryMethods: DeliveryMethod[];
    paymentMethods: PaymentMethod[];
  }> {
    const db = loadDb();
    return {
      deliveryMethods: db.deliveryMethods.filter((d) => d.active),
      paymentMethods: db.paymentMethods.filter((p) => p.active),
    };
  },

  async saveDesign(config: MirrorConfig): Promise<SavedDesign> {
    const db = loadDb();
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    const design: SavedDesign = {
      publicCode: code,
      config,
      createdAt: new Date().toISOString(),
    };
    db.designs.push(design);
    saveDb(db);
    return design;
  },

  async getDesign(code: string): Promise<SavedDesign | null> {
    const db = loadDb();
    return db.designs.find((d) => d.publicCode.toUpperCase() === code.toUpperCase()) ?? null;
  },

  async createOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
    const db = loadDb();

    // Idempotency check
    const existing = db.orders.find((o) => o.publicToken === payload.idempotencyKey);
    if (existing) return existing;

    if (!payload.items.length) {
      throw new Error('Корзина пуста. Добавьте хотя бы одно зеркало.');
    }

    const hasCustom = payload.items.some((i) => i.kind === 'CUSTOM');
    if (hasCustom && !payload.customTermsAccepted) {
      throw new Error('Подтвердите условия изготовления зеркал по индивидуальным параметрам.');
    }

    const delivery = db.deliveryMethods.find(
      (d) => d.code === payload.deliveryMethodCode && d.active
    );
    if (!delivery) {
      throw new Error('Выбранный способ доставки недоступен.');
    }
    if (delivery.requiresAddress && payload.deliveryAddress.trim().length < 5) {
      throw new Error('Укажите точный адрес доставки.');
    }

    const payment = db.paymentMethods.find(
      (p) => p.code === payload.paymentMethodCode && p.active
    );
    if (!payment) {
      throw new Error('Выбранный способ оплаты недоступен.');
    }
    if (hasCustom && !payment.allowedForCustom) {
      throw new Error('Для индивидуальных заказов требуется онлайн-оплата или предоплата 50%.');
    }

    // Server-authoritative recalculation
    const orderItems: OrderItemRecord[] = [];
    let itemsTotal = 0;
    let totalWeightKg = 0;

    for (let idx = 0; idx < payload.items.length; idx++) {
      const reqItem = payload.items[idx];
      if (reqItem.quantity < 1 || reqItem.quantity > 50) {
        throw new Error('Количество товара должно быть от 1 до 50.');
      }

      let unitPrice = 0;
      let breakdown: PriceBreakdown;

      if (reqItem.kind === 'READY' && reqItem.productId) {
        const prod = db.products.find((p) => p.id === reqItem.productId && p.active);
        if (!prod || prod.price === null) {
          throw new Error('Товар не найден или недоступен для покупки.');
        }
        if (prod.stockQty < reqItem.quantity) {
          throw new Error(`На складе осталось только ${prod.stockQty} шт. «${prod.name}».`);
        }
        prod.stockQty -= reqItem.quantity;
        breakdown = calculateMirrorPrice(prod.defaultConfig, db.options, db.settings);
        unitPrice = prod.price;
      } else {
        const valErrors = validateMirrorConfig(reqItem.config, db.settings);
        if (valErrors.length > 0) {
          throw new Error(valErrors[0]);
        }
        breakdown = calculateMirrorPrice(reqItem.config, db.options, db.settings);
        unitPrice = breakdown.total;
      }

      itemsTotal += unitPrice * reqItem.quantity;
      totalWeightKg += breakdown.weightKg * reqItem.quantity;

      orderItems.push({
        id: idx + 1,
        productId: reqItem.productId,
        kind: reqItem.kind,
        title: reqItem.title,
        quantity: reqItem.quantity,
        config: reqItem.config,
        unitPrice,
        priceBreakdown: breakdown,
        weightKg: breakdown.weightKg,
        leadTimeDays: breakdown.leadTimeDays,
      });
    }

    const deliveryPrice = calculateDeliveryPrice(itemsTotal, totalWeightKg, delivery);
    const total = itemsTotal + deliveryPrice;

    const seqNum = String(db.nextOrderSeq).padStart(6, '0');
    db.nextOrderSeq += 1;
    const orderNumber = `${db.settings.orderPrefix}-2026-${seqNum}`;

    const paymentResult = await paymentProvider.processOrderPayment({
      orderNumber,
      amount: total,
      currency: db.settings.currency,
      methodCode: payment.code,
      prepaymentPercent: payment.prepaymentPercent,
    });

    const initialStatus: OrderStatus =
      paymentResult.resultingPaymentStatus === 'PREPAID' ||
      paymentResult.resultingPaymentStatus === 'PAID'
        ? 'PREPAID'
        : 'NEW';

    const now = new Date().toISOString();
    const record: OrderRecord = {
      id: Date.now(),
      number: orderNumber,
      customerName: payload.customerName.trim(),
      customerPhone: payload.customerPhone.trim(),
      customerEmail: payload.customerEmail?.trim() || null,
      deliveryMethodCode: delivery.code,
      deliveryMethodName: delivery.name,
      deliveryAddress: payload.deliveryAddress.trim() || 'Самовывоз из мастерской',
      deliveryPrice,
      paymentMethodCode: payment.code,
      paymentMethodName: payment.name,
      paymentStatus: paymentResult.resultingPaymentStatus,
      itemsTotal,
      total,
      status: initialStatus,
      customerComment: payload.customerComment?.trim() || '',
      publicToken: payload.idempotencyKey,
      createdAt: now,
      items: orderItems,
      history: [
        {
          id: 1,
          fromStatus: null,
          toStatus: initialStatus,
          changedBy: null,
          note: `${paymentResult.message}`,
          createdAt: now,
        },
      ],
    };

    db.orders.unshift(record);
    saveDb(db);
    return record;
  },

  async trackOrder(orderNumber: string, phone: string): Promise<OrderRecord> {
    const db = loadDb();
    const cleanNumber = orderNumber.trim().toUpperCase();
    const cleanPhone = normalizePhone(phone);
    const order = db.orders.find(
      (o) =>
        o.number.toUpperCase() === cleanNumber &&
        normalizePhone(o.customerPhone) === cleanPhone
    );
    if (!order) {
      throw new Error('Заказ с таким номером и телефоном не найден. Проверьте данные.');
    }
    return order;
  },

  async getOrdersByNumbers(orderNumbers: string[]): Promise<OrderRecord[]> {
    const db = loadDb();
    const wanted = new Set(orderNumbers.map((n) => n.trim().toUpperCase()));
    return db.orders
      .filter((o) => wanted.has(o.number.toUpperCase()))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async findOrdersByPhone(phone: string): Promise<OrderRecord[]> {
    const db = loadDb();
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length < 9) {
      throw new Error('Введите полный номер телефона (9 цифр после +996).');
    }
    const found = db.orders
      .filter((o) => normalizePhone(o.customerPhone) === cleanPhone)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (!found.length) {
      throw new Error('Заказов на этот номер телефона пока не найдено.');
    }
    return found;
  },

  // --- ADMIN AUTH & MANAGEMENT ---
  async getAdminSetupStatus(): Promise<{ needsFirstRunSetup: boolean }> {
    const db = loadDb();
    return { needsFirstRunSetup: !db.adminPasswordConfigured };
  },

  async setupAdminPassword(email: string, password: string): Promise<AdminLoginResponse> {
    const db = loadDb();
    if (db.adminPasswordConfigured) {
      throw new Error('Пароль администратора уже настроен.');
    }
    if (password.length < 6) {
      throw new Error('Пароль должен содержать минимум 6 символов.');
    }
    db.adminPassHash = await sha256Hex(`${email.trim().toLowerCase()}:${password}`);
    db.adminPasswordConfigured = true;
    saveDb(db);

    const token = `mock-jwt-${crypto.randomUUID()}`;
    activeAdminSessionToken = token;
    return { token, email: email.trim().toLowerCase(), role: 'ADMIN' };
  },

  async adminLogin(email: string, password: string): Promise<AdminLoginResponse> {
    const db = loadDb();
    if (!db.adminPasswordConfigured || !db.adminPassHash) {
      throw new Error('Сначала задайте пароль администратора при первом входе.');
    }
    const candidate = await sha256Hex(`${email.trim().toLowerCase()}:${password}`);
    if (candidate !== db.adminPassHash) {
      throw new Error('Неверный email или пароль.');
    }
    const token = `mock-jwt-${crypto.randomUUID()}`;
    activeAdminSessionToken = token;
    return { token, email: email.trim().toLowerCase(), role: 'ADMIN' };
  },

  async adminLogout(): Promise<void> {
    activeAdminSessionToken = null;
  },

  async adminGetOrders(token: string | null): Promise<OrderRecord[]> {
    assertAdminAuth(token);
    const db = loadDb();
    return db.orders;
  },

  async adminUpdateOrderStatus(
    token: string | null,
    orderId: number,
    newStatus: OrderStatus,
    note: string
  ): Promise<OrderRecord> {
    assertAdminAuth(token);
    const db = loadDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) throw new Error('Заказ не найден.');

    const prevStatus = order.status;
    order.status = newStatus;
    if (newStatus === 'PREPAID') order.paymentStatus = 'PREPAID';
    if (newStatus === 'DELIVERED') order.paymentStatus = 'PAID';
    if (newStatus === 'CANCELLED' && order.paymentStatus === 'PAID') {
      order.paymentStatus = 'REFUNDED';
    }
    order.history.push({
      id: order.history.length + 1,
      fromStatus: prevStatus,
      toStatus: newStatus,
      changedBy: 'admin@mirrorhouse.kg',
      note: note.trim() || 'Статус обновлён оператором',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return order;
  },

  async adminGetAllCatalog(token: string | null): Promise<{
    categories: Category[];
    products: Product[];
  }> {
    assertAdminAuth(token);
    const db = loadDb();
    return { categories: db.categories, products: db.products };
  },

  async adminSaveProduct(token: string | null, product: Product): Promise<Product> {
    assertAdminAuth(token);
    const db = loadDb();
    const idx = db.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      db.products[idx] = product;
    } else {
      const nextId = Math.max(0, ...db.products.map((p) => p.id)) + 1;
      db.products.push({ ...product, id: nextId });
    }
    saveDb(db);
    return product;
  },

  async adminSaveCategory(token: string | null, category: Category): Promise<Category> {
    assertAdminAuth(token);
    const db = loadDb();
    const idx = db.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) {
      db.categories[idx] = category;
    } else {
      const nextId = Math.max(0, ...db.categories.map((c) => c.id)) + 1;
      db.categories.push({ ...category, id: nextId });
    }
    saveDb(db);
    return category;
  },

  async adminSaveConfigOption(token: string | null, option: ConfigOption): Promise<ConfigOption> {
    assertAdminAuth(token);
    const db = loadDb();
    const idx = db.options.findIndex((o) => o.id === option.id);
    if (idx >= 0) {
      db.options[idx] = option;
    } else {
      const nextId = Math.max(0, ...db.options.map((o) => o.id)) + 1;
      db.options.push({ ...option, id: nextId });
    }
    saveDb(db);
    return option;
  },

  async adminSavePricingSettings(
    token: string | null,
    settings: PricingSettings
  ): Promise<PricingSettings> {
    assertAdminAuth(token);
    const db = loadDb();
    db.settings = settings;
    saveDb(db);
    return db.settings;
  },
};
