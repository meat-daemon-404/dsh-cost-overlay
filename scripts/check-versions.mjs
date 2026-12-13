#!/usr/bin/env node
/**
 * Verify that package.json, package.json#dsh.version, and marketplace.json agree.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
export const market = JSON.parse(readFileSync(join(root, 'marketplace.json'), 'utf8'));

const fields = {
  'package.json version': pkg.version,
  'package.json dsh.version': pkg.dsh?.version,
  'marketplace.json version': market.version,
};

const unique = new Set(Object.values(fields));
if (unique.size !== 1 || typeof pkg.version !== 'string' || !pkg.version.trim()) {
  console.error('Version drift detected across manifests!', fields);
  process.exit(1);
}
if (process.env.npm_lifecycle_event !== 'prepack') {
  console.log(`All manifests synchronized at v${pkg.version}`);
}
