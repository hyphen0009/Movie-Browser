import { SlicePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

import { TitleDetail, TitleType } from '../../core/models/title.model';
import { TmdbService } from '../../core/services/tmdb.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { RatingBadgeComponent } from '../../shared/rating-badge/rating-badge.component';
import { TitleCardComponent } from '../../shared/title-card/title-card.component';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [SlicePipe, RouterLink, MatButtonModule, MatChipsModule, MatIconModule, LoadingSpinnerComponent, RatingBadgeComponent, TitleCardComponent],
  template: `
    @if (loading()) {
      <main class="page"><app-loading-spinner /></main>
    } @else if (!detail()) {
      <main class="page">
        <div class="state-panel">
          <div>
            <h1>Title unavailable</h1>
            <p class="muted">The title could not be loaded.</p>
            <a mat-flat-button routerLink="/">Back to discover</a>
          </div>
        </div>
      </main>
    } @else {
      <main>
        <section class="hero" [style.background-image]="'linear-gradient(90deg, rgba(16,20,24,.96), rgba(16,20,24,.72), rgba(16,20,24,.38)), url(' + backdropUrl() + ')'">
          <div class="hero-inner">
            <img class="poster" [src]="posterUrl()" [alt]="detail()!.title + ' poster'">
            <div class="summary">
              <p class="kicker">{{ detail()!.type === 'movie' ? 'Movie' : 'TV Show' }}</p>
              <h1>{{ detail()!.title }}</h1>
              @if (detail()!.tagline) {
                <p class="tagline">{{ detail()!.tagline }}</p>
              }
              <div class="meta">
                <app-rating-badge [score]="detail()!.rating" />
                <span>{{ detail()!.releaseDate | slice:0:4 }}</span>
                @if (detail()!.runtimeLabel) {
                  <span>{{ detail()!.runtimeLabel }}</span>
                }
              </div>
              <mat-chip-set aria-label="Genres">
                @for (genre of detail()!.genres; track genre.id) {
                  <mat-chip>{{ genre.name }}</mat-chip>
                }
              </mat-chip-set>
              <p class="overview">{{ detail()!.overview }}</p>
              <button mat-flat-button type="button" (click)="watchlist.toggle(detail()!)">
                <mat-icon>{{ saved() ? 'bookmark_remove' : 'bookmark_add' }}</mat-icon>
                {{ saved() ? 'Remove from Watchlist' : 'Add to Watchlist' }}
              </button>
            </div>
          </div>
        </section>

        <section class="page detail-sections">
          <div>
            <h2 class="section-title">Top cast</h2>
            <div class="cast-grid">
              @for (member of detail()!.cast; track member.id) {
                <article class="cast-card">
                  <img [src]="tmdb.imageUrl(member.profilePath, 'w185')" [alt]="member.name" loading="lazy">
                  <div>
                    <strong>{{ member.name }}</strong>
                    <span>{{ member.character }}</span>
                  </div>
                </article>
              } @empty {
                <p class="muted">Cast data is not available.</p>
              }
            </div>
          </div>

          <div>
            <h2 class="section-title">Similar titles</h2>
            <div class="rail">
              @for (title of detail()!.similar; track title.type + title.id) {
                <app-title-card [title]="title" />
              } @empty {
                <p class="muted">No similar titles found.</p>
              }
            </div>
          </div>
        </section>
      </main>
    }
  `,
  styles: [`
    .hero {
      min-height: min(680px, calc(100vh - 72px));
      background-position: center;
      background-size: cover;
    }

    .hero-inner {
      display: grid;
      grid-template-columns: minmax(180px, 310px) minmax(0, 720px);
      gap: clamp(22px, 5vw, 56px);
      align-items: end;
      width: min(1180px, calc(100% - 32px));
      min-height: min(680px, calc(100vh - 72px));
      margin: 0 auto;
      padding: 46px 0;
    }

    .poster {
      width: 100%;
      border-radius: 8px;
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.48);
    }

    .summary {
      display: grid;
      gap: 18px;
      padding-bottom: 10px;
    }

    .kicker,
    .tagline,
    .overview {
      margin: 0;
    }

    .kicker {
      color: #76dee7;
      font-weight: 800;
      text-transform: uppercase;
    }

    h1 {
      margin: 0;
      max-width: 12ch;
      font-size: clamp(2.6rem, 7vw, 6rem);
      line-height: 0.95;
    }

    .tagline {
      color: #d7e0e4;
      font-size: 1.15rem;
      font-style: italic;
    }

    .overview {
      max-width: 68ch;
      color: #dce6e9;
      font-size: 1.02rem;
      line-height: 1.7;
    }

    .meta {
      display: flex;
      align-items: center;
      gap: 16px;
      color: #dce6e9;
      font-weight: 700;
    }

    .detail-sections {
      display: grid;
      gap: 42px;
    }

    .cast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
      gap: 16px;
    }

    .cast-card {
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
    }

    .cast-card img {
      width: 100%;
      aspect-ratio: 2 / 3;
      object-fit: cover;
      background: #222a30;
    }

    .cast-card div {
      display: grid;
      gap: 4px;
      min-height: 82px;
      padding: 12px;
    }

    .cast-card span {
      color: #aab7bd;
      font-size: 0.86rem;
    }

    .rail {
      display: grid;
      grid-auto-columns: minmax(150px, 190px);
      grid-auto-flow: column;
      gap: 18px;
      overflow-x: auto;
      padding-bottom: 18px;
    }

    @media (max-width: 760px) {
      .hero-inner {
        grid-template-columns: 1fr;
        align-items: end;
      }

      .poster {
        width: min(220px, 68vw);
      }

      h1 {
        max-width: none;
      }
    }
  `]
})
export class DetailComponent {
  readonly tmdb = inject(TmdbService);
  readonly watchlist = inject(WatchlistService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly detail = signal<TitleDetail | null>(null);
  readonly loading = signal(true);
  readonly saved = computed(() => {
    const title = this.detail();
    return title ? this.watchlist.isSaved(title.type, title.id) : false;
  });
  readonly posterUrl = computed(() => this.tmdb.imageUrl(this.detail()?.posterPath ?? null, 'w500'));
  readonly backdropUrl = computed(() => this.tmdb.imageUrl(this.detail()?.backdropPath ?? null, 'original'));

  constructor() {
    this.route.paramMap.pipe(
      map((params) => ({
        type: (params.get('type') === 'tv' ? 'tv' : 'movie') as TitleType,
        id: Number(params.get('id'))
      })),
      switchMap(({ type, id }) => {
        this.loading.set(true);
        return this.tmdb.details(type, id).pipe(catchError(() => of(null)));
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((detail) => {
      this.detail.set(detail);
      this.loading.set(false);
    });
  }
}
