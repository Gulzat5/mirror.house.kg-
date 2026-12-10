import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Lightbulb,
  Share2,
  Bookmark,
  ShoppingBag,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { api } from '../api/client';
import { AnimatedPrice } from '../components/AnimatedPrice';
import { MirrorSvgPreview } from '../components/MirrorSvgPreview';
import { ShapeGlyph } from '../components/ShapeGlyph';
import { useStore } from '../context/StoreContext';
import { DEFAULT_MIRROR_CONFIG } from '../data/seedData';
import { calculateMirrorPrice, formatKgs, validateMirrorConfig } from '../lib/priceCalculator';
import type {
  EngravingFontCode,
  EngravingMethodCode,
  EngravingPositionCode,
  FrameMaterialCode,
  LightTempCode,
  LightTypeCode,
  MirrorConfig,
  MirrorTypeCode,
  ShapeCode,
} from '../types/mirror';

const STEPS = [
  { id: 1, label: 'Форма' },
  { id: 2, label: 'Размер' },
  { id: 3, label: 'Рама' },
  { id: 4, label: 'Подсветка' },
  { id: 5, label: 'Надпись' },
  { id: 6, label: 'Проверка' },
];

const RECT_PRESETS = [
  { w: 50, h: 70, note: 'Компакт' },
  { w: 60, h: 80, note: 'Для ванной' },
  { w: 80, h: 120, note: 'Гостиная' },
  { w: 65, h: 170, note: 'В полный рост' },
];

const CIRCLE_PRESETS = [60, 80, 100, 120];

const ENGRAVING_POSITIONS: Array<{ code: EngravingPositionCode; label: string }> = [
  { code: 'TOP_CENTER', label: 'Сверху' },
  { code: 'CENTER', label: 'По центру' },
  { code: 'BOTTOM_CENTER', label: 'Снизу' },
  { code: 'BOTTOM_RIGHT', label: 'Правый угол' },
];

