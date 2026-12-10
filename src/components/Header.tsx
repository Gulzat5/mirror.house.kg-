import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Header() {
  const { cartCount, myOrderNumbers } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b ${
      isActive
        ? 'text-ink border-brass'
        : 'text-muted border-transparent hover:text-ink hover:border-line-strong'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b border-line no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          mirror.house.kg
        </Link>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-7" aria-label="Основная навигация">
          <NavLink to="/catalog" className={navClass}>
            Каталог
          </NavLink>
          <NavLink to="/delivery" className={navClass}>
            Доставка
          </NavLink>
          <NavLink to="/order-status" className={navClass}>
            Статус заказа
          </NavLink>
          <NavLink to="/cart" className={navClass}>
            {cartCount > 0 ? `Корзина (${cartCount})` : 'Корзина'}
          </NavLink>
          <NavLink to="/my-orders" className={navClass}>
            {myOrderNumbers.length > 0 ? `Мои заказы (${myOrderNumbers.length})` : 'Мои заказы'}
          </NavLink>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/configurator"
            className="min-h-[42px] px-4 sm:px-5 rounded-xl bg-brass text-elevated text-xs sm:text-sm font-semibold hover:bg-brass-hover transition-colors flex items-center whitespace-nowrap shrink-0"
          >
            Собрать зеркало
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden min-w-[44px] min-h-[44px] rounded-xl border border-line bg-elevated flex items-center justify-center text-ink"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-line bg-elevated px-4 py-4 space-y-1"
          aria-label="Мобильная навигация"
        >
          {[
            { to: '/catalog', label: 'Каталог зеркал' },
            { to: '/configurator', label: 'Конфигуратор «Собери свое зеркало»' },
            { to: '/cart', label: cartCount > 0 ? `Корзина (${cartCount})` : 'Корзина' },
            {
              to: '/my-orders',
              label:
                myOrderNumbers.length > 0 ? `Мои заказы (${myOrderNumbers.length})` : 'Мои заказы',
            },
            { to: '/order-status', label: 'Проверить статус заказа' },
            { to: '/delivery', label: 'Доставка и оплата' },
            { to: '/warranty', label: 'Гарантия и возврат' },
            { to: '/faq', label: 'Частые вопросы' },
            { to: '/contacts', label: 'Контакты мастерской' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block min-h-[48px] px-3 py-3 rounded-xl text-base font-medium text-ink hover:bg-surface"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
