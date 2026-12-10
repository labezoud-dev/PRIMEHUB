# Counter POS — Bistro & Café Web Admin

A browser-based point-of-sale (POS) and counter administration web app for bistros and coffee shops. It combines a photo register, kitchen display system (KDS), table & reservation management, inventory tracking, scheduled discounts, and printable Z-reports—persisted directly in `localStorage`.

## Features

### Service
- **Register (`#/register`)**: Photo-based menu register with category filtering, item modifier selection, order totals calculation, discounts, voiding, payment processing, and receipt printing.
- **Orders (`#/orders`)**: Track open and completed orders, inspect line items, and manage order lifecycle.
- **Kitchen Display (`#/kitchen`)**: Station-routed KDS tickets (`KdsTicketCard`) for live prep tracking.
- **Tables (`#/tables`)**: Floor/table overview to monitor occupancy and link orders to tables.
- **Reservations (`#/reservations`)**: Manage bookings, walk-in waitlist (`WaitlistPanel`), and party seating (`SeatPartyDialog`).

### Back Office
- **Menu (`#/menu`)**: Manage menu items, categories, pricing, dish images, and modifier groups.
- **Inventory (`#/inventory`)**: Track stock levels, low-stock alerts, and stock adjustment history (`StockDialog`).
- **Discounts (`#/discounts`)**: Configure manual and scheduled discount rules (such as live happy-hour pricing).
- **Customers (`#/customers`)**: Maintain customer records and order associations.

### Manage
- **Reports (`#/reports`)**: Visual sales analytics (bar, horizontal bar, stacked bar, and line charts) plus printable daily **Z-Reports** (`#/reports?z=today`).
- **Shifts (`#/shifts`)**: Open and close register shifts, switch active operators, and gate sensitive actions with a manager PIN (`ManagerPinDialog`).
- **Settings (`#/settings`)**: Configure restaurant details, tax/service settings, and local storage management.

## Tech Stack

- **Framework**: React 19 + TypeScript (`~5.8.2`)
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Animation**: `lucide-react`, `motion`

## Getting Started

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server (runs on port `3000`):
   ```bash
   npm run dev
   ```
3. Type-check the project:
   ```bash
   npm run lint
   ```
4. Build for production and preview:
   ```bash
   npm run build
   npm run preview
   ```

## Data Persistence

All operational data (menu items, orders, order history, tables, reservations, waitlist, inventory stock logs, shifts, operators, discount rules, and settings) is stored in the browser's `localStorage` (`src/storage.ts`) and initialized with demo data from `src/demoData.ts` on first load.

## Project Structure

```text
src/
├── App.tsx                  # Hash routing & top-level state wiring
├── demoData.ts              # Initial bistro & café seed data
├── storage.ts               # localStorage persistence & state hooks
├── types.ts                 # Shared TypeScript interfaces
├── hooks/                   # Custom React hooks (useNow, useElementWidth)
├── lib/                     # Domain logic (totals, KDS, stock, discounts, reports, time)
└── components/
    ├── Navigation.tsx       # Sidebar/top navigation & operator switcher
    ├── RegisterView.tsx     # POS register & checkout flow
    ├── OrdersView.tsx       # Open & historical orders
    ├── MenuView.tsx         # Menu & modifier management
    ├── TablesView.tsx       # Table status & assignment
    ├── CustomersView.tsx    # Customer directory
    ├── ShiftsView.tsx       # Shift management
    ├── SettingsView.tsx     # App & restaurant settings
    ├── kitchen/             # Kitchen display view & ticket cards
    ├── reservations/        # Reservations & waitlist management
    ├── inventory/           # Stock tracking & adjustment dialogs
    ├── discounts/           # Discount rules & happy-hour sheets
    ├── reports/             # Charts & printable Z-reports
    └── landing/             # Marketing/demo landing page (#/)
```
