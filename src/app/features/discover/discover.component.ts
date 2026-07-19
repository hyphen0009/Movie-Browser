import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';

import { FilterState, Genre, Title, TitleType } from '../../core/models/title.model';
import { TmdbService } from '../../core/services/tmdb.service';
import { FilterPanelComponent } from '../filters/filter-panel.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { TitleCardComponent } from '../../shared/title-card/title-card.component';

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [MatButtonModule, MatButtonToggleModule, MatIconModule, FilterPanelComponent, LoadingSpinnerComponent, TitleCardComponent],
  template: `
    <main class="page">
      @if (!tmdb.hasApiKey) {
        <section class="api-note">
          <mat-icon>vpn_key</mat-icon>
          <div>
            <h1>Add your TMDB API key</h1>
            <p>Set <code>tmdbApiKey</code> in <code>src/environments/environment.ts</code> to load live movie and TV data.</p>
          </div>
        </section>
      }

      @if (loading()) {
        <app-loading-spinner />
      } @else if (error()) {
        <div class="state-panel">
          <div>
            <h1>Couldn't load titles</h1>
            <p class="muted">Check your API key or network connection, then try again.</p>
            <button mat-flat-button type="button" (click)="load()">Retry</button>
          </div>
        </div>
      } @else {
        <section class="layout">
          <div class="content">
            @if (filteredMode()) {
              <div class="filtered-head">
                <h1 class="section-title">Filtered discover</h1>
                <mat-button-toggle-group [value]="discoverType()" (change)="setDiscoverType($event.value)">
                  <mat-button-toggle value="movie">Movies</mat-button-toggle>
                  <mat-button-toggle value="tv">TV Shows</mat-button-toggle>
                </mat-button-toggle-group>
              </div>
              <div class="grid">
                @for (title of filteredTitles(); track title.type + title.id) {
                  <app-title-card [title]="title" />
                } @empty {
                  <div class="state-panel">
                    <p class="muted">No titles match those filters.</p>
                  </div>
                }
              </div>
            } @else {
              <section>
                <h1 class="section-title">Latest movies</h1>
                <div class="rail">
                  @for (title of latestMovies(); track title.type + title.id) {
                    <app-title-card [title]="title" />
                  }
                </div>
              </section>

              <section>
                <h2 class="section-title">Trending this week</h2>
                <div class="rail">
                  @for (title of trending(); track title.type + title.id) {
                    <app-title-card [title]="title" />
                  }
                </div>
              </section>

              <section>
                <h2 class="section-title">Popular movies</h2>
                <div class="rail">
                  @for (title of popularMovies(); track title.type + title.id) {
                    <app-title-card [title]="title" />
                  }
                </div>
              </section>

              <section>
                <h2 class="section-title">Popular TV</h2>
                <div class="rail">
                  @for (title of popularTv(); track title.type + title.id) {
                    <app-title-card [title]="title" />
                  }
                </div>
              </section>
            }
          </div>
        </section>
      }
    </main>
  `,
  styles: [`
    .api-note {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-bottom: 24px;
      border: 1px solid rgba(118, 222, 231, 0.24);
      border-radius: 8px;
      background: rgba(118, 222, 231, 0.08);
      padding: 18px;
    }

    .api-note h1,
    .api-note p {
      margin: 0;
    }

    .api-note mat-icon {
      color: #76dee7;
    }

    .layout {
      display: block;
    }

    .content {
      display: grid;
      gap: 34px;
      min-width: 0;
    }

    .rail {
      display: grid;
      grid-auto-columns: minmax(150px, 190px);
      grid-auto-flow: column;
      gap: 18px;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      padding: 4px 4px 18px;
      scroll-snap-type: x proximity;
    }

    section {
      min-width: 0;
    }

    .rail app-title-card {
      scroll-snap-align: start;
    }

    .filtered-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }

    @media (max-width: 860px) {
      .filtered-head {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class DiscoverComponent {
  readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly latestMovies = signal<Title[]>([]);
  readonly trending = signal<Title[]>([]);
  readonly popularMovies = signal<Title[]>([]);
  readonly popularTv = signal<Title[]>([]);
  readonly genres = signal<Genre[]>([]);
  readonly filteredTitles = signal<Title[]>([]);
  readonly discoverType = signal<TitleType>('movie');
  readonly filters = signal<FilterState>({ genres: [], minRating: 0, yearRange: [1980, new Date().getFullYear()] });
  readonly filteredMode = computed(() => {
    const filter = this.filters();
    return filter.genres.length > 0 || filter.minRating > 0 || filter.yearRange[0] !== 1980 || filter.yearRange[1] !== new Date().getFullYear();
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    forkJoin({
      latestMovies: this.tmdb.nowPlaying(),
      trending: this.tmdb.trending(),
      popularMovies: this.tmdb.popular('movie'),
      popularTv: this.tmdb.popular('tv'),
      genres: this.tmdb.genres()
    }).pipe(
      catchError(() => {
        this.error.set(true);
        return of({ latestMovies: [], trending: [], popularMovies: [], popularTv: [], genres: [] });
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((data) => {
      this.latestMovies.set(data.latestMovies);
      this.trending.set(data.trending);
      this.popularMovies.set(data.popularMovies);
      this.popularTv.set(data.popularTv);
      this.genres.set(data.genres);
      this.loading.set(false);
    });
  }

  applyFilters(filters: FilterState): void {
    this.filters.set(filters);
    if (!this.filteredMode()) {
      this.filteredTitles.set([]);
      return;
    }
    this.fetchFiltered();
  }

  setDiscoverType(type: TitleType): void {
    this.discoverType.set(type);
    if (this.filteredMode()) {
      this.fetchFiltered();
    }
  }

  private fetchFiltered(): void {
    const filters = this.filters();
    this.tmdb.discoverWithFilters(this.discoverType(), filters.genres, filters.yearRange, filters.minRating)
      .pipe(catchError(() => of([])), takeUntilDestroyed(this.destroyRef))
      .subscribe((titles) => this.filteredTitles.set(titles));
  }
}
