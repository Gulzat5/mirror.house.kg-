import { Link } from 'react-router-dom';
import { ExternalLink, MessageCircle, Send } from 'lucide-react';
import { SHOWROOM_ADDRESSES } from '../data/seedData';

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface/60 mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="font-display text-2xl font-semibold text-ink">mirror.house.kg</div>
            <p className="text-sm text-muted leading-relaxed">
              Изготавливаем зеркала любой формы и размера. Материалы лучшего качества, гарантия на
              подсветку, бесплатный замер, доставка и установка.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SHOWROOM_ADDRESSES.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] px-3.5 rounded-xl border border-line bg-elevated text-xs font-medium text-ink hover:border-line-strong flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-success" />
                WhatsApp {SHOWROOM_ADDRESSES.whatsappDisplay}
              </a>
              <a
                href="https://t.me/mirror_house_kg"
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] px-3.5 rounded-xl border border-line bg-elevated text-xs font-medium text-ink hover:border-line-strong flex items-center gap-2"
              >
                <Send className="w-4 h-4 text-brass" />
                Telegram
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">Магазин</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/configurator" className="hover:text-ink transition-colors">
                  Конфигуратор зеркала
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="hover:text-ink transition-colors">
                  Каталог и видеообзоры
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-ink transition-colors">
                  Корзина
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-ink transition-colors">
                  Мои заказы
                </Link>
              </li>
              <li>
                <Link to="/order-status" className="hover:text-ink transition-colors">
                  Статус заказа
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">Покупателям</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link to="/delivery" className="hover:text-ink transition-colors">
                  Доставка и оплата
                </Link>
              </li>
              <li>
                <Link to="/warranty" className="hover:text-ink transition-colors">
                  Гарантия и возврат
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-ink transition-colors">
                  Частые вопросы
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-ink transition-colors">
                  Контакты и шоурумы
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">Шоурумы в Бишкеке</h3>
            <div className="space-y-2 text-sm text-muted">
              <p>
                <a
                  href={SHOWROOM_ADDRESSES.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink inline-flex items-center gap-1 underline decoration-line-strong"
                >
                  <span>Шоурум 1: {SHOWROOM_ADDRESSES.showroom1}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </p>
              <p>
                <a
                  href={SHOWROOM_ADDRESSES.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink inline-flex items-center gap-1 underline decoration-line-strong"
                >
                  <span>Шоурум 2: {SHOWROOM_ADDRESSES.showroom2}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </p>
              <p className="tabular-nums font-medium text-ink">
                {SHOWROOM_ADDRESSES.phoneDisplay}
              </p>
              <p>Пн–Сб: 09:30 — 19:00</p>
              <p className="pt-2">
                <Link to="/admin" className="text-xs text-subtle hover:text-ink underline">
                  Вход для сотрудников цеха
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted">
          <span>© 2026 mirror.house.kg. Все цены указаны в сомах (KGS).</span>
          <span>Гарантия на подсветку, бесплатный замер, доставка и установка.</span>
        </div>
      </div>
    </footer>
  );
}
