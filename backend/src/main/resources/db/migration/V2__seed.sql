INSERT INTO pricing_settings (
    currency, base_price_per_m2, min_order_price, packaging_percent, packaging_min,
    min_size_cm, max_size_cm, max_text_length, base_lead_time_days,
    oversize_threshold_cm, oversize_extra_days, glass_kg_per_m2, order_prefix
) VALUES (
    'KGS', 6800.0000, 3500.0000, 6.0000, 450.0000,
    30, 200, 30, 4,
    140, 2, 10.5000, 'MR'
);

INSERT INTO config_option (group_code, code, name, description, price_model, price_value, params, sort_order) VALUES
('SHAPE', 'RECTANGLE', 'Прямоугольник', 'Строгая архитектурная геометрия', 'MULTIPLIER', 1.0000, '{"presetW":60,"presetH":80}'::jsonb, 1),
('SHAPE', 'ROUNDED_RECT', 'Скруглённые углы', 'Мягкий радиус 60 мм', 'MULTIPLIER', 1.0600, '{"presetW":60,"presetH":150}'::jsonb, 2),
('SHAPE', 'CIRCLE', 'Круг', 'Идеальный диаметр со скрытым креплением', 'MULTIPLIER', 1.1200, '{"presetD":80}'::jsonb, 3),
('SHAPE', 'OVAL', 'Овал / Капсула', 'Вытянутый силуэт для ванной', 'MULTIPLIER', 1.1500, '{"presetW":55,"presetH":110}'::jsonb, 4),
('SHAPE', 'ARCH', 'Арка', 'Арочный верх и ровное основание', 'MULTIPLIER', 1.1800, '{"presetW":70,"presetH":160}'::jsonb, 5),
('SHAPE', 'DROP', 'Капля / Органика', 'Асимметричная плавная форма', 'MULTIPLIER', 1.2400, '{"presetW":75,"presetH":115}'::jsonb, 6),

('MIRROR_TYPE', 'REGULAR', 'Серебро AGC (чистое)', 'Влагостойкое полотно 4 мм', 'MULTIPLIER', 1.0000, '{"hex":"#E9ECEF"}'::jsonb, 1),
('MIRROR_TYPE', 'BRONZE', 'Бронза', 'Тёплая тонировка шампань', 'MULTIPLIER', 1.1800, '{"hex":"#C7A987"}'::jsonb, 2),
('MIRROR_TYPE', 'GRAPHITE', 'Графит', 'Сдержанный дымчатый тон', 'MULTIPLIER', 1.2000, '{"hex":"#767D87"}'::jsonb, 3),
('MIRROR_TYPE', 'AGED', 'Состаренное (патина)', 'Эффект винтажной амальгамы', 'MULTIPLIER', 1.3500, '{"hex":"#C2B7A3"}'::jsonb, 4),

('FRAME_MATERIAL', 'NONE', 'Без рамы (фацет / еврокромка)', 'Алмазная полировка кромки', 'PER_METER', 320.0000, '{"kgPerMeter":0,"leadTimeExtraDays":0}'::jsonb, 1),
('FRAME_MATERIAL', 'ALUMINUM', 'Анодированный алюминий', 'Профиль 4x22 мм для ванной', 'PER_METER', 1150.0000, '{"kgPerMeter":0.45,"leadTimeExtraDays":1}'::jsonb, 2),
('FRAME_MATERIAL', 'WOOD', 'Массив ясеня / дуба', 'Натуральное дерево под маслом', 'PER_METER', 1650.0000, '{"kgPerMeter":0.75,"leadTimeExtraDays":2}'::jsonb, 3),
('FRAME_MATERIAL', 'PLASTIC', 'Композитный багет', 'Лёгкая влагостойкая рама', 'PER_METER', 780.0000, '{"kgPerMeter":0.30,"leadTimeExtraDays":1}'::jsonb, 4),

