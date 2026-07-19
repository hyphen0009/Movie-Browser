import { Component } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="loader" aria-live="polite">
      <mat-spinner diameter="44"></mat-spinner>
    </div>
  `,
  styles: [`
    .loader {
      display: grid;
      min-height: 240px;
      place-items: center;
    }
  `]
})
export class LoadingSpinnerComponent {}
