import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Boxes,
  CalendarClock,
  ChartColumn,
  CheckCheck,
  ChefHat,
  ChevronRight,
  Clock,
  Grid2x2,
  ListOrdered,
  ReceiptText,
  Settings,
  Split,
  SquareAsterisk,
  Undo2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ActiveNav,
  Category,
  MenuItem,
  Order,
  RestaurantSettings,
  Shift,
} from '../../types';
import { getLandingStats } from '../../lib/landingStats';
import { buildZReport } from '../../lib/reports';
import { formatHourLabel } from '../../lib/time';
import { formatCents } from '../../lib/totals';
import { DishImage, StationChip } from '../DishImage';
import { BarChart } from '../reports/BarChart';
import { ChartCard } from '../reports/ChartCard';
import { ZReportBody } from '../reports/ZReportBody';
import { KdsTicketCard } from '../kitchen/KdsTicketCard';
import { LandingDemo } from './LandingDemo';
import { KdsTicket } from '../../lib/kds';

import heroBistroCafeBarImg from '../../assets/images/hero_bistro_cafe_bar_1796908559411.jpg';
import bistroEspressoPastriesImg from '../../assets/images/bistro_espresso_pastries_1796908557486.jpg';
import bistroEveningPassImg from '../../assets/images/bistro_evening_pass_1796908559363.jpg';
import bistroDiningPatioImg from '../../assets/images/bistro_dining_patio_1796908562318.jpg';

interface LandingProps {
  orderHistory: Order[];
  orders: Order[];
  menuItems: MenuItem[];
  categories: Category[];
  shifts: Shift[];
  settings: RestaurantSettings;
  onNavigate: (nav: ActiveNav) => void;
}

const INDEX_ITEMS: Array<{
  nav: ActiveNav;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { nav: 'register', label: 'Register', desc: 'Photo tiles, coffee modifiers, holds, split tenders.', icon: SquareAsterisk },
  { nav: 'orders', label: 'Orders', desc: 'Every check, its timeline, refunds and receipts.', icon: ReceiptText },
  { nav: 'kitchen', label: 'Kitchen display', desc: 'Station tickets, timers, bump, recall, all-day.', icon: ChefHat },
  { nav: 'tables', label: 'Tables', desc: 'Dining room and patio seating, transfers, bussing.', icon: Grid2x2 },
  { nav: 'reservations', label: 'Reservations', desc: 'Day book, guest notes and waitlist quotes.', icon: CalendarClock },
  { nav: 'menu', label: 'Menu', desc: 'Dishes, coffee drinks, prices, modifiers, 86.', icon: UtensilsCrossed },
  { nav: 'inventory', label: 'Inventory', desc: 'Portions on hand, par levels, auto-86, stock log.', icon: Boxes },
  { nav: 'discounts', label: 'Discounts', desc: 'Happy hour, coupons, comps with manager PIN.', icon: BadgePercent },
  { nav: 'customers', label: 'Customers', desc: 'Regulars, seating preferences, visits and spend.', icon: Users },
  { nav: 'reports', label: 'Reports', desc: 'Sales by hour, item mix, tenders, Z-report.', icon: ChartColumn },
  { nav: 'shifts', label: 'Shifts', desc: 'Cash drawer float, paid in and out, variance.', icon: Clock },
  { nav: 'settings', label: 'Settings', desc: 'Tax, service charge, receipts, staff, data.', icon: Settings },
];

function LandingPhoto({
  src,
  alt,
  aspectClass,
  caption,
  priority = false,
  className = '',
}: {
  src: string;
  alt: string;
  aspectClass: string;
  caption?: string;
  priority?: boolean;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  return (
    <div className={`relative bg-[#EFE8DE] rounded-[12px] overflow-hidden border border-[#E3DAD0] ${aspectClass} ${className}`}>
      {!errored ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setErrored(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3ECE2] to-[#E5DBD0]"
        >
          <span className="font-serif italic text-[16px] text-[#64564E]">{alt}</span>
        </div>
      )}
      {caption && !errored && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A120E]/80 via-[#1A120E]/35 to-transparent px-5 py-4">
          <p className="text-[13px] font-medium text-[#FAF7F2]">{caption}</p>
        </div>
      )}
    </div>
  );
}

