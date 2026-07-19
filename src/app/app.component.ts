import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatToolbarModule } from '@angular/material/toolbar';

import { WatchlistService } from './core/services/watchlist.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    ReactiveFormsModule,
    MatBadgeModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatToolbarModule
  ],
  template: `
    <mat-toolbar class="shell-header">
      <a routerLink="/" class="brand" aria-label="MovieBrowser home">
        <mat-icon>movie_filter</mat-icon>
        <span>MovieBrowser</span>
      </a>

      <div class="search-wrapper">
        <label class="search">
          <mat-icon>search</mat-icon>
          <input [formControl]="searchControl" type="search" placeholder="Search movies, TV shows..." aria-label="Search movies and shows">
        </label>
      </div>

      <div class="nav-links">
        <a mat-button routerLink="/">Discover</a>
        <a mat-button routerLink="/watchlist" [matBadge]="watchlist.count()" matBadgeColor="accent" [matBadgeHidden]="watchlist.count() === 0">
          Watchlist
        </a>
      </div>
    </mat-toolbar>

    <router-outlet />

    <footer class="app-footer">
      <p>Made by Zaid &amp; Kashish</p>
      <div class="social-blocks">
        <div class="social-group">
          <span class="social-name">Zaid</span>
          <div class="social-icons">
            <a href="https://github.com/hyphen0009" target="_blank" rel="noopener noreferrer" aria-label="Zaid GitHub">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </a>
            <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Zaid LinkedIn">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
          </div>
        </div>
        <div class="social-divider"></div>
        <div class="social-group">
          <span class="social-name">Kashish</span>
          <div class="social-icons">
            <a href="https://github.com/kashish360" target="_blank" rel="noopener noreferrer" aria-label="Kashish GitHub">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </a>
            <a href="#" target="_blank" rel="noopener noreferrer" aria-label="Kashish LinkedIn">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .shell-header {
      position: sticky;
      z-index: 10;
      top: 0;
      display: grid;
      grid-template-columns: auto minmax(180px, 1fr) auto auto;
      gap: 14px;
      height: auto;
      min-height: 72px;
      padding: 12px clamp(12px, 4vw, 40px);
      border-bottom: none;
      background: #121212;
    }

    

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 1.15rem;
      font-weight: 900;
      color: #F5C518;
      letter-spacing: 0;
      white-space: nowrap;
    }

    .brand mat-icon {
      color: #F5C518;
    }

    .search-wrapper {
      display: flex;
      align-items: center;
      flex: 1;
      max-width: 500px;
      margin: 0 20px;
    }

    .search {
      display: flex;
      align-items: center;
      flex: 1;
      gap: 12px;
      min-height: 44px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 22px;
      background: rgba(255, 255, 255, 0.06);
      color: #ffffff;
      padding: 0 20px;
      transition: all 200ms ease;
    }

    .search:focus-within {
      background: rgba(255, 255, 255, 0.12);
      border-color: #F5C518;
      box-shadow: 0 0 0 3px rgba(245, 197, 24, 0.15);
    }

    .search mat-icon {
      color: #aab7bd;
      transition: color 200ms ease;
    }

    .search:focus-within mat-icon {
      color: #F5C518;
    }

    .search input {
      width: 100%;
      border: 0;
      outline: 0;
      background: transparent;
      color: #ffffff;
      font: inherit;
    }

    .search input::placeholder {
      color: #aab7bd;
    }

    .nav-links {
      display: flex;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .shell-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        padding: 12px 16px;
        gap: 16px;
      }
      .brand {
        font-size: 1.1rem;
      }
      .search-wrapper {
        width: 100%;
        margin: 0;
        order: 3;
        max-width: none;
      }
    }

    .app-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px 24px;
      margin-top: 60px;
      background: #121212;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      color: #8D8D90;
      gap: 16px;
    }

    .app-footer p {
      margin: 0;
      font-size: 0.95rem;
    }

    .social-blocks {
      display: flex;
      gap: 24px;
      align-items: center;
    }

    .social-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .social-name {
      color: #dce6e9;
      font-size: 0.9rem;
      font-weight: 500;
      margin-right: 2px;
    }

    .social-icons {
      display: flex;
      gap: 12px;
    }

    .social-divider {
      width: 1px;
      height: 20px;
      background: rgba(255, 255, 255, 0.2);
    }

    .app-footer a {
      color: #8D8D90;
      transition: color 200ms ease, transform 200ms ease;
      display: flex;
      align-items: center;
    }

    .app-footer a:hover {
      color: #F5C518;
      transform: scale(1.1);
    }
  `]
})



export class AppComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly watchlist = inject(WatchlistService);
  readonly searchControl = new FormControl('', { nonNullable: true });

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((query) => {
        this.router.navigate(['/search'], { queryParams: { q: query || null } });
      });
  }
}