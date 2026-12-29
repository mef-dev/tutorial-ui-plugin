import { Component, DestroyRef, inject, signal } from '@angular/core';
import { tabPaths, tabs } from '../../demo';
import { EndpointService } from '../../services/endpoint.service';
import { PlatformApiService } from '../../services/platform-api.service';
import { DEMO } from '../../session';
import { AssetsAccessComponent } from '../assets-access/assets-access.component';
import { BpmnComponent } from '../bpmn/bpmn.component';
import { PlatformDataComponent } from '../platform-data/platform-data.component';
import { PluginApiComponent } from '../plugin-api/plugin-api.component';
import { PluginInfoComponent } from '../plugin-info/plugin-info.component';
import { SseComponent } from '../sse/sse.component';

@Component({
  selector: 'app-container',
  imports: [AssetsAccessComponent, BpmnComponent, PlatformDataComponent,
    PluginApiComponent, PluginInfoComponent, SseComponent],
  providers: [EndpointService, PlatformApiService],
  templateUrl: './container.component.html',
  styleUrl: './container.component.scss',
})
export class ContainerComponent {
  readonly demo = inject(DEMO);
  readonly paths = tabPaths;
  readonly tabs = tabs;
  readonly labels = signal<Record<string, string>>({});

  constructor() {
    const language = this.demo.locale.toLowerCase().split(/[-_]/)[0];
    if (!['uk', 'ru'].includes(language)) return;
    const controller = new AbortController();
    inject(DestroyRef).onDestroy(() => controller.abort());
    const url = inject(EndpointService).assets + 'i18n/' + language + '.json';
    fetch(url, { credentials: 'omit', signal: controller.signal })
      .then(response => response.ok ? response.json() : {})
      .then(labels => this.labels.set(labels))
      .catch(() => { /* English labels are built in. */ });
  }
}
