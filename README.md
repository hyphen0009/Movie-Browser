# 🎬 MovieBrowser

A responsive single-page application for discovering, searching, and bookmarking movies and TV shows. Built with **Angular 21** and powered by **The Movie Database (TMDB) API**.

> Made by **Zaid** & **Kashish**

---

## 📌 About the Project

MovieBrowser started as a portfolio project to build a real-world Angular application from scratch. The idea was simple — create a clean, fast movie discovery tool that feels like a mini IMDB. We wanted to demonstrate solid Angular fundamentals: component architecture, reactive data flow, API integration, routing, and responsive design — all in one cohesive app.

---

## ✨ Features

- **Discover Page** — Browse "Latest Movies", "Trending This Week", "Popular Movies", and "Popular TV" in horizontally scrollable carousels
- **Search** — Debounced search bar (350ms) in the header that searches movies, TV shows, and people via TMDB's multi-search endpoint
- **Detail Page** — Full title view with backdrop hero image, poster, synopsis, genres, rating badge, runtime/seasons, top cast (with photos), and a "Similar Titles" carousel
- **Watchlist** — Add/remove any title to a personal watchlist, persisted in `localStorage` so it survives page refreshes
- **Filters** — Filter the discover page by genre (multi-select), release year range, and minimum rating using TMDB's discover endpoint
- **Responsive Design** — Mobile-first layout that works across phones, tablets, and desktops
- **Error Handling** — Graceful fallback UI with retry buttons when API calls fail
- **Lazy-Loaded Routes** — Each feature page is loaded on demand for faster initial load

---

## 🛠️ Tech Stack

