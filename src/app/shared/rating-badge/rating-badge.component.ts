import { Component, input } from '@angular/core';

@Component({
  selector: 'app-rating-badge',
  standalone: true,
  template: `<span class="badge" [style.--score]="score() * 10">{{ score().toFixed(1) }}</span>`,
  styles: [`
    .badge {
      --score: 0;
      display: inline-grid;
      width: 44px;
      height: 44px;
      place-items: center;
      border-radius: 50%;
      background:
        radial-gradient(circle at center, #151a1f 58%, transparent 60%),
        conic-gradient(#68d391 calc(var(--score) * 1%), rgba(255, 255, 255, 0.16) 0);
      color: #f8fffb;
      font-size: 0.8rem;
      font-weight: 700;
    }
  `]
})
export class RatingBadgeComponent {
  readonly score = input.required<number>();
}
