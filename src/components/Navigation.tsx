import React, { useState } from 'react';
import { ActiveNav, Operator, Shift } from '../types';
import { useNow } from '../hooks/useNow';
import { formatClock } from '../lib/time';
import {
  BadgePercent,
  Boxes,
  CalendarClock,
  ChartColumn,
  ChefHat,
  ChevronDown,
  Clock,
  Grid2x2,
  Menu as HamburgerIcon,
  ReceiptText,
  Settings as SettingsIcon,
  SquareAsterisk,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';

interface NavigationProps {
  activeNav: ActiveNav;
  onSelectNav: (nav: ActiveNav) => void;
  restaurantName?: string;
  operators: Operator[];
  activeOperator: Operator;
  onSelectOperator: (operatorId: string) => void;
  currentShift: Shift | undefined;
  openOrdersCount?: number;
  activeTicketsCount?: number;
  waitlistCount?: number;
  inventoryAlertCount?: number;
  happyHourLive?: boolean;
  children?: React.ReactNode;
}

interface NavItemDef {
  id: ActiveNav;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: Array<{ title: string; items: NavItemDef[] }> = [
  {
    title: 'Service',
    items: [
      { id: 'register', label: 'Register', icon: SquareAsterisk },
      { id: 'orders', label: 'Orders', icon: ReceiptText },
      { id: 'kitchen', label: 'Kitchen', icon: ChefHat },
      { id: 'tables', label: 'Tables', icon: Grid2x2 },
      { id: 'reservations', label: 'Reservations', icon: CalendarClock },
    ],
  },
  {
    title: 'Back office',
    items: [
      { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
      { id: 'inventory', label: 'Inventory', icon: Boxes },
      { id: 'discounts', label: 'Discounts', icon: BadgePercent },
      { id: 'customers', label: 'Customers', icon: Users },
    ],
  },
  {
    title: 'Manage',
    items: [
      { id: 'reports', label: 'Reports', icon: ChartColumn },
      { id: 'shifts', label: 'Shifts', icon: Clock },
      { id: 'settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];

export function Navigation({
  activeNav,
  onSelectNav,
  restaurantName = 'Counter Bistro & Café',
  operators,
  activeOperator,
  onSelectOperator,
  currentShift,
  openOrdersCount = 0,
  activeTicketsCount = 0,
  waitlistCount = 0,
  inventoryAlertCount = 0,
  happyHourLive = false,
  children,
}: NavigationProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [operatorDropdownOpen, setOperatorDropdownOpen] = useState(false);
  const now = useNow(30000);

  const currentDateFormatted = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleNavClick = (nav: ActiveNav) => {
    onSelectNav(nav);
    setMobileDrawerOpen(false);
  };

  const getBadge = (id: ActiveNav) => {
    if (id === 'orders' && openOrdersCount > 0) {
      return {
        count: openOrdersCount,
        aria: `${openOrdersCount} open orders`,
        cls: 'bg-[#7A262E] text-[#FAF7F2]',
        dotCls: 'bg-[#E5C185]',
      };
    }
    if (id === 'kitchen' && activeTicketsCount > 0) {
      return {
        count: activeTicketsCount,
        aria: `${activeTicketsCount} active tickets`,
        cls: 'bg-[#7A262E] text-[#FAF7F2]',
        dotCls: 'bg-[#E5C185]',
      };
    }
    if (id === 'reservations' && waitlistCount > 0) {
      return {
        count: waitlistCount,
        aria: `${waitlistCount} parties on waitlist`,
        cls: 'bg-[#7A262E] text-[#FAF7F2]',
        dotCls: 'bg-[#E5C185]',
      };
    }
    if (id === 'inventory' && inventoryAlertCount > 0) {
      return {
        count: inventoryAlertCount,
        aria: `${inventoryAlertCount} inventory alerts`,
        cls: 'bg-[#4A3618] text-[#F5D28E] border border-[#8A6732]/60',
        dotCls: 'bg-[#E5C185]',
      };
    }
    if (id === 'discounts' && happyHourLive) {
      return {
        count: null,
        aria: 'Happy hour live',
        cls: 'bg-[#E5C185]',
        dotCls: 'bg-[#E5C185]',
      };
    }
    return null;
  };

  const renderNavItems = (isDrawer: boolean) =>
    NAV_GROUPS.map((group, gIdx) => (
      <div key={group.title} className={gIdx > 0 ? 'mt-1.5' : ''}>
        {isDrawer ? (
          <div className="px-3 pt-4 pb-1.5 text-[11px] font-medium tracking-[0.06em] text-[#9E8E81]">
            {group.title}
          </div>
        ) : (
          <>
            <div className="hidden lg:block px-3 pt-4 pb-1.5 text-[11px] font-medium tracking-[0.06em] text-[#9E8E81]">
              {group.title}
            </div>
            {gIdx > 0 && (
              <div className="hidden md:block lg:hidden w-6 h-px bg-[#382B24] mx-auto my-2" />
            )}
          </>
        )}

        <div className="flex flex-col gap-0.5">
          {group.items.map((item) => {
            const Icon = item.icon;
            const isSelected = activeNav === item.id;
            const badge = getBadge(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={!isDrawer ? item.label : undefined}
                aria-current={isSelected ? 'page' : undefined}
                className={`h-[44px] w-full rounded-lg flex items-center px-3 gap-3 transition-colors relative text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185] ${
                  isSelected
                    ? 'bg-[#352720] text-[#FAF7F2] font-semibold'
                    : 'text-[#D6C9BC] hover:bg-[#2B201A] hover:text-[#FAF7F2] font-normal'
                }`}
              >
                <span className="relative shrink-0">
                  <Icon
                    className={`w-5 h-5 ${
                      isSelected ? 'text-[#E5C185]' : 'text-[#9E8E81] group-hover:text-[#D6C9BC]'
                    }`}
                  />
                  {!isDrawer && badge && (
                    <span
                      aria-hidden="true"
                      className={`hidden md:block lg:hidden absolute -top-1 -right-1 w-2 h-2 rounded-full ${badge.dotCls}`}
                    />
                  )}
                </span>

                <span
                  className={`text-[14px] truncate leading-none ${
                    isDrawer ? 'inline' : 'md:hidden lg:inline'
                  }`}
                >
                  {item.label}
                </span>

                {badge && badge.count !== null && (
                  <span
                    aria-label={badge.aria}
                    className={`${
                      isDrawer ? 'inline-flex' : 'hidden lg:inline-flex'
                    } ml-auto text-[11px] font-semibold px-1.5 py-0.5 rounded tabular-nums ${
                      badge.cls
                    }`}
                  >
                    {badge.count}
                  </span>
                )}

                {badge && badge.count === null && (
                  <span
                    aria-label={badge.aria}
                    className={`${
                      isDrawer ? 'inline-block' : 'hidden lg:inline-block'
                    } ml-auto text-[10px] font-semibold text-[#E5C185]`}
                  >
                    Live
                  </span>
                )}

                {!isDrawer && (
                  <span className="hidden md:inline lg:hidden sr-only">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    ));

  return (
    <div className="flex-1 flex flex-col w-full h-screen overflow-hidden">
      {/* 58px Espresso Top Bar */}
      <header className="h-[58px] bg-[#211814] border-b border-[#382B24] px-4 flex items-center justify-between z-20 shrink-0 select-none no-print">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden w-11 h-11 -ml-2 rounded-lg text-[#FAF7F2] hover:bg-[#31241E] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185]"
            aria-label="Open navigation menu"
          >
            <HamburgerIcon className="w-5 h-5 text-[#FAF7F2]" />
          </button>

          <a
            href="#/"
            aria-label={`${restaurantName}, back to the overview`}
            className="flex flex-col rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185] focus-visible:ring-offset-2 focus-visible:ring-offset-[#211814]"
          >
            <span className="font-semibold text-[18px] leading-tight text-[#FAF7F2] tracking-[-0.01em] font-serif whitespace-nowrap">
              {restaurantName}
            </span>
            <span className="text-[11px] leading-none text-[#B8A89A] mt-0.5 whitespace-nowrap">
              All-Day Bistro &amp; Specialty Café
            </span>
          </a>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#2E221C] border border-[#43332B] text-[12px]">
            <span
              className={`font-medium ${
                currentShift && currentShift.status === 'open'
                  ? 'text-[#8FD1AE]'
                  : 'text-[#F09A9A]'
              }`}
            >
              {currentShift && currentShift.status === 'open' ? 'Shift Open' : 'Shift Closed'}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[12px] text-[#B8A89A] tabular-nums">
            <span className="font-mono text-[#FAF7F2]">{formatClock(now)}</span>
            <span aria-hidden="true">·</span>
            <span>{currentDateFormatted}</span>
          </div>

          {/* Operator Selector Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOperatorDropdownOpen(!operatorDropdownOpen)}
              className="h-[42px] px-2.5 rounded-lg bg-[#2E221C] border border-[#43332B] text-[#FAF7F2] text-[13px] font-medium flex items-center gap-2 hover:bg-[#3A2C24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C185]"
              aria-expanded={operatorDropdownOpen}
              aria-haspopup="true"
            >
              <span className="w-6 h-6 rounded-full bg-[#7A262E] text-[#FAF7F2] text-[11px] font-bold flex items-center justify-center">
                {activeOperator.initials}
              </span>
              <span className="hidden sm:inline whitespace-nowrap">{activeOperator.name}</span>
              <ChevronDown className="w-4 h-4 text-[#B8A89A]" />
            </button>

            {operatorDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setOperatorDropdownOpen(false)}
                />
                <div
                  className="absolute right-0 mt-1.5 w-52 bg-white rounded-lg border border-[#E3DAD0] py-1 z-40"
                  style={{ boxShadow: '0 12px 28px rgba(33, 24, 20, 0.18)' }}
                >
                  <div className="px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-[#64564E] border-b border-[#E3DAD0]">
                    Switch Operator
                  </div>
                  {operators
                    .filter((o) => o.active)
                    .map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => {
                          onSelectOperator(op.id);
                          setOperatorDropdownOpen(false);
                        }}
                        className={`w-full min-h-[44px] px-3 py-2 text-left text-[13px] flex items-center gap-2.5 hover:bg-[#F8F4EE] ${
                          op.id === activeOperator.id
                            ? 'bg-[#F7ECEE] text-[#7A262E] font-semibold'
                            : 'text-[#211814]'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-full bg-[#211814] text-[#FAF7F2] text-[11px] font-bold flex items-center justify-center shrink-0">
                          {op.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate">{op.name}</div>
                          <div className="text-[11px] text-[#64564E] capitalize">{op.role}</div>
                        </div>
                      </button>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Desktop & Tablet Espresso Sidebar */}
        <aside className="hidden md:flex flex-col md:w-[72px] lg:w-[212px] bg-[#211814] border-r border-[#382B24] py-2 px-2.5 shrink-0 overflow-y-auto no-print">
          <nav className="flex-1 flex flex-col" aria-label="Main navigation">
            {renderNavItems(false)}
          </nav>
        </aside>

        {/* Main View Container on Warm Bistro Parchment */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#F8F4EE]">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden no-print flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div
            className="relative w-[264px] bg-[#211814] h-full flex flex-col z-50 p-3 overflow-y-auto"
            style={{ boxShadow: '0 12px 28px rgba(0,0,0,0.35)' }}
          >
            <div className="flex items-center justify-between pb-3 mb-1 border-b border-[#382B24]">
              <span className="font-semibold text-[18px] text-[#FAF7F2] font-serif">
                {restaurantName}
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-11 h-11 rounded-lg text-[#D6C9BC] hover:bg-[#31241E] flex items-center justify-center"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 flex flex-col" aria-label="Mobile navigation">
              {renderNavItems(true)}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
