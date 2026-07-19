import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/discover/discover.component').then((m) => m.DiscoverComponent)
  },
  {
    path: 'search',
    loadComponent: () => import('./features/search/search.component').then((m) => m.SearchComponent)
  },
  {
    path: 'title/:type/:id',
    loadComponent: () => import('./features/detail/detail.component').then((m) => m.DetailComponent)
  },
  {
    path: 'watchlist',
    loadComponent: () => import('./features/watchlist/watchlist.component').then((m) => m.WatchlistComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
