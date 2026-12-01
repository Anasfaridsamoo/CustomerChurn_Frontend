
import { NavLink, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { logout } from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
    }`;

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // The local session is cleared by the logout helper.
    }

    navigate("/", { replace: true });
  };

  return (
    <nav className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <NavLink
          to="/dashboard"
          className="text-xl font-bold tracking-tight text-blue-600"
        >
          customerChurn
        </NavLink>

        <div className="flex flex-wrap items-center gap-2">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>

          <NavLink to="/customers" className={linkClass}>
            Customers
          </NavLink>

          <NavLink to="/predictions" className={linkClass}>
            Predictions
          </NavLink>

          <ThemeToggle />

          <button
            onClick={handleLogout}
            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
