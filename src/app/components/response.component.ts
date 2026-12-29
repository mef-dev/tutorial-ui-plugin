import { JsonPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, type Observable } from 'rxjs';

// Writes are explicit and can never run as a side effect of a tab change.
@Component({
  selector: 'demo-response',
  imports: [JsonPipe],
  template: `
    <div aria-live="polite">
      @if (busy()) { <p>Loading…</p> }
      @if (error()) { <p role="alert">{{ error() }}</p> }
      @if (result() !== undefined) { <pre>{{ result() | json }}</pre> }
    </div>
  `,
  styles: ['pre { white-space: pre-wrap; padding: 1rem; background: #809db21a; }'],
})
export class ResponseComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly busy = signal(false);
  readonly result = signal<unknown>(undefined);
  readonly error = signal('');

  run(request: () => Observable<unknown>) {
    if (this.busy()) return;
    this.error.set('');
    this.result.set(undefined);
    this.busy.set(true);
    defer(request).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: value => this.result.set(value ?? 'Completed without a response body'),
      error: error => this.error.set(error.status ? 'HTTP ' + error.status : 'Check the API origin and network.'),
    });
  }
}