('FRAME_COLOR', 'BLACK', 'Матовый чёрный', 'RAL 9005', 'NONE', 0, '{"hex":"#1F2328"}'::jsonb, 1),
('FRAME_COLOR', 'BRASS', 'Матовая латунь', 'Брашированное золото', 'NONE', 0, '{"hex":"#B8893B"}'::jsonb, 2),
('FRAME_COLOR', 'SILVER', 'Серебро сатин', 'Шлифованный алюминий', 'NONE', 0, '{"hex":"#B9BFC7"}'::jsonb, 3),
('FRAME_COLOR', 'WHITE', 'Белый шелк', 'Матовый белый', 'NONE', 0, '{"hex":"#F3F1EC"}'::jsonb, 4),
('FRAME_COLOR', 'OAK', 'Натуральный дуб', 'Древесный тон', 'NONE', 0, '{"hex":"#A9825A"}'::jsonb, 5),
('FRAME_COLOR', 'WALNUT', 'Тёмный орех', 'Глубокий коричневый', 'NONE', 0, '{"hex":"#594132"}'::jsonb, 6),

('LIGHT_TYPE', 'NONE', 'Без подсветки', 'Классическое зеркало', 'NONE', 0, '{"leadTimeExtraDays":0}'::jsonb, 1),
('LIGHT_TYPE', 'FLOATING', 'Парящая (за зеркалом)', 'Ореол света по стене IP65', 'PER_METER', 850.0000, '{"leadTimeExtraDays":1}'::jsonb, 2),
('LIGHT_TYPE', 'CONTOUR', 'Контурная (в кромке)', 'Светящийся край по периметру', 'PER_METER', 950.0000, '{"leadTimeExtraDays":1}'::jsonb, 3),
('LIGHT_TYPE', 'FRONTAL', 'Фронтальная (для макияжа)', 'Лицевая сатиновая полоса', 'PER_METER', 1200.0000, '{"leadTimeExtraDays":2}'::jsonb, 4),

('LIGHT_TEMPERATURE', 'WARM', 'Тёплый (3000K)', 'Уютный свет', 'NONE', 0, '{"hex":"#FFD39A"}'::jsonb, 1),
('LIGHT_TEMPERATURE', 'NEUTRAL', 'Нейтральный (4000K)', 'Дневной свет', 'NONE', 0, '{"hex":"#FFF4E2"}'::jsonb, 2),
('LIGHT_TEMPERATURE', 'COLD', 'Холодный (6000K)', 'Чистый яркий свет', 'NONE', 0, '{"hex":"#DCEEFF"}'::jsonb, 3),

('LIGHT_EXTRA', 'POWER_SUPPLY', 'Блок питания 12V IP65', 'Влагозащищённый блок питания', 'FIXED', 900.0000, '{}'::jsonb, 1),
('LIGHT_EXTRA', 'TOUCH_SWITCH', 'Сенсорный выключатель', 'Скрытый сенсор на стекле', 'FIXED', 750.0000, '{}'::jsonb, 2),
('LIGHT_EXTRA', 'DIMMER', 'Диммер', 'Плавная регулировка яркости', 'FIXED', 650.0000, '{}'::jsonb, 3),
('LIGHT_EXTRA', 'DEFOG', 'Подогрев от запотевания', 'Плёнка антизапотевания', 'PER_M2', 2200.0000, '{}'::jsonb, 4),

('ENGRAVING_METHOD', 'SANDBLAST', 'Пескоструй с подсветкой', 'Матовая прорезь в амальгаме', 'PER_CHAR', 70.0000, '{"fixedBase":900,"leadTimeExtraDays":1}'::jsonb, 1),
('ENGRAVING_METHOD', 'ENGRAVING', 'Лазерная гравировка', 'Тонкая гравировка', 'PER_CHAR', 60.0000, '{"fixedBase":750,"leadTimeExtraDays":1}'::jsonb, 2),
('ENGRAVING_METHOD', 'FILM', 'Виниловая плёнка', 'Плоттерная резка', 'PER_CHAR', 40.0000, '{"fixedBase":500,"leadTimeExtraDays":0}'::jsonb, 3),
('ENGRAVING_METHOD', 'LED_NEON', 'Гибкий LED-неон', 'Объёмная светящаяся надпись', 'PER_CHAR', 180.0000, '{"fixedBase":2400,"leadTimeExtraDays":3}'::jsonb, 4),

