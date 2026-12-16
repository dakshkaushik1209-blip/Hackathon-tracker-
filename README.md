# Hackathon Tracker

A clean, responsive Next.js dashboard for tracking hackathons, registration deadlines, prize pools, team formation cutoffs, teammates, and overlapping event dates.

Built from Stitch UI specs with light/dark theme support, tactile spring animations, and a backend-swappable storage layer (`localStorage` out of the box, ready to swap to Supabase in Phase 2).

## Features

- **Summary Stats & Urgent Deadlines**
  - Live stat cards for **Total**, **Registered**, **Need to register**, and **Need teammates**.
  - Top banner highlighting the nearest upcoming deadline and an **Urgent** strip showing up to 4 upcoming future/today deadlines (automatically skipping completed registrations and full/solo teams).
- **Smart Warnings & Clash Detection**
  - Warns when an unregistered hackathon closes within 7 days.
  - Warns when a non-solo hackathon is below its team size limit before the team formation deadline.
  - Detects overlapping event dates across hackathons (`Clashes with <name>`).
- **Category Organization & Auto-Registration**
  - Groups hackathons into **Full team**, **Duo**, **Solo**, and **Thinking**.
  - Selecting **Full team**, **Duo**, or **Solo** automatically marks the hackathon as **Registered** (`Thinking` defaults to **Not registered**, with manual override available).
- **Prize Pool & Team Tracking**
  - Dedicated **Prize pool** field and card badge.
  - Team progress bar (`X of Y members`), initials chips, and inline `+ Add member` input.
- **Custom `dd/MM/yyyy` Date Inputs & URL Auto-Fill**
  - Add/Edit modal auto-fills the hackathon name from the pasted URL hostname when the name field is empty.
  - Custom `dd/MM/yyyy` date inputs support direct keyboard entry (`20122026` → `20/12/2026`) and a themed month calendar picker.
  - All dashboard deadlines, banners, warnings, and event ranges render in `dd/MM/yyyy`.
- **Filtering, Search, Sort & Theme**
  - Animated category filter chips with live counts, instant search across names, notes, prize pools, URLs, and members, and sorting by **Nearest deadline**, **Recently added**, or **Event date**.
  - Light and dark modes that follow `prefers-color-scheme` with a persistent manual toggle.
- **Zero-Setup Empty State**
  - Starts completely fresh with zero placeholder data, plus an optional **Load sample data** button for quick testing.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + `@tailwindcss/forms`
- **Motion:** [Motion](https://motion.dev/) (`motion/react` with `MotionConfig reducedMotion="user"`)
- **Dates & Icons:** [`date-fns`](https://date-fns.org/) & [`lucide-react`](https://lucide.dev/)
- **Storage:** `localStorage` via [lib/storage.ts](lib/storage.ts) (`getAll`, `add`, `update`, `remove`)

## Project Structure

```text
├── app/
│   ├── globals.css              # Tailwind layers, tactile press & hover utilities
│   ├── layout.tsx               # Google Fonts (Mulish, Instrument Sans, Spline Sans Mono) & theme bootstrap
│   └── page.tsx                 # Main dashboard route
├── components/
│   ├── CategorySection.tsx      # Category heading, empty card prompt & animated card grid
│   ├── CustomSelect.tsx         # Accessible, theme-aware animated dropdown select
│   ├── DashboardView.tsx        # State orchestration, filtering, search & sorting
│   ├── DateInput.tsx            # dd/MM/yyyy input with auto-formatting & calendar picker
│   ├── EmptyState.tsx           # Zero-state onboarding with Add & Load sample data actions
│   ├── FilterBar.tsx            # Animated filter pill bar, search box & sort select
│   ├── HackathonCard.tsx        # Card UI with deadlines, warnings, prize pool, members & actions
│   ├── HackathonModal.tsx       # Add/Edit modal dialog
│   ├── Header.tsx               # Sticky header, theme toggle & Add Hackathon CTA / mobile FAB
│   ├── MemberChips.tsx          # Team member pills & inline add form
│   ├── StatsRow.tsx             # 4 summary stat cards
│   ├── ThemeProvider.tsx        # System/manual theme store & MotionConfig wrapper
│   ├── TopDeadlineBanner.tsx    # Top alert strip for the next deadline
│   └── UrgentStrip.tsx          # Nearest 4 upcoming deadlines strip
├── lib/
│   ├── categories.ts            # Category metadata & committed-status helper
│   ├── deadlines.ts             # Countdown, urgency, smart warnings & clash logic
│   ├── sampleData.ts            # Relative-date sample dataset for empty-state testing
│   ├── storage.ts               # Swappable localStorage persistence adapter
│   └── url.ts                   # URL normalization, validation & hostname extraction
└── types/
    └── hackathon.ts             # TypeScript interfaces & types
```

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
npm run dev        # Start local dev server
npm run build      # Create optimized production build
npm run start      # Run production server locally
npm run typecheck  # Run TypeScript type checking (tsc --noEmit)
npm run lint       # Run ESLint
```

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the default **Next.js** framework preset (no environment variables required) and click **Deploy**.

Or deploy from the CLI:

```bash
npx vercel --prod
```

## Planned Phase 2 Enhancements

- Calendar / Timeline view toggle with deadline type dots and daily detail panel
- Supabase Postgres + Google OAuth with Row-Level Security (RLS)
- CSV and `.ics` calendar export
- PWA support with browser deadline reminders