export function Landing({
  orderHistory,
  orders,
  menuItems,
  categories,
  shifts,
  settings,
  onNavigate,
}: LandingProps) {
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [tickSec, setTickSec] = useState(0);
  const salesCardRef = useRef<HTMLDivElement>(null);
  const [salesCardHeight, setSalesCardHeight] = useState<number>(0);

  useEffect(() => {
    const el = salesCardRef.current;
    if (!el) return;

    const update = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setSalesCardHeight(h);
    };

    update();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [orderHistory.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setTickSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [shouldReduceMotion]);

  const stats = useMemo(
    () =>
      getLandingStats(
        orderHistory,
        orders,
        menuItems,
        categories,
        shifts,
        settings
      ),
    [orderHistory, orders, menuItems, categories, shifts, settings]
  );

  const yesterdayZReport = useMemo(
    () =>
      buildZReport(
        stats.yesterdayZ.dateKey,
        [...orderHistory, ...orders],
        shifts,
        menuItems,
        categories,
        settings
      ),
    [stats.yesterdayZ.dateKey, orderHistory, orders, shifts, menuItems, categories, settings]
  );

  const menuMap = useMemo(
    () => new Map(menuItems.map((m) => [m.id, m])),
    [menuItems]
  );

  const wallTiles = useMemo(
    () =>
      ['item-21', 'item-22', 'item-2', 'item-7', 'item-27', 'item-28']
        .map((id) => menuMap.get(id))
        .filter((m): m is MenuItem => Boolean(m)),
    [menuMap]
  );

  const kdsNow = useMemo(() => new Date(), []);
  const previewTickets: KdsTicket[] = useMemo(() => {
    const mkTime = (baseSec: number) =>
      new Date(kdsNow.getTime() - (baseSec + (shouldReduceMotion ? 0 : tickSec)) * 1000).toISOString();
    return [
      {
        id: 'prev-1',
        orderId: 'p1',
        orderNumber: 'ORD-1041',
        orderType: 'dine_in',
        tableNumber: 2,
        guestCount: 2,
        operatorInitials: 'ER',
        station: 'bar',
        sentAt: mkTime(3 * 60 + 12),
        prepNote: '',
        active: true,
        latestBumpedAt: null,
        lines: [
          {
            id: 'pl-1',
            menuItemId: 'item-21',
            nameSnapshot: 'Espresso / Americano',
            basePriceCentsSnapshot: 400,
            quantity: 2,
            selectedModifiers: [
              { groupId: 'mod-milk', groupName: 'Milk Choice', optionId: 'opt-oat-milk', optionName: 'Oat Milk', priceDeltaCents: 75 },
            ],
            unitPriceCentsSnapshot: 475,
            lineTotalCents: 950,
            station: 'bar',
            addedAt: mkTime(200),
            sent: true,
            sentAt: mkTime(192),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
          {
            id: 'pl-2',
            menuItemId: 'item-1',
            nameSnapshot: 'Wood-Fired Focaccia',
            basePriceCentsSnapshot: 800,
            quantity: 1,
            selectedModifiers: [],
            unitPriceCentsSnapshot: 800,
            lineTotalCents: 800,
            station: 'pastry',
            addedAt: mkTime(200),
            sent: true,
            sentAt: mkTime(192),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
        ],
      },
      {
        id: 'prev-2',
        orderId: 'p2',
        orderNumber: 'ORD-1040',
        orderType: 'dine_in',
        tableNumber: 12,
        guestCount: 3,
        operatorInitials: 'CB',
        station: 'grill',
        sentAt: mkTime(9 * 60 + 41),
        prepNote: '',
        active: true,
        latestBumpedAt: null,
        lines: [
          {
            id: 'pl-3',
            menuItemId: 'item-9',
            nameSnapshot: 'Pan-Seared King Salmon',
            basePriceCentsSnapshot: 2850,
            quantity: 1,
            selectedModifiers: [],
            unitPriceCentsSnapshot: 2850,
            lineTotalCents: 2850,
            station: 'grill',
            addedAt: mkTime(600),
            sent: true,
            sentAt: mkTime(581),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
          {
            id: 'pl-4',
            menuItemId: 'item-12',
            nameSnapshot: 'Wild Mushroom Risotto',
            basePriceCentsSnapshot: 2100,
            quantity: 1,
            selectedModifiers: [],
            unitPriceCentsSnapshot: 2100,
            lineTotalCents: 2100,
            station: 'grill',
            addedAt: mkTime(600),
            sent: true,
            sentAt: mkTime(581),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
        ],
      },
      {
        id: 'prev-3',
        orderId: 'p3',
        orderNumber: 'ORD-1039',
        orderType: 'dine_in',
        tableNumber: 6,
        guestCount: 5,
        operatorInitials: 'MV',
        station: 'grill',
        sentAt: mkTime(16 * 60 + 5),
        prepNote: '',
        active: true,
        latestBumpedAt: null,
        lines: [
          {
            id: 'pl-5',
            menuItemId: 'item-8',
            nameSnapshot: 'Grass-Fed Ribeye 10oz',
            basePriceCentsSnapshot: 3800,
            quantity: 2,
            selectedModifiers: [
              { groupId: 'mod-steak-temp', groupName: 'Steak Temperature', optionId: 'opt-med-rare', optionName: 'Medium Rare', priceDeltaCents: 0 },
            ],
            unitPriceCentsSnapshot: 3800,
            lineTotalCents: 7600,
            station: 'grill',
            addedAt: mkTime(990),
            sent: true,
            sentAt: mkTime(965),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
          {
            id: 'pl-6',
            menuItemId: 'item-11',
            nameSnapshot: 'Roasted Half Chicken',
            basePriceCentsSnapshot: 2500,
            quantity: 1,
            selectedModifiers: [],
            unitPriceCentsSnapshot: 2500,
            lineTotalCents: 2500,
            station: 'grill',
            addedAt: mkTime(990),
            sent: true,
            sentAt: mkTime(965),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
          {
            id: 'pl-7',
            menuItemId: 'item-14',
            nameSnapshot: 'Crispy Duck Confit',
            basePriceCentsSnapshot: 3100,
            quantity: 1,
            selectedModifiers: [],
            unitPriceCentsSnapshot: 3100,
            lineTotalCents: 3100,
            station: 'grill',
            addedAt: mkTime(990),
            sent: true,
            sentAt: mkTime(965),
            bumpedAt: null,
            voided: false,
            voidReason: null,
            voidedAt: null,
            lineNote: '',
            lineDiscountType: 'none',
            lineDiscountKind: null,
            lineDiscountValue: 0,
            lineDiscountLabel: null,
            lineDiscountRuleId: null,
            lineDiscountCents: 0,
            compReason: null,
            approvedBy: null,
          },
        ],
      },
    ];
  }, [kdsNow, shouldReduceMotion, tickSec]);

  const scrollToSection = (sectionId: string, headingId?: string) => {
    const sec = document.getElementById(sectionId);
    if (sec) {
      sec.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      if (headingId) {
        window.setTimeout(() => {
          document.getElementById(headingId)?.focus({ preventScroll: true });
        }, 300);
      }
    }
  };

  const sectionPad = 'py-14 md:py-16 lg:py-20 px-5 md:px-6 lg:px-8 xl:px-10';
  const containerCls = 'max-w-[1200px] mx-auto';
  const h2Cls =
    'font-serif font-semibold text-[28px] leading-[34px] md:text-[34px] md:leading-[40px] lg:text-[40px] lg:leading-[46px] tracking-[-0.015em] text-[#211814] [text-wrap:balance]';

  const nextOrdStr = `${settings.receiptPrefix}${settings.nextReceiptNumber}`;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#211814]">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#7A262E] focus:text-white focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Top Bar: 3-zone contract */}
      <header
        className={`sticky top-0 z-30 h-16 px-5 md:px-6 lg:px-8 xl:px-10 transition-colors ${
          scrolled ? 'border-b border-[#E3DAD0]' : 'border-b border-[#E3DAD0]/60'
        }`}
        style={{
          backgroundColor: 'rgba(250, 247, 242, 0.94)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="max-w-[1200px] mx-auto h-full flex items-center justify-between gap-8">
          <a
            href="#/"
            className="font-serif font-semibold text-[21px] tracking-[-0.01em] text-[#211814] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E] focus-visible:ring-offset-2 rounded"
          >
            Counter Bistro &amp; Café
          </a>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Landing sections">
            {[
              { label: 'Service', sec: 'service-flow', h: 'service-h2' },
              { label: 'Menu', sec: 'menu-wall', h: 'menu-h2' },
              { label: 'Kitchen', sec: 'kitchen-preview', h: 'kitchen-h2' },
              { label: 'Reports', sec: 'reports-preview', h: 'reports-h2' },
            ].map((link) => (
              <button
                key={link.sec}
                type="button"
                onClick={() => scrollToSection(link.sec, link.h)}
                className="h-11 font-sans font-medium text-[14px] text-[#4E4038] hover:text-[#211814] hover:underline decoration-[#7A262E] decoration-2 underline-offset-[6px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E] rounded"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="h-10 px-5 rounded-lg bg-[#7A262E] text-white font-sans font-semibold text-[14px] hover:bg-[#611D24] active:bg-[#4A151B] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E] focus-visible:ring-offset-2"
          >
            <span className="hidden md:inline">Open the register</span>
            <span className="md:hidden">Open register</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main id="landing-main">
        {/* Hero */}
        <section id="register-preview" className="pt-12 pb-14 md:pt-16 md:pb-20 px-5 md:px-6 lg:px-8 xl:px-10">
          <div className={containerCls}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
              <div className="lg:col-span-5">
                <p className="text-[13px] font-medium text-[#7A262E] tracking-[0.02em]">
                  142 Elm Street · All-Day Bistro &amp; Coffee Bar
                </p>
                <h1
                  id="view-title"
                  tabIndex={-1}
                  className="mt-3 font-serif font-semibold text-[38px] leading-[44px] md:text-[46px] md:leading-[52px] lg:text-[52px] lg:leading-[58px] tracking-[-0.02em] text-[#211814] [text-wrap:balance] focus:outline-none"
                >
                  From <span className="italic font-medium text-[#7A262E]">morning espresso</span> to closing service.
                </h1>
                <p className="mt-5 text-[16px] leading-[26px] text-[#64564E] max-w-[44ch]">
                  A neighborhood bistro and café register that runs right in your browser. Ring in espresso modifiers and dinner plates, route tickets to the pass, book tables, track daily portions, and print the Z-report at close.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('register')}
                    className="h-12 px-6 rounded-lg bg-[#7A262E] text-white font-sans font-semibold text-[15px] hover:bg-[#611D24] active:bg-[#4A151B] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E] focus-visible:ring-offset-2"
                  >
                    <span>Open the register</span>
                    <ArrowRight className="w-[18px] h-[18px]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('reservations')}
                    className="h-12 px-4 rounded-lg border border-[#D8CDC0] bg-white text-[#211814] font-sans font-semibold text-[15px] hover:bg-[#F3ECE3] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E]"
                  >
                    <CalendarClock className="w-[18px] h-[18px] text-[#7A262E]" />
                    <span>Book a table</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <LandingDemo
                  menuItems={menuItems}
                  settings={settings}
                  nextOrderNumber={nextOrdStr}
                />
              </div>
            </div>

            {/* Full-Width Atmospheric Bistro Bar Showcase + 4-Column Ledger Strip */}
            <div className="mt-12 lg:mt-6">
              <LandingPhoto
                src={heroBistroCafeBarImg}
                alt="Sunlit interior of Counter Bistro & Café with a polished brass espresso machine, marble counter, stoneware cups, and walnut banquettes."
                aspectClass="aspect-[16/9] max-h-[460px] w-full"
                caption="Morning espresso service at the marble counter · Dinner reservations from 5:00 PM"
                priority
              />

              <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E3DAD0] divide-y lg:divide-y-0 lg:divide-x divide-[#E3DAD0] bg-white rounded-[10px]">
                <div className="px-5 py-4">
                  <div className="text-[12px] text-[#64564E]">Menu catalog</div>
                  <div className="mt-1 font-serif font-semibold text-[22px] text-[#211814] tabular-nums">
                    {menuItems.length} items
                  </div>
                  <div className="text-[12px] text-[#64564E] mt-0.5">Espresso bar, wine &amp; kitchen</div>
                </div>
                <div className="px-5 py-4">
                  <div className="text-[12px] text-[#64564E]">Dining &amp; patio</div>
                  <div className="mt-1 font-serif font-semibold text-[22px] text-[#211814] tabular-nums">
                    12 tables
                  </div>
                  <div className="text-[12px] text-[#64564E] mt-0.5">Live seating &amp; waitlist</div>
                </div>
                <div className="px-5 py-4">
                  <div className="text-[12px] text-[#64564E]">Last 7 days net</div>
                  <div className="mt-1 font-serif font-semibold text-[22px] text-[#211814] tabular-nums">
                    {formatCents(stats.last7NetCents)}
                  </div>
                  <div className="text-[12px] text-[#64564E] mt-0.5">Pre-loaded bistro ledger</div>
                </div>
                <div className="px-5 py-4">
                  <div className="text-[12px] text-[#64564E]">Weekly covers</div>
                  <div className="mt-1 font-serif font-semibold text-[22px] text-[#211814] tabular-nums">
                    {stats.last7Covers} guests
                  </div>
                  <div className="text-[12px] text-[#64564E] mt-0.5">Busiest at {stats.busiestHourLabel}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Service Flow Rail */}
        <section id="service-flow" className={`${sectionPad} bg-white border-t border-[#E3DAD0]`}>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.42, ease: [0.2, 0.7, 0.2, 1] }}
            className={containerCls}
          >
            <h2 id="service-h2" tabIndex={-1} className={`${h2Cls} max-w-[20ch] focus:outline-none`}>
              From the host stand to the Z-report
            </h2>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-6 lg:grid-cols-5 gap-6 lg:gap-4 relative">
              {[
                {
                  num: '01.',
                  label: 'Seat',
                  copy: 'Book dining or patio tables, quote waits, and open a check in one tap.',
                  span: 'md:col-span-2 lg:col-span-1',
                  fragment: (
                    <div className="p-3 rounded-lg border border-[#E3DAD0] bg-[#FAF7F2] text-[12px] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[12px] text-[#211814] tabular-nums">7:30 PM</span>
                        <span className="text-[11px] font-semibold text-[#8A5600]">
                          Arrived
                        </span>
                      </div>
                      <div className="font-serif font-semibold text-[14px] text-[#211814]">Ada Okafor</div>
                      <div className="flex items-center gap-1.5 text-[#64564E]">
                        <span>4 guests</span>
                        <span aria-hidden="true">·</span>
                        <span>Table 6</span>
                      </div>
                    </div>
                  ),
                },
                {
                  num: '02.',
                  label: 'Ring',
                  copy: 'Photo tiles, oat-milk & steak modifiers, and happy-hour pricing that applies itself.',
                  span: 'md:col-span-2 lg:col-span-1',
                  fragment: (
                    <div className="p-3 rounded-lg border border-[#E3DAD0] bg-[#FAF7F2] text-[12px] space-y-1 tabular-nums">
                      <div className="flex justify-between gap-2 font-medium text-[#211814]">
                        <span className="truncate">1 × Pinot Noir (6oz)</span>
                        <span>$13.00</span>
                      </div>
                      <div className="flex justify-between gap-2 text-[#7A262E] font-semibold text-[11px]">
                        <span>Happy hour 25%</span>
                        <span>−$3.25</span>
                      </div>
                    </div>
                  ),
                },
                {
                  num: '03.',
                  label: 'Fire',
                  copy: 'Tickets route to espresso bar, pastry, cold, fry, and grill with live cook timers.',
                  span: 'md:col-span-2 lg:col-span-1',
                  fragment: (
                    <div className="rounded-lg border border-[#E3DAD0] bg-[#FDF0D5] px-3 py-3 flex items-center justify-between">
                      <span className="font-semibold text-[13px] text-[#211814]">Grill · T12</span>
                      <span className="font-mono font-bold text-[14px] text-[#8A5600] tabular-nums">09:41</span>
                    </div>
                  ),
                },
                {
                  num: '04.',
                  label: 'Pay',
                  copy: 'Split card and cash tenders, change math, coupons, and PIN-approved comps.',
                  span: 'md:col-span-3 lg:col-span-1',
                  fragment: (
                    <div className="p-3 rounded-lg border border-[#E3DAD0] bg-[#FAF7F2] text-[12px] space-y-1 tabular-nums">
                      <div className="flex justify-between text-[#211814]">
                        <span>Card (demo)</span>
                        <span>$44.41</span>
                      </div>
                      <div className="flex justify-between text-[#211814]">
                        <span>Cash</span>
                        <span>$20.00</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-[#E3DAD0] font-semibold text-[#64564E]">
                        <span>Change</span>
                        <span>$0.00</span>
                      </div>
                    </div>
                  ),
                },
                {
                  num: '05.',
                  label: 'Close',
                  copy: 'Hourly sales, item mix, drawer variance, and a printable Z-report at night.',
                  span: 'md:col-span-3 lg:col-span-1',
                  fragment: (
                    <div className="p-3 rounded-lg border border-[#E3DAD0] bg-[#FAF7F2] text-[12px] space-y-1 tabular-nums">
                      <div className="text-[11px] font-mono font-semibold text-[#211814] pb-1 border-b border-dashed border-[#D3C8BC]">
                        Z-Report · {stats.yesterdayZ.dateLabel}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#64564E]">Net sales</span>
                        <span className="font-semibold">{formatCents(stats.yesterdayZ.netCents)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#64564E]">Checks · Covers</span>
                        <span>{stats.yesterdayZ.checks} · {stats.yesterdayZ.covers}</span>
                      </div>
                    </div>
                  ),
                },
              ].map((step, i) => (
                <div
                  key={step.num}
                  className={`${step.span} ${
                    i > 0 ? 'lg:border-l lg:border-[#E3DAD0] lg:pl-4' : ''
                  } flex flex-col justify-between`}
                >
                  <div>
                    <div className="font-serif italic font-semibold text-[15px] text-[#7A262E] tabular-nums">
                      {step.num}
                    </div>
                    <h3 className="mt-1 font-serif font-semibold text-[22px] text-[#211814]">
                      {step.label}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[22px] text-[#64564E] max-w-[34ch]">
                      {step.copy}
                    </p>
                  </div>
                  <div className="mt-4">{step.fragment}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Menu & Café Spread Wall */}
        <section id="menu-wall" className={`${sectionPad} bg-[#FAF7F2] border-t border-[#E3DAD0]`}>
          <div className={containerCls}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-stretch">
              <div className="lg:col-span-7">
                <LandingPhoto
                  src={bistroEveningPassImg}
                  alt="Warm neighborhood bistro kitchen pass with tagliatelle, burrata, seared ribeye, rosemary focaccia, and two glasses of Pinot Noir."
                  aspectClass="aspect-[16/9] lg:h-full"
                  caption="Evening pass · Tagliatelle, burrata, ribeye and Pinot Noir"
                />
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div>
                  <h2 id="menu-h2" tabIndex={-1} className={`${h2Cls} focus:outline-none`}>
                    Morning coffee, seasonal plates, each with its own photo
                  </h2>
                  <p className="mt-3 text-[16px] leading-[25px] text-[#64564E]">
                    Every item on the register carries a stoneware photo tile so baristas and servers scan the screen at a glance. Add seasonal specials and they appear across the register and inventory immediately.
                  </p>
                </div>

                <LandingPhoto
                  src={bistroEspressoPastriesImg}
                  alt="Overhead marble café table with latte art cappuccino, double espresso, flaky croissant, and sourdough tartine."
                  aspectClass="aspect-[4/3]"
                  caption="Café bar · Espresso, cold brew, and morning bake"
                />
              </div>
            </div>

            {/* 6 Signature Bistro & Café Tiles */}
            <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {wallTiles.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('register')}
                  className={`${idx >= 4 ? 'hidden sm:flex' : 'flex'} flex-col text-left bg-white border border-[#E3DAD0] rounded-[10px] overflow-hidden relative hover:border-[#7A262E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E]`}
                >
                  <div className="relative w-full">
                    <StationChip station={item.station} />
                    <DishImage
                      item={item}
                      variant="tile"
                      sizes="200px"
                      className="w-full aspect-[3/2]"
                    />
                  </div>
                  <div className="p-2.5 flex-1 flex flex-col justify-between w-full">
                    <div className="font-serif font-semibold text-[15px] leading-[19px] text-[#211814] line-clamp-2 min-h-[38px]">
                      {item.name}
                    </div>
                    <div className="mt-1.5 font-sans font-bold text-[14px] text-[#7A262E] tabular-nums">
                      {formatCents(item.priceCents)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Kitchen & Bar Display Band */}
        <section id="kitchen-preview" className={`${sectionPad} bg-[#F2ECE3] border-y border-[#E3DAD0]`}>
          <div className={`${containerCls} grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-start`}>
            <div className="lg:col-span-5">
              <h2 id="kitchen-h2" tabIndex={-1} className={`${h2Cls} focus:outline-none`}>
                A pass display that keeps every station in sync
              </h2>
              <p className="mt-3 text-[16px] leading-[25px] text-[#64564E]">
                Fired orders split automatically between the espresso bar, pastry, cold garde-manger, fry, and grill. Timers count up from the second a check is sent and shift color at 8 and 15 minutes.
              </p>

              <dl className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-5">
                {[
                  { icon: Split, dt: 'Route', dd: 'Bar, pastry, cold, fry and grill each see only their own items.' },
                  { icon: CheckCheck, dt: 'Bump', dd: 'Tap an item as it hits the pass, or bump the entire ticket.' },
                  { icon: Undo2, dt: 'Recall', dd: 'Bring back any ticket that was bumped too early.' },
                  { icon: ListOrdered, dt: 'All day', dd: 'Running counts of every coffee and plate still to make.' },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.dt}>
                      <dt className="font-sans font-semibold text-[15px] text-[#211814] flex items-center gap-2">
                        <Icon className="w-[18px] h-[18px] text-[#7A262E]" />
                        <span>{f.dt}</span>
                      </dt>
                      <dd className="mt-1 text-[14px] leading-[21px] text-[#64564E]">{f.dd}</dd>
                    </div>
                  );
                })}
              </dl>

              <button
                type="button"
                onClick={() => onNavigate('kitchen')}
                className="mt-7 h-11 px-5 rounded-lg border border-[#211814] bg-white text-[14px] font-semibold text-[#211814] hover:bg-[#211814] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E]"
              >
                Open the kitchen display
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start" aria-hidden="true">
              {previewTickets.map((t, idx) => (
                <div
                  key={t.id}
                  className={
                    idx === 0
                      ? 'hidden xl:block'
                      : idx === 1
                      ? 'hidden md:block'
                      : 'block'
                  }
                >
                  <KdsTicketCard
                    ticket={t}
                    now={kdsNow}
                    settings={settings}
                    interactive={false}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Reports Band */}
        <section id="reports-preview" className={`${sectionPad} bg-white`}>
          <div className={containerCls}>
            <h2 id="reports-h2" tabIndex={-1} className={`${h2Cls} max-w-[22ch] focus:outline-none`}>
              Close the register with numbers that balance
            </h2>
            <p className="mt-3 text-[16px] leading-[25px] text-[#64564E] max-w-[60ch]">
              Fourteen days of sample café and dinner service are pre-loaded so every chart is populated from the start, tied directly to the closed checks in Orders.
            </p>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div ref={salesCardRef} className="lg:col-span-7">
                {orderHistory.length > 0 && (
                  <ChartCard
                    title="Sales by hour, last 7 days"
                    summary="Average net sales by hour, last 7 days."
                    tableContent={
                      <table className="w-full text-left border-collapse text-[13px] tabular-nums">
                        <caption className="sr-only">Average net sales by hour, last 7 days</caption>
                        <thead className="bg-[#F8F4EE] border-b border-[#E3DAD0] text-[12px] text-[#64564E]">
                          <tr>
                            <th scope="col" className="py-2 px-3">Hour</th>
                            <th scope="col" className="py-2 px-3 text-right">Avg net / day</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E3DAD0]">
                          {stats.hourly7.slice(0, 12).map((h) => (
                            <tr key={h.hour}>
                              <td className="py-2 px-3 font-medium">{formatHourLabel(h.hour)}</td>
                              <td className="py-2 px-3 text-right font-semibold">{formatCents(h.avgNetCents)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    }
                  >
                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 pb-4 mb-4 border-b border-[#E3DAD0]">
                      <div>
                        <div className="text-[12px] text-[#64564E]">Net sales, 7 days</div>
                        <div className="font-bold text-[18px] tabular-nums">{formatCents(stats.last7NetCents)}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#64564E]">Covers</div>
                        <div className="font-bold text-[18px] tabular-nums">{stats.last7Covers}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#64564E]">Average check</div>
                        <div className="font-bold text-[18px] tabular-nums">{formatCents(stats.last7AvgCheckCents)}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#64564E]">Busiest hour</div>
                        <div className="font-bold text-[18px] tabular-nums">{stats.busiestHourLabel}</div>
                      </div>
                    </div>

                    <BarChart
                      height={220}
                      title="Average net sales by hour"
                      desc="Average net sales by hour, last 7 days."
                      data={stats.hourly7.slice(0, 12).map((h) => ({
                        label: formatHourLabel(h.hour),
                        valueCents: h.avgNetCents,
                        tooltipTitle: formatHourLabel(h.hour),
                        checks: h.checks,
                      }))}
                    />
                  </ChartCard>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
                <div
                  className="w-full max-w-[360px] border border-[#E3DAD0] rounded-[10px] overflow-hidden bg-[#FAF7F2] [&>.print-root]:min-h-full"
                  style={{
                    ...(salesCardHeight > 0 ? { height: `${salesCardHeight}px` } : {}),
                    maskImage: 'linear-gradient(to bottom, black 72%, transparent)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent)',
                  }}
                >
                  <ZReportBody data={yesterdayZReport} settings={settings} compact />
                </div>
                <a
                  href="#/reports?z=today"
                  className="mt-3 h-11 inline-flex items-center text-[14px] font-semibold text-[#7A262E] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A262E] rounded"
                >
                  Open today&apos;s Z-report
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Twelve Screens Directory + Closing Dining Room Spread */}
        <section id="included" className={`${sectionPad} bg-[#FAF7F2] border-t border-[#E3DAD0]`}>
          <div className={containerCls}>
            <div className="max-w-[60ch]">
              <h2 id="included-h2" tabIndex={-1} className={`${h2Cls} focus:outline-none`}>
                Twelve screens, one bistro
              </h2>
              <p className="mt-3 text-[16px] leading-[25px] text-[#64564E]">
                Every workspace reads from the same live orders, tables, coffee menu and stock ledger, so an update in one reflects everywhere.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-[#E3DAD0] bg-white rounded-[12px] border overflow-hidden">
              {INDEX_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.nav}
                    href={`#/${item.nav}`}
                    className="min-h-[72px] p-4 border-b border-r border-[#E3DAD0] flex items-center gap-3.5 hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7A262E]"
                  >
                    <span className="w-9 h-9 rounded-[8px] bg-[#F7ECEE] flex items-center justify-center shrink-0">
                      <Icon className="w-[18px] h-[18px] text-[#7A262E]" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-sans font-semibold text-[15px] text-[#211814]">
                        {item.label}
                      </div>
                      <div className="text-[13px] text-[#64564E] truncate">
                        {item.desc}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8E7C70] shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Bistro Dining Spread CTA */}
        <section className={`${sectionPad} bg-[#211814] text-[#FAF7F2]`}>
          <div className={`${containerCls} grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center`}>
            <div className="lg:col-span-6">
              <LandingPhoto
                src={bistroDiningPatioImg}
                alt="Sunlit corner bistro dining room with bentwood chairs, linen tables, fresh focaccia, coffee service and wine glasses."
                aspectClass="aspect-[3/2]"
                className="border-[#3B2E27]"
              />
            </div>
            <div className="lg:col-span-6">
              <p className="text-[13px] font-medium text-[#E5C185]">
                142 Elm Street, Maplewood · Open Daily
              </p>
              <h2 className="mt-2 font-serif font-semibold text-[30px] leading-[36px] md:text-[38px] md:leading-[44px] tracking-[-0.015em] text-[#FAF7F2] [text-wrap:balance]">
                The espresso bar is warm. Take the first order.
              </h2>
              <p className="mt-3 text-[16px] leading-[25px] text-[#CFC3B6] max-w-[44ch]">
                Table 3 is already seated with wood-fired focaccia on the way. Step behind the counter to ring drinks, fire mains, or seat the next reservation.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="h-12 px-6 rounded-lg bg-[#7A262E] text-white font-sans font-semibold text-[15px] hover:bg-[#8E2E37] active:bg-[#611D24] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185] focus-visible:ring-offset-2 focus-visible:ring-offset-[#211814]"
                >
                  <span>Open the register</span>
                  <ArrowRight className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tables')}
                  className="h-12 px-5 rounded-lg border border-[#4D3D34] text-[#FAF7F2] font-sans font-medium text-[15px] hover:bg-[#31241E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185]"
                >
                  View floor plan
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#18110E] border-t border-[#2E231D] py-8 px-5 md:px-6 lg:px-8 xl:px-10">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13px] text-[#A89B8F]">
          <span className="font-serif font-semibold text-[15px] text-[#FAF7F2]">
            Counter Bistro &amp; Café
          </span>
          <p>
            Runs locally in your browser. Orders, reservations, menu and settings are saved to localStorage on this device.
          </p>
        </div>
      </footer>
    </div>
  );
}
