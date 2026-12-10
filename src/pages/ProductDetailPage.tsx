import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Sliders } from 'lucide-react';
import { api } from '../api/client';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { useStore } from '../context/StoreContext';
import { calculateMirrorPrice, formatKgs } from '../lib/priceCalculator';
import type { Product } from '../types/mirror';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { options, settings, addToCart } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightOn, setLightOn] = useState(true);
  const [mediaIdx, setMediaIdx] = useState<number>(0);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setMediaIdx(0);
    api
      .getProduct(slug)
      .then((res) => setProduct(res))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-[420px] rounded-2xl bg-surface animate-pulse" />
      </div>
    );
  }

  if (!product || !settings) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-ink">Модель не найдена</h1>
        <p className="text-muted">
          Возможно, товар был снят с продажи. Вы можете собрать похожее зеркало в конфигураторе.
        </p>
        <Link
          to="/catalog"
          className="inline-flex min-h-[48px] px-6 rounded-xl bg-ink text-elevated text-sm font-medium items-center"
        >
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const breakdown = calculateMirrorPrice(product.defaultConfig, options, settings);
  const finalPrice = product.price ?? breakdown.total;
  const mediaList = product.images ?? [];
  const showingBlueprint = mediaIdx >= mediaList.length;
  const activeMedia = !showingBlueprint ? mediaList[mediaIdx] : null;
  const isVideo = activeMedia && /\.mp4$/i.test(activeMedia);

  const handleBuyReady = () => {
    addToCart({
      kind: 'READY',
      productId: product.id,
      title: product.name,
      quantity: 1,
      config: product.defaultConfig,
      unitPrice: finalPrice,
      breakdown,
      weightKg: breakdown.weightKg,
      leadTimeDays: 1,
    });
    navigate('/cart');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Назад в каталог</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-line bg-elevated p-5 sm:p-8">
          <div className="h-[340px] sm:h-[440px] rounded-xl overflow-hidden bg-surface flex items-center justify-center">
            {activeMedia ? (
              isVideo ? (
                <video
                  src={activeMedia}
                  controls
                  playsInline
                  className="w-full h-full object-contain bg-ink"
                  aria-label={`Видеообзор: ${product.name}`}
                />
              ) : (
                <img
                  src={activeMedia}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <MirrorSvgPreview
                config={product.defaultConfig}
                lightOn={lightOn}
                showDimensions
              />
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {mediaList.map((m, idx) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMediaIdx(idx)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                    mediaIdx === idx
                      ? 'bg-ink text-elevated border-ink'
                      : 'bg-surface border-line text-ink'
                  }`}
                >
                  {/\.mp4$/i.test(m) ? `Видеообзор ${idx + 1}` : `Фото ${idx + 1}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setMediaIdx(mediaList.length)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                  showingBlueprint
                    ? 'bg-ink text-elevated border-ink'
                    : 'bg-surface border-line text-ink'
                }`}
              >
                Чертёж с размерами
              </button>
            </div>

            {showingBlueprint && product.defaultConfig.light.type !== 'NONE' && (
              <button
                type="button"
                onClick={() => setLightOn((v) => !v)}
                className="min-h-[40px] px-4 rounded-xl border border-line bg-surface text-xs font-medium text-ink"
              >
                {lightOn ? 'Выключить свет' : 'Включить свет'}
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="text-xs text-muted mb-1">
              {product.categoryName} ·{' '}
              {product.kind === 'READY'
                ? `Готовое со склада (${product.stockQty} шт.)`
                : 'Шаблон для сборки'}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              {product.name}
            </h1>
            <div className="mt-3 text-2xl font-bold text-ink tabular-nums">
              {product.kind === 'READY' ? formatKgs(finalPrice) : `от ${formatKgs(finalPrice)}`}
            </div>
          </div>

          <p className="text-base text-muted leading-relaxed">{product.description}</p>

          <dl className="rounded-2xl border border-line bg-elevated p-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Размер</dt>
              <dd className="font-medium tabular-nums">
                {product.defaultConfig.shape === 'CIRCLE'
                  ? `Ø ${product.widthCm} см`
                  : `${product.widthCm} × ${product.heightCm} см`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Подсветка</dt>
              <dd className="font-medium">
                {options.find(
                  (o) => o.groupCode === 'LIGHT_TYPE' && o.code === product.defaultConfig.light.type
                )?.name ?? 'Без подсветки'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Рама</dt>
              <dd className="font-medium">
                {options.find(
                  (o) =>
                    o.groupCode === 'FRAME_MATERIAL' &&
                    o.code === product.defaultConfig.frame.material
                )?.name ?? 'Еврокромка'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Вес изделия</dt>
              <dd className="font-medium tabular-nums">{breakdown.weightKg} кг</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Отгрузка</dt>
              <dd className="font-medium">
                {product.kind === 'READY'
                  ? 'Сегодня / завтра со склада'
                  : `Изготовление за ${breakdown.leadTimeDays} раб. дн.`}
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            {product.kind === 'READY' && (
              <button
                type="button"
                onClick={handleBuyReady}
                disabled={product.stockQty < 1}
                className="w-full min-h-[52px] px-6 rounded-xl bg-brass text-elevated font-semibold text-base hover:bg-brass-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>
                  {product.stockQty > 0
                    ? `В корзину · ${formatKgs(finalPrice)}`
                    : 'Нет в наличии'}
                </span>
              </button>
            )}

            <Link
              to={`/configurator?template=${product.slug}`}
              className={`w-full min-h-[52px] px-6 rounded-xl font-semibold text-base transition-colors flex items-center justify-center gap-2 ${
                product.kind === 'READY'
                  ? 'border border-line bg-elevated text-ink hover:border-line-strong'
                  : 'bg-brass text-elevated hover:bg-brass-hover'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Изменить размер или надпись в конфигураторе</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
