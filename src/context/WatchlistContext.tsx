import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { WatchlistGame } from "../types/types";
import {
  isWatchlistGame,
  mergeWatchlistGames,
  ScrapedGameTimestampFields,
  toWatchlistGame,
} from "../utils/gameData";

const STORAGE_KEY = "bgg-app:watched-games";

type ScrapedWatchlistInput = WatchlistGame &
  Pick<ScrapedGameTimestampFields, "dateAdded">;

type WatchlistState = {
  games: WatchlistGame[];
  error: string | null;
};

type WatchlistContextValue = WatchlistState & {
  addGame: (game: ScrapedWatchlistInput) => void;
  removeGame: (id: string) => void;
  syncGames: (latestGames: ReadonlyArray<ScrapedWatchlistInput>) => void;
  isWatched: (id: string) => boolean;
};

const WatchlistContext = createContext<WatchlistContextValue | undefined>(
  undefined,
);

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
  const gamesRef = useRef(watchlist.games);
  gamesRef.current = watchlist.games;

  const saveGames = useCallback((games: WatchlistGame[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
      gamesRef.current = games;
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
    (game: ScrapedWatchlistInput) => {
      if (gamesRef.current.some((watchedGame) => watchedGame.id === game.id)) {
        return;
      }
      saveGames([...gamesRef.current, toWatchlistGame(game)]);
    },
    [saveGames],
  );

  const removeGame = useCallback(
    (id: string) => {
      if (!gamesRef.current.some((game) => game.id === id)) return;
      saveGames(gamesRef.current.filter((game) => game.id !== id));
    },
    [saveGames],
  );

  const syncGames = useCallback(
    (latestGames: ReadonlyArray<ScrapedWatchlistInput>) => {
      const { games, changed } = mergeWatchlistGames(
        gamesRef.current,
        latestGames,
      );
      if (changed) {
        saveGames(games);
      }
    },
    [saveGames],
  );

  const isWatched = useCallback(
    (id: string) => watchlist.games.some((game) => game.id === id),
    [watchlist.games],
  );

  return (
    <WatchlistContext.Provider
      value={{ ...watchlist, addGame, removeGame, syncGames, isWatched }}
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
