import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { apiBase, localConfig, tabFromUrl, tabPaths } from '../src/app/demo.ts';
import { parseEvents } from '../src/app/stream.ts';

const origin = 'https://api.example.com';
const json = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));

test('the local configuration example needs a namespace key', () => {
  const config = json('local/config.example.json');
  assert.throws(() => localConfig(config), /apiKey/);
  assert.throws(() => localConfig({ ...config, apiKey: '   ' }), /apiKey/);
  const filled = { ...config, apiKey: ' test-only ' };
  assert.equal(localConfig(filled).apiKey, 'test-only');
  for (const apiUrl of ['https://api.example.com/api', 'http://example.com', 'https://user@example.com']) {
    assert.throws(() => localConfig({ ...filled, apiUrl }));
  }
});

test('accept only a versioned API on the installation origin', () => {
  assert.equal(apiBase(origin + '/api/v2/', origin), origin + '/api/v2');
  assert.equal(apiBase('/api/v0', origin), origin + '/api/v0');
  for (const base of ['https://other.example.org/api/v2', '/assets', '/api/v1/../private', '/api/v2?x=1']) {
    assert.throws(() => apiBase(base, origin));
  }
});

test('menu, routes and hosted tab navigation agree', () => {
  const metadata = json('metadata.json');
  assert.equal(metadata.pluginUIName, json('package.json').name);
  assert.deepEqual(metadata.config.routesUI.map(item => item.routerLink), tabPaths);
  assert.equal(tabFromUrl('/'), 'plugin-information');
  for (const tab of tabPaths) {
    assert.equal(tabFromUrl('/' + tab + '?page=2#details'), tab);
    assert.equal(tabFromUrl(tab + '/'), tab);
  }
  for (const invalid of ['/bpmn/extra', 'unknown', 'constructor', '__proto__']) {
    assert.equal(tabFromUrl(invalid), undefined);
  }
});

test('stream parser keeps partial events and skips heartbeats', () => {
  const prefix = ':keep-alive\n\ndata: one\r\ndata: two\r\n\r\n';
  assert.deepEqual(parseEvents(prefix + 'data: thr'), { messages: ['one\ntwo'], consumed: prefix.length });
  assert.deepEqual(parseEvents('data: three\n\ndata: four\n\n').messages, ['three', 'four']);
  assert.deepEqual(parseEvents('data: end\r\n'), { messages: [], consumed: 0 });
});