('ENGRAVING_FONT', 'MANROPE', 'Современный гротеск', 'Manrope', 'NONE', 0, '{}'::jsonb, 1),
('ENGRAVING_FONT', 'CORMORANT', 'Классическая антиква', 'Cormorant Garamond', 'NONE', 0, '{}'::jsonb, 2),
('ENGRAVING_FONT', 'SCRIPT', 'Каллиграфия', 'Italic serif', 'NONE', 0, '{}'::jsonb, 3),
('ENGRAVING_FONT', 'MONO', 'Архитектурный моно', 'JetBrains Mono', 'NONE', 0, '{}'::jsonb, 4),

('ENGRAVING_COLOR', 'WHITE', 'Матовый белый', '', 'NONE', 0, '{"hex":"#FFFFFF"}'::jsonb, 1),
('ENGRAVING_COLOR', 'WARM_GLOW', 'Тёплое свечение', '', 'NONE', 0, '{"hex":"#FFD39A"}'::jsonb, 2),
('ENGRAVING_COLOR', 'GOLD', 'Латунь', '', 'NONE', 0, '{"hex":"#C99A49"}'::jsonb, 3),
('ENGRAVING_COLOR', 'BLACK', 'Графитовый чёрный', '', 'NONE', 0, '{"hex":"#1F2328"}'::jsonb, 4),
('ENGRAVING_COLOR', 'SILVER', 'Серебристый', '', 'NONE', 0, '{"hex":"#D0D5DD"}'::jsonb, 5),
('ENGRAVING_COLOR', 'ICE_BLUE', 'Холодный белый', '', 'NONE', 0, '{"hex":"#DDF0FF"}'::jsonb, 6),

('MOUNT', 'WALL', 'На стену (Z-профиль)', 'Скрытое настенное крепление', 'NONE', 0, '{}'::jsonb, 1),
('MOUNT', 'STAND', 'Напольная подставка', 'Складной упор', 'FIXED', 1900.0000, '{}'::jsonb, 2);

INSERT INTO category (slug, name, sort_order) VALUES
('bathroom', 'Для ванной', 1),
('full-length', 'В полный рост', 2),
('designer', 'Дизайнерские формы', 3);

INSERT INTO delivery_method (code, name, description, base_price, per_kg_price, free_from_amount, requires_address) VALUES
('PICKUP', 'Самовывоз из шоурума', 'г. Бишкек: ул. Кулатова 5А или ТЦ «Аю Гранд», 1 этаж, бутик А139', 0, 0, 0, FALSE),
('CITY_COURIER', 'Курьером по Бишкеку', 'Спецтранспорт для стекла', 450, 25, 15000, TRUE),
('TRANSPORT_COMPANY', 'По Кыргызстану', 'Жёсткая обрешётка и страховка', 950, 65, NULL, TRUE);

INSERT INTO payment_method (code, name, description, allowed_for_custom, prepayment_percent) VALUES
('CARD_ONLINE', 'Онлайн картой', 'Visa / Elcart / Mbank', TRUE, 100),
('PREPAYMENT', 'Предоплата 50%', 'Половина при запуске в цех', TRUE, 50),
('CASH_ON_DELIVERY', 'При получении', 'Только для готовых товаров', FALSE, 0);

