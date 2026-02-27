import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const navItemClass = (path) =>
    `block rounded-lg px-4 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? "bg-white/95 text-blue-700 shadow"
        : "text-cyan-50/90 hover:bg-white/15 hover:text-white"
    }`;

  return (
    <div className="min-h-screen">
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-30 border-b border-white/20 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-700 shadow-lg shadow-cyan-900/15 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-black tracking-tight text-white sm:text-xl">Attendance Tracker</h1>
            <p className="hidden text-xs text-cyan-50/90 sm:block">Realtime workforce pulse</p>
          </div>

          <nav className="hidden items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-1.5 shadow-sm md:flex">
            {user?.role === "employee" && (
              <>
                <Link className={navItemClass("/employee")} to="/employee">
                  Dashboard
                </Link>
                <Link className={navItemClass("/history")} to="/history">
                  History
                </Link>
              </>
            )}
            {user?.role === "manager" && (
              <>
                <Link className={navItemClass("/manager")} to="/manager">
                  Manager
                </Link>
                <Link className={navItemClass("/history")} to="/history">
                  History
                </Link>
              </>
            )}
            <button
              onClick={onLogout}
              className="btn-secondary ml-2 border-white/35 bg-white/15 text-white hover:bg-white/25"
            >
              Logout
            </button>
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold text-white md:hidden"
          >
            Menu
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/20 bg-black/10 px-4 py-3 md:hidden"
            >
              <div className="flex flex-col gap-2">
                {user?.role === "employee" && (
                  <>
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className={navItemClass("/employee")}
                      to="/employee"
                    >
                      Dashboard
                    </Link>
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className={navItemClass("/history")}
                      to="/history"
                    >
                      History
                    </Link>
                  </>
                )}
                {user?.role === "manager" && (
                  <>
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className={navItemClass("/manager")}
                      to="/manager"
                    >
                      Manager
                    </Link>
                    <Link
                      onClick={() => setMenuOpen(false)}
                      className={navItemClass("/history")}
                      to="/history"
                    >
                      History
                    </Link>
                  </>
                )}
                <button
                  onClick={onLogout}
                  className="btn-secondary mt-2 border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
};

export default Layout;
