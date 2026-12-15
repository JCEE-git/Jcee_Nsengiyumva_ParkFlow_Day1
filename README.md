# ParkFlow Frontend (Day 1)

https://app.netlify.com/projects/jcee-nsengiyumva-parkflow-day1/overview?preview=6b2138e3cffebd8adabf8680

React + Vite implementation of the approved ParkFlow Figma design: a mobile-first attendant app that expands to a manager/owner desktop workspace. All data is mock data held in React state. No Node.js backend or MySQL is used.

## Run

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
npm run lint
npm test
npm run build
```

## Demo accounts (password `DemoPass24!`)

| Role | Email | Phone | Navigation |
|---|---|---|---|
| Attendant | jcee@parkflow.rw | +250788000001 | Home, Slots, Sessions, Profile |
| Manager | manager@parkflow.rw | +250788000002 | Home, Slots, Sessions, Reports, Profile |
| Owner | owner@parkflow.rw | +250788000003 | Home, Slots, Sessions, Reports, Profile |
| Cashier | cashier@parkflow.rw | +250788000004 | Sessions, Reports, Profile |

## Structure

```
src/
  components/  Shell (sidebar + bottom tabs), PageHead, Icons
  context/     AppContext: auth, slots, sessions, history, activity
  data/        mock data and role navigation
  pages/       Login, Home, Slots, VehicleEntry, Sessions, Reports, Profile
  utils/       pure logic (validation, stats, filters, CSV) + tests
```

## Assessment coverage

1. Setup: Vite project, `day1-frontend` branch, `.gitignore`, `.env.example`, README, component folders.
2. Design system and auth: Figma tokens (navy `#12294d`, blue `#2563eb`, Inter), validation, show/hide password, role-aware navigation.
3. Dashboard and slots: total/available/occupied, 16 slots, filters, occupied slots not selectable.
4. Vehicle entry: validation, duplicate and occupied-slot prevention, photo preview/removal, ticket, live updates.
5. Active sessions: search, status, empty state, new vehicles appear automatically.
6. Reports: date and lot filters, summary cards, table, search, CSV export, empty state.
7. Responsive and PWA-ready: mobile, tablet and desktop layouts, manifest, theme colour, metadata.
8. QA and DevOps: Vitest tests, ESLint, GitHub Actions (`.github/workflows/ci.yml`), evidence in `docs/EVIDENCE.md`.

## Deploy

Push to GitHub, import the repo in Vercel or Netlify (build `npm run build`, output `dist`).
