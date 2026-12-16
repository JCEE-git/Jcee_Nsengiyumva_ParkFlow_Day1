# Test and build evidence

## npm run lint
```

> parkflow-frontend@1.0.0 lint
> eslint .

```
## npm test
```

> parkflow-frontend@1.0.0 test
> vitest run


 RUN  v5.1.2 /home/claude/Jcee_Nsengiyumva_ParkFlow_Day1

 ✓ src/utils/logic.test.js (6 tests) 16ms

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  10:19:02
   Duration  150ms (tests 48%, import 31%, transform 12%, worker 8%)

```
## npm run build
```

> parkflow-frontend@1.0.0 build
> vite build

vite v8.4.3 building client environment for production...
transforming...
✓ 2240 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.91 kB │ gzip:  0.49 kB
dist/assets/index-BM-rGe3O.css   10.25 kB │ gzip:  2.69 kB
dist/assets/index-D-R_dStY.js   258.51 kB │ gzip: 80.30 kB

✓ built in 273ms
```

## Backend integration (Day 2)

Run against the ParkFlow backend on `http://localhost:5000/api` (see `../backend`).

### Flow tested in the browser

1. Login as `jcee@parkflow.rw` / `DemoPass24!` -> `POST /auth/login` returns token and user; dashboard loads live data: 16 total, 07 available, 08 occupied.
2. Vehicle entry for `RAA 100 A` in slot A02 -> `POST /sessions` returns ticket `PF-1050`; slot A02 becomes OCCUPIED.
3. Active sessions list shows `PF-1050` (9 currently parked).
4. Record exit -> `POST /sessions/:id/checkout` then `POST /sessions/:id/payments` (simulated Mobile Money). Session `PF-1050` is COMPLETED, slot A02 is AVAILABLE, active sessions drop to 8.
5. Backend audit log shows `VEHICLE_ENTRY`, `CHECKOUT`, `PAYMENT_SUCCESS` for user Jcee.

### Screenshots

* `Screenshots/integration-dashboard.png` - dashboard with live backend data
* `Screenshots/integration-entry-ticket.png` - entry ticket PF-1050 from the backend
* `Screenshots/integration-sessions.png` - active sessions from the backend
* `Screenshots/integration-exit-payment.png` - after exit: PF-1050 completed, 8 active sessions left
