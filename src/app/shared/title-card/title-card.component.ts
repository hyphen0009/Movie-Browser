import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Title, WatchlistItem } from '../../core/models/title.model';
import { TmdbService } from '../../core/services/tmdb.service';
import { RatingBadgeComponent } from '../rating-badge/rating-badge.component';

@Component({
  selector: 'app-title-card',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, RatingBadgeComponent],
  template: `
    <article class="card">
      <a [routerLink]="['/title', title().type, title().id]" class="poster-link">
        <img [src]="posterUrl()" [alt]="title().title + ' poster'" loading="lazy">
        @if (rating() !== null) {
          <app-rating-badge [score]="rating()!" />
        }
      </a>
      <div class="content">
        <a [routerLink]="['/title', title().type, title().id]" class="title">{{ title().title }}</a>
        <span>{{ year() || title().type.toUpperCase() }}</span>
      </div>
      @if (removable()) {
        <button mat-icon-button type="button" aria-label="Remove from watchlist" (click)="remove.emit()">
          <mat-icon>delete</mat-icon>
        </button>
      }
    </article>
  `,
  styles: [`
    .card {
      position: relative;
      overflow: hidden;
      border: 1px solid #282828;
      border-radius: 8px;
      background: #181818;
      box-shadow: 0 18px 50px rgba(0, 0, 0, 0.22);
      transition: transform 180ms ease, border-color 180ms ease;
    }

    .card:hover {
      transform: translateY(-4px);
      border-color: #F5C518;
    }

    .poster-link {
      position: relative;
      display: block;
      aspect-ratio: 2 / 3;
      background: #222a30;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    app-rating-badge {
      position: absolute;
      right: 8px;
      bottom: -18px;
    }

    .content {
      display: grid;
      gap: 4px;
      min-height: 76px;
      padding: 24px 12px 12px;
    }

    .title {
      display: -webkit-box;
      overflow: hidden;
      color: #ffffff;
      font-weight: 700;
      line-height: 1.25;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    span {
      color: #aab7bd;
      font-size: 0.86rem;
    }

    button {
      position: absolute;
      top: 6px;
      right: 6px;
      background: rgba(12, 16, 20, 0.76);
    }
  `]
})
export class TitleCardComponent {
  private readonly tmdb = inject(TmdbService);

  readonly title = input.required<Title | WatchlistItem>();
  readonly removable = input(false);
  readonly remove = output<void>();
  readonly posterUrl = computed(() => this.tmdb.imageUrl(this.title().posterPath));
  readonly rating = computed(() => {
    const item = this.title();
    return 'rating' in item ? item.rating : null;
  });
  readonly year = computed(() => {
    const item = this.title();
    const releaseDate = 'releaseDate' in item ? item.releaseDate : '';
    return releaseDate ? new Date(releaseDate).getFullYear() : '';
  });
}
