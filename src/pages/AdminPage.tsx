import { useEffect, useState } from 'react';
import { FileText, LogOut, Plus, Save } from 'lucide-react';
import { api } from '../api/client';
import { ProductionDrawingModal } from '../components/ProductionDrawingModal';
import { useStore } from '../context/StoreContext';
import { DEFAULT_MIRROR_CONFIG } from '../data/seedData';
import { formatKgs } from '../lib/priceCalculator';
import { ORDER_STATUS_LABELS } from './OrderStatusPage';
import type {
  Category,
  ConfigOption,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PricingSettings,
  Product,
} from '../types/mirror';

const STATUS_FLOW: OrderStatus[] = [
  'NEW',
  'DESIGN_APPROVED',
  'PREPAID',
  'IN_PRODUCTION',
  'PACKAGING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export function AdminPage() {
  const { adminToken, adminEmail, setAdminSession, refreshConfigOptions, showToast } = useStore();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [loginEmail, setLoginEmail] = useState('admin@mirrorhouse.kg');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'ORDERS' | 'CATALOG' | 'PRICING'>('ORDERS');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [drawingTarget, setDrawingTarget] = useState<{
    order: OrderRecord;
    item: OrderItemRecord;
  } | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [options, setOptions] = useState<ConfigOption[]>([]);
  const [settings, setSettings] = useState<PricingSettings | null>(null);

  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('9500');
  const [newProdCatId, setNewProdCatId] = useState<number>(1);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    api.getAdminSetupStatus().then((res) => setNeedsSetup(res.needsFirstRunSetup));
  }, []);

  const loadAdminData = async (token: string) => {
    const [ords, catData, cfgData] = await Promise.all([
      api.adminGetOrders(token),
      api.adminGetAllCatalog(token),
      api.getConfiguratorOptions(),
    ]);
    setOrders(ords);
    setProducts(catData.products);
    setCategories(catData.categories);
    setOptions(cfgData.options);
    setSettings(cfgData.settings);
  };

  useEffect(() => {
    if (adminToken) {
      loadAdminData(adminToken).catch(() => {});
    }
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = needsSetup
        ? await api.setupAdminPassword(loginEmail, loginPassword)
        : await api.adminLogin(loginEmail, loginPassword);
      setNeedsSetup(false);
      setAdminSession(res.token, res.email);
      setLoginPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    if (!adminToken) return;
    const note = `Статус изменён на «${ORDER_STATUS_LABELS[status]}»`;
    const updated = await api.adminUpdateOrderStatus(adminToken, orderId, status, note);
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    showToast(`Заказ ${updated.number}: ${ORDER_STATUS_LABELS[status]}`);
  };

  const handleSaveOption = async (opt: ConfigOption) => {
    if (!adminToken) return;
    await api.adminSaveConfigOption(adminToken, opt);
    await refreshConfigOptions();
    showToast(`Сохранено: ${opt.name}`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !settings) return;
    await api.adminSavePricingSettings(adminToken, settings);
    await refreshConfigOptions();
    showToast('Базовые тарифы и границы размеров обновлены');
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newProdName.trim()) return;
    const created = await api.adminSaveProduct(adminToken, {
      id: 0,
      slug: `mirror-${Date.now().toString(36)}`,
      categoryId: newProdCatId,
      name: newProdName.trim(),
      description: 'Готовое зеркало из каталога мастерской mirror.house.kg.',
      kind: 'READY',
      price: Number(newProdPrice) || 9500,
      widthCm: 60,
      heightCm: 80,
      shapeCode: 'RECTANGLE',
      stockQty: 5,
      images: [],
      defaultConfig: DEFAULT_MIRROR_CONFIG,
      active: true,
    });
    setProducts((p) => [...p, created]);
    setNewProdName('');
    showToast('Товар добавлен в каталог');
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newCatName.trim()) return;
    const cat = await api.adminSaveCategory(adminToken, {
      id: 0,
      slug: `cat-${Date.now().toString(36)}`,
      name: newCatName.trim(),
      sortOrder: categories.length + 1,
      active: true,
    });
    setCategories((c) => [...c, cat]);
    setNewCatName('');
    showToast('Категория добавлена');
  };

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleAuthSubmit}
          className="rounded-2xl border border-line bg-elevated p-6 sm:p-8 space-y-5 shadow-[var(--shadow-soft)]"
        >
          <div>
            <p className="text-xs font-medium text-brass mb-1">Панель управления мастерской</p>
            <h1 className="font-display text-3xl font-semibold text-ink">
              {needsSetup ? 'Первый вход: задайте пароль' : 'Вход администратора'}
            </h1>
            <p className="text-xs text-muted mt-1">
              {needsSetup
                ? 'Задайте пароль администратора для защиты заказов, чертежей и тарифов (минимум 6 символов).'
                : 'Введите email и пароль сотрудника для доступа к заказам и настройке цен.'}
            </p>
          </div>

          <div>
            <label htmlFor="adm-email" className="block text-xs font-medium text-muted mb-1">
              Email
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="adm-pass" className="block text-xs font-medium text-muted mb-1">
              {needsSetup ? 'Новый пароль (от 6 символов)' : 'Пароль'}
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              minLength={6}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••"
              className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-sm text-ink"
            />
          </div>

          {authError && (
            <div role="alert" className="p-3 rounded-xl bg-danger-soft text-danger text-xs font-medium">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full min-h-[48px] rounded-xl bg-ink text-elevated font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            {authLoading
              ? 'Проверяем...'
              : needsSetup
              ? 'Сохранить пароль и войти'
              : 'Войти в панель'}
          </button>
        </form>
      </div>
    );
  }

  const visibleOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-xs text-muted">{adminEmail} · Роль ADMIN</p>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Управление мастерской
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ORDERS', label: `Заказы (${orders.length})` },
            { id: 'CATALOG', label: `Товары (${products.length})` },
            { id: 'PRICING', label: 'Цены и опции' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-ink text-elevated'
                  : 'bg-elevated border border-line text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              api.adminLogout();
              setAdminSession(null, null);
            }}
            className="min-h-[44px] px-3.5 rounded-xl border border-line bg-surface text-xs font-medium text-ink flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </div>

      {/* TAB 1: ORDERS & PRODUCTION DRAWINGS */}
      {tab === 'ORDERS' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Фильтр заказов по статусу"
              className="min-h-[44px] px-3 rounded-xl border border-line bg-elevated text-sm"
            >
              <option value="ALL">Все статусы ({orders.length})</option>
              {STATUS_FLOW.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {visibleOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-line bg-elevated p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-muted">
                      {order.number} · {new Date(order.createdAt).toLocaleString('ru-RU')}
                    </div>
                    <h2 className="text-base font-semibold text-ink mt-0.5">
                      {order.customerName} ·{' '}
                      <span className="tabular-nums font-normal text-muted">
                        {order.customerPhone}
                      </span>
                    </h2>
                    <div className="text-xs text-muted mt-0.5">
                      {order.deliveryMethodName} ({order.deliveryAddress}) · {order.paymentMethodName}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-muted">Сумма</div>
                      <div className="text-base font-bold tabular-nums">{formatKgs(order.total)}</div>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      aria-label={`Сменить статус заказа ${order.number}`}
                      className="min-h-[44px] px-3 rounded-xl border border-line bg-canvas text-sm font-medium"
                    >
                      {STATUS_FLOW.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border-t border-line pt-3 space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-surface text-sm"
                    >
                      <div>
                        <span className="font-semibold text-ink">{item.title}</span> × {item.quantity}{' '}
                        <span className="text-xs text-muted">
                          ({item.priceBreakdown.areaM2} м², {item.weightKg} кг)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDrawingTarget({ order, item })}
                        className="min-h-[40px] px-3.5 rounded-lg bg-elevated border border-line text-xs font-semibold text-ink hover:border-brass flex items-center gap-1.5"
                      >
                        <FileText className="w-4 h-4 text-brass" />
                        Производственный чертёж
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG & STOCK CRUD */}
      {tab === 'CATALOG' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="text-lg font-semibold text-ink">Товары и остатки</h2>
            <div className="rounded-2xl border border-line bg-elevated overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-line text-xs text-muted">
                  <tr>
                    <th className="p-3.5">Модель</th>
                    <th className="p-3.5">Тип</th>
                    <th className="p-3.5">Цена (сом)</th>
                    <th className="p-3.5">Остаток</th>
                    <th className="p-3.5">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="p-3.5 font-medium text-ink">{prod.name}</td>
                      <td className="p-3.5 text-xs text-muted">
                        {prod.kind === 'READY' ? 'Готовое' : 'Шаблон'}
                      </td>
                      <td className="p-3.5 tabular-nums">
                        {prod.kind === 'READY' ? (
                          <input
                            type="number"
                            value={prod.price ?? 0}
                            onChange={(e) =>
                              setProducts((prev) =>
                                prev.map((p) =>
                                  p.id === prod.id ? { ...p, price: Number(e.target.value) } : p
                                )
                              )
                            }
                            className="w-24 min-h-[38px] px-2 rounded-lg border border-line bg-canvas tabular-nums"
                          />
                        ) : (
                          'По формуле'
                        )}
                      </td>
                      <td className="p-3.5 tabular-nums">
                        <input
                          type="number"
                          value={prod.stockQty}
                          onChange={(e) =>
                            setProducts((prev) =>
                              prev.map((p) =>
                                p.id === prod.id ? { ...p, stockQty: Number(e.target.value) } : p
                              )
                            )
                          }
                          className="w-16 min-h-[38px] px-2 rounded-lg border border-line bg-canvas tabular-nums"
                        />
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminSaveProduct(adminToken, prod);
                            showToast(`Обновлено: ${prod.name}`);
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-surface text-xs font-semibold text-ink hover:bg-brass hover:text-elevated"
                        >
                          Сохранить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <form
              onSubmit={handleAddProduct}
              className="rounded-2xl border border-line bg-elevated p-5 space-y-3"
            >
              <h3 className="text-base font-semibold text-ink">Добавить готовое зеркало</h3>
              <input
                type="text"
                required
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                placeholder="Название модели"
                className="w-full min-h-[44px] px-3 rounded-xl border border-line bg-canvas text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  placeholder="Цена (сом)"
                  className="min-h-[44px] px-3 rounded-xl border border-line bg-canvas text-sm tabular-nums"
                />
                <select
                  value={newProdCatId}
                  onChange={(e) => setNewProdCatId(Number(e.target.value))}
                  className="min-h-[44px] px-2 rounded-xl border border-line bg-canvas text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-brass text-elevated text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Добавить товар
              </button>
            </form>

            <form
              onSubmit={handleAddCategory}
              className="rounded-2xl border border-line bg-elevated p-5 space-y-3"
            >
              <h3 className="text-base font-semibold text-ink">Категории ({categories.length})</h3>
              <ul className="text-sm text-muted space-y-1">
                {categories.map((c) => (
                  <li key={c.id}>· {c.name}</li>
                ))}
              </ul>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Новая категория"
                  className="flex-1 min-h-[44px] px-3 rounded-xl border border-line bg-canvas text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-ink text-elevated text-xs font-semibold"
                >
                  Добавить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: PRICING & CONFIGURATOR OPTIONS */}
      {tab === 'PRICING' && settings && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border border-line bg-elevated p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Базовые тарифы и ограничения</h2>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-brass text-elevated text-sm font-semibold flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Сохранить тарифы
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              {[
                { key: 'basePricePerM2', label: 'Цена полотна за м² (сом)' },
                { key: 'minOrderPrice', label: 'Мин. сумма заказа (сом)' },
                { key: 'packagingPercent', label: 'Упаковка (%)' },
                { key: 'packagingMin', label: 'Мин. упаковка (сом)' },
                { key: 'minSizeCm', label: 'Мин. размер (см)' },
                { key: 'maxSizeCm', label: 'Макс. размер (см)' },
                { key: 'baseLeadTimeDays', label: 'Базовый срок (дни)' },
                { key: 'oversizeThresholdCm', label: 'Порог усиления рамы (см)' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs text-muted mb-1">{field.label}</label>
                  <input
                    type="number"
                    value={Number(settings[field.key as keyof PricingSettings])}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        [field.key]: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-line bg-canvas tabular-nums"
                  />
                </div>
              ))}
            </div>
          </form>

          <div className="rounded-2xl border border-line bg-elevated p-5 space-y-4">
            <h2 className="text-lg font-semibold text-ink">
              Опции конфигуратора (формы, рамы, подсветка, надписи)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-line text-xs text-muted">
                  <tr>
                    <th className="p-3">Группа</th>
                    <th className="p-3">Название</th>
                    <th className="p-3">Модель цены</th>
                    <th className="p-3">Значение / Коэф.</th>
                    <th className="p-3">Активна</th>
                    <th className="p-3">Сохранить</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {options.map((opt) => (
                    <tr key={opt.id}>
                      <td className="p-3 text-xs font-mono text-muted">{opt.groupCode}</td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) =>
                            setOptions((prev) =>
                              prev.map((o) => (o.id === opt.id ? { ...o, name: e.target.value } : o))
                            )
                          }
                          className="w-full min-h-[38px] px-2.5 rounded-lg border border-line bg-canvas"
                        />
                      </td>
                      <td className="p-3 text-xs font-mono text-muted">{opt.priceModel}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          value={opt.priceValue}
                          onChange={(e) =>
                            setOptions((prev) =>
                              prev.map((o) =>
                                o.id === opt.id ? { ...o, priceValue: Number(e.target.value) } : o
                              )
                            )
                          }
                          className="w-24 min-h-[38px] px-2.5 rounded-lg border border-line bg-canvas tabular-nums"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={opt.active}
                          onChange={(e) =>
                            setOptions((prev) =>
                              prev.map((o) =>
                                o.id === opt.id ? { ...o, active: e.target.checked } : o
                              )
                            )
                          }
                          className="w-5 h-5 accent-[var(--accent-brass)]"
                        />
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleSaveOption(opt)}
                          className="min-h-[38px] px-3 rounded-lg bg-surface text-xs font-semibold text-ink hover:bg-brass hover:text-elevated"
                        >
                          Применить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {drawingTarget && (
        <ProductionDrawingModal
          order={drawingTarget.order}
          item={drawingTarget.item}
          onClose={() => setDrawingTarget(null)}
        />
      )}
    </div>
  );
}
