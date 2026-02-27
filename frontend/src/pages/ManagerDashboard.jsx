import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import api from "../api/axios";
import Layout from "../components/Layout";

const ManagerDashboard = () => {
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState([]);

  const fetchDashboard = async () => {
    const { data } = await api.get(`/manager/dashboard?filter=${filter}`);
    setItems(data.employees);
  };

  useEffect(() => {
    fetchDashboard();
  }, [filter]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, { transports: ["websocket"] });
    socket.on("attendanceUpdate", () => {
      fetchDashboard();
    });
    return () => socket.disconnect();
  }, [filter]);

  const stats = useMemo(() => ({
    total: items.length,
    present: items.filter((i) => i.status === "present").length,
    absent: items.filter((i) => i.status === "absent").length
  }), [items]);

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="card">
          <h2 className="section-title">Manager Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">Realtime team attendance overview</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              ["all", "All"],
              ["present", "Present"],
              ["absent", "Absent"],
              ["today", "Today"]
            ].map(([value, label]) => (
              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ y: -1 }}
                key={value}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  filter === value
                    ? "bg-gradient-to-r from-brand-600 to-cyan-500 text-white shadow"
                    : "border border-slate-300 bg-white text-slate-700"
                }`}
                onClick={() => setFilter(value)}
              >
                {label}
              </motion.button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-100 p-3"><p className="text-xs text-slate-500">Total</p><p className="text-xl font-black">{stats.total}</p></div>
            <div className="rounded-2xl bg-emerald-50 p-3"><p className="text-xs text-emerald-600">Present</p><p className="text-xl font-black text-emerald-700">{stats.present}</p></div>
            <div className="rounded-2xl bg-slate-200 p-3"><p className="text-xs text-slate-600">Absent</p><p className="text-xl font-black text-slate-700">{stats.absent}</p></div>
          </div>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="py-3">Employee</th>
                <th className="py-3">Email</th>
                <th className="py-3">Status</th>
                <th className="py-3">Clock In</th>
                <th className="py-3">Clock Out</th>
              </tr>
            </thead>
            <tbody>
              {items.map((emp, idx) => (
                <motion.tr
                  key={emp.userId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="py-3 font-medium text-slate-800">{emp.name}</td>
                  <td className="py-3 text-slate-600">{emp.email}</td>
                  <td className="py-3">
                    <span className={`badge capitalize ${emp.status === "present" ? "badge-success" : "badge-muted"}`}>{emp.status}</span>
                  </td>
                  <td className="py-3">{emp.today?.clockIn ? new Date(emp.today.clockIn).toLocaleTimeString() : "-"}</td>
                  <td className="py-3">{emp.today?.clockOut ? new Date(emp.today.clockOut).toLocaleTimeString() : "-"}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </Layout>
  );
};

export default ManagerDashboard;