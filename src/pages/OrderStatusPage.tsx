import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Search } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';
import { formatKgs } from '../lib/priceCalculator';
import type { OrderRecord, OrderStatus } from '../types/mirror';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Новый заказ',
  DESIGN_APPROVED: 'Чертёж согласован',
  PREPAID: 'Предоплата получена',
  IN_PRODUCTION: 'В производстве',
  PACKAGING: 'Упаковка в обрешётку',
  SHIPPED: 'Передано в доставку',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменён',
};

export function OrderStatusPage() {
  const [searchParams] = useSearchParams();
  const { rememberOrderNumbers } = useStore();
  const urlNumber = searchParams.get('number');
  const urlPhone = searchParams.get('phone');

  const [number, setNumber] = useState(urlNumber || 'MR-2026-000104');
  const [phone, setPhone] = useState(urlPhone || '+996 (550) 24-18-90');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runLookup = async (targetNumber: string, targetPhone: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(targetNumber, targetPhone);
      setOrder(res);
      rememberOrderNumbers([res.number]);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Заказ не найден');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlNumber && urlPhone) {
      setNumber(urlNumber);
      setPhone(urlPhone);
      runLookup(urlNumber, urlPhone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlNumber, urlPhone]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(number, phone);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-medium text-brass mb-1">Проверка готовности</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Статус заказа
        </h1>
        <p className="text-sm text-muted mt-1">
          Введите номер заказа (например, MR-2026-000104) и телефон, указанный при оформлении.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="rounded-2xl border border-line bg-elevated p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 mb-8"
      >
        <div className="sm:col-span-5">
          <label htmlFor="st-num" className="block text-xs font-medium text-muted mb-1">
            Номер заказа
          </label>
          <input
            id="st-num"
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="MR-2026-000104"
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-line bg-canvas text-sm font-mono text-ink"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="st-phone" className="block text-xs font-medium text-muted mb-1">
            Телефон
          </label>
          <input
            id="st-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+996 (555) 24-18-90"
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-line bg-canvas text-sm tabular-nums text-ink"
          />
        </div>
        <div className="sm:col-span-3 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-4 rounded-xl bg-brass text-elevated text-sm font-semibold hover:bg-brass-hover transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Найти</span>
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="p-4 rounded-2xl border border-danger/30 bg-danger-soft text-danger text-sm">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-line bg-elevated p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line">
            <div>
              <div className="text-xs text-muted font-mono">{order.number}</div>
              <h2 className="text-xl font-semibold text-ink mt-0.5">
                {ORDER_STATUS_LABELS[order.status]}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted">Сумма заказа</div>
              <div className="text-lg font-bold tabular-nums">{formatKgs(order.total)}</div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">Этапы выполнения</h3>
            <ol className="space-y-3">
              {order.history.map((h) => (
                <li key={h.id} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-brass shrink-0 mt-1" />
                  <div className="flex-1">
                    <div className="font-medium text-ink">
                      {ORDER_STATUS_LABELS[h.toStatus]}
                    </div>
                    <div className="text-xs text-muted">{h.note}</div>
                  </div>
                  <div className="text-xs text-subtle tabular-nums flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />
                    {new Date(h.createdAt).toLocaleDateString('ru-RU')}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
