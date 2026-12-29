import { Component, inject } from '@angular/core';
import { PlatformApiService } from '../../services/platform-api.service';
import { ResponseComponent } from '../response.component';

@Component({
  selector: 'app-bpmn',
  imports: [ResponseComponent],
  templateUrl: './bpmn.component.html',
  styles: ['button { margin: 0 .5rem .5rem 0; padding: .5rem 1rem; cursor: pointer; }'],
})
export class BpmnComponent {
  private readonly api = inject(PlatformApiService);
  readonly runFlow = () => this.api.runFlow();
}
