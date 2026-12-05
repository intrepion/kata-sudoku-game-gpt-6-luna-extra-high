const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '../../..');
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'stillspace-extra-'));
try {
  fs.mkdirSync(path.join(stage, 'coverage-tools'));
  for (const name of ['index.html', 'game.ts', 'coverage-tools/report.cjs']) {
    fs.copyFileSync(path.join(root, name), path.join(stage, name));
  }
  const dependencies = path.join(root, 'coverage-tools/node_modules');
  assert.ok(fs.existsSync(dependencies), 'Run npm ci --prefix coverage-tools first');
  fs.symlinkSync(dependencies, path.join(stage, 'coverage-tools/node_modules'), 'junction');
  const file = path.join(stage, 'coverage-tools/report.cjs');
  const report = fs.readFileSync(file, 'utf8');
  const anchor = ' const raw=structuredClone(i.lastFileCoverage());';
  assert.equal(report.split(anchor).length, 2, 'Expected one report insertion point');
  const scenarios = fs.readFileSync(path.join(__dirname, 'scenarios.txt'), 'utf8');
  fs.writeFileSync(file, report.replace(anchor, () => scenarios + '\n' + anchor));
  const gitDir = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: root, encoding: 'utf8' }).trim();
  execFileSync(process.execPath, [file], { cwd: stage, stdio: 'inherit', env: { ...process.env, GIT_DIR: gitDir } });
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
