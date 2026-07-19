import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

import { FilterState, Genre, Title, TitleType } from '../../core/models/title.model';
import { TmdbService } from '../../core/services/tmdb.service';
import { FilterPanelComponent } from '../filters/filter-panel.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';
import { TitleCardComponent } from '../../shared/title-card/title-card.component';

type SearchMode = 'all' | TitleType;

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [MatButtonToggleModule, FilterPanelComponent, LoadingSpinnerComponent, TitleCardComponent],
  template: `
    <main class="page">
      <section class="layout">
        <div class="content">
          <div class="head">
            <div>
              <h1 class="section-title">Search</h1>
              <p class="muted">{{ query() ? 'Results for "' + query() + '"' : 'Use the header search to find movies and shows.' }}</p>
            </div>
            <mat-button-toggle-group [value]="mode()" (change)="mode.set($event.value)">
              <mat-button-toggle value="all">All</mat-button-toggle>
              <mat-button-toggle value="movie">Movies</mat-button-toggle>
              <mat-button-toggle value="tv">TV Shows</mat-button-toggle>
            </mat-button-toggle-group>
          </div>

          @if (loading()) {
            <app-loading-spinner />
          } @else if (error()) {
            <div class="state-panel">
              <p>Search failed. Please try again.</p>
            </div>
          } @else if (!query()) {
            <div class="state-panel">
              <p class="muted">Start typing in the search bar above.</p>
            </div>
          } @else {
            <div class="grid">
              @for (title of filteredResults(); track title.type + title.id) {
                <app-title-card [title]="title" />
              } @empty {
                <div class="state-panel">
                  <p class="muted">No results found for your search and filters.</p>
                </div>
              }
            </div>
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .layout {
      display: block;
    }

    .content {
      min-width: 0;
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
    }

    .head p {
      margin: 0;
    }

    @media (max-width: 860px) {
      .head {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class SearchComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdb = inject(TmdbService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly error = signal(false);
  readonly mode = signal<SearchMode>('all');
  readonly filters = signal<FilterState>({ genres: [], minRating: 0, yearRange: [1980, new Date().getFullYear()] });
  readonly results = signal<Title[]>([]);
  readonly genres = toSignal(this.tmdb.genres().pipe(catchError(() => of([]))), { initialValue: [] as Genre[] });
  readonly query = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => params.get('q')?.trim() ?? ''),
      debounceTime(150),
      distinctUntilChanged()
    ),
    { initialValue: '' }
  );
  readonly filteredResults = computed(() => {
    const filter = this.filters();
    const mode = this.mode();
    return this.results().filter((title) => {
      const year = title.releaseDate ? new Date(title.releaseDate).getFullYear() : 0;
      const matchesMode = mode === 'all' || title.type === mode;
      const matchesGenres = filter.genres.length === 0 || filter.genres.some((genre) => title.genreIds.includes(genre));
      return matchesMode && matchesGenres && title.rating >= filter.minRating && year >= filter.yearRange[0] && year <= filter.yearRange[1];
    });
  });

  constructor() {
    this.route.queryParamMap.pipe(
      map((params) => params.get('q')?.trim() ?? ''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((query) => {
        this.loading.set(Boolean(query));
        this.error.set(false);
        return this.tmdb.search(query).pipe(
          catchError(() => {
            this.error.set(true);
            return of([]);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((titles) => {
      this.results.set(titles);
      this.loading.set(false);
    });
  }
}
