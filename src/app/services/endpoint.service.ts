import { Injectable, inject } from '@angular/core';
import { PLUGIN_HOST_CONTEXT } from '@natec/mef-dev-platform-connector/plugin-context';
import { apiBase } from '../demo';
import { DEMO } from '../session';

@Injectable()
export class EndpointService {
  private readonly context = inject(PLUGIN_HOST_CONTEXT);
  private readonly profile = inject(DEMO).profile;

  get platform() {
    return apiBase(this.profile.platformApiUrl, this.context.apiUrl);
  }

  get resource() {
    const base = apiBase(this.profile.pluginApiUrl, this.context.apiUrl);
    return base + '/' + encodeURIComponent(this.profile.alias) + '/restresource';
  }

  get bpmnWorkflows() {
    return this.platform + '/bpmn/flowdefinitions';
  }

  get bpmnCall() {
    return this.bpmnWorkflows + '/personal/MyDrafts/simple-flow-example/Start.json';
  }

  get stream() {
    return this.platform + '/message/sse';
  }

  get assets() {
    return new URL('assets/', new URL(this.context.remoteEntry, document.baseURI)).href;
  }
}
