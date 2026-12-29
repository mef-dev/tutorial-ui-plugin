import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const pkg = json('package.json');
const dir = join('dist', pkg.name);
const version = json(join(dir, 'version.json'));
const remote = json(join(dir, 'remoteEntry.json'));
assert.equal(version.name, pkg.name);
assert.equal(version.version, pkg.version);
assert.equal(version.main, 'main.js');
assert.equal(remote.name, pkg.name + '-' + pkg.version);
assert.equal(remote.$version, 'v4');
assert.deepEqual(remote.exposes.map(item => item.key).sort(), ['./Mount', './Routes']);
assert.deepEqual(remote.pluginHost, json('src/app/plugin-host.json'));
assert.deepEqual(json(join(dir, 'metadata.json')), json('metadata.json'));

const required = new Set(['index.html', 'main.js', 'styles.css', 'assets/images/program_cycle_fin.jpg',
  'assets/i18n/en.json', 'assets/i18n/uk.json', 'assets/i18n/ru.json']);
for (const entry of [...remote.shared, ...remote.exposes]) {
  required.add(entry.outFileName);
  for (const chunk of Object.values(entry.chunks ?? {})) required.add(chunk.file);
}
for (const chunk of Object.values(remote.chunks).flat()) required.add(chunk);
for (const file of required) assert.ok(existsSync(join(dir, file)), 'Missing ' + file);
for (const file of readdirSync(dir, { recursive: true })) {
  assert.doesNotMatch(file, /(^|[\\/])(local|config\.json|\.env)([\\/]|$)/);
  if (/\.js$/.test(file)) assert.ok(!readFileSync(join(dir, file), 'utf8').includes('/local/config.json'));
}
console.log('Verified manifest, host requirements, entries, assets and production isolation.');
