import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ContainerComponent } from './components/container/container.component';
import { DEMO, type Demo } from './session';
import type { Tab } from './demo';

// The shell and local Angular router own the URL. Each installation gets its own profile.
function routedDemo(): Demo {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  return {
    profile: route.snapshot.data['profile'],
    active: signal(route.snapshot.data['tab'] as Tab),
    select: tab => void router.navigate(['..', tab], { relativeTo: route }),
    locale: document.documentElement.lang || navigator.language,
  };
}

@Component({
  selector: 'demo-route',
  providers: [{ provide: DEMO, useFactory: routedDemo }],
  imports: [ContainerComponent],
  template: '<app-container />',
})
export class AppComponent {}
