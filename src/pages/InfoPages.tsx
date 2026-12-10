import { Link } from 'react-router-dom';
import {
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { SHOWROOM_ADDRESSES } from '../data/seedData';

export function DeliveryPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div>
        <p className="text-xs font-medium text-brass mb-1">Логистика и расчёт</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Доставка, установка и оплата
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl border border-line bg-elevated space-y-2">
          <MapPin className="w-5 h-5 text-brass" />
          <h2 className="text-base font-semibold text-ink">Самовывоз из шоурумов</h2>
          <p className="text-sm text-muted">
            Бесплатно: {SHOWROOM_ADDRESSES.showroom1} и {SHOWROOM_ADDRESSES.showroom2}. Проверим
            подсветку и поможем с погрузкой.
          </p>
          <a
            href={SHOWROOM_ADDRESSES.twoGisUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brass hover:underline"
          >
            <span>Посмотреть на карте 2GIS</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="p-5 rounded-2xl border border-line bg-elevated space-y-2">
          <Truck className="w-5 h-5 text-brass" />
          <h2 className="text-base font-semibold text-ink">Замер, доставка и установка</h2>
          <p className="text-sm text-muted">
            Бесплатный замер, доставка и монтаж по городу. Спецтранспорт с пирамидой для стекла.
          </p>
        </div>
        <div className="p-5 rounded-2xl border border-line bg-elevated space-y-2">
          <ShieldCheck className="w-5 h-5 text-brass" />
          <h2 className="text-base font-semibold text-ink">По всему Кыргызстану</h2>
          <p className="text-sm text-muted">
            Отправляем в Ош, Каракол, Талас, Нарын, Джалал-Абад в жёсткой деревянной обрешётке с
            полной страховкой груза.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-2xl border border-line bg-surface space-y-3">
        <h2 className="text-lg font-semibold text-ink">Как мы упаковываем зеркала</h2>
        <p className="text-sm text-muted leading-relaxed">
          Каждое зеркало оборачивается в два слоя воздушно-пузырчатой плёнки, на углы и кромку
          надеваются демпферные профили из вспененного полиэтилена, а сверху собирается
          пятислойный гофрокороб. Для междугородней отправки плотник собирает индивидуальную
          деревянную обрешётку — 99,8% посылок доезжают без единой царапины.
        </p>
      </div>
    </div>
  );
}

export function WarrantyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div>
        <p className="text-xs font-medium text-brass mb-1">Условия качества</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Гарантия и возврат
        </h1>
      </div>

      <div className="space-y-4">
        <div className="p-6 rounded-2xl border border-line bg-elevated space-y-2">
          <h2 className="text-lg font-semibold text-ink">Гарантия на подсветку 24 месяца</h2>
          <p className="text-sm text-muted leading-relaxed">
            Мы даём официальную гарантию 2 года на отсутствие потемнения амальгамы, исправность
            светодиодной ленты, сенсорных кнопок, диммера и блока питания. При наступлении
            гарантийного случая меняем элемент бесплатно за 1–2 дня.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-line bg-elevated space-y-2">
          <h2 className="text-lg font-semibold text-ink">Возврат готовых и индивидуальных зеркал</h2>
          <p className="text-sm text-muted leading-relaxed">
            Готовые зеркала со склада можно вернуть или обменять в течение 14 дней при сохранении
            товарного вида и упаковки. Зеркала, изготовленные через конфигуратор по вашим
            размерам, с выбранной надписью или формой, возврату не подлежат, если в них нет
            производственного брака.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-line bg-elevated space-y-2">
          <h2 className="text-lg font-semibold text-ink">Если зеркало повредилось при доставке</h2>
          <p className="text-sm text-muted leading-relaxed">
            Осмотрите зеркало при курьере или при получении в транспортной компании до подписания
            накладной. При обнаружении скола или трещины мы бесплатно изготовим и отправим замену.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const items = [
    {
      q: 'Можно ли вешать зеркало с подсветкой во влажную ванную?',
      a: 'Да. Мы используем влагостойкое полотно AGC на серебряной основе и герметичную LED-ленту класса IP65 с закрытым блоком питания.',
    },
    {
      q: 'Какой размер выбрать для ванной над раковиной?',
      a: 'Самые удобные размеры — 60×80 см, 70×90 см или круг диаметром 70–80 см. Ширину зеркала лучше подбирать близкой к ширине тумбы.',
    },
    {
      q: 'Как подключается подсветка к электросети?',
      a: 'С тыльной стороны зеркала выведен кабель 220V. Его можно подключить напрямую к выводу из стены (при ремонте) или мы установим провод с вилкой в розетку.',
    },
    {
      q: 'Сколько времени занимает изготовление на заказ?',
      a: 'Стандартный срок — 4 рабочих дня. При добавлении рамы из массива, LED-неона или крупного размера свыше 140 см срок составляет 6–8 рабочих дней.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex items-center gap-3">
        <HelpCircle className="w-7 h-7 text-brass" />
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Частые вопросы
        </h1>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.q} className="p-5 rounded-2xl border border-line bg-elevated space-y-1.5">
            <h2 className="text-base font-semibold text-ink">{item.q}</h2>
            <p className="text-sm text-muted leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div>
        <Link
          to="/configurator"
          className="inline-flex min-h-[48px] px-6 rounded-xl bg-brass text-elevated font-semibold text-sm items-center"
        >
          Собрать зеркало в конфигураторе
        </Link>
      </div>
    </div>
  );
}

