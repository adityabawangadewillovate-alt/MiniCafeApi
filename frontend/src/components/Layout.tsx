import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Coffee,
  ClipboardList,
  LogIn,
  LogOut,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-amber-600 text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white">
                <Coffee className="h-5 w-5" />
              </span>
              <span>MiniCafe</span>
              <span className="hidden rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 sm:inline">
                Willovate Stack
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              <NavLink to="/" end className={navClass}>
                <UtensilsCrossed className="h-4 w-4" />
                <span>Menu</span>
              </NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to="/pos" className={navClass}>
                    <ShoppingBag className="h-4 w-4" />
                    <span>POS Order</span>
                  </NavLink>
                  <NavLink to="/orders" className={navClass}>
                    <ClipboardList className="h-4 w-4" />
                    <span>Orders</span>
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <div className="hidden text-right sm:block">
                  <div className="text-sm font-semibold text-slate-800">{user.fullName}</div>
                  <div className="text-xs text-slate-500">
                    Role:{" "}
                    <span className="font-semibold text-amber-700">{user.role}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
