import { Printer, X } from 'lucide-react';
import { MirrorSvgPreview } from './MirrorSvgPreview';
import { formatKgs } from '../lib/priceCalculator';
import type { OrderItemRecord, OrderRecord } from '../types/mirror';

export function ProductionDrawingModal({
  order,
  item,
  onClose,
}: {
  order: OrderRecord;
  item: OrderItemRecord;
  onClose: () => void;
}) {
  const cfg = item.config;
  const dimsText =
    cfg.shape === 'CIRCLE'
      ? `Диаметр Ø ${cfg.diameterCm} см`
      : `${cfg.widthCm} × ${cfg.heightCm} см (${
          cfg.mount.orientation === 'VERTICAL' ? 'вертикально' : 'горизонтально'
        })`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Производственный чертёж заказа ${order.number}`}
    >
      <div className="bg-elevated text-ink rounded-2xl border border-line max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <div className="text-xs font-mono text-muted">ПРОИЗВОДСТВЕННЫЙ ЧЕРТЁЖ · mirror.house.kg</div>
            <h2 className="text-2xl font-bold font-mono mt-1">
              Заказ {order.number} · {item.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 rounded-xl bg-ink text-elevated text-sm font-medium flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Печать / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-line flex items-center justify-center"
              aria-label="Закрыть чертёж"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-6 h-[340px] border border-line rounded-xl p-4 bg-canvas">
            <MirrorSvgPreview config={cfg} lightOn showDimensions />
          </div>

          <div className="md:col-span-6 space-y-3 text-sm">
            <h3 className="font-semibold text-base border-b border-line pb-1.5">
              Спецификация для цеха
            </h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-muted">Количество:</dt>
                <dd className="font-mono font-bold">{item.quantity} шт.</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Форма и габариты:</dt>
                <dd className="font-mono font-semibold">{dimsText}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Полотно:</dt>
                <dd className="font-semibold">{cfg.mirrorType} (4 мм AGC)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Рама / кромка:</dt>
                <dd className="font-semibold">
                  {cfg.frame.material} {cfg.frame.material !== 'NONE' ? `/ ${cfg.frame.color}` : '(полировка)'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Подсветка:</dt>
                <dd className="font-semibold">
                  {cfg.light.type}
                  {cfg.light.type !== 'NONE' ? ` · ${cfg.light.temperature}` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Электрика / опции:</dt>
                <dd className="font-semibold text-right">
                  {[
                    cfg.light.touchSwitch && 'Сенсор',
                    cfg.light.dimmer && 'Диммер',
                    cfg.light.defog && 'Подогрев',
                  ]
                    .filter(Boolean)
                    .join(', ') || 'Нет'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Крепление:</dt>
                <dd className="font-semibold">
                  {cfg.mount.type === 'STAND' ? 'Напольный упор' : 'Скрытый Z-профиль на стену'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Надпись:</dt>
                <dd className="font-semibold text-right">
                  {cfg.engraving?.text
                    ? `«${cfg.engraving.text}» (${cfg.engraving.method}, ${cfg.engraving.font}, ${cfg.engraving.position})`
                    : 'Без надписи'}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-line">
                <dt className="text-muted">Площадь / Периметр / Вес:</dt>
                <dd className="font-mono tabular-nums">
                  {item.priceBreakdown.areaM2} м² · {item.priceBreakdown.perimeterM} м · {item.weightKg} кг
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Стоимость позиции:</dt>
                <dd className="font-mono font-bold tabular-nums">{formatKgs(item.unitPrice)}</dd>
              </div>
            </dl>

            {item.priceBreakdown.reinforcementApplied && (
              <div className="p-2.5 rounded-lg bg-warning-soft text-warning text-xs font-medium">
                ВНИМАНИЕ ЦЕХУ: Применить усиленный профиль (габарит свыше 140 см).
              </div>
            )}

            {order.customerComment && (
              <div className="p-3 rounded-lg bg-surface text-xs">
                <span className="font-semibold">Комментарий клиента: </span>
                {order.customerComment}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
