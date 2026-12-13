# James BGG Companion Tool

This app is a discovery and watchlist interface for BoardGameGeek games populated by a backend indexing pipeline.

It is a React + TypeScript project built around making BoardGameGeek data more usable, searchable, and easier to browse.

## What the app does

### Browsing newly added games

The discovery view shows games for 2026 or 2027 that have been added through the backend indexing pipeline.

This is driven by the data returned from the backend endpoint:

- /api/games/2026
- /api/games/2027

Those games are populated through scripts in the backend project, especially the scraper/indexing flow in the backend repository. The frontend then displays them with:

- filtering by category, mechanics, designers, publishers, artists, player counts, and age/play time
- a date filter showing when games were first indexed
- a toggle for “new since last run” so the user can view only games added in the latest scrape
- pagination for navigating large result sets

## Project structure

The app is organized around a route-based UI:

- / for 2027 newly indexed games
- /new-games for 2026 newly indexed games
- /watchlist for locally saved watched games
- a shared app shell and route layer through React Router

Key folders:

- src/components/NewGames/NewGames.tsx for the backend-fed discovery experience
- src/context/WatchlistContext.tsx for the local watchlist
- src/pages/Home/Home.tsx and src/pages/Watchlist/Watchlist.tsx for page composition

## Tech stack

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- fetch-based API calls

## Backend relationship

This app is intentionally built on top of a companion backend service:

- GitHub: https://github.com/James-Wilkinson-git/bgg-app-backend

The frontend calls backend routes such as:

- /api/games/2026
- /api/games/2027

The backend is responsible for:

- getting data from BoardGameGeek
- processing and normalizing it
- storing it in MongoDB
- exposing clean endpoints for the front end

This is a two-layer architecture: the UI layer for browsing and the backend layer for data acquisition and indexing.

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Run locally

```bash
npm install
npm run dev
```

The frontend expects a backend API to be available for the new-games endpoint.

## What this project demonstrates

This project shows that I can:

- build a React + TypeScript front-end application with a route-based structure
- design filter-driven browsing experiences around a real dataset
- manage shared state with React context
- connect the UI to a backend-powered data pipeline
- persist user preferences locally

## Summary

The app combines a yearly new-games discovery view with a local watchlist.
