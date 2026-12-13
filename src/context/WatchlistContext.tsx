import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";
import { WatchlistGame } from "../types/types";

const STORAGE_KEY = "bgg-app:watched-games";

type WatchlistState = {
  games: WatchlistGame[];
  error: string | null;
};

type WatchlistContextValue = WatchlistState & {
  addGame: (game: WatchlistGame) => void;
  removeGame: (id: string) => void;
  isWatched: (id: string) => boolean;
};

const WatchlistContext = createContext<WatchlistContextValue | undefined>(
  undefined,
);

function isWatchlistGame(value: unknown): value is WatchlistGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Record<string, unknown>;
  return (
    typeof game.id === "string" &&
    typeof game.name === "string" &&
    typeof game.yearPublished === "string" &&
    typeof game.thumbnail === "string" &&
    typeof game.minPlayers === "string" &&
    typeof game.maxPlayers === "string" &&
    typeof game.playingTime === "string"
  );
}

function loadWatchlist(): WatchlistState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) return { games: [], error: null };

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isWatchlistGame)) {
      throw new Error("Saved watchlist data is invalid.");
    }

    return { games: parsed, error: null };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return {
      games: [],
      error: `Could not load watched games: ${detail}`,
    };
  }
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlist, setWatchlist] = useState(loadWatchlist);

  const saveGames = useCallback((games: WatchlistGame[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
      setWatchlist({ games, error: null });
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error";
      setWatchlist((current) => ({
        ...current,
        error: `Could not save watched games: ${detail}`,
      }));
    }
  }, []);

  const addGame = useCallback(
    (game: WatchlistGame) => {
      if (watchlist.games.some((watchedGame) => watchedGame.id === game.id)) {
        return;
      }
      saveGames([...watchlist.games, game]);
    },
    [saveGames, watchlist.games],
  );

  const removeGame = useCallback(
    (id: string) => {
      if (!watchlist.games.some((game) => game.id === id)) return;
      saveGames(watchlist.games.filter((game) => game.id !== id));
    },
    [saveGames, watchlist.games],
  );

  const isWatched = useCallback(
    (id: string) => watchlist.games.some((game) => game.id === id),
    [watchlist.games],
  );

  return (
    <WatchlistContext.Provider
      value={{ ...watchlist, addGame, removeGame, isWatched }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within a WatchlistProvider");
  }
  return context;
}
