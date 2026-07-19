import { Injectable, computed, signal } from '@angular/core';

import { Title, WatchlistItem } from '../models/title.model';

const STORAGE_KEY = 'moviebrowser-watchlist';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly itemsSignal = signal<WatchlistItem[]>(this.read());

  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);

  isSaved(type: string, id: number): boolean {
    return this.itemsSignal().some((item) => item.type === type && item.id === id);
  }

  toggle(title: Title): void {
    if (this.isSaved(title.type, title.id)) {
      this.remove(title.type, title.id);
      return;
    }

    this.update([
      ...this.itemsSignal(),
      {
        id: title.id,
        type: title.type,
        title: title.title,
        posterPath: title.posterPath,
        addedOn: new Date().toISOString()
      }
    ]);
  }

  remove(type: string, id: number): void {
    this.update(this.itemsSignal().filter((item) => item.type !== type || item.id !== id));
  }

  private update(items: WatchlistItem[]): void {
    this.itemsSignal.set(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  private read(): WatchlistItem[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as WatchlistItem[];
    } catch {
      return [];
    }
  }
}
