import assert from 'node:assert/strict';
import test from 'node:test';
import '@angular/compiler';
import { HttpRequest } from '@angular/common/http';
import { apiKeyInterceptor } from '@natec/mef-dev-platform-connector/standalone';

test('only the configured API receives the local key', () => {
  globalThis.document = { baseURI: 'http://localhost:4210/' };
  const apiUrl = 'https://api.example.com';
  const interceptor = apiKeyInterceptor({ apiUrl, apiKey: 'test-only' });
  const authorize = url => interceptor(new HttpRequest('GET', url, {
    withCredentials: true,
  }).clone({ setHeaders: { Authorization: 'Bearer test' } }), req => req);
  const profile = authorize(apiUrl + '/api/v2/plugins/sales/basic-request-demo/ui-profile');
  assert.equal(profile.headers.get('ApiKey'), 'test-only');
  assert.equal(profile.headers.has('Authorization'), false);
  assert.equal(profile.withCredentials, false);
  for (const url of ['/assets/image.jpg', apiUrl + '/public', 'https://unrelated.example.org/api/v2']) {
    assert.equal(authorize(url).headers.has('ApiKey'), false);
  }
});
