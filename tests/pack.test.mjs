import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const manifest = name => JSON.parse(readFileSync(new URL(name, root), 'utf8'));

function pack(t, edit = () => {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'cost-overlay-pack-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'scripts'));
  for (const script of ['check-versions.mjs', 'check-pack.mjs']) {
    copyFileSync(new URL('scripts/' + script, root), join(cwd, 'scripts', script));
  }
  const pkg = manifest('package.json');
  const market = manifest('marketplace.json');
  const entries = {
    'dist/index.js': 'export const apply = () => {};',
    'dist/index.d.ts': 'export declare function apply(): void;',
    'dist/client/overlay.js': 'export {};',
  };
  edit({ pkg, market, entries });
  mkdirSync(join(cwd, 'dist/client'), { recursive: true });
  for (const [path, text] of Object.entries(entries)) writeFileSync(join(cwd, path), text);
  writeFileSync(join(cwd, 'package.json'), JSON.stringify(pkg));
  writeFileSync(join(cwd, 'marketplace.json'), JSON.stringify(market));
  const result = spawnSync('npm pack --offline --dry-run --json', {
    cwd, shell: true, encoding: 'utf8', timeout: 30000,
  });
  assert.ifError(result.error);
  return result;
}

test('npm pack dry run accepts all declared entries in the archive', t => {
  const result = pack(t);
  assert.equal(result.status, 0, result.stderr);
  const [archive] = JSON.parse(result.stdout);
  assert.equal(archive.files.filter(file => file.path.startsWith('dist/')).length, 3);
});

for (const [name, edit, error] of [
  ['missing host', ({ entries }) => delete entries['dist/index.js'], /\.\/dist\/index\.js/],
  ['empty types', ({ entries }) => { entries['dist/index.d.ts'] = ''; }, /\.\/dist\/index\.d\.ts/],
  ['unpacked client', ({ pkg }) => { pkg.files = ['marketplace.json', 'dist/index.*']; }, /\.\/dist\/client\/overlay\.js/],
  ['missing marketplace', ({ pkg }) => { pkg.files = ['dist']; }, /Missing or empty npm package entries: marketplace.json/],
  ['client mismatch', ({ market }) => { market.clientEntry = './other.js'; }, /entry drift/],
  ['host mismatch', ({ pkg }) => { pkg.dsh.entry = './other.js'; }, /entry drift/],
  ['version mismatch', ({ market }) => { market.version = '0.0.0'; }, /Version drift/],
  ['missing version', ({ market }) => { delete market.version; }, /Version drift/],
]) {
  test('npm pack rejects ' + name, t => {
    const result = pack(t, edit);
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
  });
}
