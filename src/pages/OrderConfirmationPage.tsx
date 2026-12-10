import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { formatKgs } from '../lib/priceCalculator';
import type { OrderRecord } from '../types/mirror';

export function OrderConfirmationPage() {
  const { number } = useParams();
  const location = useLocation();
  const order = (location.state as { order?: OrderRecord } | null)?.order;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-2xl border border-line bg-elevated p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-success-soft text-success mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <p className="text-xs font-medium text-brass mb-1">Заказ принят в работу</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Заказ {number} оформлен
          </h1>
          <p className="text-sm text-muted mt-2">
            Мы получили спецификацию и уже формируем производственный чертёж. Менеджер свяжется с
            вами по телефону в рабочее время.
          </p>
        </div>

        {order && (
          <div className="rounded-xl bg-surface p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted">Получатель</span>
              <span className="font-medium text-ink">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Телефон</span>
              <span className="font-medium text-ink tabular-nums">{order.customerPhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Доставка</span>
              <span className="font-medium text-ink text-right">{order.deliveryMethodName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Оплата</span>
              <span className="font-medium text-ink text-right">{order.paymentMethodName}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-line font-semibold">
              <span>Итого</span>
              <span className="tabular-nums">{formatKgs(order.total)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/my-orders"
            className="min-h-[48px] px-6 rounded-xl bg-ink text-elevated font-medium text-sm flex items-center justify-center gap-2"
          >
            <span>Мои заказы</span>
          </Link>
          <Link
            to={`/order-status?number=${encodeURIComponent(number || '')}${
              order?.customerPhone ? `&phone=${encodeURIComponent(order.customerPhone)}` : ''
            }`}
            className="min-h-[48px] px-6 rounded-xl border border-line bg-canvas text-ink font-medium text-sm flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Отслеживать статус</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