export function ContactsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div>
        <p className="text-xs font-medium text-brass mb-1">Мастерская mirror.house.kg</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Контакты и шоурумы
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl border border-line bg-elevated space-y-4">
          <h2 className="text-lg font-semibold text-ink">Наши адреса в Бишкеке</h2>
          <div className="space-y-3 text-sm">
            <div>
              <div className="font-semibold text-ink">Шоурум 1</div>
              <a
                href={SHOWROOM_ADDRESSES.twoGisUrl}
                target="_blank"
                rel="noreferrer"
                className="text-brass hover:underline inline-flex items-center gap-1.5"
              >
                <span>{SHOWROOM_ADDRESSES.showroom1}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div>
              <div className="font-semibold text-ink">Шоурум 2</div>
              <a
                href={SHOWROOM_ADDRESSES.twoGisUrl}
                target="_blank"
                rel="noreferrer"
                className="text-brass hover:underline inline-flex items-center gap-1.5"
              >
                <span>{SHOWROOM_ADDRESSES.showroom2}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="pt-2 border-t border-line space-y-1">
            <p className="text-sm text-ink font-semibold tabular-nums">
              WhatsApp / тел.: {SHOWROOM_ADDRESSES.phoneDisplay}
            </p>
            <p className="text-sm text-muted">Пн–Сб: 09:30 – 19:00</p>
          </div>

          <a
            href={SHOWROOM_ADDRESSES.twoGisUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] px-4 rounded-xl border border-line bg-surface text-xs font-semibold text-ink hover:border-brass items-center gap-2"
          >
            <MapPin className="w-4 h-4 text-brass" />
            <span>Построить маршрут в 2GIS</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="p-6 rounded-2xl border border-line bg-elevated space-y-4">
          <h2 className="text-lg font-semibold text-ink">Бесплатный замер и консультация</h2>
          <p className="text-sm text-muted">
            Пришлите фото стены или эскиз в WhatsApp — мастер подскажет оптимальный размер,
            оттенок подсветки и запишет на бесплатный замер.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={SHOWROOM_ADDRESSES.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-5 rounded-xl bg-surface border border-line text-sm font-semibold text-ink flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-success" />
              WhatsApp {SHOWROOM_ADDRESSES.whatsappDisplay}
            </a>
            <a
              href="https://t.me/mirror_house_kg"
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-5 rounded-xl bg-surface border border-line text-sm font-semibold text-ink flex items-center gap-2"
            >
              <Send className="w-4 h-4 text-brass" />
              Telegram
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

