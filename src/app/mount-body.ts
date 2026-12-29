import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { MountedPlugin, PluginHost } from '@natec/mef-dev-platform-connector/mount';
import { bindMountLifetime, provideMountLifetime } from '@natec/mef-dev-platform-connector/mount-angular';
import { PLUGIN_HOST_CONTEXT } from '@natec/mef-dev-platform-connector/plugin-context';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { ContainerComponent } from './components/container/container.component';
import { tabFromUrl } from './demo';
import { DEMO, type Demo } from './session';

function mountedHttp(host: PluginHost) {
  const origin = new URL(host.context.apiUrl).origin;
  return provideHttpClient(withInterceptors([(req, next) => {
    const url = new URL(req.url, document.baseURI);
    if (url.origin !== origin || !url.pathname.startsWith('/api/') ||
        req.headers.has('Authorization')) return next(req);

    const send = (token: string | null) => {
      host.signal.throwIfAborted();
      return next(req.clone({
        withCredentials: true,
        headers: token ? req.headers.set('Authorization', 'Bearer ' + token) : req.headers,
      }));
    };
    const token = host.auth.token();
    return send(token).pipe(catchError(error => {
      if (req.method !== 'GET' || ![401, 455].includes(error.status)) {
        return throwError(() => error);
      }
      return from(host.auth.refresh(token)).pipe(switchMap(() => send(host.auth.token())));
    }));
  }]));
}

export async function mount(element: HTMLElement, host: PluginHost): Promise<MountedPlugin> {
  host.signal.throwIfAborted();
  const initial = tabFromUrl(host.initialUrl);
  if (!initial) throw new Error('Unknown demo route');
  const active = signal(initial);
  const session: Demo = {
    profile: host.profile,
    active,
    select(tab) {
      host.navigate('/' + tab, false);
      active.set(tab);
    },
    locale: host.getLocale?.() || document.documentElement.lang || navigator.language,
  };
  const root = document.createElement('app-container');
  const app = await createApplication({
    providers: [
      provideMountLifetime(), mountedHttp(host),
      { provide: PLUGIN_HOST_CONTEXT, useValue: host.context },
      { provide: DEMO, useValue: session },
    ],
  });
  const destroy = bindMountLifetime(app, root, host.signal);
  try {
    host.signal.throwIfAborted();
    element.append(root);
    app.bootstrap(ContainerComponent, root);
    return {
      destroy,
      async setUrl(url) {
        const tab = tabFromUrl(url);
        if (!tab || host.signal.aborted) return false;
        active.set(tab);
        return true;
      },
    };
  } catch (error) {
    destroy();
    throw error;
  }
}
