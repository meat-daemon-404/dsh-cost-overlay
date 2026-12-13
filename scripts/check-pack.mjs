/** Check the actual npm pack list, not just the contents of the working tree. */
import { execSync } from 'node:child_process';
import { market, pkg, root } from './check-versions.mjs';

if (pkg.main !== pkg.dsh.entry || pkg.main !== market.entry ||
    pkg.dsh.clientEntry !== market.clientEntry) {
  throw new Error('Host or client entry drift between package.json and marketplace.json');
}

// Skip lifecycle scripts on the inner dry run so this prepack hook cannot recurse.
const [archive] = JSON.parse(execSync('npm pack --dry-run --ignore-scripts --offline --json', {
  cwd: root,
  encoding: 'utf8',
}));
const files = new Map(archive.files.map(({ path, size }) => [path, size]));
const required = ['marketplace.json', pkg.main, pkg.types, pkg.dsh.clientEntry];
const missing = required.filter(path =>
  typeof path !== 'string' || !(files.get(path.replace(/^\.\//, '')) > 0)
);
if (missing.length) {
  console.error('Missing or empty npm package entries:', missing.map(String).join(', '));
  process.exit(1);
}
