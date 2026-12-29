import { HttpClient, HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { WorkflowDTO } from '../models/workflow.dto';
import { DEMO } from '../session';
import { EndpointService } from './endpoint.service';
import { parseEvents } from '../stream';

@Injectable()
export class PlatformApiService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = inject(EndpointService);
  private readonly profile = inject(DEMO).profile;

  pluginGetRequest() {
    return this.http.get(this.endpoint.resource + '/12');
  }

  pluginPostRequest() {
    return this.http.post(this.endpoint.resource + '/create-item', { name: 'walkdog' });
  }

  getWorkflows() {
    return this.http.get<WorkflowDTO[]>(this.endpoint.bpmnWorkflows);
  }

  runFlow() {
    return this.http.post(this.endpoint.bpmnCall, { hello: 'World' }, {
      params: { debug: false, async: false, run: 'auto' },
    });
  }

  send(msg: string) {
    return this.http.post(this.endpoint.stream + '/send', {
      Alias: this.profile.alias, PluginName: this.profile.pluginUiName, message: { msg },
    });
  }

  // HttpClient applies the current entry's authentication to both SSE requests.
  stream() {
    return new Observable<string>(subscriber => {
      const params = { alias: this.profile.alias, pluginName: this.profile.pluginUiName };
      let offset = 0;
      const sub = this.http.get(this.endpoint.stream + '/connect', {
        params, headers: { Accept: 'text/event-stream' },
        observe: 'events', reportProgress: true, responseType: 'text',
      }).subscribe({
        next: event => {
          if (event.type !== HttpEventType.DownloadProgress || !event.partialText) return;
          const { messages, consumed } = parseEvents(event.partialText.slice(offset));
          offset += consumed;
          messages.forEach(message => subscriber.next(message));
          // Angular retains partialText for the lifetime of a request. Bound the demo session.
          if (event.partialText.length > 1_000_000) subscriber.complete();
        },
        error: error => subscriber.error(error),
        complete: () => subscriber.complete(),
      });
      return () => sub.unsubscribe();
    });
  }
}
