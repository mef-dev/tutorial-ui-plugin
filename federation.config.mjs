import { readFileSync } from 'node:fs';
import { share, withNativeFederation } from '@softarc/native-federation/config';
import { sharePlatform } from '@natec/mef-dev-platform-connector/federation';

const { name, version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const common = {
  singleton: true, strictVersion: true, requiredVersion: 'auto',
  build: 'package', includeSecondaries: false,
};

export default withNativeFederation({
  name: name + '-' + version,
  exposes: {
    './Routes': './src/app/entry.routes.ts',
    './Mount': './src/app/mount.ts',
  },
  shared: sharePlatform(share({
    '@angular/core': common,
    '@angular/core/primitives/signals': common,
    '@angular/core/rxjs-interop': common,
    '@angular/common': common,
    '@angular/common/http': common,
    '@angular/router': common,
    '@angular/platform-browser': common,
    'rxjs': common,
    'rxjs/operators': common,
    '@natec/mef-dev-platform-connector/plugin-context': { ...common, requiredVersion: '^17.1.0' },
    '@natec/mef-dev-platform-connector/page-title': { ...common, requiredVersion: '^17.0.13' },
  }), { configUrl: import.meta.url }),
  features: { ignoreUnusedDeps: false, denseChunking: true },
});
