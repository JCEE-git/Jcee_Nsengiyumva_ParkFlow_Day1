# ParkFlow Frontend

React + Vite frontend for the ParkFlow parking management platform: a mobile-first attendant app that expands to a manager/owner desktop workspace.

The app now runs against the real ParkFlow backend API (Node.js, Express, SQLite, JWT): login, facilities, slots, vehicle entry with photo upload, checkout, simulated Mobile Money and cash payments, and reports all use live data.

* Backend repository: https://github.com/JCEE-git/Jcee_Nsengiyumva_ParkFlow_Backend (branch `day2-backend`)
* API reference: `backend/docs/API.md`

## Run

Start the backend first (see its README), then:

```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
npm run dev               # http://localhost:5173
npm run lint
npm test
npm run build
```

`.env` holds one setting: `VITE_API_URL=http://localhost:5000/api`.
The backend must allow the frontend origin in `CORS_ORIGINS` (default includes `http://localhost:5173`).

## Demo accounts (password `DemoPass24!`)

| Role | Email | Phone | Navigation |
|---|---|---|---|
| Attendant | jcee@parkflow.rw | +250788000001 | Home, Slots, Sessions, Profile |
| Manager | manager@parkflow.rw | +250788000002 | Home, Slots, Sessions, Reports, Profile |
| Owner | owner@parkflow.rw | +250788000003 | Home, Slots, Sessions, Reports, Profile |
| Cashier | cashier@parkflow.rw | +250788000004 | Sessions, Reports, Profile |

## How the frontend talks to the backend

`src/utils/api.js` is the single API client. It reads `VITE_API_URL`, adds the `Authorization: Bearer <token>` header, unwraps the `{ success, data }` response format and turns API errors into readable messages.

| Frontend action | API call |
|---|---|
| Login / restore session | `POST /auth/login`, `GET /auth/me` |
| Facility and lot names | `GET /facilities` |
| Parking map and slot status | `GET /facilities/:id/slots` |
| Active sessions | `GET /sessions?status=ACTIVE` |
| Completed sessions (reports, history) | `GET /sessions?status=COMPLETED` |
| Register vehicle entry (with optional photo) | `POST /sessions` (`multipart/form-data`) |
| Record exit | `POST /sessions/:id/checkout`, then `POST /sessions/:id/payments` |
| Photo display | `photoPath` is prefixed with the API origin (`/uploads/...`) |

The login token is stored in `localStorage` when "Remember me" is checked, otherwise in `sessionStorage`.
"Record exit" uses cash for Cashier, Manager and Owner, and simulated Mobile Money for Attendant (customer phone, or the attendant phone when the customer phone is empty). The backend simulates Mobile Money by phone suffix: `0000` = FAILED, `1111` = PENDING, other = SUCCESS.

## Structure

```
src/
  components/  Shell (sidebar + bottom tabs), PageHead, Icons
  context/     AppContext: auth, API data loading, actions (entry, exit)
  data/        NAV and demo account list (display only)
  pages/       Login, Home, Slots, VehicleEntry, Sessions, Reports, Profile
  utils/       api.js (API client), logic.js (validation, stats, filters, CSV) + tests
docs/          EVIDENCE.md and screenshots (Day 1 UI + backend integration)
```

## Integration evidence

See `docs/EVIDENCE.md` and the `docs/Screenshots/integration-*.png` files:

* Login through the backend returns a token and user.
* Dashboard and slots show live backend data (16 slots, 08 occupied, 07 available).
* Vehicle entry creates ticket `PF-1050` in the backend and marks slot A02 occupied.
* Record exit runs checkout and a simulated Mobile Money payment; the session becomes COMPLETED, slot A02 is AVAILABLE again, and audit logs record VEHICLE_ENTRY, CHECKOUT and PAYMENT_SUCCESS.

## Deploy

Live site (Netlify): https://jcee-nsengiyumva-parkflow-day1.netlify.app

Backend (Render): https://parkflow-backend-tfe2.onrender.com/api

Health check: https://parkflow-backend-tfe2.onrender.com/api/health

Netlify builds the `main` branch with `netlify.toml` (build `npm run build`, output `dist`, single-page redirect). `VITE_API_URL` comes from `.env.production` in the repo root, set to `https://parkflow-backend-tfe2.onrender.com/api`. Add new frontend URLs to the backend `CORS_ORIGINS`.

Note: the Render free service sleeps after about 15 minutes without traffic, so the first request may take 30 to 60 seconds.
