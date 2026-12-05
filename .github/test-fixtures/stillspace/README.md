# Stillspace Sudoku extended authored coverage

From a checkout, use the same Node 24.20.0 and locked dependencies as the
existing coverage report:

```sh
npm ci --prefix coverage-tools --ignore-scripts --no-audit --no-fund
node .github/test-fixtures/stillspace/report.cjs
```

The local command extends the existing coverage fixture in a temporary
workspace. It reports only authored game.ts and adds on-screen keypad,
duplicate warning, alternate hint, restored photo puzzle, photo drop and
crop guard checks. Camera, OCR and canvas operations use test doubles,
so this is not a real device or image recognition check. GitHub still runs
the baseline report only.
