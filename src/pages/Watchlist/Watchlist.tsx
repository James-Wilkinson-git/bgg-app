import { useWatchlist } from "../../context/WatchlistContext";

const Watchlist = () => {
  const { games, error, removeGame } = useWatchlist();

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