export function ConfiguratorPage() {
  const [searchParams] = useSearchParams();
  const { designCode } = useParams();
  const navigate = useNavigate();
  const { options, settings, configLoading, addToCart, showToast } = useStore();

  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<MirrorConfig>(() => {
    try {
      const saved = localStorage.getItem('mirror_house_draft_config');
      if (saved) return JSON.parse(saved) as MirrorConfig;
    } catch {
      // ignore
    }
    return DEFAULT_MIRROR_CONFIG;
  });

  const [lightOn, setLightOn] = useState(true);
  const [darkWall, setDarkWall] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [savedCode, setSavedCode] = useState<string | null>(null);
  const [savingDesign, setSavingDesign] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Load template or saved design from URL if provided
  useEffect(() => {
    const templateSlug = searchParams.get('template');
    const designParam = designCode || searchParams.get('design');
    const videoPreset = searchParams.get('preset');

    if (designParam) {
      api.getDesign(designParam).then((res) => {
        if (res) {
          setConfig(res.config);
          setSavedCode(res.publicCode);
          showToast(`Загружен сохранённый проект #${res.publicCode}`);
        }
      });
    } else if (templateSlug) {
      api.getProduct(templateSlug).then((prod) => {
        if (prod) {
          setConfig(prod.defaultConfig);
          showToast(`Открыт шаблон «${prod.name}»`);
        }
      });
    } else if (videoPreset) {
      try {
        const parsed = JSON.parse(decodeURIComponent(videoPreset)) as MirrorConfig;
        setConfig(parsed);
      } catch {
        // ignore invalid preset
      }
    }
  }, [designCode, searchParams, showToast]);

  // Persist draft in localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mirror_house_draft_config', JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  const shapeOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'SHAPE' && o.active),
    [options]
  );
  const mirrorTypeOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'MIRROR_TYPE' && o.active),
    [options]
  );
  const frameMaterialOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'FRAME_MATERIAL' && o.active),
    [options]
  );
  const frameColorOptions = useMemo(
    () =>
      options.filter((o) => {
        if (o.groupCode !== 'FRAME_COLOR' || !o.active) return false;
        const mats = o.params?.materials as string[] | undefined;
        return !mats || mats.includes(config.frame.material);
      }),
    [options, config.frame.material]
  );
  const lightTypeOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'LIGHT_TYPE' && o.active),
    [options]
  );
  const lightTempOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'LIGHT_TEMPERATURE' && o.active),
    [options]
  );
  const engMethodOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'ENGRAVING_METHOD' && o.active),
    [options]
  );
  const engFontOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'ENGRAVING_FONT' && o.active),
    [options]
  );
  const engColorOptions = useMemo(
    () => options.filter((o) => o.groupCode === 'ENGRAVING_COLOR' && o.active),
    [options]
  );

  const validationErrors = useMemo(() => {
    if (!settings) return [];
    return validateMirrorConfig(config, settings);
  }, [config, settings]);

  const breakdown = useMemo(() => {
    if (!settings) return null;
    return calculateMirrorPrice(config, options, settings);
  }, [config, options, settings]);

  const selectShape = (shapeCode: ShapeCode) => {
    const opt = shapeOptions.find((o) => o.code === shapeCode);
    setConfig((prev) => {
      if (shapeCode === 'CIRCLE') {
        const d = prev.diameterCm ?? Number(opt?.params?.presetD ?? 80);
        return { ...prev, shape: shapeCode, diameterCm: d, widthCm: null, heightCm: null };
      }
      const w = prev.widthCm ?? Number(opt?.params?.presetW ?? 60);
      const h = prev.heightCm ?? Number(opt?.params?.presetH ?? 80);
      return { ...prev, shape: shapeCode, widthCm: w, heightCm: h, diameterCm: null };
    });
  };

  const selectFrameMaterial = (material: FrameMaterialCode) => {
    const validColors = options.filter((o) => {
      if (o.groupCode !== 'FRAME_COLOR' || !o.active) return false;
      const mats = o.params?.materials as string[] | undefined;
      return !mats || mats.includes(material);
    });
    const colorStillValid = validColors.some((c) => c.code === config.frame.color);
    setConfig((prev) => ({
      ...prev,
      frame: {
        material,
        color: colorStillValid ? prev.frame.color : (validColors[0]?.code ?? 'BLACK'),
      },
    }));
  };

  const handleSaveDesign = async () => {
    setSavingDesign(true);
    try {
      const saved = await api.saveDesign(config);
      setSavedCode(saved.publicCode);
      const shareUrl = `${window.location.origin}/configurator/${saved.publicCode}`;
      await navigator.clipboard?.writeText(shareUrl).catch(() => {});
      showToast(`Дизайн сохранён (#${saved.publicCode}) и ссылка скопирована`);
    } finally {
      setSavingDesign(false);
    }
  };

  const handleShare = async () => {
    const saved = savedCode ? { publicCode: savedCode } : await api.saveDesign(config);
    setSavedCode(saved.publicCode);
    const url = `${window.location.origin}/configurator/${saved.publicCode}`;
    if (navigator.share) {
      await navigator.share({
        title: 'Моё зеркало в mirror.house.kg',
        text: `Собранное зеркало за ${breakdown ? formatKgs(breakdown.total) : ''}`,
        url,
      }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url).catch(() => {});
      showToast('Ссылка на ваш дизайн скопирована в буфер обмена');
    }
  };

  const handleAddToCart = () => {
    if (!breakdown || validationErrors.length > 0) return;
    const shapeName = shapeOptions.find((s) => s.code === config.shape)?.name ?? config.shape;
    const dims =
      config.shape === 'CIRCLE'
        ? `Ø ${config.diameterCm} см`
        : `${config.widthCm}×${config.heightCm} см`;

    addToCart({
      kind: 'CUSTOM',
      productId: null,
      title: `${shapeName} ${dims} (на заказ)`,
      quantity,
      config,
      unitPrice: breakdown.total,
      breakdown,
      weightKg: breakdown.weightKg,
      leadTimeDays: breakdown.leadTimeDays,
    });
    navigate('/cart');
  };

  if (configLoading || !settings || !breakdown) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-6 h-[420px] bg-surface rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-10 bg-surface rounded-xl w-2/3" />
            <div className="h-32 bg-surface rounded-xl" />
            <div className="h-32 bg-surface rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const maxSize = settings.maxSizeCm;
  const minSize = settings.minSizeCm;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-28 lg:pb-14">
      {/* Top Step Progress Header */}
      <div className="mb-5 lg:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-medium text-brass tabular-nums">
              Шаг {step} из {STEPS.length} · {STEPS[step - 1].label}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Соберите свое зеркало
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDesign}
              disabled={savingDesign}
              className="min-h-[44px] px-4 rounded-xl border border-line bg-elevated text-sm font-medium text-ink hover:border-line-strong transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-4 h-4 text-brass" />
              {savedCode ? `Сохранено #${savedCode}` : 'Сохранить дизайн'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[44px] px-4 rounded-xl border border-line bg-elevated text-sm font-medium text-ink hover:border-line-strong transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4 text-muted" />
              Поделиться
            </button>
          </div>
        </div>

        {/* Clickable Step Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Шаги конфигуратора"
        >
          {STEPS.map((s) => {
            const active = s.id === step;
            const passed = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(s.id)}
                className={`min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${
                  active
                    ? 'bg-ink text-elevated border-ink'
                    : passed
                    ? 'bg-brass-soft text-ink border-brass/30'
                    : 'bg-elevated text-muted border-line hover:text-ink'
                }`}
              >
                <span className="tabular-nums opacity-70">{s.id}.</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout: Mobile Sticky Preview (~38% height) / Desktop 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* LEFT COLUMN: LIVE SVG PREVIEW */}
        <div className="lg:col-span-6 sticky top-[62px] lg:top-24 z-20 bg-canvas pb-2 lg:pb-0">
          <div className="rounded-2xl border border-line bg-elevated p-3 sm:p-5 shadow-[var(--shadow-soft)]">
            <div className="h-[210px] sm:h-[260px] lg:h-[420px] w-full flex items-center justify-center">
              <MirrorSvgPreview
                config={config}
                lightOn={lightOn}
                darkWall={darkWall}
                showDimensions
              />
            </div>

            {/* Interactive Preview Toolbar */}
            <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {config.light.type !== 'NONE' && (
                  <button
                    type="button"
                    onClick={() => setLightOn((v) => !v)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      lightOn
                        ? 'bg-brass-soft border-brass/40 text-ink'
                        : 'bg-surface border-line text-muted'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-brass" />
                    {lightOn ? 'Выключить свет' : 'Включить свет'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDarkWall((v) => !v)}
                  className="min-h-[40px] px-3 rounded-lg text-xs font-medium border border-line bg-surface text-ink hover:border-line-strong transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  aria-label="Сменить цвет стены на превью"
                >
                  {darkWall ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {darkWall ? 'Светлая стена' : 'Тёмная стена'}
                </button>
              </div>
              <div className="text-xs text-muted tabular-nums">
                {breakdown.areaM2} м² · {breakdown.weightKg} кг · {breakdown.leadTimeDays} дн.
              </div>
            </div>
          </div>

          {/* Desktop Always-Visible Price & Breakdown Card */}
          <div className="hidden lg:block mt-5 rounded-2xl border border-line bg-elevated p-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-muted">Итоговая стоимость</p>
                <div className="text-3xl font-semibold text-ink mt-0.5">
                  <AnimatedPrice value={breakdown.total * quantity} />
                </div>
              </div>
              <div className="text-right text-xs text-muted">
                <div>Готовность за {breakdown.leadTimeDays} раб. дн.</div>
                <div>Жёсткая упаковка включена</div>
              </div>
            </div>

            {breakdown.adjustments.length > 0 && (
              <div className="mt-3 p-3 rounded-xl bg-warning-soft text-warning text-xs flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{breakdown.adjustments[0]}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setBreakdownOpen((v) => !v)}
              className="mt-3 w-full py-2 text-xs font-medium text-muted hover:text-ink flex items-center justify-between border-t border-line"
            >
              <span>Из чего состоит цена</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${breakdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {breakdownOpen && (
              <dl className="mt-2 space-y-1.5 text-sm border-t border-line pt-3">
                <div className="flex justify-between">
                  <dt className="text-muted">Зеркальное полотно ({breakdown.areaM2} м²)</dt>
                  <dd className="tabular-nums font-medium">{formatKgs(breakdown.glass)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">
                    {config.frame.material === 'NONE' ? 'Еврокромка / фацет' : 'Рама и профиль'}
                  </dt>
                  <dd className="tabular-nums font-medium">{formatKgs(breakdown.frame)}</dd>
                </div>
                {breakdown.light > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">LED-подсветка и управление</dt>
                    <dd className="tabular-nums font-medium">{formatKgs(breakdown.light)}</dd>
                  </div>
                )}
                {breakdown.engraving > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Надпись / гравировка</dt>
                    <dd className="tabular-nums font-medium">{formatKgs(breakdown.engraving)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted">Защитная упаковка</dt>
                  <dd className="tabular-nums font-medium">{formatKgs(breakdown.packaging)}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: STEP CONTROLS */}
        <div className="lg:col-span-6 space-y-6">
          {/* Validation Banner if out of range */}
          {validationErrors.length > 0 && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-danger-soft text-danger text-sm font-medium border border-danger/20"
            >
              {validationErrors[0]}
            </div>
          )}

          {/* STEP 1: SHAPE & MIRROR TYPE */}
          {step === 1 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">1. Выберите форму зеркала</h2>
                <p className="text-sm text-muted mb-4">
                  Любую форму вырезаем на ЧПУ-станке с точностью до 1 мм.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {shapeOptions.map((opt) => {
                    const selected = config.shape === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => selectShape(opt.code as ShapeCode)}
                        className={`relative p-4 rounded-2xl border text-left transition-all min-h-[112px] flex flex-col justify-between ${
                          selected
                            ? 'border-brass bg-brass-soft/60 shadow-sm'
                            : 'border-line bg-elevated hover:border-line-strong'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <ShapeGlyph
                            shape={opt.code as ShapeCode}
                            className={`w-9 h-9 ${selected ? 'text-brass' : 'text-ink'}`}
                          />
                          {selected && (
                            <span className="w-6 h-6 rounded-full bg-brass text-elevated flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <div className="text-sm font-semibold text-ink">{opt.name}</div>
                          <div className="text-xs text-muted line-clamp-2 mt-0.5">
                            {opt.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-line">
                <h3 className="text-base font-semibold text-ink mb-1">Оттенок зеркального полотна</h3>
                <p className="text-xs text-muted mb-3">
                  Используем влагостойкое стекло AGC толщиной 4 мм (Бельгия).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {mirrorTypeOptions.map((opt) => {
                    const selected = config.mirrorType === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({ ...p, mirrorType: opt.code as MirrorTypeCode }))
                        }
                        className={`min-h-[64px] p-3.5 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                          selected
                            ? 'border-brass bg-brass-soft/60'
                            : 'border-line bg-elevated hover:border-line-strong'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-line shrink-0"
                          style={{ backgroundColor: String(opt.params?.hex ?? '#E9ECEF') }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-ink">{opt.name}</div>
                          <div className="text-xs text-muted truncate">{opt.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* STEP 2: SIZE */}
          {step === 2 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">2. Укажите размеры</h2>
                <p className="text-sm text-muted">
                  Подсказка: для ванной над раковиной обычно берут 60×80 см, в прихожую в полный рост — 65×170 см.
                </p>
              </div>

              {config.shape === 'CIRCLE' ? (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-medium text-muted mb-2">Быстрые размеры</div>
                    <div className="flex flex-wrap gap-2">
                      {CIRCLE_PRESETS.map((d) => {
                        const active = config.diameterCm === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setConfig((p) => ({ ...p, diameterCm: d }))}
                            className={`min-h-[48px] px-4 rounded-xl border text-sm font-medium tabular-nums transition-colors ${
                              active
                                ? 'bg-ink text-elevated border-ink'
                                : 'bg-elevated border-line text-ink hover:border-line-strong'
                            }`}
                          >
                            Ø {d} см
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-line bg-elevated space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="diameter-input" className="text-sm font-semibold text-ink">
                        Диаметр (от {minSize} до {maxSize} см)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="diameter-input"
                          type="number"
                          min={minSize}
                          max={maxSize}
                          value={config.diameterCm ?? 80}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              diameterCm: Number(e.target.value),
                            }))
                          }
                          className="w-24 min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-right font-mono tabular-nums text-ink"
                        />
                        <span className="text-sm text-muted">см</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={minSize}
                      max={maxSize}
                      value={Math.min(maxSize, Math.max(minSize, config.diameterCm ?? 80))}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, diameterCm: Number(e.target.value) }))
                      }
                      aria-label="Ползунок диаметра"
                      className="w-full accent-[var(--accent-brass)] h-2 cursor-pointer"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-medium text-muted mb-2">Популярные форматы</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {RECT_PRESETS.map((preset) => {
                        const active = config.widthCm === preset.w && config.heightCm === preset.h;
                        return (
                          <button
                            key={`${preset.w}x${preset.h}`}
                            type="button"
                            onClick={() =>
                              setConfig((p) => ({ ...p, widthCm: preset.w, heightCm: preset.h }))
                            }
                            className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-colors ${
                              active
                                ? 'bg-ink text-elevated border-ink'
                                : 'bg-elevated border-line text-ink hover:border-line-strong'
                            }`}
                          >
                            <div className="text-sm font-semibold tabular-nums">
                              {preset.w}×{preset.h} см
                            </div>
                            <div
                              className={`text-xs ${
                                active ? 'text-elevated/80' : 'text-muted'
                              }`}
                            >
                              {preset.note}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Width Slider & Input */}
                  <div className="p-4 rounded-2xl border border-line bg-elevated space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="width-input" className="text-sm font-semibold text-ink">
                        Ширина ({minSize}–{maxSize} см)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="width-input"
                          type="number"
                          min={minSize}
                          max={maxSize}
                          value={config.widthCm ?? 60}
                          onChange={(e) =>
                            setConfig((p) => ({ ...p, widthCm: Number(e.target.value) }))
                          }
                          className="w-24 min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-right font-mono tabular-nums text-ink"
                        />
                        <span className="text-sm text-muted">см</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={minSize}
                      max={maxSize}
                      value={Math.min(maxSize, Math.max(minSize, config.widthCm ?? 60))}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, widthCm: Number(e.target.value) }))
                      }
                      aria-label="Ползунок ширины"
                      className="w-full accent-[var(--accent-brass)] h-2 cursor-pointer"
                    />
                  </div>

                  {/* Height Slider & Input */}
                  <div className="p-4 rounded-2xl border border-line bg-elevated space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label htmlFor="height-input" className="text-sm font-semibold text-ink">
                        Высота ({minSize}–{maxSize} см)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="height-input"
                          type="number"
                          min={minSize}
                          max={maxSize}
                          value={config.heightCm ?? 80}
                          onChange={(e) =>
                            setConfig((p) => ({ ...p, heightCm: Number(e.target.value) }))
                          }
                          className="w-24 min-h-[48px] px-3 rounded-xl border border-line bg-canvas text-right font-mono tabular-nums text-ink"
                        />
                        <span className="text-sm text-muted">см</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={minSize}
                      max={maxSize}
                      value={Math.min(maxSize, Math.max(minSize, config.heightCm ?? 80))}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, heightCm: Number(e.target.value) }))
                      }
                      aria-label="Ползунок высоты"
                      className="w-full accent-[var(--accent-brass)] h-2 cursor-pointer"
                    />
                  </div>

                  {/* Orientation */}
                  <div className="pt-2">
                    <div className="text-sm font-semibold text-ink mb-2">Ориентация</div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            mount: { ...p.mount, orientation: 'VERTICAL' },
                          }))
                        }
                        className={`min-h-[48px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                          config.mount.orientation === 'VERTICAL'
                            ? 'bg-brass-soft border-brass text-ink'
                            : 'bg-elevated border-line text-muted'
                        }`}
                      >
                        Вертикально
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            mount: { ...p.mount, orientation: 'HORIZONTAL' },
                          }))
                        }
                        className={`min-h-[48px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                          config.mount.orientation === 'HORIZONTAL'
                            ? 'bg-brass-soft border-brass text-ink'
                            : 'bg-elevated border-line text-muted'
                        }`}
                      >
                        Горизонтально
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* STEP 3: FRAME & MOUNT */}
          {step === 3 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">3. Рама и кромка</h2>
                <p className="text-sm text-muted mb-4">
                  Без рамы мы делаем полированную еврокромку — безопасно для рук и детей.
                </p>
                <div className="space-y-2.5">
                  {frameMaterialOptions.map((opt) => {
                    const selected = config.frame.material === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => selectFrameMaterial(opt.code as FrameMaterialCode)}
                        className={`w-full min-h-[68px] p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-colors ${
                          selected
                            ? 'border-brass bg-brass-soft/60'
                            : 'border-line bg-elevated hover:border-line-strong'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-ink">{opt.name}</div>
                          <div className="text-xs text-muted mt-0.5">{opt.description}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-semibold tabular-nums text-ink">
                            {formatKgs(opt.priceValue)}/м
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {config.frame.material !== 'NONE' && (
                <div className="pt-4 border-t border-line">
                  <h3 className="text-base font-semibold text-ink mb-3">Цвет профиля</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {frameColorOptions.map((c) => {
                      const selected = config.frame.color === c.code;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              frame: { ...p.frame, color: c.code },
                            }))
                          }
                          className={`min-h-[52px] p-3 rounded-xl border flex items-center gap-3 text-left transition-colors ${
                            selected
                              ? 'border-brass bg-brass-soft/60'
                              : 'border-line bg-elevated hover:border-line-strong'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full border border-line shrink-0"
                            style={{ backgroundColor: String(c.params?.hex ?? '#1F2328') }}
                          />
                          <span className="text-xs sm:text-sm font-medium text-ink">{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-line">
                <h3 className="text-base font-semibold text-ink mb-3">Способ установки</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {options
                    .filter((o) => o.groupCode === 'MOUNT' && o.active)
                    .map((m) => {
                      const selected = config.mount.type === m.code;
                      return (
                        <button
                          key={m.code}
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              mount: { ...p.mount, type: m.code as 'WALL' | 'STAND' },
                            }))
                          }
                          className={`min-h-[64px] p-3.5 rounded-xl border text-left transition-colors ${
                            selected
                              ? 'border-brass bg-brass-soft/60'
                              : 'border-line bg-elevated hover:border-line-strong'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-ink">{m.name}</span>
                            {m.priceValue > 0 && (
                              <span className="text-xs font-semibold tabular-nums text-brass">
                                +{formatKgs(m.priceValue)}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted mt-0.5">{m.description}</div>
                        </button>
                      );
                    })}
                </div>
              </div>
            </section>
          )}

          {/* STEP 4: LIGHTING */}
          {step === 4 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">4. Подсветка и комфорт</h2>
                <p className="text-sm text-muted mb-4">
                  Влагозащищённая лента IP65 с ресурсом 50 000 часов и блоком питания в комплекте.
                </p>
                <div className="space-y-2.5">
                  {lightTypeOptions.map((opt) => {
                    const selected = config.light.type === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setLightOn(true);
                          setConfig((p) => ({
                            ...p,
                            light: { ...p.light, type: opt.code as LightTypeCode },
                          }));
                        }}
                        className={`w-full min-h-[68px] p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-colors ${
                          selected
                            ? 'border-brass bg-brass-soft/60'
                            : 'border-line bg-elevated hover:border-line-strong'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-ink">{opt.name}</div>
                          <div className="text-xs text-muted mt-0.5">{opt.description}</div>
                        </div>
                        <div className="text-sm font-semibold tabular-nums text-ink shrink-0">
                          {opt.priceValue > 0 ? `${formatKgs(opt.priceValue)}/м` : 'База'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {config.light.type !== 'NONE' && (
                <>
                  <div className="pt-4 border-t border-line">
                    <h3 className="text-base font-semibold text-ink mb-3">Температура свечения</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {lightTempOptions.map((t) => {
                        const selected = config.light.temperature === t.code;
                        return (
                          <button
                            key={t.code}
                            type="button"
                            onClick={() => {
                              setLightOn(true);
                              setConfig((p) => ({
                                ...p,
                                light: { ...p.light, temperature: t.code as LightTempCode },
                              }));
                            }}
                            className={`min-h-[56px] p-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                              selected
                                ? 'border-brass bg-brass-soft/60'
                                : 'border-line bg-elevated hover:border-line-strong'
                            }`}
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-line shrink-0"
                              style={{ backgroundColor: String(t.params?.hex ?? '#FFD39A') }}
                            />
                            <span className="text-xs sm:text-sm font-medium text-ink">
                              {t.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-line space-y-2.5">
                    <h3 className="text-base font-semibold text-ink mb-2">Управление и подогрев</h3>
                    <label className="min-h-[56px] p-3.5 rounded-xl border border-line bg-elevated flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <div className="text-sm font-medium text-ink">Сенсорная кнопка на зеркале</div>
                        <div className="text-xs text-muted">Если отключить — включение от выключателя на стене</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.light.touchSwitch}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            light: { ...p.light, touchSwitch: e.target.checked },
                          }))
                        }
                        className="w-5 h-5 accent-[var(--accent-brass)]"
                      />
                    </label>

                    <label className="min-h-[56px] p-3.5 rounded-xl border border-line bg-elevated flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <div className="text-sm font-medium text-ink">Диммер (плавная яркость)</div>
                        <div className="text-xs text-muted">Удержание сенсора меняет яркость от 10% до 100%</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.light.dimmer}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            light: {
                              ...p.light,
                              dimmer: e.target.checked,
                              touchSwitch: e.target.checked ? true : p.light.touchSwitch,
                            },
                          }))
                        }
                        className="w-5 h-5 accent-[var(--accent-brass)]"
                      />
                    </label>

                    <label className="min-h-[56px] p-3.5 rounded-xl border border-line bg-elevated flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <div className="text-sm font-medium text-ink">Подогрев от запотевания</div>
                        <div className="text-xs text-muted">Идеально для ванной комнаты без окна</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.light.defog}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            light: { ...p.light, defog: e.target.checked },
                          }))
                        }
                        className="w-5 h-5 accent-[var(--accent-brass)]"
                      />
                    </label>
                  </div>
                </>
              )}
            </section>
          )}

          {/* STEP 5: ENGRAVING */}
          {step === 5 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">5. Надпись или логотип</h2>
                <p className="text-sm text-muted mb-4">
                  Оставьте поле пустым, если надпись не нужна. Можно добавить имя, бренд салона или тёплую фразу.
                </p>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted">
                    <label htmlFor="engraving-text" className="font-medium text-ink">
                      Текст на зеркале
                    </label>
                    <span className="tabular-nums">
                      {(config.engraving?.text ?? '').length} / {settings.maxTextLength}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="engraving-text"
                      type="text"
                      maxLength={settings.maxTextLength}
                      placeholder="Например: Ты прекрасна"
                      value={config.engraving?.text ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val.trim() && val === '') {
                          setConfig((p) => ({ ...p, engraving: null }));
                        } else {
                          setConfig((p) => ({
                            ...p,
                            engraving: {
                              text: val,
                              font: p.engraving?.font ?? 'CORMORANT',
                              method: p.engraving?.method ?? 'SANDBLAST',
                              position: p.engraving?.position ?? 'BOTTOM_CENTER',
                              color: p.engraving?.color ?? 'WHITE',
                            },
                          }));
                        }
                      }}
                      className="flex-1 min-h-[48px] px-4 rounded-xl border border-line bg-elevated text-ink placeholder:text-subtle"
                    />
                    {config.engraving && (
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, engraving: null }))}
                        className="min-h-[48px] px-4 rounded-xl border border-line bg-surface text-xs font-medium text-ink"
                      >
                        Очистить
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {config.engraving && config.engraving.text.trim().length > 0 && (
                <>
                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Способ нанесения</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {engMethodOptions.map((m) => {
                        const selected = config.engraving?.method === m.code;
                        return (
                          <button
                            key={m.code}
                            type="button"
                            onClick={() =>
                              setConfig((p) =>
                                p.engraving
                                  ? {
                                      ...p,
                                      engraving: {
                                        ...p.engraving,
                                        method: m.code as EngravingMethodCode,
                                      },
                                    }
                                  : p
                              )
                            }
                            className={`min-h-[60px] p-3 rounded-xl border text-left transition-colors ${
                              selected
                                ? 'border-brass bg-brass-soft/60'
                                : 'border-line bg-elevated hover:border-line-strong'
                            }`}
                          >
                            <div className="text-sm font-semibold text-ink">{m.name}</div>
                            <div className="text-xs text-muted mt-0.5">{m.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Шрифт и расположение</h3>
                    <div className="grid grid-cols-2 gap-2.5 mb-3">
                      {engFontOptions.map((f) => {
                        const selected = config.engraving?.font === f.code;
                        return (
                          <button
                            key={f.code}
                            type="button"
                            onClick={() =>
                              setConfig((p) =>
                                p.engraving
                                  ? {
                                      ...p,
                                      engraving: { ...p.engraving, font: f.code as EngravingFontCode },
                                    }
                                  : p
                              )
                            }
                            className={`min-h-[48px] p-3 rounded-xl border text-left transition-colors ${
                              selected
                                ? 'border-brass bg-brass-soft/60'
                                : 'border-line bg-elevated hover:border-line-strong'
                            }`}
                          >
                            <div
                              className="text-sm text-ink font-medium"
                              style={{
                                fontFamily: String(f.params?.cssFont ?? 'inherit'),
                                fontStyle: f.params?.italic ? 'italic' : 'normal',
                              }}
                            >
                              {f.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ENGRAVING_POSITIONS.map((pos) => {
                        const selected = config.engraving?.position === pos.code;
                        return (
                          <button
                            key={pos.code}
                            type="button"
                            onClick={() =>
                              setConfig((p) =>
                                p.engraving
                                  ? { ...p, engraving: { ...p.engraving, position: pos.code } }
                                  : p
                              )
                            }
                            className={`min-h-[48px] px-3 rounded-xl border text-xs font-medium transition-colors ${
                              selected
                                ? 'bg-ink text-elevated border-ink'
                                : 'bg-elevated border-line text-ink'
                            }`}
                          >
                            {pos.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Цвет надписи</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {engColorOptions.map((c) => {
                        const selected = config.engraving?.color === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() =>
                              setConfig((p) =>
                                p.engraving ? { ...p, engraving: { ...p.engraving, color: c.code } } : p
                              )
                            }
                            className={`min-h-[48px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                              selected
                                ? 'border-brass bg-brass-soft/60'
                                : 'border-line bg-elevated'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-line"
                              style={{ backgroundColor: String(c.params?.hex ?? '#FFFFFF') }}
                            />
                            <span className="text-[11px] text-ink truncate max-w-full">
                              {c.name.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* STEP 6: REVIEW & ADD TO CART */}
          {step === 6 && (
            <section className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-ink mb-1">
                  6. Проверьте параметры перед заказом
                </h2>
                <p className="text-sm text-muted">
                  После оформления наш технолог проверит чертёж и при необходимости свяжется с вами.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-elevated p-5 space-y-3 text-sm">
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-muted">Форма и стекло</span>
                  <span className="font-medium text-ink text-right">
                    {shapeOptions.find((s) => s.code === config.shape)?.name} ·{' '}
                    {mirrorTypeOptions.find((m) => m.code === config.mirrorType)?.name}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-muted">Размер</span>
                  <span className="font-medium text-ink tabular-nums">
                    {config.shape === 'CIRCLE'
                      ? `Диаметр ${config.diameterCm} см`
                      : `${config.widthCm} × ${config.heightCm} см (${
                          config.mount.orientation === 'VERTICAL' ? 'вертикально' : 'горизонтально'
                        })`}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-muted">Рама и крепление</span>
                  <span className="font-medium text-ink text-right">
                    {frameMaterialOptions.find((f) => f.code === config.frame.material)?.name}
                    {config.frame.material !== 'NONE'
                      ? ` (${options.find((o) => o.groupCode === 'FRAME_COLOR' && o.code === config.frame.color)?.name ?? ''})`
                      : ''}
                    {' · '}
                    {config.mount.type === 'STAND' ? 'На подставке' : 'На стену'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-muted">Подсветка</span>
                  <span className="font-medium text-ink text-right">
                    {lightTypeOptions.find((l) => l.code === config.light.type)?.name}
                    {config.light.type !== 'NONE'
                      ? ` · ${lightTempOptions.find((t) => t.code === config.light.temperature)?.name}`
                      : ''}
                    {config.light.defog ? ' · Подогрев' : ''}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-muted">Надпись</span>
                  <span className="font-medium text-ink text-right">
                    {config.engraving?.text.trim() ? `«${config.engraving.text.trim()}»` : 'Без надписи'}
                  </span>
                </div>
              </div>

              {/* Quantity and Primary Add to Cart */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-line rounded-xl bg-elevated min-h-[48px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-12 h-12 text-lg font-medium text-ink hover:bg-surface rounded-l-xl"
                    aria-label="Уменьшить количество"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-medium tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-12 h-12 text-lg font-medium text-ink hover:bg-surface rounded-r-xl"
                    aria-label="Увеличить количество"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={validationErrors.length > 0}
                  className="flex-1 min-h-[52px] px-6 rounded-xl bg-brass text-elevated font-semibold text-base hover:bg-brass-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>В корзину · {formatKgs(breakdown.total * quantity)}</span>
                </button>
              </div>

              <div className="flex sm:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDesign}
                  className="flex-1 min-h-[48px] px-3 rounded-xl border border-line bg-elevated text-xs font-medium text-ink flex items-center justify-center gap-1.5"
                >
                  <Bookmark className="w-4 h-4 text-brass" />
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex-1 min-h-[48px] px-3 rounded-xl border border-line bg-elevated text-xs font-medium text-ink flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4 text-muted" />
                  Поделиться
                </button>
              </div>
            </section>
          )}

          {/* Desktop Next / Prev Step Controls */}
          <div className="hidden lg:flex items-center justify-between pt-4 border-t border-line">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="min-h-[48px] px-5 rounded-xl border border-line bg-elevated text-sm font-medium text-ink hover:border-line-strong disabled:opacity-40 flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Назад
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="min-h-[48px] px-7 rounded-xl bg-brass text-elevated text-sm font-semibold hover:bg-brass-hover transition-colors flex items-center gap-2"
              >
                <span>Далее: {STEPS[step].label}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={validationErrors.length > 0}
                className="min-h-[48px] px-7 rounded-xl bg-ink text-elevated text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-brass" />
                Оформить с этим зеркалом
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM PRICE & NEXT BAR (<= 15% mobile viewport height) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-elevated/95 backdrop-blur-md border-t border-line px-4 py-2.5">
        {breakdownOpen && (
          <div className="mb-2.5 pb-2.5 border-b border-line text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Стекло ({breakdown.areaM2} м²)</span>
              <span className="tabular-nums font-medium">{formatKgs(breakdown.glass)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Рама / кромка</span>
              <span className="tabular-nums font-medium">{formatKgs(breakdown.frame)}</span>
            </div>
            {breakdown.light > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Подсветка</span>
                <span className="tabular-nums font-medium">{formatKgs(breakdown.light)}</span>
              </div>
            )}
            {breakdown.engraving > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Надпись</span>
                <span className="tabular-nums font-medium">{formatKgs(breakdown.engraving)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">Упаковка</span>
              <span className="tabular-nums font-medium">{formatKgs(breakdown.packaging)}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBreakdownOpen((v) => !v)}
            className="text-left min-h-[44px]"
          >
            <div className="text-[11px] text-muted flex items-center gap-1">
              <span>Срок {breakdown.leadTimeDays} дн.</span>
              <span>·</span>
              <span className="underline">Состав цены</span>
            </div>
            <div className="text-lg font-bold text-ink leading-tight">
              <AnimatedPrice value={breakdown.total * quantity} />
            </div>
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="min-h-[48px] w-12 rounded-xl border border-line bg-surface flex items-center justify-center text-ink"
                aria-label="Предыдущий шаг"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="min-h-[48px] px-5 rounded-xl bg-brass text-elevated font-semibold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Далее</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={validationErrors.length > 0}
                className="min-h-[48px] px-5 rounded-xl bg-brass text-elevated font-semibold text-sm whitespace-nowrap shrink-0"
              >
                В корзину
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
