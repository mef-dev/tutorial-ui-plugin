import { InjectionToken, type Signal } from '@angular/core';
import type { UiProfileViewModel } from '@natec/mef-dev-platform-connector/plugin-context';
import type { Tab } from './demo';

export interface Demo {
  profile: UiProfileViewModel;
  active: Signal<Tab>;
  select(tab: Tab): void;
  locale: string;
}

export const DEMO = new InjectionToken<Demo>('Demo session');
