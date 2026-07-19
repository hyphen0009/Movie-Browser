import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';

import { FilterState, Genre } from '../../core/models/title.model';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatSliderModule],
  template: `
    <aside class="filters">
      <div class="heading" (click)="toggleOpen()" style="cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <mat-icon>{{ isOpen() ? 'expand_less' : 'expand_more' }}</mat-icon>
          <h2>Filters</h2>
        </div>
        <button mat-button type="button" (click)="clear(); $event.stopPropagation()">
          <mat-icon>restart_alt</mat-icon>
          Clear
        </button>
      </div>

      @if (isOpen()) {

      <section>
        <h3>Genres</h3>
        <div class="genre-list">
          @for (genre of genres(); track genre.id) {
            <mat-checkbox [checked]="selectedGenres().includes(genre.id)" (change)="toggleGenre(genre.id)">
              {{ genre.name }}
            </mat-checkbox>
          } @empty {
            <p class="muted">Genres load after the TMDB key is configured.</p>
          }
        </div>
      </section>

      <section>
        <h3>Release year: {{ yearRange()[0] }} - {{ yearRange()[1] }}</h3>
        <mat-slider min="1900" max="2030" step="1" discrete>
          <input matSliderStartThumb [ngModel]="yearRange()[0]" (ngModelChange)="setYear(0, $event)">
          <input matSliderEndThumb [ngModel]="yearRange()[1]" (ngModelChange)="setYear(1, $event)">
        </mat-slider>
      </section>

      <section>
        <h3>Minimum rating: {{ minRating() }}</h3>
        <mat-slider min="0" max="10" step="0.5" discrete>
          <input matSliderThumb [ngModel]="minRating()" (ngModelChange)="setRating($event)">
        </mat-slider>
      </section>
      }
    </aside>
  `,
  styles: [`
    .filters {
      position: sticky;
      top: 92px;
      display: grid;
      gap: 22px;
      align-self: start;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      padding: 18px;
    }

    .heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    h2,
    h3 {
      margin: 0;
    }

    h2 {
      font-size: 1.2rem;
    }

    h3 {
      margin-bottom: 10px;
      font-size: 0.9rem;
      color: #dce6e9;
      text-transform: uppercase;
    }

    .genre-list {
      display: grid;
      max-height: 280px;
      overflow: auto;
      gap: 2px;
    }

    .years {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    label {
      display: grid;
      gap: 6px;
      color: #aab7bd;
      font-size: 0.82rem;
    }

    input[type='number'] {
      width: 100%;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 6px;
      background: rgba(0, 0, 0, 0.22);
      color: #fff;
      padding: 10px;
    }

    mat-slider {
      width: 100%;
    }

    @media (max-width: 860px) {
      .filters {
        position: static;
      }
    }
  `]
})
export class FilterPanelComponent {
  readonly genres = input<Genre[]>([]);
  readonly filtersChanged = output<FilterState>();

  readonly selectedGenres = signal<number[]>([]);
  readonly yearRange = signal<[number, number]>([1980, new Date().getFullYear()]);
  readonly minRating = signal(0);
  readonly isOpen = signal(false);
  
  readonly state = computed<FilterState>(() => ({
    genres: this.selectedGenres(),
    minRating: this.minRating(),
    yearRange: this.yearRange()
  }));

  toggleOpen(): void {
    this.isOpen.update((v) => !v);
  }

  toggleGenre(id: number): void {
    const current = this.selectedGenres();
    this.selectedGenres.set(current.includes(id) ? current.filter((genreId) => genreId !== id) : [...current, id]);
    this.emit();
  }

  setYear(index: 0 | 1, value: number): void {
    const years = [...this.yearRange()] as [number, number];
    years[index] = Number(value);
    this.yearRange.set(years[0] <= years[1] ? years : [years[1], years[0]]);
    this.emit();
  }

  setRating(value: number): void {
    this.minRating.set(Number(value));
    this.emit();
  }

  clear(): void {
    this.selectedGenres.set([]);
    this.yearRange.set([1980, new Date().getFullYear()]);
    this.minRating.set(0);
    this.emit();
  }

  private emit(): void {
    this.filtersChanged.emit(this.state());
  }
}
