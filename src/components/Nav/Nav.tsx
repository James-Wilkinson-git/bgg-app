import { NavLink } from "react-router-dom";

const linkClassName = ({ isActive }: { isActive: boolean }) =>
  `flex items-center justify-center px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
    isActive
      ? "bg-slate-900 text-white"
      : "text-slate-700 hover:bg-slate-300"
  }`;

const Nav = () => {
  return (
    <nav
      aria-label="Primary navigation"
      className="flex flex-col md:flex-row md:items-center gap-3"
    >
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 md:mr-2">
        James BGG Stats
      </h1>
      <ul className="flex flex-wrap gap-1">
        <li>
          <NavLink to="/" end className={linkClassName}>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/new-games"
            className={linkClassName}
          >
            2026 New Games
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/watchlist"
            className={linkClassName}
          >
            Watched Games
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default Nav;
