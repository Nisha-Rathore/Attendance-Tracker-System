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
        ? "bg-white text-brand-700 shadow"
        : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      
      {/* HEADER */}
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-30 border-b border-white/60 bg-slate-100/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">

          {/* Logo Section */}
          <div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
              Attendance Tracker
            </h1>
            <p className="hidden sm:block text-xs text-slate-500">
              Realtime workforce pulse
            </p>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2 rounded-xl border border-white/60 bg-slate-50/70 p-1.5 shadow-sm">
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
              className="ml-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
            >
              Logout
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden rounded-lg bg-slate-200 p-2"
          >
            ☰
          </button>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-white/60 bg-slate-50 px-4 py-3"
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
                  className="mt-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;