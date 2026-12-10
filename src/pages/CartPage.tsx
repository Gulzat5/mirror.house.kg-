import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { useStore } from '../context/StoreContext';
import { formatKgs } from '../lib/priceCalculator';

export function CartPage() {
  const { cart, cartSubtotal, cartWeightKg, updateCartQuantity, removeFromCart } = useStore();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-surface mx-auto flex items-center justify-center">
          <ShoppingBag className="w-7 h-7 text-muted" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-ink">Корзина пока пуста</h1>
        <p className="text-muted max-w-md mx-auto">
          Соберите зеркало по своим размерам за 3 минуты или выберите готовое со склада.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to="/configurator"
            className="min-h-[48px] px-6 rounded-xl bg-brass text-elevated font-semibold text-sm flex items-center"
          >
            Собрать свое зеркало
          </Link>
          <Link
            to="/catalog"
            className="min-h-[48px] px-6 rounded-xl border border-line bg-elevated text-ink font-medium text-sm flex items-center"
          >
            Перейти в каталог
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-8">Корзина</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-line bg-elevated p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <div className="w-24 h-28 rounded-xl bg-surface p-2 shrink-0 mx-auto sm:mx-0">
                <MirrorSvgPreview
                  config={item.config}
                  lightOn
                  compact
                  showDimensions={false}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted mb-0.5">
                  {item.kind === 'CUSTOM' ? 'Индивидуальный заказ' : 'Готовое со склада'} ·{' '}
                  <span className="tabular-nums">{item.weightKg} кг</span> · Готовность{' '}
                  {item.leadTimeDays} дн.
                </div>
                <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                {item.config.engraving?.text && (
                  <p className="text-xs text-muted mt-1">
                    Надпись: «{item.config.engraving.text}»
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center border border-line rounded-xl bg-canvas min-h-[44px]">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="w-11 h-11 text-base font-medium text-ink hover:bg-surface rounded-l-xl"
                      aria-label="Уменьшить количество"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="w-11 h-11 text-base font-medium text-ink hover:bg-surface rounded-r-xl"
                      aria-label="Увеличить количество"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-base font-semibold text-ink tabular-nums">
                      {formatKgs(item.unitPrice * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="min-w-[44px] min-h-[44px] rounded-xl text-muted hover:text-danger hover:bg-danger-soft flex items-center justify-center transition-colors"
                      aria-label={`Удалить ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-line bg-elevated p-5 space-y-4 sticky top-24">
          <h2 className="text-lg font-semibold text-ink">Итог заказа</h2>
          <dl className="space-y-2 text-sm border-b border-line pb-4">
            <div className="flex justify-between">
              <dt className="text-muted">Товары</dt>
              <dd className="font-medium tabular-nums">{formatKgs(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Общий вес</dt>
              <dd className="font-medium tabular-nums">{cartWeightKg} кг</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Доставка</dt>
              <dd className="text-muted">Рассчитаем далее</dd>
            </div>
          </dl>

          <Link
            to="/checkout"
            className="w-full min-h-[52px] px-6 rounded-xl bg-brass text-elevated font-semibold text-base hover:bg-brass-hover transition-colors flex items-center justify-center gap-2"
          >
            <span>Оформить заказ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
