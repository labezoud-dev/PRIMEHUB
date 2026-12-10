import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { MenuItem, Order, OrderLine, RestaurantSettings } from '../../types';
import { recalculateOrderTotals, formatCents } from '../../lib/totals';
import { DishImage } from '../DishImage';

interface LandingDemoProps {
  menuItems: MenuItem[];
  settings: RestaurantSettings;
  nextOrderNumber: string;
}

const DEMO_TILE_IDS = [
  'item-21', // Espresso / Americano
  'item-10', // Counter Smash Burger
  'item-2',  // Burrata & Heirloom Tomato
  'item-27', // Willamette Valley Pinot Noir
  'item-7',  // Hand-Rolled Tagliatelle
  'item-28', // Warm Flourless Chocolate Cake
];

export function LandingDemo({
  menuItems,
  settings,
  nextOrderNumber,
}: LandingDemoProps) {
  const shouldReduceMotion = useReducedMotion();
  const figRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(shouldReduceMotion ? 5500 : 0);

  const menuMap = useMemo(
    () => new Map(menuItems.map((m) => [m.id, m])),
    [menuItems]
  );

  const tiles = useMemo(
    () =>
      DEMO_TILE_IDS.map((id) => menuMap.get(id)).filter(
        (m): m is MenuItem => Boolean(m)
      ),
    [menuMap]
  );

  useEffect(() => {
    const el = figRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !inView) {
      if (shouldReduceMotion) setElapsedMs(5500);
      return;
    }

    let last = performance.now();
    const interval = window.setInterval(() => {
      if (document.hidden) {
        last = performance.now();
        return;
      }
      const now = performance.now();
      const dt = now - last;
      last = now;
      setElapsedMs((prev) => (prev + dt) % 10000);
    }, 100);

    return () => window.clearInterval(interval);
  }, [shouldReduceMotion, inView]);

  const sec = elapsedMs / 1000;

  const activePressId =
    sec >= 0.6 && sec < 0.78
      ? 'item-21'
      : sec >= 1.6 && sec < 1.78
      ? 'item-2'
      : sec >= 2.6 && sec < 2.78
      ? 'item-27'
      : sec >= 3.6 && sec < 3.78
      ? 'item-7'
      : null;

  const addedIds: string[] = [];
  if (sec >= 0.6 && sec < 9.6) addedIds.push('item-21');
  if (sec >= 1.6 && sec < 9.6) addedIds.push('item-2');
  if (sec >= 2.6 && sec < 9.6) addedIds.push('item-27');
  if (sec >= 3.6 && sec < 9.6) addedIds.push('item-7');

  const isSent = sec >= 4.6 && sec < 9.6;
  const showKds = sec >= 5.0 && sec < 9.2;
  const isBumped = sec >= 8.8 && sec < 9.2;
  const firstDone = sec >= 7.8;
  const secondDone = sec >= 8.3;

  const kdsPhase: 'green' | 'amber' | 'red' = shouldReduceMotion
    ? 'amber'
    : sec >= 7.0
    ? 'red'
    : sec >= 6.0
    ? 'amber'
    : 'green';

  const kdsTimerText = shouldReduceMotion
    ? '08:12'
    : sec >= 7.0
    ? '15:03'
    : sec >= 6.0
    ? '08:12'
    : `00:0${Math.max(0, Math.min(4, Math.floor(sec - 5.0)))}`;

  const kdsHeaderBg =
    kdsPhase === 'red'
      ? 'bg-[#FCEBEB]'
      : kdsPhase === 'amber'
      ? 'bg-[#FDF0D5]'
      : 'bg-[#E9F4EE]';

  const kdsTimerColor =
    kdsPhase === 'red'
      ? 'text-[#A82D2D]'
      : kdsPhase === 'amber'
      ? 'text-[#8A5600]'
      : 'text-[#245C42]';

  // Compute real totals using recalculateOrderTotals on throwaway order
  const demoTotals = useMemo(() => {
    const lines: OrderLine[] = [];
    addedIds.forEach((id, idx) => {
      const item = menuMap.get(id);
      if (!item) return;
      const isWine = id === 'item-27';
      lines.push({
        id: `demo-l-${idx}`,
        menuItemId: item.id,
        nameSnapshot: item.name,
        basePriceCentsSnapshot: item.priceCents,
        quantity: 1,
        selectedModifiers: [],
        unitPriceCentsSnapshot: item.priceCents,
        lineTotalCents: item.priceCents,
        station: item.station,
        addedAt: '2026-01-01T16:00:00.000Z',
        sent: isSent,
        sentAt: null,
        bumpedAt: null,
        voided: false,
        voidReason: null,
        voidedAt: null,
        lineNote: '',
        lineDiscountType: isWine ? 'happy_hour' : 'none',
        lineDiscountKind: isWine ? 'percent' : null,
        lineDiscountValue: isWine ? 25 : 0,
        lineDiscountLabel: isWine ? 'Happy hour 25%' : null,
        lineDiscountRuleId: isWine ? 'hh-drinks' : null,
        lineDiscountCents: 0,
        compReason: null,
        approvedBy: null,
      });
    });

    const demoOrder: Order = {
      id: 'demo-preview',
      orderNumber: nextOrderNumber,
      type: 'dine_in',
      tableNumber: 12,
      guestCount: 2,
      customerId: null,
      customerName: null,
      operatorId: 'op-1',
      operatorName: 'Elena Rostova',
      shiftId: null,
      serviceStatus: isSent ? 'sent' : 'draft',
      paymentStatus: 'unpaid',
      openedAt: '2026-01-01T16:00:00.000Z',
      sentAt: null,
      closedAt: null,
      lines,
      prepNote: '',
      internalNote: '',
      orderDiscounts: [],
      subtotalCents: 0,
      lineDiscountCents: 0,
      compCents: 0,
      happyHourCents: 0,
      orderDiscountCents: 0,
      discountCents: 0,
      serviceChargeCents: 0,
      taxCents: 0,
      totalDueCents: 0,
      amountPaidCents: 0,
      refundedAmountCents: 0,
      payments: [],
      refunds: [],
      timeline: [],
      reservationId: null,
    };

    const demoSettings: RestaurantSettings = {
      ...settings,
      taxRatePercent: 8.25,
      serviceChargeEnabled: false,
    };
    return recalculateOrderTotals(demoOrder, demoSettings, menuMap);
  }, [addedIds.join(','), isSent, menuMap, nextOrderNumber, settings]);

  return (
    <figure ref={figRef} className="relative w-full lg:pb-[104px] lg:pr-6">
      <figcaption className="sr-only">
        Animated preview: espresso, burrata, pinot noir and tagliatelle are added to the check for Table 12, sent to the kitchen, and bumped on the kitchen display.
      </figcaption>

      <div
        aria-hidden="true"
        className="relative bg-white border border-[#E3DAD0] rounded-[14px] overflow-hidden sm:aspect-[16/10.5] flex flex-col"
        style={{ boxShadow: '0 14px 36px rgba(33, 24, 20, 0.12)' }}
      >
        {/* Espresso Counter Bar 40px */}
        <div className="h-10 px-3.5 bg-[#211814] border-b border-[#3A2B24] flex items-center justify-between shrink-0">
          <span className="font-serif font-semibold text-[14px] text-[#FAF7F2] tracking-tight">
            Counter Bistro &amp; Café
          </span>
          <div className="flex items-center gap-2.5 text-[11px] text-[#DFD4C8]">
            <span>Shift open</span>
            <span aria-hidden="true" className="text-[#8E7C70]">·</span>
            <span className="font-medium text-[#E5C185]">Elena R.</span>
          </div>
        </div>

        {/* Body: 62% tiles, 38% paper check */}
        <div className="flex-1 flex flex-col sm:flex-row min-h-0">
          <div className="sm:w-[62%] bg-[#F8F4EE] p-3 grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-2 min-h-0">
            {tiles.map((item, idx) => {
              const pressed = activePressId === item.id;
              return (
                <div
                  key={item.id}
                  className={`${idx >= 4 ? 'hidden sm:flex' : 'flex'} flex-col min-h-0 bg-white border rounded-[8px] overflow-hidden transition-transform duration-150 ${
                    pressed
                      ? 'scale-[0.97] ring-2 ring-[#7A262E] border-[#7A262E]'
                      : 'border-[#E3DAD0]'
                  }`}
                >
                  <DishImage
                    item={item}
                    variant="tile"
                    priority="high"
                    sizes="180px"
                    className="w-full aspect-[3/2] sm:aspect-auto sm:flex-1 sm:min-h-0"
                  />
                  <div className="p-1.5">
                    <div className="font-serif font-semibold text-[11px] text-[#211814] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#64564E] tabular-nums">
                      {formatCents(item.priceCents)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paper Check Panel */}
          <div className="sm:w-[38%] bg-white border-t sm:border-t-0 sm:border-l border-[#E3DAD0] p-3 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-[#E3DAD0]">
                <span className="font-sans font-semibold text-[12px] text-[#211814]">
                  T12 · 2 guests
                </span>
                <span className="font-mono text-[11px] text-[#64564E] tabular-nums">
                  {nextOrderNumber}
                </span>
              </div>

              <div className="py-2 space-y-2 min-h-[112px]">
                {demoTotals.lines.length === 0 ? (
                  <div className="h-[100px] flex items-center justify-center text-[11px] text-[#64564E] italic font-serif">
                    Tap a dish or coffee to start
                  </div>
                ) : (
                  demoTotals.lines.map((line) => (
                    <div key={line.id} className="text-[11px] leading-tight">
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 font-medium text-[#211814] flex items-center gap-1">
                          {isSent && <Check className="w-2.5 h-2.5 text-[#245C42] shrink-0" />}
                          <span className="min-w-0 truncate">1 {line.nameSnapshot}</span>
                        </span>
                        <span className="font-semibold text-[#211814] tabular-nums shrink-0">
                          {formatCents(line.lineTotalCents)}
                        </span>
                      </div>
                      {line.lineDiscountCents > 0 && (
                        <div className="flex items-center justify-between text-[10px] text-[#7A262E] mt-0.5 pl-3">
                          <span>{line.lineDiscountLabel}</span>
                          <span className="tabular-nums">−{formatCents(line.lineDiscountCents)}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div data-demo-totals className="pt-2 border-t border-[#E3DAD0] space-y-1.5">
              <div className="space-y-0.5 text-[11px] tabular-nums">
                <div className="flex justify-between text-[#64564E]">
                  <span>Subtotal</span>
                  <span>{formatCents(demoTotals.subtotalCents)}</span>
                </div>
                {demoTotals.happyHourCents > 0 && (
                  <div className="flex justify-between text-[#7A262E]">
                    <span>Happy hour</span>
                    <span>−{formatCents(demoTotals.happyHourCents)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#64564E]">
                  <span>Tax</span>
                  <span>{formatCents(demoTotals.taxCents)}</span>
                </div>
                <div className="flex justify-between text-[13px] font-semibold text-[#211814] pt-0.5">
                  <span>Total</span>
                  <span>{formatCents(demoTotals.totalDueCents)}</span>
                </div>
              </div>

              <div
                className={`h-8 rounded-[6px] bg-[#7A262E] text-white text-[11px] font-semibold flex items-center justify-center transition-transform ${
                  sec >= 4.6 && sec < 4.8 ? 'scale-[0.98]' : ''
                }`}
              >
                {isSent ? 'Sent to pass' : `Fire order (${demoTotals.lines.length})`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kitchen ticket overlay (>=1024 only) */}
      {showKds && (
        <div
          data-demo-kds
          aria-hidden="true"
          className={`hidden lg:flex flex-col w-[228px] bg-white border border-[#E3DAD0] rounded-[10px] overflow-hidden absolute right-0 bottom-0 z-20 transition-opacity duration-200 ${
            isBumped ? 'opacity-75' : 'opacity-100'
          }`}
          style={{ boxShadow: '0 12px 28px rgba(33, 24, 20, 0.14)' }}
        >
          <div className={`h-9 px-3 border-b border-[#E3DAD0] flex items-center justify-between ${kdsHeaderBg}`}>
            <span className="font-semibold text-[12px] text-[#211814]">Pass · T12</span>
            <span className={`font-mono font-semibold text-[14px] tabular-nums ${kdsTimerColor}`}>
              {kdsTimerText}
            </span>
          </div>
          <div className="p-2.5 space-y-1.5 text-[12px]">
            <div className={`flex items-center justify-between ${firstDone ? 'line-through text-[#64564E]' : 'text-[#211814] font-medium'}`}>
              <span>1 Espresso / Americano</span>
              {firstDone && <Check className="w-3.5 h-3.5 text-[#245C42]" />}
            </div>
            <div className={`flex items-center justify-between ${secondDone ? 'line-through text-[#64564E]' : 'text-[#211814] font-medium'}`}>
              <span>1 Hand-Rolled Tagliatelle</span>
              {secondDone && <Check className="w-3.5 h-3.5 text-[#245C42]" />}
            </div>
            {isBumped && (
              <div className="pt-1 text-[11px] font-semibold text-[#7A262E]">Bumped</div>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
