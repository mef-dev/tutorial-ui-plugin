import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { PLUGIN_HOST_CONTEXT, loadUiProfile } from '@natec/mef-dev-platform-connector/plugin-context';
import { AppComponent } from './app.component';
import { tabPaths } from './demo';

export const routes: Routes = [{
  path: '',
  resolve: { profile: () => loadUiProfile(inject(HttpClient), inject(PLUGIN_HOST_CONTEXT)) },
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'plugin-information' },
    ...tabPaths.map(tab => ({ path: tab, component: AppComponent, data: { tab } })),
  ],
}];
