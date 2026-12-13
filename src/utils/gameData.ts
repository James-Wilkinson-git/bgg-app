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

function toScalarString(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function toOptionalTimestamp(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "string") return value;
  return undefined;
}

/**
 * Validates and normalizes a persisted Watchlist entry (e.g. legacy records
 * saved with a numeric `id` from the backend API).
 */
export function parseWatchlistGame(value: unknown): WatchlistGame | null {
  if (!value || typeof value !== "object") return null;
  const game = value as Record<string, unknown>;

  const id = toScalarString(game.id);
  const yearPublished = toScalarString(game.yearPublished);
  const minPlayers = toScalarString(game.minPlayers);
  const maxPlayers = toScalarString(game.maxPlayers);
  const playingTime = toScalarString(game.playingTime);

  if (
    !id ||
    typeof game.name !== "string" ||
    yearPublished === null ||
    typeof game.thumbnail !== "string" ||
    minPlayers === null ||
    maxPlayers === null ||
    playingTime === null
  ) {
    return null;
  }

  return {
    id,
    name: game.name,
    yearPublished,
    thumbnail: game.thumbnail,
    minPlayers,
    maxPlayers,
    playingTime,
    firstIndexedAt:
      toOptionalTimestamp(game.firstIndexedAt) ??
      toOptionalTimestamp(game.dateAdded) ??
      null,
    updatedAt: toOptionalTimestamp(game.updatedAt) ?? null,
  };
}

export function isWatchlistGame(value: unknown): value is WatchlistGame {
  return parseWatchlistGame(value) !== null;
}

/** Projects a game payload down to the fields persisted on the Watchlist. */
export function toWatchlistGame(
  game: WatchlistGame & Pick<ScrapedGameTimestampFields, "dateAdded">,
): WatchlistGame {
  return {
    id: String(game.id),
    name: game.name,
    yearPublished: String(game.yearPublished),
    thumbnail: game.thumbnail,
    minPlayers: String(game.minPlayers),
    maxPlayers: String(game.maxPlayers),
    playingTime: String(game.playingTime),
    firstIndexedAt: getFirstIndexedAt(game),
    updatedAt: game.updatedAt ?? null,
  };
}

function watchlistGamesEqual(a: WatchlistGame, b: WatchlistGame): boolean {
  return (
    String(a.id) === String(b.id) &&
    a.name === b.name &&
    String(a.yearPublished) === String(b.yearPublished) &&
    a.thumbnail === b.thumbnail &&
    String(a.minPlayers) === String(b.minPlayers) &&
    String(a.maxPlayers) === String(b.maxPlayers) &&
    String(a.playingTime) === String(b.playingTime) &&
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
    latestById.set(String(game.id), toWatchlistGame(game));
  }

  let changed = false;
  const next = current.map((existing) => {
    const updated = latestById.get(String(existing.id));
    if (!updated || watchlistGamesEqual(existing, updated)) {
      return existing;
    }
    changed = true;
    return updated;
  });

  return { games: changed ? next : [...current], changed };
}
