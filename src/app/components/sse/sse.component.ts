import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, type Subscription } from 'rxjs';
import { PlatformApiService } from '../../services/platform-api.service';
import { ResponseComponent } from '../response.component';

@Component({
  selector: 'app-sse',
  imports: [ResponseComponent],
  templateUrl: './sse.component.html',
  styles: ['input, button { margin: .5rem; padding: .4rem; }'],
})
export class SseComponent {
  private readonly api = inject(PlatformApiService);
  private readonly destroyRef = inject(DestroyRef);
  private connection?: Subscription;
  readonly messages = signal<string[]>([]);
  readonly connected = signal(false);
  readonly error = signal(false);
  readonly send = (text: string) => () => this.api.send(text);

  toggle() {
    if (this.connected()) {
      this.connection?.unsubscribe();
      return;
    }
    this.error.set(false);
    this.connected.set(true);
    this.connection = defer(() => this.api.stream()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.connected.set(false)),
    ).subscribe({
      next: message => this.messages.update(items => [message, ...items].slice(0, 50)),
      error: () => this.error.set(true),
    });
  }
}
