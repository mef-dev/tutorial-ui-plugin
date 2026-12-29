import { Component, inject } from '@angular/core';
import { PlatformApiService } from '../../services/platform-api.service';
import { ResponseComponent } from '../response.component';

@Component({
  selector: 'app-plugin-api',
  imports: [ResponseComponent],
  templateUrl: './plugin-api.component.html',
  styles: ['button { margin: 0 .5rem .5rem 0; padding: .5rem 1rem; cursor: pointer; }'],
})
export class PluginApiComponent {
  private readonly api = inject(PlatformApiService);
  readonly pluginGetRequest = () => this.api.pluginGetRequest();
  readonly pluginPostRequest = () => this.api.pluginPostRequest();
}
