import type {
  ConfigGroupCode,
  ConfigOption,
  MirrorConfig,
  PriceBreakdown,
  PricingSettings,
} from '../types/mirror';

function round4(val: number): number {
  return Math.round(val * 10000) / 10000;
}

function roundInt(val: number): number {
  return Math.round(val);
}

function findOption(
  options: ConfigOption[],
  group: ConfigGroupCode,
  code: string
): ConfigOption | undefined {
  return options.find((o) => o.groupCode === group && o.code === code && o.active);
}

export function validateMirrorConfig(
  config: MirrorConfig,
  settings: PricingSettings
): string[] {
  const errors: string[] = [];
  const { minSizeCm, maxSizeCm, maxTextLength } = settings;

  if (config.shape === 'CIRCLE') {
    const d = config.diameterCm ?? 0;
    if (d < minSizeCm || d > maxSizeCm) {
      errors.push(`Диаметр круга должен быть от ${minSizeCm} до ${maxSizeCm} см`);
    }
  } else {
    const w = config.widthCm ?? 0;
    const h = config.heightCm ?? 0;
    if (w < minSizeCm || w > maxSizeCm) {
      errors.push(`Ширина должна быть от ${minSizeCm} до ${maxSizeCm} см`);
    }
    if (h < minSizeCm || h > maxSizeCm) {
      errors.push(`Высота должна быть от ${minSizeCm} до ${maxSizeCm} см`);
    }
  }

  if (config.engraving && config.engraving.text.trim().length > maxTextLength) {
    errors.push(`Длина надписи не должна превышать ${maxTextLength} символов`);
  }

  return errors;
}

