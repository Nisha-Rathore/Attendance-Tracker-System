import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const navItemClass = (path) =>
    `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? "bg-white text-brand-700 shadow"
        : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen">
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-20 border-b border-white/60 bg-slate-100/70 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900">Attendance Tracker</h1>
            <p className="text-xs text-slate-500">Realtime workforce pulse</p>
          </div>
          <nav className="flex w-full items-center gap-2 overflow-x-auto rounded-xl border border-white/60 bg-slate-50/70 p-1.5 shadow-sm sm:w-auto">
            {user?.role === "employee" && (
              <>
                <Link className={navItemClass("/employee")} to="/employee">Dashboard</Link>
                <Link className={navItemClass("/history")} to="/history">History</Link>
              </>
            )}
            {user?.role === "manager" && (
              <>
                <Link className={navItemClass("/manager")} to="/manager">Manager</Link>
                <Link className={navItemClass("/history")} to="/history">History</Link>
              </>
            )}
            <button onClick={onLogout} className="btn-secondary whitespace-nowrap text-sm">Logout</button>
          </nav>
        </div>
      </motion.header>
      <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
    </div>
  );
};

export default Layout;
