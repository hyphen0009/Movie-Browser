import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { WatchlistService } from '../../core/services/watchlist.service';
import { TitleCardComponent } from '../../shared/title-card/title-card.component';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, TitleCardComponent],
  template: `
    <main class="page">
      <div class="head">
        <div>
          <h1 class="section-title">Watchlist</h1>
          <p class="muted">{{ watchlist.count() }} saved {{ watchlist.count() === 1 ? 'title' : 'titles' }}</p>
        </div>
        <a mat-flat-button routerLink="/">
          <mat-icon>explore</mat-icon>
          Discover
        </a>
      </div>

      @if (watchlist.count() === 0) {
        <div class="state-panel">
          <div>
            <h2>Your watchlist is empty</h2>
            <p class="muted">Save a title from a detail page and it will stay here after refresh.</p>
            <a mat-flat-button routerLink="/">Browse titles</a>
          </div>
        </div>
      } @else {
        <div class="grid">
          @for (item of watchlist.items(); track item.type + item.id) {
            <app-title-card [title]="item" [removable]="true" (remove)="watchlist.remove(item.type, item.id)" />
          }
        </div>
      }
    </main>
  `,
  styles: [`
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
    }

    .head p,
    h2 {
      margin: 0;
    }

    .state-panel div {
      display: grid;
      gap: 14px;
      justify-items: center;
    }

    @media (max-width: 560px) {
      .head {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class WatchlistComponent {
  readonly watchlist = inject(WatchlistService);
}
