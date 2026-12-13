import { useEffect, useMemo } from "react";
import { useWatchlist } from "../../context/WatchlistContext";
import { getApiBaseUrl } from "../../utils/api";
import { formatDateOnly, formatGameDate } from "../../utils/gameData";

const Watchlist = () => {
  const { games, error, removeGame, syncGames } = useWatchlist();

  const watchedYearsKey = useMemo(() => {
    const years = [
      ...new Set(
        games
          .map((game) => game.yearPublished.trim())
          .filter((year) => /^\d{4}$/.test(year)),
      ),
    ];
    years.sort();
    return years.join(",");
  }, [games]);

  useEffect(() => {
    if (!watchedYearsKey) return;

    const controller = new AbortController();
    const base = getApiBaseUrl();
    const years = watchedYearsKey.split(",");

    const refreshWatchedGames = async () => {
      const results = await Promise.allSettled(
        years.map(async (year) => {
          const response = await fetch(`${base}/games/${year}`, {
            signal: controller.signal,
          });
          if (!response.ok) return [];
          const data = await response.json();
          return Array.isArray(data.games) ? data.games : [];
        }),
      );

      if (controller.signal.aborted) return;

      const latestGames = results.flatMap((result) =>
        result.status === "fulfilled" ? result.value : [],
      );
      if (latestGames.length > 0) {
        syncGames(latestGames);
      }
    };

    refreshWatchedGames();

    return () => controller.abort();
  }, [syncGames, watchedYearsKey]);

  return (
    <main className="max-w-[1200px] mx-auto px-3 sm:px-4">
      <h2 className="text-2xl mb-4">Watched Games</h2>
      {error ? (
        <p
          role="alert"
          className="mb-4 text-amber-900 bg-amber-50 border border-amber-200 rounded p-3"
        >
          {error}
        </p>
      ) : null}
      {games.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">
          You have no watched games yet. Add games from a New Games page.
        </p>
      ) : (
        <div className="space-y-4">
          {games.map((game) => (
            <article
              key={game.id}
              className="flex flex-col sm:flex-row shadow-sm border border-slate-200 bg-white rounded-xl overflow-hidden"
            >
              <img
                src={game.thumbnail}
                alt={game.name}
                className="w-full sm:w-48 aspect-[4/3] sm:aspect-auto object-cover object-top bg-slate-100"
                loading="lazy"
              />
              <div className="flex flex-col gap-2 p-4">
                <h3 className="text-xl font-bold">
                  {game.name} ({game.yearPublished})
                </h3>
                <p className="text-sm text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-slate-700">First indexed:</strong>{" "}
                    {formatDateOnly(game.firstIndexedAt)}
                  </span>
                  <span>
                    <strong className="text-slate-700">Last updated:</strong>{" "}
                    {formatGameDate(game.updatedAt)}
                  </span>
                </p>
                <p>
                  Players: {game.minPlayers} - {game.maxPlayers}
                </p>
                <p>Playing time: {game.playingTime} minutes</p>
                <div className="flex flex-wrap gap-2 mt-auto pt-2">
                  <a
                    className="p-2 border border-slate-300 rounded hover:bg-slate-100"
                    href={`https://boardgamegeek.com/boardgame/${game.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on BGG
                  </a>
                  <button
                    type="button"
                    onClick={() => removeGame(game.id)}
                    className="p-2 border border-rose-300 text-rose-800 rounded hover:bg-rose-50"
                  >
                    Stop watching
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default Watchlist;