export function calculateMirrorPrice(
  rawConfig: MirrorConfig,
  options: ConfigOption[],
  settings: PricingSettings
): PriceBreakdown {
  const adjustments: string[] = [];
  let reinforcementApplied = false;

  const isCircle = rawConfig.shape === 'CIRCLE';
  const rawW = isCircle ? (rawConfig.diameterCm ?? 70) : (rawConfig.widthCm ?? 60);
  const rawH = isCircle ? (rawConfig.diameterCm ?? 70) : (rawConfig.heightCm ?? 80);

  const w = Math.max(settings.minSizeCm, Math.min(settings.maxSizeCm, rawW));
  const h = Math.max(settings.minSizeCm, Math.min(settings.maxSizeCm, rawH));

  // 1. Area in m2 and perimeter in m
  let areaM2 = 0;
  let perimeterM = 0;

  if (rawConfig.shape === 'CIRCLE') {
    areaM2 = (Math.PI * w * w) / 4 / 10000;
    perimeterM = (Math.PI * w) / 100;
  } else if (rawConfig.shape === 'OVAL') {
    const a = w / 2;
    const b = h / 2;
    areaM2 = (Math.PI * a * b) / 10000;
    // Ramanujan approximation
    const hVal = Math.pow(a - b, 2) / Math.pow(a + b, 2);
    const circCm = Math.PI * (a + b) * (1 + (3 * hVal) / (10 + Math.sqrt(4 - 3 * hVal)));
    perimeterM = circCm / 100;
  } else {
    const shapeFactor = rawConfig.shape === 'DROP' ? 0.88 : rawConfig.shape === 'ARCH' ? 0.94 : 1;
    areaM2 = ((w * h) / 10000) * shapeFactor;
    perimeterM = (2 * (w + h)) / 100;
  }

  areaM2 = round4(areaM2);
  perimeterM = round4(perimeterM);

  const shapeOpt = findOption(options, 'SHAPE', rawConfig.shape);
  const mirrorOpt = findOption(options, 'MIRROR_TYPE', rawConfig.mirrorType);
  const shapeMult = shapeOpt?.priceModel === 'MULTIPLIER' ? shapeOpt.priceValue : 1;
  const mirrorMult = mirrorOpt?.priceModel === 'MULTIPLIER' ? mirrorOpt.priceValue : 1;

  // 2. Glass cost
  const glassRaw = areaM2 * settings.basePricePerM2 * shapeMult * mirrorMult;

  // 3. Frame cost (or facet edge polishing if NONE)
  const frameOpt = findOption(options, 'FRAME_MATERIAL', rawConfig.frame.material);
  let frameRaw = 0;
  if (frameOpt) {
    if (frameOpt.priceModel === 'PER_METER') {
      frameRaw = perimeterM * frameOpt.priceValue;
    } else if (frameOpt.priceModel === 'FIXED') {
      frameRaw = frameOpt.priceValue;
    }
  }

  const maxSide = Math.max(w, h);
  if (maxSide > settings.oversizeThresholdCm && rawConfig.frame.material === 'ALUMINUM') {
    frameRaw = frameRaw * 1.3;
    reinforcementApplied = true;
    adjustments.push(
      `Для размера свыше ${settings.oversizeThresholdCm} см автоматически подобран усиленный алюминиевый профиль (+30% к раме).`
    );
  }

  // 4. Lighting cost
  let lightRaw = 0;
  const lightOpt = findOption(options, 'LIGHT_TYPE', rawConfig.light.type);
  if (rawConfig.light.type !== 'NONE' && lightOpt) {
    if (lightOpt.priceModel === 'PER_METER') {
      lightRaw += perimeterM * lightOpt.priceValue;
    } else if (lightOpt.priceModel === 'FIXED') {
      lightRaw += lightOpt.priceValue;
    }
    const psuOpt = findOption(options, 'LIGHT_EXTRA', 'POWER_SUPPLY');
    if (psuOpt) {
      lightRaw += psuOpt.priceValue;
    }
    if (rawConfig.light.touchSwitch) {
      const touchOpt = findOption(options, 'LIGHT_EXTRA', 'TOUCH_SWITCH');
      if (touchOpt) lightRaw += touchOpt.priceValue;
    }
    if (rawConfig.light.dimmer) {
      const dimmerOpt = findOption(options, 'LIGHT_EXTRA', 'DIMMER');
      if (dimmerOpt) lightRaw += dimmerOpt.priceValue;
    }
    if (rawConfig.light.defog) {
      const defogOpt = findOption(options, 'LIGHT_EXTRA', 'DEFOG');
      if (defogOpt) {
        lightRaw +=
          defogOpt.priceModel === 'PER_M2' ? areaM2 * defogOpt.priceValue : defogOpt.priceValue;
      }
    }
  }

  // 5. Engraving cost
  let engravingRaw = 0;
  if (rawConfig.engraving && rawConfig.engraving.text.trim().length > 0) {
    const cleanLen = rawConfig.engraving.text.trim().length;
    const methodOpt = findOption(options, 'ENGRAVING_METHOD', rawConfig.engraving.method);
    if (methodOpt) {
      const fixedBase = Number(methodOpt.params?.fixedBase ?? methodOpt.priceValue ?? 0);
      const perChar = Number(methodOpt.params?.perChar ?? 0);
      if (methodOpt.priceModel === 'PER_CHAR') {
        engravingRaw = fixedBase + cleanLen * methodOpt.priceValue;
      } else {
        engravingRaw = fixedBase + cleanLen * perChar;
      }
    }
  }

  // 6. Mount stand cost if applicable
  const mountOpt = findOption(options, 'MOUNT', rawConfig.mount.type);
  if (mountOpt && mountOpt.priceModel === 'FIXED') {
    frameRaw += mountOpt.priceValue;
  }

  const glass = roundInt(glassRaw);
  const frame = roundInt(frameRaw);
  const light = roundInt(lightRaw);
  const engraving = roundInt(engravingRaw);
  const subtotal = glass + frame + light + engraving;

  const packagingRaw = Math.max(subtotal * (settings.packagingPercent / 100), settings.packagingMin);
  const packaging = roundInt(packagingRaw);
  const total = Math.max(subtotal + packaging, settings.minOrderPrice);

  // 7. Weight calculation (glass + frame kg/m + light hardware)
  const frameKgPerM = Number(frameOpt?.params?.kgPerMeter ?? 0.35);
  const lightWeight = rawConfig.light.type !== 'NONE' ? 0.8 : 0;
  const standWeight = rawConfig.mount.type === 'STAND' ? 2.4 : 0;
  const weightKg = Math.round((areaM2 * settings.glassKgPerM2 + perimeterM * frameKgPerM + lightWeight + standWeight) * 10) / 10;

  // 8. Lead time
  let leadTimeDays = settings.baseLeadTimeDays;
  if (maxSide > settings.oversizeThresholdCm) {
    leadTimeDays += settings.oversizeExtraDays;
  }
  const lightExtraDays = Number(lightOpt?.params?.leadTimeExtraDays ?? 0);
  const frameExtraDays = Number(frameOpt?.params?.leadTimeExtraDays ?? 0);
  const engOpt = rawConfig.engraving?.text.trim()
    ? findOption(options, 'ENGRAVING_METHOD', rawConfig.engraving.method)
    : undefined;
  const engExtraDays = Number(engOpt?.params?.leadTimeExtraDays ?? 0);

  leadTimeDays += Math.max(lightExtraDays, frameExtraDays) + engExtraDays;

  return {
    glass,
    frame,
    light,
    engraving,
    packaging,
    subtotal,
    total,
    areaM2,
    perimeterM,
    weightKg,
    leadTimeDays,
    adjustments,
    reinforcementApplied,
  };
}

export function formatKgs(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} сом`;
}

export function calculateDeliveryPrice(
  itemsTotal: number,
  totalWeightKg: number,
  method: { basePrice: number; perKgPrice: number; freeFromAmount: number | null }
): number {
  if (method.freeFromAmount !== null && itemsTotal >= method.freeFromAmount) {
    return 0;
  }
  return Math.round(method.basePrice + totalWeightKg * method.perKgPrice);
}
