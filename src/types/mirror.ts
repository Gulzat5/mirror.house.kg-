export type ShapeCode =
  | 'RECTANGLE'
  | 'ROUNDED_RECT'
  | 'CIRCLE'
  | 'OVAL'
  | 'ARCH'
  | 'DROP';

export type MirrorTypeCode = 'REGULAR' | 'BRONZE' | 'GRAPHITE' | 'AGED';

export type FrameMaterialCode = 'NONE' | 'ALUMINUM' | 'WOOD' | 'PLASTIC';

export type LightTypeCode = 'NONE' | 'CONTOUR' | 'FLOATING' | 'FRONTAL';

export type LightTempCode = 'WARM' | 'NEUTRAL' | 'COLD';

export type EngravingMethodCode = 'ENGRAVING' | 'SANDBLAST' | 'FILM' | 'LED_NEON';

export type EngravingFontCode = 'MANROPE' | 'CORMORANT' | 'SCRIPT' | 'MONO';

export type EngravingPositionCode =
  | 'TOP_CENTER'
  | 'CENTER'
  | 'BOTTOM_CENTER'
  | 'BOTTOM_RIGHT';

export type MountOrientation = 'VERTICAL' | 'HORIZONTAL';
export type MountType = 'WALL' | 'STAND';

export type ConfigGroupCode =
  | 'SHAPE'
  | 'MIRROR_TYPE'
  | 'FRAME_MATERIAL'
  | 'FRAME_COLOR'
  | 'LIGHT_TYPE'
  | 'LIGHT_TEMPERATURE'
  | 'LIGHT_EXTRA'
  | 'ENGRAVING_METHOD'
  | 'ENGRAVING_FONT'
  | 'ENGRAVING_COLOR'
  | 'MOUNT';

export type PriceModelType =
  | 'NONE'
  | 'FIXED'
  | 'PER_M2'
  | 'PER_METER'
  | 'MULTIPLIER'
  | 'PER_CHAR';

export interface MirrorEngravingConfig {
  text: string;
  font: EngravingFontCode;
  method: EngravingMethodCode;
  position: EngravingPositionCode;
  color: string;
}

export interface MirrorConfig {
  shape: ShapeCode;
  widthCm: number | null;
  heightCm: number | null;
  diameterCm: number | null;
  mirrorType: MirrorTypeCode;
  frame: {
    material: FrameMaterialCode;
    color: string;
  };
  light: {
    type: LightTypeCode;
    temperature: LightTempCode;
    touchSwitch: boolean;
    dimmer: boolean;
    defog: boolean;
  };
  engraving: MirrorEngravingConfig | null;
  mount: {
    orientation: MountOrientation;
    type: MountType;
  };
}

export interface ConfigOption {
  id: number;
  groupCode: ConfigGroupCode;
  code: string;
  name: string;
  description: string;
  priceModel: PriceModelType;
  priceValue: number;
  params: Record<string, string | number | boolean | string[]>;
  sortOrder: number;
  active: boolean;
}

export interface PricingSettings {
  currency: string;
  basePricePerM2: number;
  minOrderPrice: number;
  packagingPercent: number;
  packagingMin: number;
  minSizeCm: number;
  maxSizeCm: number;
  maxTextLength: number;
  baseLeadTimeDays: number;
  oversizeThresholdCm: number;
  oversizeExtraDays: number;
  glassKgPerM2: number;
  orderPrefix: string;
}

export interface ConfiguratorOptionsPayload {
  options: ConfigOption[];
  settings: PricingSettings;
}

export interface PriceBreakdown {
  glass: number;
  frame: number;
  light: number;
  engraving: number;
  packaging: number;
  subtotal: number;
  total: number;
  areaM2: number;
  perimeterM: number;
  weightKg: number;
  leadTimeDays: number;
  adjustments: string[];
  reinforcementApplied: boolean;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  sortOrder: number;
  active: boolean;
}

export type ProductKind = 'READY' | 'CONFIGURABLE_TEMPLATE';

export interface Product {
  id: number;
  slug: string;
  categoryId: number;
  categoryName?: string;
  name: string;
  description: string;
  kind: ProductKind;
  price: number | null;
  widthCm: number;
  heightCm: number;
  shapeCode: ShapeCode;
  stockQty: number;
  images: string[];
  defaultConfig: MirrorConfig;
  popular?: boolean;
  active: boolean;
}

export interface DeliveryMethod {
  id: number;
  code: string;
  name: string;
  description: string;
  basePrice: number;
  perKgPrice: number;
  freeFromAmount: number | null;
  requiresAddress: boolean;
  active: boolean;
}

export type PaymentMethodCode = 'CARD_ONLINE' | 'PREPAYMENT' | 'CASH_ON_DELIVERY';

export interface PaymentMethod {
  id: number;
  code: PaymentMethodCode;
  name: string;
  description: string;
  allowedForCustom: boolean;
  prepaymentPercent: number;
  active: boolean;
}

export interface CartItem {
  id: string;
  kind: 'READY' | 'CUSTOM';
  productId: number | null;
  title: string;
  quantity: number;
  config: MirrorConfig;
  unitPrice: number;
  breakdown: PriceBreakdown;
  weightKg: number;
  leadTimeDays: number;
}

export type OrderStatus =
  | 'NEW'
  | 'DESIGN_APPROVED'
  | 'PREPAID'
  | 'IN_PRODUCTION'
  | 'PACKAGING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'UNPAID' | 'PREPAID' | 'PAID' | 'REFUNDED';

export interface OrderItemRecord {
  id: number;
  productId: number | null;
  kind: 'READY' | 'CUSTOM';
  title: string;
  quantity: number;
  config: MirrorConfig;
  unitPrice: number;
  priceBreakdown: PriceBreakdown;
  weightKg: number;
  leadTimeDays: number;
}

export interface OrderStatusHistoryRecord {
  id: number;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedBy: string | null;
  note: string;
  createdAt: string;
}

export interface OrderRecord {
  id: number;
  number: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryMethodCode: string;
  deliveryMethodName: string;
  deliveryAddress: string;
  deliveryPrice: number;
  paymentMethodCode: PaymentMethodCode;
  paymentMethodName: string;
  paymentStatus: PaymentStatus;
  itemsTotal: number;
  total: number;
  status: OrderStatus;
  customerComment: string;
  publicToken: string;
  createdAt: string;
  items: OrderItemRecord[];
  history: OrderStatusHistoryRecord[];
}

export interface SavedDesign {
  publicCode: string;
  config: MirrorConfig;
  createdAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryMethodCode: string;
  deliveryAddress: string;
  paymentMethodCode: PaymentMethodCode;
  customerComment?: string;
  customTermsAccepted: boolean;
  idempotencyKey: string;
  items: Array<{
    kind: 'READY' | 'CUSTOM';
    productId: number | null;
    title: string;
    quantity: number;
    config: MirrorConfig;
  }>;
}

export interface AdminLoginResponse {
  token: string;
  email: string;
  role: 'ADMIN' | 'MANAGER';
}
