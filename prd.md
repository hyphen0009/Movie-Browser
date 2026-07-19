Product Requirements Document: MovieBrowser

Version: 1.0
Author: Mohammad Zaid (Hyphen)
Date: July 2026
Type: Personal/Portfolio Project


1. Overview

1.1 Purpose

MovieBrowser is a single-page Angular application that lets users search, browse, and filter movies and TV shows using The Movie Database (TMDB) API. Users can maintain a personal watchlist and view ratings/details for each title.

1.2 Goal

Build a polished, portfolio-ready Angular project that demonstrates:


REST API integration (HTTP client, async data handling)
Component architecture and reusable UI components
Client-side state management (watchlist, filters)
Routing and navigation
Form handling (search, filters)
Responsive, professional UI design


1.3 Target Audience


Primary: Recruiters/interviewers reviewing the portfolio project
Secondary: End users who want a lightweight movie discovery tool



2. Scope

2.1 In Scope


Search movies and TV shows by title
Browse trending/popular titles on load
Filter by genre, release year, and rating
View detailed info page per title (synopsis, cast, rating, release date, poster)
Add/remove titles from a personal watchlist (persisted via localStorage)
Responsive design (mobile, tablet, desktop)


2.2 Out of Scope (v1)


User authentication/login
Backend/database (all data from TMDB API + localStorage)
Payment or subscription features
Reviews/comments system
Social sharing



3. Tech Stack

LayerTechnologyFrameworkAngular (latest stable, standalone components)StylingAngular Material + custom SCSSHTTPAngular HttpClientStateAngular Signals or RxJS BehaviorSubject (watchlist state)PersistenceBrowser localStorageAPITMDB (The Movie Database) free APICharts (optional)ngx-charts, for a "ratings distribution" widget if time permitsHostingNetlify / Vercel / GitHub Pages


4. Functional Requirements

4.1 Home / Discover Page


On load, fetch and display "Trending This Week" and "Popular" titles in horizontally scrollable rows
Each title shown as a card: poster, title, release year, rating badge
Clicking a card navigates to the Detail Page


4.2 Search


Search bar in header, always accessible
Debounced input (300–500ms) to avoid excessive API calls
Search results shown in a grid, same card component as Discover page
Toggle between "Movies" / "TV Shows" / "All" in search results
Empty state message when no results found


4.3 Filters


Filter panel (sidebar on desktop, collapsible drawer on mobile) with:

Genre (multi-select checkboxes, from TMDB genre list endpoint)
Release year (range slider or dropdown)
Minimum rating (slider, 0–10)



Filters apply to the currently active view (Discover or Search results)
"Clear filters" button


4.4 Detail Page


Route: /title/:type/:id (type = movie or tv)
Displays:

Backdrop image + poster
Title, tagline, release date, runtime/seasons, genres
Synopsis
Rating (TMDB score, styled as a radial/badge indicator)
Cast list (top 6–8, with photos)
"Add to Watchlist" / "Remove from Watchlist" button
Similar titles carousel at the bottom





4.5 Watchlist


Route: /watchlist
Displays all saved titles as cards
Remove button on each card
Persisted in localStorage (survives refresh)
Empty state with a CTA to go browse


4.6 Navigation


Header: Logo/Home, Search bar, Watchlist link (with count badge), Movies/TV toggle
Responsive: hamburger menu on mobile



5. Non-Functional Requirements


Performance: Lazy-load routes/feature modules; lazy-load images (native loading="lazy" or Intersection Observer)
Responsiveness: Mobile-first, breakpoints at 480px / 768px / 1024px
Accessibility: Semantic HTML, alt text for images, keyboard-navigable filters
Error Handling: Graceful fallback UI for failed API calls (e.g., "Couldn't load titles, try again")
API Key Security: Store TMDB API key in environment files (environment.ts), excluded from version control via .gitignore



6. Data Model (Client-Side)

typescriptinterface Title {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  posterPath: string;
  backdropPath: string;
  releaseDate: string;
  rating: number;
  genreIds: number[];
  overview: string;
}

interface WatchlistItem {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  posterPath: string;
  addedOn: string; // ISO date
}

interface FilterState {
  genres: number[];
  minRating: number;
  yearRange: [number, number];
}


7. Component Architecture

src/app/
├── core/
│   ├── services/
│   │   ├── tmdb.service.ts        // API calls
│   │   └── watchlist.service.ts   // localStorage + state
│   └── models/
│       └── title.model.ts
├── shared/
│   ├── title-card/
│   ├── rating-badge/
│   └── loading-spinner/
├── features/
│   ├── discover/
│   │   └── discover.component.ts
│   ├── search/
│   │   └── search.component.ts
│   ├── detail/
│   │   └── detail.component.ts
│   ├── watchlist/
│   │   └── watchlist.component.ts
│   └── filters/
│       └── filter-panel.component.ts
├── app.routes.ts
└── app.component.ts


8. API Endpoints Used (TMDB)

PurposeEndpointTrending/trending/all/weekPopular movies/movie/popularPopular TV/tv/popularSearch/search/multi?query=Movie details/movie/{id}TV details/tv/{id}Genres list/genre/movie/list, /genre/tv/listCredits (cast)/movie/{id}/credits, /tv/{id}/creditsSimilar titles/movie/{id}/similar, /tv/{id}/similar

Note: TMDB free API requires signup for an API key at themoviedb.org — no cost, but rate-limited.


9. Milestones / Build Plan

PhaseDeliverableEst. Time1Project setup, routing skeleton, TMDB service, environment config1 day2Discover page + title card component + API integration1–2 days3Search functionality with debounce1 day4Detail page (info, cast, similar titles)1–2 days5Filters (genre, year, rating)1–2 days6Watchlist (add/remove, localStorage, page)1 day7Responsive polish + loading/error states1–2 days8Deploy + README + demo GIF for resume/GitHub1 day

Estimated total: 8–12 days (part-time pace)


10. Success Criteria (for portfolio purposes)


Deployed live link that works on mobile and desktop
Clean GitHub repo with a proper README (setup instructions, screenshots, tech stack)
No console errors, no broken states
At least one "nice touch" that goes beyond the basics (e.g., skeleton loaders, smooth transitions, dark mode toggle) — this is often what makes a project memorable to a recruiter skimming a resume



11. Resume Bullet (draft, once built)


Built MovieBrowser, a responsive Angular SPA integrating the TMDB REST API for movie/TV discovery, featuring debounced search, multi-criteria filtering, and a localStorage-backed watchlist — deployed live on Vercel.