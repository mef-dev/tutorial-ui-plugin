export const tabs = {
  'plugin-information': 'Plugin information',
  'request-to-platform': 'Request to platform',
  'request-to-plugin-api': 'Request to plugin API',
  'receive-sse': 'Receive SSE',
  'bpmn': 'BPMN',
  'assets-access': 'Assets',
} as const;

export type Tab = keyof typeof tabs;
export const tabPaths = Object.keys(tabs) as Tab[];

export function tabFromUrl(url: string): Tab | undefined {
  const path = url.split(/[?#]/)[0].replace(/^\/|\/$/g, '');
  if (!path) return 'plugin-information';
  return Object.hasOwn(tabs, path) ? path as Tab : undefined;
}

// Only send credentials to a versioned API on the configured installation.
export function apiBase(base: string, apiUrl: string): string {
  const origin = new URL(apiUrl).origin;
  const url = new URL(base, origin);
  if (url.origin !== origin || !/^\/api\/v\d+\/?$/.test(url.pathname) ||
      url.username || url.password || url.search || url.hash) {
    throw new Error('Unexpected API URL in the installation profile');
  }
  return origin + url.pathname.replace(/\/$/, '');
}

export function localConfig(value: Record<string, unknown>) {
  const field = (name: string) => {
    const raw = value[name];
    if (typeof raw !== 'string' || !raw.trim()) throw new Error('Missing ' + name + ' in local/config.json');
    return raw.trim();
  };
  const url = new URL(field('apiUrl'));
  if (url.href !== url.origin + '/' || (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && url.hostname === 'localhost'))) {
    throw new Error('Use a secure API origin without a path');
  }
  return { apiUrl: url.origin, apiKey: field('apiKey'), alias: field('alias'), pluginName: field('pluginName') };
}
