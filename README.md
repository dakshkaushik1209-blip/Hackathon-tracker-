# Hackathon Tracker

A personal Next.js dashboard for keeping track of hackathon registration deadlines, idea submissions, prize pools, teammates, and overlapping event dates.

---

## Features

- **Summary Ledger & Upcoming Deadlines** — Single hairline-divided stat bar (**Total**, **Registered**, **Need to register**, **Need teammates**), a top next-deadline strip, and an **Upcoming deadlines** agenda showing the next 4 due items.
- **Smart Warnings & Clash Checks** — Flags hackathons closing within 7 days when unregistered, tracks remaining teammates before the idea submission deadline, and detects overlapping event dates.
- **Status Grouping & Auto-Registration** — Organizes entries into **Full team** and **Thinking**. Choosing **Full team** marks the hackathon as **Registered** (`Thinking` defaults to **Not registered**, with manual toggle override).
- **Prize Pool & Team Progress** — Dedicated **Prize pool** field and badge, teammate progress bar (`X of Y members`), member chips, and inline `+ Add member`.
- **`dd/MM/yyyy` Dates & URL Auto-Fill** — Add/Edit modal fills the name from the pasted URL domain when left blank, and uses `dd/MM/yyyy` date inputs with keyboard auto-formatting (`20122026` -> `20/12/2026`) and a calendar picker.
- **Filtering, Search, Sort & Undo Toasts** — Category filters with live counts, search across names, notes, prize pools, URLs, and members, sorting (**Nearest deadline**, **Recently added**, **Event date**), bottom-right action toasts with **Undo** on delete, and light/dark mode matching system preference.
- **Zero-Setup Storage** — Persists locally in `localStorage` via [lib/storage.ts](lib/storage.ts) (`getAll`, `add`, `update`, `remove`).

---

## Design System

- **Palette:** Warm paper `#FAF8F5` / `#FFFFFF` and charcoal `#141311` / `#1B1917`, hairline borders (`#E6E1DA` / `#2E2A25`), and Deep Ocean Teal accent (`#1C5675` light / `#63A6C7` dark).
- **Typography:** `Fraunces` for section headings and stat numerals, `Inter` for body and controls, and `JetBrains Mono` (`tabular-nums`) for dates and counts.
- **PWA & Metadata:** Includes SVG/ICO/PNG favicons (`app/icon.svg` with dark-mode support, `app/favicon.ico`, `app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`), `app/manifest.ts`, and a generated Open Graph card (`app/opengraph-image.tsx`).

---

## Getting Started Locally

```bash
npm install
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
2. Keep the default **Next.js** framework preset (no environment variables needed) and deploy.
