import assert from "node:assert/strict";
import test from "node:test";
import {
  getFirstIndexedAt,
  isWatchlistGame,
  mergeWatchlistGames,
  parseWatchlistGame,
  toWatchlistGame,
} from "./gameData.ts";

const baseGame = {
  id: "123",
  name: "Test Game",
  yearPublished: "2026",
  thumbnail: "https://cf.geekdo-images.com/example/pic123.jpg",
  minPlayers: "2",
  maxPlayers: "4",
  playingTime: "60",
};

test("getFirstIndexedAt prefers firstIndexedAt and falls back to dateAdded", () => {
  assert.equal(
    getFirstIndexedAt({
      firstIndexedAt: "2026-01-01T00:00:00Z",
      dateAdded: "2026-01-02T00:00:00Z",
    }),
    "2026-01-01T00:00:00Z",
  );
  assert.equal(
    getFirstIndexedAt({ dateAdded: "2026-01-02T00:00:00Z" }),
    "2026-01-02T00:00:00Z",
  );
  assert.equal(getFirstIndexedAt({}), null);
});

test("isWatchlistGame accepts both legacy entries and entries with timestamps", () => {
  assert.equal(isWatchlistGame(baseGame), true);
  assert.equal(
    isWatchlistGame({
      ...baseGame,
      firstIndexedAt: "2026-01-01T00:00:00Z",
      updatedAt: null,
    }),
    true,
  );
  assert.equal(
    isWatchlistGame({
      ...baseGame,
      name: 12345,
    }),
    false,
  );
  assert.equal(
    parseWatchlistGame({
      ...baseGame,
      updatedAt: 12345,
    })?.updatedAt,
    null,
  );
});

test("toWatchlistGame drops extra discovery fields and normalizes timestamps", () => {
  const projected = toWatchlistGame({
    ...baseGame,
    dateAdded: "2026-01-02T00:00:00Z",
    updatedAt: "2026-02-01T12:00:00Z",
    description: "Long description",
  } as typeof baseGame & {
    dateAdded: string;
    updatedAt: string;
    description: string;
  });

  assert.deepEqual(projected, {
    ...baseGame,
    firstIndexedAt: "2026-01-02T00:00:00Z",
    updatedAt: "2026-02-01T12:00:00Z",
  });
});

test("mergeWatchlistGames updates data when scraped game changes and preserves order", () => {
  const secondGame = {
    ...baseGame,
    id: "456",
    name: "Second Game",
    firstIndexedAt: "2026-01-05T00:00:00Z",
    updatedAt: "2026-01-05T00:00:00Z",
  };

  const merged = mergeWatchlistGames([baseGame, secondGame], [
    {
      ...baseGame,
      name: "Test Game Revised",
      maxPlayers: "5",
      firstIndexedAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-03-01T10:00:00Z",
    },
    secondGame,
  ]);

  assert.equal(merged.changed, true);
  assert.deepEqual(merged.games, [
    {
      ...baseGame,
      name: "Test Game Revised",
      maxPlayers: "5",
      firstIndexedAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-03-01T10:00:00Z",
    },
    secondGame,
  ]);

  const unchanged = mergeWatchlistGames(merged.games, merged.games);
  assert.equal(unchanged.changed, false);
});

test("parseWatchlistGame and mergeWatchlistGames normalize numeric IDs from scraped API records", () => {
  const numericSaved = {
    ...baseGame,
    id: 432156,
    yearPublished: 2027,
    minPlayers: 2,
    maxPlayers: 4,
    playingTime: 60,
    dateAdded: "2026-04-01T00:00:00Z",
    bggDiscoveredAt: "2026-03-30T00:00:00Z",
  };

  const parsed = parseWatchlistGame(numericSaved);
  assert.deepEqual(parsed, {
    ...baseGame,
    id: "432156",
    yearPublished: "2027",
    minPlayers: "2",
    maxPlayers: "4",
    playingTime: "60",
    firstIndexedAt: "2026-04-01T00:00:00Z",
    updatedAt: null,
  });

  const merged = mergeWatchlistGames([parsed!], [
    {
      ...baseGame,
      id: 432156 as unknown as string,
      name: "Updated Numeric Game",
      yearPublished: "2027",
      firstIndexedAt: "2026-04-01T00:00:00Z",
      updatedAt: "2026-05-01T00:00:00Z",
    },
  ]);

  assert.equal(merged.changed, true);
  assert.equal(merged.games[0].id, "432156");
  assert.equal(merged.games[0].name, "Updated Numeric Game");
});
