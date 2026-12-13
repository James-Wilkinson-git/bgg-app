import type { WatchlistGame } from "../types/types.ts";

export type ScrapedGameTimestampFields = {
  firstIndexedAt?: string | null;
  dateAdded?: string | null;
  updatedAt?: string | null;
};

export function getFirstIndexedAt(
  game: Pick<ScrapedGameTimestampFields, "firstIndexedAt" | "dateAdded">,
): string | null {
  return game.firstIndexedAt ?? game.dateAdded ?? null;
}

export function formatGameDate(value: unknown): string {
  if (value == null || value === "") return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatDateOnly(value: unknown): string {
  if (value == null || value === "") return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { dateStyle: "medium" });
}

function isOptionalNullableString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "string";
}

export function isWatchlistGame(value: unknown): value is WatchlistGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Record<string, unknown>;
  return (
    typeof game.id === "string" &&
    typeof game.name === "string" &&
    typeof game.yearPublished === "string" &&
    typeof game.thumbnail === "string" &&
    typeof game.minPlayers === "string" &&
    typeof game.maxPlayers === "string" &&
    typeof game.playingTime === "string" &&
    isOptionalNullableString(game.firstIndexedAt) &&
    isOptionalNullableString(game.updatedAt)
  );
}

/** Projects a game payload down to the fields persisted on the Watchlist. */
export function toWatchlistGame(
  game: WatchlistGame & Pick<ScrapedGameTimestampFields, "dateAdded">,
): WatchlistGame {
  return {
    id: game.id,
    name: game.name,
    yearPublished: game.yearPublished,
    thumbnail: game.thumbnail,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    playingTime: game.playingTime,
    firstIndexedAt: getFirstIndexedAt(game),
    updatedAt: game.updatedAt ?? null,
  };
}

function watchlistGamesEqual(a: WatchlistGame, b: WatchlistGame): boolean {
  return (
    a.id === b.id &&
    a.name === b.name &&
    a.yearPublished === b.yearPublished &&
    a.thumbnail === b.thumbnail &&
    a.minPlayers === b.minPlayers &&
    a.maxPlayers === b.maxPlayers &&
    a.playingTime === b.playingTime &&
    (a.firstIndexedAt ?? null) === (b.firstIndexedAt ?? null) &&
    (a.updatedAt ?? null) === (b.updatedAt ?? null)
  );
}

/**
 * Updates cached Watchlist entries when newer scrape data arrives for the same
 * game ID, preserving Watchlist membership and ordering.
 */
export function mergeWatchlistGames(
  current: readonly WatchlistGame[],
  latestGames: ReadonlyArray<
    WatchlistGame & Pick<ScrapedGameTimestampFields, "dateAdded">
  >,
): { games: WatchlistGame[]; changed: boolean } {
  if (current.length === 0 || latestGames.length === 0) {
    return { games: [...current], changed: false };
  }

  const latestById = new Map<string, WatchlistGame>();
  for (const game of latestGames) {
    latestById.set(game.id, toWatchlistGame(game));
  }

  let changed = false;
  const next = current.map((existing) => {
    const updated = latestById.get(existing.id);
    if (!updated || watchlistGamesEqual(existing, updated)) {
      return existing;
    }
    changed = true;
    return updated;
  });

  return { games: changed ? next : [...current], changed };
}
