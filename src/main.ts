import { initFederation } from '@angular-architects/native-federation';

if (location.hostname === 'localhost' && document.querySelector('body > basic-request-demo[data-local]')) {
  initFederation({})
    .then(() => import('./bootstrap.local'))
    .then(module => module.start())
    .catch(() => {
      const root = document.querySelector('basic-request-demo[data-local]');
      if (root) root.textContent = 'Check local/config.json, your namespace and the allowed localhost origin.';
    });
}