INSERT INTO product (slug, category_id, name, description, kind, price, width_cm, height_cm, shape_code, stock_qty, default_config, popular) VALUES
('solis-rounded-full-led', 2, 'Solis Full — Ростовое со скруглением', 'Ростовое зеркало со скруглёнными углами и тёплой парящей подсветкой.', 'CONFIGURABLE_TEMPLATE', NULL, 65, 170, 'ROUNDED_RECT', 99, '{"shape":"ROUNDED_RECT","widthCm":65,"heightCm":170,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"NONE","color":"BLACK"},"light":{"type":"FLOATING","temperature":"WARM","touchSwitch":true,"dimmer":true,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, TRUE),
('orbis-80-warm-ready', 1, 'Orbis 80 — Круглое с тёплым ореолом', 'Готовое влагостойкое зеркало 80 см со склада.', 'READY', 8900.00, 80, 80, 'CIRCLE', 7, '{"shape":"CIRCLE","widthCm":null,"heightCm":null,"diameterCm":80,"mirrorType":"REGULAR","frame":{"material":"NONE","color":"BLACK"},"light":{"type":"FLOATING","temperature":"WARM","touchSwitch":true,"dimmer":false,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, TRUE),
('capsula-frontal-60x110', 1, 'Capsula — Овал с фронтальной линией', 'Овальное зеркало над раковиной с подогревом.', 'READY', 11400.00, 55, 110, 'OVAL', 5, '{"shape":"OVAL","widthCm":55,"heightCm":110,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"NONE","color":"BLACK"},"light":{"type":"FRONTAL","temperature":"NEUTRAL","touchSwitch":true,"dimmer":true,"defog":true},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, TRUE),
('forma-organic-drop', 3, 'Forma — Органическая капля с подсветкой', 'Асимметричная волнообразная форма из шоурума.', 'CONFIGURABLE_TEMPLATE', NULL, 75, 120, 'DROP', 99, '{"shape":"DROP","widthCm":75,"heightCm":120,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"NONE","color":"BLACK"},"light":{"type":"FLOATING","temperature":"WARM","touchSwitch":true,"dimmer":false,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, TRUE),
('arcada-brass-frame', 2, 'Arcada — Арка в латунной раме', 'Арочное зеркало в анодированной латунной раме.', 'CONFIGURABLE_TEMPLATE', NULL, 70, 165, 'ARCH', 99, '{"shape":"ARCH","widthCm":70,"heightCm":165,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"ALUMINUM","color":"BRASS"},"light":{"type":"FRONTAL","temperature":"WARM","touchSwitch":true,"dimmer":false,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"STAND"}}'::jsonb, TRUE),
('loft-black-circle-70', 1, 'Loft Black 70 — Круг в чёрной раме', 'Готовое зеркало 70 см в чёрном профиле.', 'READY', 9600.00, 70, 70, 'CIRCLE', 4, '{"shape":"CIRCLE","widthCm":null,"heightCm":null,"diameterCm":70,"mirrorType":"REGULAR","frame":{"material":"ALUMINUM","color":"BLACK"},"light":{"type":"FLOATING","temperature":"NEUTRAL","touchSwitch":true,"dimmer":false,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, TRUE),
('nordic-60x80-ready', 1, 'Nordic 60x80 — Для ванной с подогревом', 'Классика 60x80 с подогревом от запотевания.', 'READY', 8400.00, 60, 80, 'RECTANGLE', 9, '{"shape":"RECTANGLE","widthCm":60,"heightCm":80,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"NONE","color":"BLACK"},"light":{"type":"FLOATING","temperature":"NEUTRAL","touchSwitch":true,"dimmer":false,"defog":true},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, FALSE),
('oak-atelier-80x120', 2, 'Atelier Дуб — 80x120 в массиве дерева', 'Рама из массива дуба под матовым маслом.', 'READY', 13200.00, 80, 120, 'RECTANGLE', 3, '{"shape":"RECTANGLE","widthCm":80,"heightCm":120,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"WOOD","color":"OAK"},"light":{"type":"NONE","temperature":"WARM","touchSwitch":false,"dimmer":false,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, FALSE),
('bronze-graphite-studio', 3, 'Smoky Bronze — Бронзовое полотно на заказ', 'Тёплая бронза в тонкой чёрной раме.', 'CONFIGURABLE_TEMPLATE', NULL, 80, 140, 'ROUNDED_RECT', 99, '{"shape":"ROUNDED_RECT","widthCm":80,"heightCm":140,"diameterCm":null,"mirrorType":"BRONZE","frame":{"material":"ALUMINUM","color":"BLACK"},"light":{"type":"CONTOUR","temperature":"WARM","touchSwitch":true,"dimmer":true,"defog":false},"engraving":null,"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, FALSE),
('beauty-salon-neon-custom', 3, 'Именное зеркало с гравировкой / логотипом', 'Шаблон для салонов красоты и студий.', 'CONFIGURABLE_TEMPLATE', NULL, 80, 180, 'RECTANGLE', 99, '{"shape":"RECTANGLE","widthCm":80,"heightCm":180,"diameterCm":null,"mirrorType":"REGULAR","frame":{"material":"ALUMINUM","color":"BRASS"},"light":{"type":"FRONTAL","temperature":"NEUTRAL","touchSwitch":true,"dimmer":true,"defog":false},"engraving":{"text":"Beauty Studio","font":"CORMORANT","method":"SANDBLAST","position":"TOP_CENTER","color":"WHITE"},"mount":{"orientation":"VERTICAL","type":"WALL"}}'::jsonb, FALSE);
