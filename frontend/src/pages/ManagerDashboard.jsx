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
  const [historyRecords, setHistoryRecords] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const fetchDashboard = async () => {
    const { data } = await api.get(`/manager/dashboard?filter=${filter}`);
    setItems(data.employees);
  };

  const fetchRequests = async () => {
    const { data } = await api.get(`/manager/requests?status=${requestFilter}`);
    setRequests(data.requests || []);
  };

  const fetchHistory = async () => {
    const { data } = await api.get("/manager/history?limit=50");
    setHistoryRecords(data.records || []);
  };

  useEffect(() => {
    fetchDashboard();
    fetchHistory();
  }, [filter]);

  useEffect(() => {
    fetchRequests();
  }, [requestFilter]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, { transports: ["websocket"] });
    socket.on("attendanceUpdate", () => {
      fetchDashboard();
      fetchHistory();
    });
    return () => socket.disconnect();
  }, [filter]);

  const stats = useMemo(() => ({
    total: items.length,
    present: items.filter((i) => i.status === "present").length,
    absent: items.filter((i) => i.status === "absent").length
  }), [items]);

  const handleRequestAction = async (requestId, status) => {
    setActionLoadingId(requestId);
    try {
      await api.patch(`/manager/requests/${requestId}`, { status });
      await fetchRequests();
    } finally {
      setActionLoadingId("");
    }
  };

  const formatLocation = (location) => {
  if (!location) return "-";

  if (location.latitude != null && location.longitude != null) {
    return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
  }

  return location.officeName || location.officeAddress || "-";
};

  return (
  <Layout>
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8"
    >
      {/* ================= DASHBOARD HEADER ================= */}
      <div className="card">
        <h2 className="section-title text-lg sm:text-xl">
          Manager Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Realtime team attendance overview
        </p>

        {/* FILTERS */}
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
              onClick={() => setFilter(value)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                filter === value
                  ? "bg-gradient-to-r from-brand-600 to-cyan-500 text-white shadow"
                  : "border border-slate-300 bg-white text-slate-700"
              }`}
            >
              {label}
            </motion.button>
          ))}
        </div>

        {/* STATS */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-slate-100 p-4 text-center">
            <p className="text-xs text-slate-500">Total</p>
            <p className="text-2xl font-black">{stats.total}</p>
          </div>

          <div className="rounded-2xl bg-emerald-50 p-4 text-center">
            <p className="text-xs text-emerald-600">Present</p>
            <p className="text-2xl font-black text-emerald-700">
              {stats.present}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-200 p-4 text-center">
            <p className="text-xs text-slate-600">Absent</p>
            <p className="text-2xl font-black text-slate-700">
              {stats.absent}
            </p>
          </div>
        </div>
      </div>

      {/* ================= EMPLOYEE TABLE ================= */}

      <div className="card">
        <h3 className="mb-4 text-lg font-bold">Employee Attendance</h3>

        {/* MOBILE CARDS */}
        <div className="space-y-3 sm:hidden">
          {items.map((emp) => (
            <div
              key={emp.userId}
              className="rounded-xl border bg-slate-50 p-4 space-y-2 shadow-sm"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{emp.name}</p>
                  <p className="text-xs text-slate-500">
                    {emp.email}
                  </p>
                </div>
                <span
                  className={`badge capitalize ${
                    emp.status === "present"
                      ? "badge-success"
                      : "badge-muted"
                  }`}
                >
                  {emp.status}
                </span>
              </div>

              <p className="text-sm">
                In:{" "}
                {emp.today?.clockIn
                  ? new Date(emp.today.clockIn).toLocaleTimeString()
                  : "-"}
              </p>

              <p className="text-sm">
                Out:{" "}
                {emp.today?.clockOut
                  ? new Date(emp.today.clockOut).toLocaleTimeString()
                  : "-"}
              </p>
              <p className="text-xs break-words text-slate-600">
                 Location:{" "}
                 {formatLocation(
                   emp.today?.locationIn || emp.latest?.locationIn
                  )}
              </p>
            </div>
          ))}
        </div>

        {/* TABLE (TABLET+) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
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
              {items.map((emp) => (
                <tr
                  key={emp.userId}
                  className="border-b border-slate-100 hover:bg-slate-50 transition"
                >
                  <td className="py-3 font-medium">
                    {emp.name}
                  </td>
                  <td className="py-3">{emp.email}</td>
                  <td className="py-3">
                    <span
                      className={`badge capitalize ${
                        emp.status === "present"
                          ? "badge-success"
                          : "badge-muted"
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="py-3">
                    {emp.today?.clockIn
                      ? new Date(emp.today.clockIn).toLocaleTimeString()
                      : "-"}
                  </td>
                  <td className="py-3">
                    {emp.today?.clockOut
                      ? new Date(emp.today.clockOut).toLocaleTimeString()
                      : "-"}
                  </td>
                  <td className="py-3 max-w-[260px] break-words">
                    {formatLocation(
    emp.today?.locationIn || emp.latest?.locationIn
  )}
</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= REQUESTS ================= */}

      <div className="card">
        <h3 className="mb-4 text-lg font-bold">
          Time-Off / Remote Requests
        </h3>

        {/* MOBILE CARDS */}
        <div className="space-y-3 sm:hidden">
          {requests.map((req) => (
            <div
              key={req._id}
              className="rounded-xl border bg-slate-50 p-4 space-y-2 shadow-sm"
            >
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">
                    {req.user?.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {req.user?.email}
                  </p>
                </div>
                <span
                  className={`badge capitalize ${
                    req.status === "approved"
                      ? "badge-success"
                      : req.status === "rejected"
                      ? "badge-muted"
                      : ""
                  }`}
                >
                  {req.status}
                </span>
              </div>

              <p className="text-sm">
                {req.type === "remote"
                  ? "Remote Work"
                  : "Leave"}
              </p>

              <p className="text-sm">
                {new Date(req.dateFrom).toLocaleDateString()} →{" "}
                {new Date(req.dateTo).toLocaleDateString()}
              </p>

              <p className="text-sm break-words">
                {req.reason}
              </p>

              {req.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <button
                    className="flex-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                    disabled={actionLoadingId === req._id}
                    onClick={() =>
                      handleRequestAction(req._id, "approved")
                    }
                  >
                    Approve
                  </button>

                  <button
                    className="flex-1 rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                    disabled={actionLoadingId === req._id}
                    onClick={() =>
                      handleRequestAction(req._id, "rejected")
                    }
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* TABLE (TABLET+) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="py-3">Employee</th>
                <th className="py-3">Type</th>
                <th className="py-3">From</th>
                <th className="py-3">To</th>
                <th className="py-3">Reason</th>
                <th className="py-3">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr
                  key={req._id}
                  className="border-b border-slate-100 hover:bg-slate-50 transition"
                >
                  <td className="py-3">
                    <p className="font-medium">
                      {req.user?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {req.user?.email}
                    </p>
                  </td>
                  <td className="py-3">
                    {req.type === "remote"
                      ? "Remote Work"
                      : "Leave"}
                  </td>
                  <td className="py-3">
                    {new Date(req.dateFrom).toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    {new Date(req.dateTo).toLocaleDateString()}
                  </td>
                  <td className="py-3 max-w-[260px] break-words">
                    {req.reason}
                  </td>
                  <td className="py-3">
                    <span
                      className={`badge capitalize ${
                        req.status === "approved"
                          ? "badge-success"
                          : req.status === "rejected"
                          ? "badge-muted"
                          : ""
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3">
                    {req.status === "pending" ? (
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                          disabled={actionLoadingId === req._id}
                          onClick={() =>
                            handleRequestAction(req._id, "approved")
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                          onClick={() =>
                            handleRequestAction(req._id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  </Layout>
  );
};
export default ManagerDashboard;
