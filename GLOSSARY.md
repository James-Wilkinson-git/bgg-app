# BGG App

This context supports discovering BoardGameGeek games by publication year and tracking selected games on a watchlist.

## Language

**Annual games list**:
Games whose publication year matches the year selected in the app. Its **New since last run** subset contains only games **First indexed** after the previous successful **Game-discovery scrape** completed.

**First indexed**:
The timestamp when a **Game-discovery scrape** first discovered and recorded a game.
_Avoid_: BGG discovered, date added

**Game-discovery scrape**:
A scheduled or manual pass that fetches BoardGameGeek game data for a publication year and updates the app's index.
_Avoid_: Sync, crawl

**Last updated**:
The timestamp when a **Game-discovery scrape** most recently recorded a change to a game's data (unchanged re-scrapes do not advance it).
_Avoid_: Last checked, last scraped

**New since last run**:
A subset of an **Annual games list** containing games **First indexed** after the previous successful **Game-discovery scrape** completed.

**Watchlist**:
The user's personal list of **Watched games**.
_Avoid_: Watched list, saved games, bookmarks

**Watched game**:
A game from an **Annual games list** that the user has saved to their **Watchlist**, keeping the same identity even when its details change in later **Game-discovery scrapes**.
