# Hackathon Tracker

A clean, responsive Next.js dashboard for tracking hackathons, registration cutoffs, prize pools, idea submission deadlines, teammates, and overlapping event dates.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-Spring_UI-0055FF?style=flat-square)

---

## Highlights

- **Summary Stats & Urgent Deadlines** — Live stat cards (**Total**, **Registered**, **Need to register**, **Need teammates**), a top next-deadline banner, and an **Urgent** strip showing up to 4 nearest upcoming deadlines while skipping completed registrations.
- **Smart Warnings & Clash Detection** — Surfaces warnings when an unregistered hackathon closes within 7 days, when a non-solo team still needs members before its idea submission deadline, or when two hackathons have overlapping event dates (`Clashes with <name>`).
- **Auto-Registration by Category** — Groups hackathons into **Full team**, **Duo**, **Solo**, and **Thinking**. Choosing **Full team**, **Duo**, or **Solo** automatically marks the hackathon as **Registered** (`Thinking` defaults to **Not registered**, with manual toggle override).
- **Prize Pool & Team Progress** — Dedicated **Prize pool** field and badge alongside a member progress bar (`X of Y members`), initials pills, and inline `+ Add member` input.
- **`dd/MM/yyyy` Dates & URL Auto-Fill** — Add/Edit modal auto-fills the hackathon name from the URL hostname when empty, and uses custom `dd/MM/yyyy` inputs (supporting direct keyboard typing like `20122026` -> `20/12/2026` plus a themed calendar picker).
- **Animated Filtering, Search & Theme** — Spring-animated filter pill bar with live counts, instant search across names, notes, prize pools, URLs, and members, sorting (**Nearest deadline**, **Recently added**, **Event date**), and system-aware light/dark modes.
- **Zero-Setup Persistence** — Starts clean with zero placeholder or sample data and persists directly in `localStorage` via [lib/storage.ts](lib/storage.ts).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript |
| Styling | [Tailwind CSS](https://tailwindcss.com/) + `@tailwindcss/forms` |
| Animations | [Motion](https://motion.dev/) (`motion/react` with `MotionConfig reducedMotion="user"`) |
| Dates & Icons | [`date-fns`](https://date-fns.org/) & [`lucide-react`](https://lucide.dev/) |
| Storage | `localStorage` adapter in [`lib/storage.ts`](lib/storage.ts) (`getAll`, `add`, `update`, `remove`) |

---

## Project Structure

```text
├── app/
│   ├── globals.css              # Tailwind layers, tactile press & hover utilities
│   ├── layout.tsx               # Fonts (Mulish, Instrument Sans, Spline Sans Mono) & theme init
│   └── page.tsx                 # Dashboard entry route
├── components/
│   ├── CategorySection.tsx      # Category heading, empty card prompt & animated card grid
│   ├── CustomSelect.tsx         # Accessible, theme-aware animated dropdown select
│   ├── DashboardView.tsx        # State orchestration, filtering, search & sorting
│   ├── DateInput.tsx            # dd/MM/yyyy input with auto-formatting & calendar picker
│   ├── EmptyState.tsx           # Zero-state onboarding with Add Hackathon action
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
│   ├── storage.ts               # Swappable localStorage persistence adapter
│   └── url.ts                   # URL normalization, validation & hostname extraction
└── types/
    └── hackathon.ts             # TypeScript interfaces & types
```

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start local development server |
| `npm run build` | Create optimized production build |
| `npm run start` | Run production build locally |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |

---

## Deploying to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new).
2. Keep the default **Next.js** framework preset (no environment variables needed) and click **Deploy**.

Or deploy via CLI:

```bash
npx vercel --prod
```

---

## Planned Phase 2 Roadmap

- Calendar / Timeline view toggle with deadline type dots and daily detail panel
- Supabase Postgres + Google OAuth with Row-Level Security (RLS)
- CSV and `.ics` calendar export
- PWA support with browser deadline reminders
