import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { PLUGIN_HOST_CONTEXT } from '@natec/mef-dev-platform-connector/plugin-context';
import { apiKeyInterceptor } from '@natec/mef-dev-platform-connector/standalone';
import { localConfig } from './app/demo';
import { routes } from './app/entry.routes';

@Component({ selector: 'basic-request-demo', imports: [RouterOutlet], template: '<router-outlet />' })
class LocalApp {}

export async function start() {
  const response = await fetch('/local/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Check local/config.json');
  const { apiUrl, apiKey, alias, pluginName } = localConfig(await response.json());
  const remoteEntry = new URL('/remoteEntry.json', location.origin).href;
  return bootstrapApplication(LocalApp, {
    providers: [
      provideRouter(routes),
      provideHttpClient(withInterceptors([apiKeyInterceptor({ apiUrl, apiKey })])),
      { provide: PLUGIN_HOST_CONTEXT, useValue: { apiUrl, alias, pluginName, remoteEntry } },
    ],
  });
}
