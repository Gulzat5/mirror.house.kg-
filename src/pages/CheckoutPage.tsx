import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, Truck } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';
import { calculateDeliveryPrice, formatKgs } from '../lib/priceCalculator';
import type { DeliveryMethod, PaymentMethod, PaymentMethodCode } from '../types/mirror';

function formatKgPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let body = digits;
  if (body.startsWith('996')) body = body.slice(3);
  else if (body.startsWith('0')) body = body.slice(1);
  body = body.slice(0, 9);

  if (!body.length) return '';
  let formatted = '+996';
  if (body.length > 0) formatted += ` (${body.slice(0, 3)}`;
  if (body.length >= 3) formatted += ')';
  if (body.length > 3) formatted += ` ${body.slice(3, 5)}`;
  if (body.length > 5) formatted += `-${body.slice(5, 7)}`;
  if (body.length > 7) formatted += `-${body.slice(7, 9)}`;
  return formatted;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    cartWeightKg,
    hasCustomItemsInCart,
    clearCart,
    rememberOrderNumbers,
  } = useStore();

  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryCode, setDeliveryCode] = useState('CITY_COURIER');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentCode, setPaymentCode] = useState<PaymentMethodCode>('PREPAYMENT');
  const [customerComment, setCustomerComment] = useState('');
  const [customTermsAccepted, setCustomTermsAccepted] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  useEffect(() => {
    api
      .getCheckoutMethods()
      .then((res) => {
        setDeliveryMethods(res.deliveryMethods);
        setPaymentMethods(res.paymentMethods);
        if (res.deliveryMethods.length && !res.deliveryMethods.some((d) => d.code === deliveryCode)) {
          setDeliveryCode(res.deliveryMethods[0].code);
        }
      })
      .finally(() => setLoadingMethods(false));
  }, [deliveryCode]);

  useEffect(() => {
    if (hasCustomItemsInCart && paymentCode === 'CASH_ON_DELIVERY') {
      setPaymentCode('PREPAYMENT');
    }
  }, [hasCustomItemsInCart, paymentCode]);

  const selectedDelivery = useMemo(
    () => deliveryMethods.find((d) => d.code === deliveryCode) ?? null,
    [deliveryMethods, deliveryCode]
  );

  const deliveryPrice = useMemo(() => {
    if (!selectedDelivery) return 0;
    return calculateDeliveryPrice(cartSubtotal, cartWeightKg, selectedDelivery);
  }, [selectedDelivery, cartSubtotal, cartWeightKg]);

  const grandTotal = cartSubtotal + deliveryPrice;

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-ink">Нечего оформлять</h1>
        <p className="text-muted">Добавьте готовое зеркало или соберите своё в конфигураторе.</p>
        <Link
          to="/configurator"
          className="inline-flex min-h-[48px] px-6 rounded-xl bg-brass text-elevated font-semibold text-sm items-center"
        >
          Открыть конфигуратор
        </Link>
      </div>
    );
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      errs.customerName = 'Укажите ваше имя (минимум 2 буквы), чтобы курьер знал, к кому обращаться.';
    }
    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 12) {
      errs.customerPhone = 'Введите полный номер телефона в формате +996 (XXX) XX-XX-XX.';
    }
    if (customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      errs.customerEmail = 'Проверьте формат электронной почты (например: name@mail.kg).';
    }
    if (selectedDelivery?.requiresAddress && deliveryAddress.trim().length < 6) {
      errs.deliveryAddress = 'Укажите улицу, дом и квартиру/офис для точной доставки.';
    }
    if (hasCustomItemsInCart && !customTermsAccepted) {
      errs.customTerms =
        'Для запуска индивидуального зеркала в резку нужно подтвердить согласие с условиями изготовления.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        deliveryMethodCode: deliveryCode,
        deliveryAddress: selectedDelivery?.requiresAddress ? deliveryAddress : 'Самовывоз из цеха',
        paymentMethodCode: paymentCode,
        customerComment,
        customTermsAccepted: hasCustomItemsInCart ? customTermsAccepted : true,
        idempotencyKey,
        items: cart.map((c) => ({
          kind: c.kind,
          productId: c.productId,
          title: c.title,
          quantity: c.quantity,
          config: c.config,
        })),
      });
      rememberOrderNumbers([order.number]);
      clearCart();
      navigate(`/order-confirmation/${order.number}`, { state: { order } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Ошибка при оформлении заказа');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-2">
        Оформление заказа
      </h1>
      <p className="text-sm text-muted mb-8">
        Без регистрации за 1 минуту. Итоговая сумма включает жёсткую защитную упаковку.
      </p>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* BLOCK 1: CONTACTS */}
          <section className="rounded-2xl border border-line bg-elevated p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">1. Ваши контакты</h2>

            <div>
              <label htmlFor="chk-name" className="block text-sm font-medium text-ink mb-1.5">
                Имя и фамилия *
              </label>
              <input
                id="chk-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Например: Айгуль Токтосунова"
                className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-ink"
              />
              {fieldErrors.customerName && (
                <p className="mt-1.5 text-xs text-danger">{fieldErrors.customerName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-phone" className="block text-sm font-medium text-ink mb-1.5">
                  Телефон (WhatsApp) *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(formatKgPhoneMask(e.target.value))}
                  placeholder="+996 (555) 12-34-56"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-ink tabular-nums"
                />
                {fieldErrors.customerPhone && (
                  <p className="mt-1.5 text-xs text-danger">{fieldErrors.customerPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-sm font-medium text-ink mb-1.5">
                  Email (для чека, необязательно)
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.kg"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-ink"
                />
                {fieldErrors.customerEmail && (
                  <p className="mt-1.5 text-xs text-danger">{fieldErrors.customerEmail}</p>
                )}
              </div>
            </div>
          </section>

          {/* BLOCK 2: DELIVERY */}
          <section className="rounded-2xl border border-line bg-elevated p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">2. Доставка и упаковка</h2>

            {loadingMethods ? (
              <div className="h-32 rounded-xl bg-surface animate-pulse" />
            ) : (
              <div className="space-y-2.5">
                {deliveryMethods.map((method) => {
                  const selected = deliveryCode === method.code;
                  const price = calculateDeliveryPrice(cartSubtotal, cartWeightKg, method);
                  return (
                    <label
                      key={method.code}
                      className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                        selected
                          ? 'border-brass bg-brass-soft/50'
                          : 'border-line bg-canvas hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="delivery"
                            checked={selected}
                            onChange={() => setDeliveryCode(method.code)}
                            className="mt-1 w-4 h-4 accent-[var(--accent-brass)]"
                          />
                          <div>
                            <div className="text-sm font-semibold text-ink">{method.name}</div>
                            <div className="text-xs text-muted mt-0.5">{method.description}</div>
                          </div>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-ink shrink-0">
                          {price === 0 ? 'Бесплатно' : formatKgs(price)}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {selectedDelivery?.requiresAddress && (
              <div>
                <label htmlFor="chk-addr" className="block text-sm font-medium text-ink mb-1.5">
                  Адрес доставки *
                </label>
                <input
                  id="chk-addr"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Город, улица, дом, квартира, этаж"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-line bg-canvas text-ink"
                />
                {fieldErrors.deliveryAddress && (
                  <p className="mt-1.5 text-xs text-danger">{fieldErrors.deliveryAddress}</p>
                )}
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-surface text-xs text-muted flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-brass shrink-0 mt-0.5" />
              <span>
                Зеркала весом {cartWeightKg} кг отправляем в многослойной пузырчатой плёнке с защитой
                углов. При отправке в регионы — в деревянной обрешётке со 100% страховкой от боя.
              </span>
            </div>
          </section>

          {/* BLOCK 3: PAYMENT */}
          <section className="rounded-2xl border border-line bg-elevated p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">3. Способ оплаты</h2>

            <div className="space-y-2.5">
              {paymentMethods.map((method) => {
                const disabled = hasCustomItemsInCart && !method.allowedForCustom;
                const selected = paymentCode === method.code;
                return (
                  <label
                    key={method.code}
                    className={`block p-4 rounded-xl border transition-colors ${
                      disabled
                        ? 'opacity-50 cursor-not-allowed border-line bg-surface'
                        : selected
                        ? 'border-brass bg-brass-soft/50 cursor-pointer'
                        : 'border-line bg-canvas hover:border-line-strong cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="payment"
                        disabled={disabled}
                        checked={selected}
                        onChange={() => setPaymentCode(method.code)}
                        className="mt-1 w-4 h-4 accent-[var(--accent-brass)]"
                      />
                      <div>
                        <div className="text-sm font-semibold text-ink">{method.name}</div>
                        <div className="text-xs text-muted mt-0.5">{method.description}</div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div>
              <label htmlFor="chk-comment" className="block text-sm font-medium text-ink mb-1.5">
                Комментарий мастеру (вывод провода, этаж, время)
              </label>
              <textarea
                id="chk-comment"
                rows={2}
                value={customerComment}
                onChange={(e) => setCustomerComment(e.target.value)}
                placeholder="Например: вывод провода под скрытое подключение, без вилки"
                className="w-full p-3 rounded-xl border border-line bg-canvas text-sm text-ink"
              />
            </div>

            {hasCustomItemsInCart && (
              <div className="p-4 rounded-xl border border-line bg-surface space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customTermsAccepted}
                    onChange={(e) => setCustomTermsAccepted(e.target.checked)}
                    className="mt-1 w-5 h-5 accent-[var(--accent-brass)] shrink-0"
                  />
                  <span className="text-xs text-ink leading-relaxed">
                    Я проверил(а) размеры и параметры. Понимаю, что зеркало, изготовленное по
                    индивидуальным параметрам (форма, размер, надпись), не подлежит возврату при
                    отсутствии производственного брака.
                  </span>
                </label>
                {fieldErrors.customTerms && (
                  <p className="text-xs text-danger flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{fieldErrors.customTerms}</span>
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* SUMMARY SIDEBAR */}
        <aside className="lg:col-span-5 rounded-2xl border border-line bg-elevated p-5 sm:p-6 space-y-4 sticky top-24">
          <h2 className="text-lg font-semibold text-ink">Ваш заказ</h2>
          <ul className="divide-y divide-line text-sm">
            {cart.map((item) => (
              <li key={item.id} className="py-2.5 flex justify-between gap-3">
                <div>
                  <div className="font-medium text-ink">
                    {item.title} × {item.quantity}
                  </div>
                  <div className="text-xs text-muted">
                    {item.kind === 'CUSTOM' ? 'Индивидуальное' : 'Со склада'} · {item.leadTimeDays} дн.
                  </div>
                </div>
                <div className="font-semibold tabular-nums shrink-0">
                  {formatKgs(item.unitPrice * item.quantity)}
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 text-sm border-t border-line pt-4">
            <div className="flex justify-between">
              <dt className="text-muted">Зеркала ({cart.length})</dt>
              <dd className="tabular-nums font-medium">{formatKgs(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Доставка ({cartWeightKg} кг)</dt>
              <dd className="tabular-nums font-medium">
                {deliveryPrice === 0 ? 'Бесплатно' : formatKgs(deliveryPrice)}
              </dd>
            </div>
            <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-line">
              <dt>Итого к оплате</dt>
              <dd className="tabular-nums">{formatKgs(grandTotal)}</dd>
            </div>
          </dl>

          {submitError && (
            <div role="alert" className="p-3 rounded-xl bg-danger-soft text-danger text-xs font-medium">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[52px] px-6 rounded-xl bg-brass text-elevated font-semibold text-base hover:bg-brass-hover transition-colors disabled:opacity-60"
          >
            {submitting ? 'Оформляем заказ...' : `Подтвердить заказ · ${formatKgs(grandTotal)}`}
          </button>

          <div className="text-xs text-muted flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-success shrink-0" />
            <span>Данные карты не сохраняются на сервере. Цена зафиксирована в сомах.</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
