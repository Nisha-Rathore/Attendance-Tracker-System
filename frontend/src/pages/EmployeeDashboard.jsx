import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";
import Layout from "../components/Layout";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 }
};

const EmployeeDashboard = () => {
  const [summary, setSummary] = useState({ status: "absent", lastAttendance: null });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    const { data } = await api.get("/attendance");
    setSummary(data);
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const getLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: null, longitude: null });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => resolve({ latitude: null, longitude: null }),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  };

  const action = async (type) => {
    setLoading(true);
    setMessage("");
    try {
      const location = await getLocation();
      const url = type === "in" ? "/attendance/clockin" : "/attendance/clockout";
      const { data } = await api.post(url, { location });
      setMessage(data.message);
      await fetchSummary();
    } catch (err) {
      setMessage(err.response?.data?.message || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  const statusClass = useMemo(
    () => (summary.status === "present" ? "badge-success" : "badge-muted"),
    [summary.status]
  );

  return (
    <Layout>
      <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-3">
        <motion.div variants={item} className="card md:col-span-2">
          <h2 className="section-title">Employee Dashboard</h2>
          <p className="mt-2 text-sm text-slate-500">Manage your attendance with one-click actions.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => action("in")} disabled={loading}>Clock In</button>
            <button className="btn-secondary" onClick={() => action("out")} disabled={loading}>Clock Out</button>
          </div>
          {message && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700"
            >
              {message}
            </motion.p>
          )}
        </motion.div>

        <motion.div variants={item} className="card space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Today</h3>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Current status</p>
            <span className={`badge mt-2 capitalize ${statusClass}`}>{summary.status}</span>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Last attendance</p>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {summary.lastAttendance ? new Date(summary.lastAttendance.clockIn).toLocaleString() : "No records yet"}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </Layout>
  );
};

export default EmployeeDashboard;