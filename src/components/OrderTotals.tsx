import { Order, RestaurantSettings } from '../types';
import { formatCents } from '../lib/totals';

interface OrderTotalsProps {
  order: Order;
  settings: Pick<RestaurantSettings, 'taxRatePercent' | 'serviceChargeEnabled' | 'serviceChargePercent'>;
  variant?: 'default' | 'receipt';
  showPaymentRows?: boolean;
}

export function OrderTotals({
  order,
  settings,
  variant = 'default',
  showPaymentRows = false,
}: OrderTotalsProps) {
  const isReceipt = variant === 'receipt';
  const rowCls = isReceipt
    ? 'flex items-center justify-between text-[13px] leading-snug tabular-nums'
    : 'flex items-center justify-between text-[13px] leading-snug tabular-nums';

  const itemDiscountOnlyCents = Math.max(0, order.lineDiscountCents - order.happyHourCents);
  const remainingBalance = Math.max(0, order.totalDueCents - order.amountPaidCents);

  return (
    <div className="space-y-1.5">
      <div className={rowCls}>
        <span className="text-[#64564E]">Subtotal</span>
        <span className="font-medium text-[#211814]">{formatCents(order.subtotalCents)}</span>
      </div>

      {order.happyHourCents > 0 && (
        <div className={rowCls}>
          <span className="text-[#64564E]">Happy hour</span>
          <span className="font-medium text-[#A82D2D]">−{formatCents(order.happyHourCents)}</span>
        </div>
      )}

      {itemDiscountOnlyCents > 0 && (
        <div className={rowCls}>
          <span className="text-[#64564E]">Item discounts</span>
          <span className="font-medium text-[#A82D2D]">−{formatCents(itemDiscountOnlyCents)}</span>
        </div>
      )}

      {order.compCents > 0 && (
        <div className={rowCls}>
          <span className="text-[#64564E]">Comps</span>
          <span className="font-medium text-[#A82D2D]">−{formatCents(order.compCents)}</span>
        </div>
      )}

      {order.orderDiscounts.map((od) => (
        <div key={od.id} className={rowCls}>
          <span className="text-[#64564E] truncate pr-2">
            {od.name}
            {od.source === 'coupon' && od.couponCode && od.couponCode !== od.name
              ? ` (${od.couponCode})`
              : ''}
            {od.note ? ` · ${od.note}` : ''}
          </span>
          <span className={`font-medium shrink-0 ${od.amountCents > 0 ? 'text-[#A82D2D]' : 'text-[#8A5600]'}`}>
            {od.amountCents > 0 ? `−${formatCents(od.amountCents)}` : '$0.00'}
          </span>
        </div>
      ))}

      {order.serviceChargeCents > 0 && (
        <div className={rowCls}>
          <span className="text-[#64564E]">
            Service charge ({settings.serviceChargePercent}%)
          </span>
          <span className="font-medium text-[#211814]">
            {formatCents(order.serviceChargeCents)}
          </span>
        </div>
      )}

      <div className={rowCls}>
        <span className="text-[#64564E]">Tax ({settings.taxRatePercent}%)</span>
        <span className="font-medium text-[#211814]">{formatCents(order.taxCents)}</span>
      </div>

      <div
        className={`flex items-center justify-between pt-2 mt-1.5 tabular-nums ${
          isReceipt
            ? 'border-t border-dashed border-[#E3DAD0] text-[15px] font-bold text-[#211814]'
            : 'border-t border-[#E3DAD0] text-[16px] font-bold text-[#211814]'
        }`}
      >
        <span>Total due</span>
        <span>{formatCents(order.totalDueCents)}</span>
      </div>

      {showPaymentRows && order.amountPaidCents > 0 && (
        <>
          <div className={rowCls}>
            <span className="text-[#64564E]">Amount paid</span>
            <span className="font-medium text-[#245C42]">
              {formatCents(order.amountPaidCents)}
            </span>
          </div>
          {remainingBalance > 0 && (
            <div className={rowCls}>
              <span className="font-semibold text-[#211814]">Balance due</span>
              <span className="font-bold text-[#211814]">
                {formatCents(remainingBalance)}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
