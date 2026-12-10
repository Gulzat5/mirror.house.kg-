import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  PackageCheck,
  Phone,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import { api } from '../api/client';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { ProductionDrawingModal } from '../components/ProductionDrawingModal';
import { useStore } from '../context/StoreContext';
import { formatKgs } from '../lib/priceCalculator';
import { ORDER_STATUS_LABELS } from './OrderStatusPage';
import type { OrderItemRecord, OrderRecord, OrderStatus, PaymentStatus } from '../types/mirror';

type OrderFilterTab = 'ALL' | 'ACTIVE' | 'DELIVERED';

const ACTIVE_STATUSES: OrderStatus[] = [
  'NEW',
  'DESIGN_APPROVED',
  'PREPAID',
  'IN_PRODUCTION',
  'PACKAGING',
  'SHIPPED',
];

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: 'Оплата при получении',
  PREPAID: 'Предоплата 50%',
  PAID: 'Оплачено полностью',
  REFUNDED: 'Возврат средств',
};

function formatKgPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let body = digits;
  if (body.startsWith('996')) body = body.slice(3);
  else if (body.startsWith('0')) body = body.slice(1);
  body = body.slice(0, 9);

  if (!body.length) return '';
  let formatted = '+996';
  if (body.length > 0) formatted += ` (${body.slice(0, 3)}`;
  if (body.length >= 3) formatted += ')';
  if (body.length > 3) formatted += ` ${body.slice(3, 5)}`;
  if (body.length > 5) formatted += `-${body.slice(5, 7)}`;
  if (body.length > 7) formatted += `-${body.slice(7, 9)}`;
  return formatted;
}

function getStatusTone(status: OrderStatus): string {
  if (status === 'DELIVERED') return 'bg-success-soft text-success border-success/20';
  if (status === 'CANCELLED') return 'bg-danger-soft text-danger border-danger/20';
  return 'bg-brass-soft text-brass border-brass/25';
}

