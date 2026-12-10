import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
  MessageCircle,
  Send,
  ExternalLink,
} from 'lucide-react';
import { api } from '../api/client';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { VideoReviewCard } from '../components/VideoReviewCard';
import { useStore } from '../context/StoreContext';
import {
  DEFAULT_MIRROR_CONFIG,
  SHOWROOM_ADDRESSES,
  SHOWROOM_VIDEOS,
} from '../data/seedData';
import { calculateMirrorPrice, formatKgs } from '../lib/priceCalculator';
import type { MirrorConfig, Product } from '../types/mirror';

export function HomePage() {
  const navigate = useNavigate();
  const { options, settings } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [heroLightOn, setHeroLightOn] = useState(true);

  useEffect(() => {
    api.getCatalog().then((res) => {
      setProducts(res.products.filter((p) => p.popular).slice(0, 6));
    });
  }, []);

  const openPresetInConfigurator = (config: MirrorConfig) => {
    const encoded = encodeURIComponent(JSON.stringify(config));
    navigate(`/configurator?preset=${encoded}`);
  };

  return (
    <div>
      {/* SECTION 1: HERO (Split layout with immediate 3-second clarity) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-brass mb-3">
              Зеркальная мастерская в Бишкеке · Бесплатный замер, доставка и установка
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink leading-[1.08] tracking-tight">
              Изготавливаем зеркала любой формы и размера
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Используем материалы лучшего качества, даём гарантию на подсветку, выполняем
              бесплатный замер, доставку и установку. Соберите своё зеркало в конфигураторе и сразу
              узнайте цену в сомах.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                to="/configurator"
                className="min-h-[52px] px-7 rounded-xl bg-brass text-elevated font-semibold text-base hover:bg-brass-hover transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Собрать свое зеркало</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog"
                className="min-h-[52px] px-6 rounded-xl border border-line bg-elevated text-ink font-medium text-base hover:border-line-strong transition-colors flex items-center justify-center whitespace-nowrap"
              >
                Каталог и обзоры
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-line grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="font-semibold text-ink">Бесплатный замер</div>
                <div className="text-xs text-muted mt-0.5">Выезд, доставка и монтаж</div>
              </div>
              <div>
                <div className="font-semibold text-ink">Материалы премиум</div>
                <div className="text-xs text-muted mt-0.5">Влагостойкое полотно AGC</div>
              </div>
              <div>
                <div className="font-semibold text-ink">Гарантия на свет</div>
                <div className="text-xs text-muted mt-0.5">24 месяца на LED и блок</div>
              </div>
            </div>
          </div>

          {/* Right Hero Showcase: Interactive SVG Mirror + Quick Switch */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 rounded-2xl border border-line bg-elevated p-5 sm:p-7 flex flex-col justify-between shadow-[var(--shadow-soft)]">
              <div className="h-[300px] sm:h-[360px]">
                <MirrorSvgPreview
                  config={{
                    ...DEFAULT_MIRROR_CONFIG,
                    shape: 'ARCH',
                    widthCm: 70,
                    heightCm: 160,
                    frame: { material: 'ALUMINUM', color: 'BRASS' },
                    light: {
                      type: 'FLOATING',
                      temperature: 'WARM',
                      touchSwitch: true,
                      dimmer: true,
                      defog: false,
                    },
                  }}
                  lightOn={heroLightOn}
                  showDimensions
                />
              </div>

              <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-muted">
                  Арка 70×160 см · Рама латунь · Парящая LED
                </div>
                <button
                  type="button"
                  onClick={() => setHeroLightOn((v) => !v)}
                  className="min-h-[40px] px-3.5 rounded-lg border border-line bg-surface text-xs font-medium text-ink hover:border-brass transition-colors"
                >
                  {heroLightOn ? 'Выключить подсветку' : 'Включить подсветку'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: VIDEO REVIEWS OF FINISHED MIRRORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-line">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-brass mb-1.5">Шоурум и установленные работы</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              Живые видеообзоры готовых зеркал
            </h2>
          </div>
          <Link
            to="/catalog#video-gallery"
            className="text-sm font-semibold text-ink hover:text-brass transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Смотреть все видео и фото в каталоге</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SHOWROOM_VIDEOS.map((video) => (
            <VideoReviewCard
              key={video.id}
              video={video}
              onConfigureLikeThis={openPresetInConfigurator}
            />
          ))}
        </div>
      </section>

      {/* SECTION 3: POPULAR READY & TEMPLATE MODELS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-line">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-brass mb-1.5">Склад и индивидуальные шаблоны</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              Популярные модели
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-semibold text-ink hover:text-brass transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Весь каталог</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const estPrice =
              product.price ??
              (settings
                ? calculateMirrorPrice(product.defaultConfig, options, settings).total
                : 0);

            return (
              <article
                key={product.id}
                className="rounded-2xl border border-line bg-elevated p-5 flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] transition-all"
              >
                <div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="block h-56 rounded-xl bg-surface/80 p-4 mb-4"
                  >
                    <MirrorSvgPreview
                      config={product.defaultConfig}
                      lightOn
                      compact
                      showDimensions={false}
                    />
                  </Link>

                  <div className="text-xs text-muted mb-1 flex items-center gap-1.5">
                    <span>{product.categoryName ?? 'Зеркала'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.kind === 'READY' ? 'В наличии' : 'Под заказ'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {product.defaultConfig.shape === 'CIRCLE'
                        ? `Ø ${product.widthCm} см`
                        : `${product.widthCm}×${product.heightCm} см`}
                    </span>
                  </div>

                  <Link to={`/product/${product.slug}`}>
                    <h3 className="text-base font-semibold text-ink hover:text-brass transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                </div>

                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-3">
                  <div className="text-base font-semibold text-ink tabular-nums">
                    {product.kind === 'READY' ? formatKgs(estPrice) : `от ${formatKgs(estPrice)}`}
                  </div>
                  <Link
                    to={
                      product.kind === 'READY'
                        ? `/product/${product.slug}`
                        : `/configurator?template=${product.slug}`
                    }
                    className="min-h-[42px] px-4 rounded-xl bg-surface text-xs font-semibold text-ink hover:bg-brass hover:text-elevated transition-colors flex items-center whitespace-nowrap shrink-0"
                  >
                    {product.kind === 'READY' ? 'Подробнее' : 'Настроить'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS (3 STEPS) + SHOWROOMS, TRUST & REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-line">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium text-brass mb-1.5">Простой процесс</p>
              <h2 className="font-display text-3xl font-semibold text-ink">
                От идеи до установки за 3 шага
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  num: '01.',
                  title: 'Соберите модель на телефоне',
                  text: 'Выберите форму, укажите ширину и высоту в см, примерьте подсветку и надпись. Цена обновится мгновенно.',
                },
                {
                  num: '02.',
                  title: 'Бесплатный замер и точный чертёж',
                  text: 'При необходимости мастер приедет на замер бесплатно, а цех получит точный производственный чертёж.',
                },
                {
                  num: '03.',
                  title: 'Доставка и установка под ключ',
                  text: 'Бережно привезём в защитной упаковке и аккуратно установим зеркало с подключением подсветки.',
                },
              ].map((step) => (
                <div key={step.num} className="p-4 rounded-2xl border border-line bg-elevated">
                  <div className="text-sm font-semibold text-ink">
                    <span className="text-brass mr-1.5 tabular-nums">{step.num}</span>
                    {step.title}
                  </div>
                  <p className="text-sm text-muted mt-1">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-medium text-brass mb-1.5">Надёжность и шоурумы</p>
              <h2 className="font-display text-3xl font-semibold text-ink">
                Почему клиенты заказывают у нас
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-line bg-elevated space-y-2">
                <ShieldCheck className="w-5 h-5 text-brass" />
                <div className="text-sm font-semibold text-ink">Гарантия на подсветку</div>
                <p className="text-xs text-muted">
                  Заменим блок питания или LED-ленту бесплатно в течение 24 месяцев.
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-line bg-elevated space-y-2">
                <Truck className="w-5 h-5 text-brass" />
                <div className="text-sm font-semibold text-ink">Замер, доставка, монтаж</div>
                <p className="text-xs text-muted">
                  Бесплатный замер по городу, доставка и установка опытными мастерами.
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-line bg-elevated space-y-2">
                <CheckCircle2 className="w-5 h-5 text-brass" />
                <div className="text-sm font-semibold text-ink">Лучшее качество</div>
                <p className="text-xs text-muted">
                  Влагостойкое полотно AGC и влагозащищённая электрика IP65.
                </p>
              </div>
            </div>

            {/* Showrooms + 2GIS card */}
            <div className="p-5 rounded-2xl border border-line bg-elevated space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <MapPin className="w-4 h-4 text-brass" />
                  <span>Наши шоурумы в Бишкеке</span>
                </div>
                <a
                  href={SHOWROOM_ADDRESSES.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-brass hover:underline flex items-center gap-1"
                >
                  <span>Открыть в 2GIS</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-muted">
                <a
                  href={SHOWROOM_ADDRESSES.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-surface hover:border-brass border border-line transition-colors block"
                >
                  <div className="font-medium text-ink">Шоурум 1</div>
                  <div>{SHOWROOM_ADDRESSES.showroom1}</div>
                </a>
                <a
                  href={SHOWROOM_ADDRESSES.twoGisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-surface hover:border-brass border border-line transition-colors block"
                >
                  <div className="font-medium text-ink">Шоурум 2</div>
                  <div>{SHOWROOM_ADDRESSES.showroom2}</div>
                </a>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-line bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-ink">
                  Вызвать мастера на бесплатный замер
                </div>
                <div className="text-xs text-muted mt-0.5">
                  WhatsApp {SHOWROOM_ADDRESSES.whatsappDisplay} — ответим за 5 минут и подскажем размер.
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={SHOWROOM_ADDRESSES.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 rounded-xl bg-elevated border border-line text-xs font-semibold text-ink flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 text-success" />
                  WhatsApp {SHOWROOM_ADDRESSES.whatsappDisplay}
                </a>
                <a
                  href="https://t.me/mirror_house_kg"
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 rounded-xl bg-elevated border border-line text-xs font-semibold text-ink flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4 text-brass" />
                  Telegram
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
