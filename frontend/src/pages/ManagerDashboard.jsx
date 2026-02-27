import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import api from "../api/axios";
import Layout from "../components/Layout";

const ManagerDashboard = () => {
  const [filter, setFilter] = useState("all");
  const [requestFilter, setRequestFilter] = useState("all");
  const [items, setItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const fetchDashboard = async () => {
    const { data } = await api.get(`/manager/dashboard?filter=${filter}`);
    setItems(data.employees);
  };

  const fetchRequests = async () => {
    const { data } = await api.get(`/manager/requests?status=${requestFilter}`);
    setRequests(data.requests || []);
  };

  useEffect(() => {
    fetchDashboard();
  }, [filter]);

  useEffect(() => {
    fetchRequests();
  }, [requestFilter]);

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

  const formatLocation = (location) => {
    if (!location) return "-";
    if (location.latitude != null && location.longitude != null) {
      return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    }
    return location.officeName || location.officeAddress || "-";
  };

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
          <table className="min-w-[860px] w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="py-3">Employee</th>
                <th className="py-3">Email</th>
                <th className="py-3">Status</th>
                <th className="py-3">Clock In</th>
                <th className="py-3">Clock Out</th>
                <th className="py-3">Location</th>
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
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap">{emp.name}</td>
                  <td className="py-3 text-slate-600 break-words">{emp.email}</td>
                  <td className="py-3">
                    <span className={`badge capitalize ${emp.status === "present" ? "badge-success" : "badge-muted"}`}>{emp.status}</span>
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    {emp.today?.clockIn
                      ? new Date(emp.today.clockIn).toLocaleTimeString()
                      : emp.latest?.clockIn
                      ? new Date(emp.latest.clockIn).toLocaleTimeString()
                      : "-"}
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    {emp.today?.clockOut
                      ? new Date(emp.today.clockOut).toLocaleTimeString()
                      : emp.latest?.clockOut
                      ? new Date(emp.latest.clockOut).toLocaleTimeString()
                      : "-"}
                  </td>
                  <td className="max-w-[320px] py-3 break-words">{formatLocation(emp.today?.locationIn || emp.latest?.locationIn)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card overflow-x-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Time-Off / Remote Requests</h3>
              <p className="mt-1 text-sm text-slate-500">Review employee leave and remote work requests.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                ["pending", "Pending"],
                ["approved", "Approved"],
                ["rejected", "Rejected"],
                ["all", "All"]
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    requestFilter === value
                      ? "bg-slate-800 text-white"
                      : "border border-slate-300 bg-white text-slate-700"
                  }`}
                  onClick={() => setRequestFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <table className="min-w-[900px] w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="py-3">Employee</th>
                <th className="py-3">Type</th>
                <th className="py-3">From</th>
                <th className="py-3">To</th>
                <th className="py-3">Reason</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-4 text-slate-500">No requests found.</td>
                </tr>
              )}
              {requests.map((req, idx) => (
                <motion.tr
                  key={req._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className="border-b border-slate-100"
                >
                  <td className="py-3">
                    <p className="font-medium text-slate-800 whitespace-nowrap">{req.user?.name || "-"}</p>
                    <p className="text-xs text-slate-500 break-words">{req.user?.email || "-"}</p>
                  </td>
                  <td className="py-3 whitespace-nowrap">{req.type === "remote" ? "Remote Work" : "Leave"}</td>
                  <td className="py-3 whitespace-nowrap">{new Date(req.dateFrom).toLocaleDateString()}</td>
                  <td className="py-3 whitespace-nowrap">{new Date(req.dateTo).toLocaleDateString()}</td>
                  <td className="max-w-[320px] py-3 break-words">{req.reason}</td>
                  <td className="py-3">
                    <span className={`badge capitalize ${req.status === "approved" ? "badge-success" : req.status === "rejected" ? "badge-muted" : ""}`}>
                      {req.status}
                    </span>
                  </td>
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
