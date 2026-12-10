import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Play, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../api/client';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { VideoReviewCard } from '../components/VideoReviewCard';
import { useStore } from '../context/StoreContext';
import { CATALOG_VIDEOS, SHOWROOM_PHOTOS } from '../data/seedData';
import { calculateMirrorPrice, formatKgs } from '../lib/priceCalculator';
import type { Category, MirrorConfig, Product, ShapeCode } from '../types/mirror';

const SHAPE_LABELS: Record<ShapeCode, string> = {
  RECTANGLE: 'Прямоугольник',
  ROUNDED_RECT: 'Скруглённые углы',
  CIRCLE: 'Круг',
  OVAL: 'Овал / Капсула',
  ARCH: 'Арка',
  DROP: 'Капля',
};

function ProductMediaThumbnail({ product }: { product: Product }) {
  const firstMedia = product.images[0];
  const isImage = firstMedia && /\.(jpe?g|png|webp)$/i.test(firstMedia);
  const isVideo = firstMedia && /\.mp4$/i.test(firstMedia);
  const [imgFailed, setImgFailed] = useState(false);

  if (isImage && !imgFailed) {
    return (
      <img
        src={firstMedia}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover rounded-lg"
      />
    );
  }

  if (isVideo) {
    return (
      <div className="relative w-full h-full rounded-lg overflow-hidden bg-ink">
        <video
          src={firstMedia}
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
          aria-label={`Видео превью: ${product.name}`}
        />
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <span className="w-10 h-10 rounded-full bg-elevated/90 text-ink flex items-center justify-center shadow-sm">
            <Play className="w-4 h-4 ml-0.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <MirrorSvgPreview
      config={product.defaultConfig}
      lightOn
      compact
      showDimensions={false}
    />
  );
}

export function CatalogPage() {
  const navigate = useNavigate();
  const { options, settings } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categorySlug, setCategorySlug] = useState<string>('ALL');
  const [shapeFilter, setShapeFilter] = useState<string>('ALL');
  const [lightOnly, setLightOnly] = useState<'ALL' | 'WITH_LIGHT' | 'NO_LIGHT'>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | 'READY' | 'CONFIGURABLE_TEMPLATE'>('ALL');
  const [sizeFilter, setSizeFilter] = useState<'ALL' | 'SMALL' | 'MEDIUM' | 'LARGE'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .getCatalog()
      .then((res) => {
        setCategories(res.categories);
        setProducts(res.products);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Не удалось загрузить каталог'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categorySlug !== 'ALL') {
        const cat = categories.find((c) => c.slug === categorySlug);
        if (cat && p.categoryId !== cat.id) return false;
      }
      if (shapeFilter !== 'ALL' && p.shapeCode !== shapeFilter) return false;
      if (kindFilter !== 'ALL' && p.kind !== kindFilter) return false;
      if (lightOnly === 'WITH_LIGHT' && p.defaultConfig.light.type === 'NONE') return false;
      if (lightOnly === 'NO_LIGHT' && p.defaultConfig.light.type !== 'NONE') return false;

      const maxDim = Math.max(p.widthCm, p.heightCm);
      if (sizeFilter === 'SMALL' && maxDim > 80) return false;
      if (sizeFilter === 'MEDIUM' && (maxDim <= 80 || maxDim > 130)) return false;
      if (sizeFilter === 'LARGE' && maxDim <= 130) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, categories, categorySlug, shapeFilter, kindFilter, lightOnly, sizeFilter, search]);

  const resetFilters = () => {
    setCategorySlug('ALL');
    setShapeFilter('ALL');
    setLightOnly('ALL');
    setKindFilter('ALL');
    setSizeFilter('ALL');
    setSearch('');
  };

  const openPresetInConfigurator = (config: MirrorConfig) => {
    const encoded = encodeURIComponent(JSON.stringify(config));
    navigate(`/configurator?preset=${encoded}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-brass mb-1">Готовые, на заказ и видеообзоры</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            Каталог зеркал
          </h1>
        </div>
        <Link
          to="/configurator"
          className="min-h-[48px] px-5 rounded-xl bg-brass text-elevated text-sm font-semibold hover:bg-brass-hover transition-colors flex items-center justify-center whitespace-nowrap self-start md:self-auto"
        >
          Собрать свой размер в конфигураторе
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-2xl border border-line bg-elevated mb-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию или описанию..."
              aria-label="Поиск по каталогу"
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-line bg-canvas text-sm text-ink placeholder:text-subtle"
            />
          </div>

          <select
            value={shapeFilter}
            onChange={(e) => setShapeFilter(e.target.value)}
            aria-label="Фильтр по форме"
            className="min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-sm text-ink"
          >
            <option value="ALL">Любая форма</option>
            {(Object.keys(SHAPE_LABELS) as ShapeCode[]).map((code) => (
              <option key={code} value={code}>
                {SHAPE_LABELS[code]}
              </option>
            ))}
          </select>

          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value as typeof sizeFilter)}
            aria-label="Фильтр по размеру"
            className="min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-sm text-ink"
          >
            <option value="ALL">Любой размер</option>
            <option value="SMALL">Компактные (до 80 см)</option>
            <option value="MEDIUM">Средние (80–130 см)</option>
            <option value="LARGE">В полный рост (130+ см)</option>
          </select>

          <select
            value={lightOnly}
            onChange={(e) => setLightOnly(e.target.value as typeof lightOnly)}
            aria-label="Фильтр по подсветке"
            className="min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-sm text-ink"
          >
            <option value="ALL">Подсветка: любая</option>
            <option value="WITH_LIGHT">С LED-подсветкой</option>
            <option value="NO_LIGHT">Без подсветки</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategorySlug('ALL')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium transition-colors ${
                categorySlug === 'ALL'
                  ? 'bg-ink text-elevated'
                  : 'bg-surface text-muted hover:text-ink'
              }`}
            >
              Все разделы
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategorySlug(cat.slug)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium transition-colors ${
                  categorySlug === cat.slug
                    ? 'bg-ink text-elevated'
                    : 'bg-surface text-muted hover:text-ink'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: 'ALL', label: 'Все' },
              { id: 'READY', label: 'Со склада' },
              { id: 'CONFIGURABLE_TEMPLATE', label: 'Под заказ' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id as typeof kindFilter)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-medium transition-colors ${
                  kindFilter === tab.id
                    ? 'bg-brass-soft text-ink border border-brass/40'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-surface animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="p-8 rounded-2xl border border-danger/30 bg-danger-soft text-center">
          <p className="text-danger font-medium">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-ink text-elevated text-sm font-medium"
          >
            Обновить страницу
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="p-12 rounded-2xl border border-line bg-elevated text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-muted mx-auto" />
          <h2 className="text-lg font-semibold text-ink">По этим фильтрам зеркал не нашлось</h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Сбросьте фильтры или соберите зеркало точно по вашим параметрам в конфигураторе.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[48px] px-5 rounded-xl border border-line bg-surface text-sm font-medium text-ink"
            >
              Сбросить фильтры
            </button>
            <Link
              to="/configurator"
              className="min-h-[48px] px-5 rounded-xl bg-brass text-elevated text-sm font-semibold flex items-center"
            >
              Открыть конфигуратор
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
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
                    className="block h-64 rounded-xl bg-surface/80 p-2 mb-4 overflow-hidden"
                  >
                    <ProductMediaThumbnail product={product} />
                  </Link>

                  <div className="text-xs text-muted mb-1 flex items-center gap-1.5">
                    <span>{product.categoryName ?? 'Зеркала'}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {product.kind === 'READY' ? `В наличии (${product.stockQty} шт.)` : 'На заказ'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {product.defaultConfig.shape === 'CIRCLE'
                        ? `Ø ${product.widthCm} см`
                        : `${product.widthCm}×${product.heightCm} см`}
                    </span>
                  </div>

                  <Link to={`/product/${product.slug}`}>
                    <h2 className="text-base font-semibold text-ink hover:text-brass transition-colors">
                      {product.name}
                    </h2>
                  </Link>
                  <p className="text-sm text-muted mt-1.5 line-clamp-2">{product.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-3">
                  <div className="text-base font-semibold text-ink tabular-nums">
                    {product.kind === 'READY' ? formatKgs(estPrice) : `от ${formatKgs(estPrice)}`}
                  </div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="min-h-[44px] px-4 rounded-xl bg-surface text-xs font-semibold text-ink hover:bg-brass hover:text-elevated transition-colors flex items-center whitespace-nowrap shrink-0"
                  >
                    Открыть
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* CATALOG VIDEO & PHOTO SHOWCASE GALLERY */}
      <section id="video-gallery" className="mt-16 pt-12 border-t border-line space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-brass mb-1">Реальные работы мастерской</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              Фото и видеообзоры готовых зеркал
            </h2>
          </div>
          <p className="text-sm text-muted max-w-md">
            Все видео и фотографии сняты на наших объектах и в шоурумах. Нажмите «Собрать такое
            же», чтобы сразу задать свои размеры.
          </p>
        </div>

        {/* Real Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SHOWROOM_PHOTOS.map((photo) => (
            <article
              key={photo.id}
              className="rounded-2xl border border-line bg-elevated overflow-hidden flex flex-col sm:flex-row"
            >
              <div className="sm:w-1/2 aspect-[4/5] sm:aspect-auto sm:h-72 bg-surface">
                <img
                  src={photo.src}
                  alt={photo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 sm:w-1/2 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs text-muted mb-1">{photo.specs}</div>
                  <h3 className="text-lg font-semibold text-ink">{photo.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => openPresetInConfigurator(photo.config)}
                  className="min-h-[48px] px-4 rounded-xl bg-surface border border-line text-sm font-semibold text-ink hover:border-brass hover:bg-brass-soft/50 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Собрать такое же</span>
                  <ArrowRight className="w-4 h-4 text-brass" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* All Videos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATALOG_VIDEOS.map((video) => (
            <VideoReviewCard
              key={video.id}
              video={video}
              onConfigureLikeThis={openPresetInConfigurator}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