| Layer           | Technology                                      |
| --------------- | ----------------------------------------------- |
| Framework       | Angular 21 (standalone components)              |
| Language        | TypeScript 5.9                                  |
| UI Library      | Angular Material 21                             |
| Styling         | CSS + Angular Material dark theme              |
| HTTP            | Angular `HttpClient`                            |
| State           | Angular Signals + RxJS                          |
| Persistence     | Browser `localStorage` (watchlist)              |
| API             | [TMDB (The Movie Database)](https://www.themoviedb.org/documentation/api) |
| Icons           | Material Icons (Google Fonts CDN)                |
| Build Tool      | Angular CLI / Webpack                           |

---

## 📁 Project Structure

```
src/app/
├── core/
│   ├── models/
│   │   └── title.model.ts          # TypeScript interfaces (Title, WatchlistItem, FilterState, Genre, CastMember, TitleDetail)
│   └── services/
│       ├── tmdb.service.ts          # All TMDB API calls (trending, popular, search, details, discover with filters, genres)
│       └── watchlist.service.ts     # Watchlist state management with Angular Signals + localStorage
├── shared/
│   ├── title-card/                  # Reusable movie/TV card component (poster, title, year, rating)
│   ├── rating-badge/                # Circular/badge rating indicator
│   └── loading-spinner/             # Loading state spinner
├── features/
│   ├── discover/                    # Home page — carousels for latest, trending, popular titles
│   ├── search/                      # Search results page
│   ├── detail/                      # Full title detail page (hero, cast, similar titles)
│   ├── watchlist/                   # Saved titles page
│   └── filters/                     # Filter panel component (genre, year, rating)
├── app.component.ts                 # Root shell — sticky header, search bar, navigation, footer
└── app.routes.ts                    # Route definitions with lazy-loaded components
```

---

## 🏗️ How We Built It

### Phase 1 — Project Setup

We scaffolded the project using the **Angular CLI** (`ng new`). We chose **standalone components** (no NgModules) to keep things modern and reduce boilerplate. We set up the routing skeleton with lazy-loaded routes for each feature page, and configured the TMDB API key in `src/environments/environment.ts`.

### Phase 2 — Core Services & Data Models

We defined TypeScript interfaces for all the data shapes we'd work with — `Title`, `TitleDetail`, `WatchlistItem`, `FilterState`, `Genre`, and `CastMember`. Then we built two core services:

- **`TmdbService`** — A centralized service that wraps all TMDB API calls using Angular's `HttpClient`. It handles:
  - Fetching trending, popular, and now-playing titles
  - Multi-search with query strings
  - Fetching full title details, credits (cast), and similar titles using `forkJoin` to parallelize requests
  - Filtered discover with genre, year range, and minimum rating params
  - Image URL construction with configurable sizes
  - Mapping raw TMDB API responses to our clean `Title` interface

- **`WatchlistService`** — Uses **Angular Signals** (`signal`, `computed`) to manage watchlist state reactively. Reads from and writes to `localStorage` so the watchlist persists across sessions.

### Phase 3 — Shared Components

We built three reusable components that are used across multiple pages:

- **`TitleCardComponent`** — Displays a movie/TV poster card with the title, release year, and rating. Clicking it navigates to the detail page.
- **`RatingBadgeComponent`** — A styled rating indicator that visually represents the TMDB score.
- **`LoadingSpinnerComponent`** — A simple spinner shown while API data is loading.

### Phase 4 — Feature Pages

- **Discover Page** — On load, we fire four parallel API calls using RxJS `forkJoin` (latest movies, trending, popular movies, popular TV) and render them in horizontal scroll rails. When filters are active, it switches to a grid view using the TMDB discover endpoint.

- **Search Page** — The search bar lives in the app shell header. We used a `FormControl` with RxJS `debounceTime(350)` and `distinctUntilChanged()` to avoid hammering the API on every keystroke. The query is passed as a route query parameter.

- **Detail Page** — Uses `ActivatedRoute.paramMap` piped through `switchMap` to reactively load title details whenever the route changes. We fetch the detail, credits, and similar titles in parallel with `forkJoin`. The hero section uses the TMDB backdrop image as a CSS background with a gradient overlay.

- **Watchlist Page** — Reads from `WatchlistService.items` signal and renders saved titles as cards. Each card has a remove button. If the watchlist is empty, it shows an empty state with a call-to-action to go browse.

- **Filter Panel** — A sidebar component with genre checkboxes (fetched from the TMDB genre list endpoint), a year range selector, and a minimum rating control. Emits filter changes to the parent discover component.

### Phase 5 — Styling & Responsiveness

We used **Angular Material** with a custom dark theme (yellow primary palette) configured in `styles.scss`. The app shell header is a sticky `mat-toolbar` with a search bar that uses a pill-shaped custom design. We wrote responsive breakpoints at 640px and 768px to handle mobile layouts — the search bar drops to its own row, and the detail page poster stacks above the summary.

### Phase 6 — Polish

- Added `loading="lazy"` on cast images for performance
- Preconnected to `image.tmdb.org` in `index.html` for faster image loads
- Added graceful error states with retry buttons
- Added a footer with team member credits and social links
- Used `scroll-snap-type` for smooth horizontal scrolling in carousels

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or later)
- **npm** (v9 or later)
- A **TMDB API key** — sign up for free at [themoviedb.org](https://www.themoviedb.org/settings/api)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/hyphen0009/Movie-Browser.git
   cd Movie-Browser
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Add your TMDB API key**

   Open `src/environments/environment.ts` and set your key:

   ```typescript
   export const environment = {
     production: false,
     tmdbApiKey: 'YOUR_TMDB_API_KEY_HERE'
   };
   ```

4. **Run the development server**

   ```bash
   npm start
   ```

   The app will be available at **http://localhost:4200**

### Build for Production

```bash
npm run build
```

The build output goes to the `dist/` directory, ready to deploy to Netlify, Vercel, or GitHub Pages.

---

## 📡 TMDB API Endpoints Used

| Purpose           | Endpoint                            |
| ----------------- | ----------------------------------- |
| Trending          | `/trending/all/week`                |
| Now Playing       | `/movie/now_playing`                |
| Popular Movies    | `/movie/popular`                    |
| Popular TV        | `/tv/popular`                       |
| Multi Search      | `/search/multi?query=`              |
| Movie Details     | `/movie/{id}`                       |
| TV Details        | `/tv/{id}`                          |
| Movie Credits     | `/movie/{id}/credits`               |
| TV Credits        | `/tv/{id}/credits`                  |
| Similar Movies    | `/movie/{id}/similar`               |
| Similar TV        | `/tv/{id}/similar`                  |
| Genre List        | `/genre/movie/list`, `/genre/tv/list` |
| Discover (filter) | `/discover/{type}`                  |

---

## 📄 License

This project is open source and available for personal and educational use.

---

## 🙏 Acknowledgements

- [TMDB](https://www.themoviedb.org/) for providing the free movie and TV data API
- [Angular](https://angular.dev/) for the framework
- [Angular Material](https://material.angular.io/) for the UI component library
- [Google Fonts / Material Icons](https://fonts.google.com/icons) for the icon set



## 👥 Credits

Made by:

| | |
|---|---|
| **Zaid** | [![GitHub](https://img.shields.io/badge/GitHub-hyphen0009-181717?style=flat&logo=github&logoColor=white)](https://github.com/hyphen0009) [![LinkedIn](https://img.shields.io/badge/LinkedIn-Zaid-0077B5?style=flat&logo=linkedin&logoColor=white)](#) |
| **Kashish** | [![GitHub](https://img.shields.io/badge/GitHub-kashish360-181717?style=flat&logo=github&logoColor=white)](https://github.com/kashish360) [![LinkedIn](https://img.shields.io/badge/LinkedIn-Kashish-0077B5?style=flat&logo=linkedin&logoColor=white)](#) |

---
⭐ If you found this project useful, consider giving it a star!
