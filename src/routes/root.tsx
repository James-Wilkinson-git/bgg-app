import { Outlet } from "react-router-dom";
import Nav from "../components/Nav/Nav";
import BggLogo from "../bgglogo.png";
import { WatchlistProvider } from "../context/WatchlistContext";

export default function Root() {
  return (
    <WatchlistProvider>
      <div className="bg-slate-100 h-full min-h-screen">
        <div className="bg-slate-200 w-full p-4 drop-shadow-xl">
          <Nav />
        </div>
        <div className="w-full bg-slate-100 p-4">
          <Outlet />
        </div>
        <div className="w-full bg-slate-100 px-4 pb-6">
          <img
            src={BggLogo}
            alt="BoardGameGeek"
            className="w-48 sm:w-64 mx-auto"
            loading="lazy"
          />
        </div>
      </div>
    </WatchlistProvider>
  );
}