export function MyOrdersPage() {
  const navigate = useNavigate();
  const { myOrderNumbers, rememberOrderNumbers, showToast } = useStore();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderFilterTab>('ALL');
  const [expandedHistory, setExpandedHistory] = useState<Record<number, boolean>>({});
  const [drawingTarget, setDrawingTarget] = useState<{
    order: OrderRecord;
    item: OrderItemRecord;
  } | null>(null);

  const [showPhoneLookup, setShowPhoneLookup] = useState(false);
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getOrdersByNumbers(myOrderNumbers)
      .then((res) => {
        if (!cancelled) setOrders(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [myOrderNumbers]);

  const activeOrders = useMemo(
    () => orders.filter((o) => ACTIVE_STATUSES.includes(o.status)),
    [orders]
  );
  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === 'DELIVERED'),
    [orders]
  );

  const visibleOrders = useMemo(() => {
    if (filter === 'ACTIVE') return activeOrders;
    if (filter === 'DELIVERED') return deliveredOrders;
    return orders;
  }, [filter, orders, activeOrders, deliveredOrders]);

  const handleFindByPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const found = await api.findOrdersByPhone(lookupPhone);
      rememberOrderNumbers(found.map((o) => o.number));
      showToast(`Найдено заказов: ${found.length}`);
      setShowPhoneLookup(false);
      setLookupPhone('');
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Не удалось найти заказы');
    } finally {
      setLookupLoading(false);
    }
  };

  const toggleHistory = (orderId: number) => {
    setExpandedHistory((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-brass mb-1">История покупок</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Мои заказы
          </h1>
          <p className="text-sm text-muted mt-1">
            Здесь собраны все ваши оформленные заказы в работе и уже доставленные зеркала.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setShowPhoneLookup((v) => !v);
              setLookupError(null);
            }}
            className="min-h-[44px] px-4 rounded-xl border border-line bg-elevated text-sm font-medium text-ink hover:border-line-strong transition-colors flex items-center gap-2"
          >
            <Phone className="w-4 h-4 text-brass" />
            <span>Найти по телефону</span>
          </button>
          <Link
            to="/configurator"
            className="min-h-[44px] px-4 rounded-xl bg-brass text-elevated text-sm font-semibold hover:bg-brass-hover transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Собрать новое зеркало</span>
          </Link>
        </div>
      </div>

      {showPhoneLookup && (
        <form
          onSubmit={handleFindByPhone}
          className="mb-6 rounded-2xl border border-line bg-elevated p-5 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label htmlFor="my-orders-phone" className="block text-xs font-medium text-muted mb-1">
              Введите номер телефона, который вы указывали при оформлении заказа
            </label>
            <input
              id="my-orders-phone"
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(formatKgPhoneMask(e.target.value))}
              placeholder="+996 (550) 24-18-90"
              className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-sm tabular-nums text-ink"
            />
            {lookupError && <p className="mt-1.5 text-xs text-danger">{lookupError}</p>}
          </div>
          <button
            type="submit"
            disabled={lookupLoading}
            className="min-h-[48px] px-5 rounded-xl bg-ink text-elevated text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>{lookupLoading ? 'Ищем...' : 'Показать заказы'}</span>
          </button>
        </form>
      )}

      {/* Filter Tabs */}
      <div
        className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-line"
        role="tablist"
        aria-label="Фильтр заказов"
      >
        {(
          [
            { key: 'ALL', label: `Все заказы (${orders.length})` },
            { key: 'ACTIVE', label: `Оформленные и в работе (${activeOrders.length})` },
            { key: 'DELIVERED', label: `Доставленные (${deliveredOrders.length})` },
          ] as Array<{ key: OrderFilterTab; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.key)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors border ${
                active
                  ? 'bg-ink text-elevated border-ink'
                  : 'bg-elevated text-ink border-line hover:border-line-strong'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-52 rounded-2xl border border-line bg-surface animate-pulse"
            />
          ))}
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-line bg-elevated p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-surface mx-auto flex items-center justify-center">
            <PackageCheck className="w-7 h-7 text-muted" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-ink">
            {filter === 'DELIVERED'
              ? 'Доставленных заказов пока нет'
              : filter === 'ACTIVE'
              ? 'Нет оформленных заказов в работе'
              : 'Список заказов пока пуст'}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Оформите заказ в каталоге или конфигураторе — он сразу появится здесь с отслеживанием
            всех этапов производства и доставки.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {filter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setFilter('ALL')}
                className="min-h-[48px] px-5 rounded-xl border border-line bg-canvas text-sm font-medium text-ink"
              >
                Показать все заказы
              </button>
            )}
            <Link
              to="/catalog"
              className="min-h-[48px] px-5 rounded-xl bg-brass text-elevated text-sm font-semibold flex items-center"
            >
              Перейти в каталог
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order) => {
            const isExpanded = Boolean(expandedHistory[order.id]);
            const latestStage = order.history[order.history.length - 1];
            const isDelivered = order.status === 'DELIVERED';

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-line bg-elevated p-5 sm:p-6 space-y-5"
              >
                {/* Top Summary Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-ink">{order.number}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${getStatusTone(
                          order.status
                        )}`}
                      >
                        {isDelivered ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="text-xs text-muted tabular-nums">
                        от{' '}
                        {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="text-xs text-muted">
                      {order.customerName} ·{' '}
                      <span className="tabular-nums">{order.customerPhone}</span>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <div className="text-xl font-bold text-ink tabular-nums">
                      {formatKgs(order.total)}
                    </div>
                    <div className="text-xs text-muted">
                      {PAYMENT_STATUS_LABELS[order.paymentStatus]} · {order.paymentMethodName}
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <ul className="divide-y divide-line">
                  {order.items.map((item) => {
                    const dims =
                      item.config.shape === 'CIRCLE'
                        ? `Ø ${item.config.diameterCm} см`
                        : `${item.config.widthCm} × ${item.config.heightCm} см`;

                    return (
                      <li
                        key={item.id}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-4"
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-16 h-20 rounded-xl bg-surface p-1.5 shrink-0">
                            <MirrorSvgPreview
                              config={item.config}
                              lightOn
                              compact
                              showDimensions={false}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="text-xs text-muted">
                              {item.kind === 'CUSTOM' ? 'Индивидуальный заказ' : 'Готовое со склада'}{' '}
                              · <span className="tabular-nums">{dims}</span> ·{' '}
                              <span className="tabular-nums">{item.quantity} шт.</span>
                            </div>
                            <div className="text-base font-semibold text-ink truncate">
                              {item.title}
                            </div>
                            {item.config.engraving?.text && (
                              <div className="text-xs text-muted mt-0.5">
                                Надпись: «{item.config.engraving.text}»
                              </div>
                            )}
                            <div className="text-sm font-semibold text-ink tabular-nums mt-1 sm:hidden">
                              {formatKgs(item.unitPrice * item.quantity)}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <span className="hidden sm:inline-block text-sm font-semibold text-ink tabular-nums mr-2">
                            {formatKgs(item.unitPrice * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setDrawingTarget({ order, item })}
                            className="min-h-[42px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:border-line-strong transition-colors flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 text-brass" />
                            <span>Чертёж</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate('/configurator', { state: { presetConfig: item.config } })
                            }
                            className="min-h-[42px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:border-line-strong transition-colors"
                          >
                            Собрать такое же
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Delivery & Stage History Footer */}
                <div className="rounded-xl bg-surface p-4 space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2 text-ink">
                      <Truck className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">{order.deliveryMethodName}:</span>{' '}
                        <span className="text-muted">{order.deliveryAddress}</span>
                        {order.deliveryPrice > 0 && (
                          <span className="text-muted tabular-nums">
                            {' '}
                            (доставка {formatKgs(order.deliveryPrice)})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleHistory(order.id)}
                        className="inline-flex items-center gap-1 font-medium text-ink hover:text-brass transition-colors py-1"
                      >
                        <span>
                          {isExpanded
                            ? 'Скрыть этапы'
                            : `Этапы выполнения (${order.history.length})`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <Link
                        to={`/order-status?number=${encodeURIComponent(
                          order.number
                        )}&phone=${encodeURIComponent(order.customerPhone)}`}
                        className="font-medium text-brass hover:underline py-1"
                      >
                        Страница статуса
                      </Link>
                    </div>
                  </div>

                  {order.customerComment && (
                    <div className="text-muted border-t border-line/70 pt-2">
                      Комментарий: {order.customerComment}
                    </div>
                  )}

                  {!isExpanded && latestStage && (
                    <div className="flex items-center justify-between gap-3 border-t border-line/70 pt-2 text-muted">
                      <span>
                        Последнее обновление:{' '}
                        <strong className="text-ink font-medium">
                          {ORDER_STATUS_LABELS[latestStage.toStatus]}
                        </strong>{' '}
                        — {latestStage.note}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {new Date(latestStage.createdAt).toLocaleDateString('ru-RU')}
                      </span>
                    </div>
                  )}

                  {isExpanded && (
                    <ol className="space-y-2.5 border-t border-line/70 pt-3">
                      {order.history.map((h) => (
                        <li key={h.id} className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-brass shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-ink">
                                {ORDER_STATUS_LABELS[h.toStatus]}
                              </span>
                              <span className="text-muted"> — {h.note}</span>
                            </div>
                          </div>
                          <span className="text-subtle tabular-nums shrink-0">
                            {new Date(h.createdAt).toLocaleDateString('ru-RU')}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </article>
            );
          })}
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
