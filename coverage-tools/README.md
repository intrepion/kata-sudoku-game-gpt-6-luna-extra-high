# Authored coverage (report only)

Instruments all authored runtime code (game.ts) before TypeScript transpilation. Tests boot the actual game in isolated Node VM contexts with deterministic DOM, canvas, storage, interval, camera and OCR doubles. No browser, real OCR, real camera, image file, or network request runs in the reporter. The test Sudoku grid and synthesized pixels are fixtures, not collected data. Generated game.js and metadata/tooling are excluded from the authored app denominator.

Use Node 24.20.0: npm ci --prefix coverage-tools --ignore-scripts --no-audit --no-fund; node --test tests/game-rules.test.cjs; npm run --prefix coverage-tools coverage. Existing browser/build/metadata verification and deployment are unchanged. Coverage reports numbers, not a threshold.

Additional scenarios check camera cleanup after dismissal, non-solvable and
ambiguous imports, scanner failure and reuse, and keyboard/drop controls.
Set `COV_REPORT` to export the raw Istanbul map to a separate file.
