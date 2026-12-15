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
