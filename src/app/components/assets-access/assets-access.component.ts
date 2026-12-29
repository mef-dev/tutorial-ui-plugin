import { Component, inject } from '@angular/core';
import { EndpointService } from '../../services/endpoint.service';

@Component({
  selector: 'app-assets-access',
  templateUrl: './assets-access.component.html',
})
export class AssetsAccessComponent {
  readonly image = inject(EndpointService).assets + 'images/program_cycle_fin.jpg';
}
