import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DEMO } from '../../session';
import { EndpointService } from '../../services/endpoint.service';

@Component({
  selector: 'app-platform-data',
  imports: [JsonPipe],
  templateUrl: './platform-data.component.html',
  styles: ['pre { white-space: pre-wrap; }'],
})
export class PlatformDataComponent {
  readonly profile = inject(DEMO).profile;
  readonly assets = inject(EndpointService).assets;
}
