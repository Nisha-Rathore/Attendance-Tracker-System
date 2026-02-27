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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* ================= DASHBOARD HEADER ================= */}
      <div className="card">
        <h2 className="section-title text-lg sm:text-xl">
          Manager Dashboard
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Realtime team attendance overview
        </p>

        {/* FILTER BUTTONS */}
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ["all", "All"],
            ["present", "Present"],
            ["absent", "Absent"],
            ["today", "Today"]
          ].map(([value, label]) => (
            <motion.button
              whileTap={{ scale: 0.98 }}
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                filter === value
                  ? "bg-gradient-to-r from-cyan-500 to-blue-700 text-white shadow"
                  : "border border-slate-300 bg-white text-slate-700"
              }`}
            >
              {label}
            </motion.button>
          ))}
        </div>

        {/* STATS */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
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

      {/* ================= EMPLOYEE ATTENDANCE ================= */}

      <div className="card">
        <h3 className="text-lg font-bold mb-4">
          Employee Attendance
        </h3>

        {/* MOBILE VIEW */}
        <div className="space-y-3 sm:hidden">
          {items.map((emp, idx) => (
            <motion.div
              key={emp.userId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="rounded-xl border bg-slate-50 p-4 space-y-2"
            >
              <div className="flex justify-between">
                <p className="font-semibold">{emp.name}</p>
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

              <p className="text-xs text-slate-500 break-words">
                {emp.email}
              </p>

              <div className="text-sm">
                <p>
                  In:{" "}
                  {emp.today?.clockIn
                    ? new Date(
                        emp.today.clockIn
                      ).toLocaleTimeString()
                    : "-"}
                </p>

                <p>
                  Out:{" "}
                  {emp.today?.clockOut
                    ? new Date(
                        emp.today.clockOut
                      ).toLocaleTimeString()
                    : "-"}
                </p>
              </div>

              <p className="text-xs break-words">
                Location:{" "}
                {formatLocation(
                  emp.today?.locationIn ||
                    emp.latest?.locationIn
                )}
              </p>
            </motion.div>
          ))}
        </div>

        {/* TABLE VIEW */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b text-left text-slate-600">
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
                  className="border-b transition hover:bg-cyan-50/40"
                >
                  <td className="py-3 font-medium whitespace-nowrap">
                    {emp.name}
                  </td>

                  <td className="py-3 break-words">
                    {emp.email}
                  </td>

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

                  <td className="py-3 whitespace-nowrap">
                    {emp.today?.clockIn
                      ? new Date(
                          emp.today.clockIn
                        ).toLocaleTimeString()
                      : "-"}
                  </td>

                  <td className="py-3 whitespace-nowrap">
                    {emp.today?.clockOut
                      ? new Date(
                          emp.today.clockOut
                        ).toLocaleTimeString()
                      : "-"}
                  </td>

                  <td className="py-3 max-w-[260px] break-words">
                    {formatLocation(
                      emp.today?.locationIn ||
                        emp.latest?.locationIn
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= REQUESTS ================= */}

      <div className="card">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">
              Time-Off / Remote Requests
            </h3>
            <p className="text-sm text-slate-500">
              Review employee requests
            </p>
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
                onClick={() => setRequestFilter(value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  requestFilter === value
                    ? "bg-slate-800 text-white"
                    : "border bg-white text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* REQUESTS TABLE */}
        {/* ================= MOBILE VIEW ================= */}
<div className="space-y-3 sm:hidden">
  {requests.length === 0 && (
    <p className="text-sm text-slate-500">
      No requests found.
    </p>
  )}

  {requests.map((req, idx) => (
    <motion.div
      key={req._id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.03 }}
      className="rounded-xl border bg-slate-50 p-4 space-y-2"
    >
      <div className="flex justify-between items-start gap-2">
        <div>
          <p className="font-semibold">
            {req.user?.name || "-"}
          </p>
          <p className="text-xs text-slate-500 break-words">
            {req.user?.email || "-"}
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

      <div className="text-sm">
        <p>
          <span className="text-slate-500">Type:</span>{" "}
          {req.type === "remote"
            ? "Remote Work"
            : "Leave"}
        </p>

        <p>
          <span className="text-slate-500">From:</span>{" "}
          {new Date(req.dateFrom).toLocaleDateString()}
        </p>

        <p>
          <span className="text-slate-500">To:</span>{" "}
          {new Date(req.dateTo).toLocaleDateString()}
        </p>
      </div>

      <p className="text-sm break-words">
        <span className="text-slate-500">Reason:</span>{" "}
        {req.reason}
      </p>
    </motion.div>
  ))}
</div>

{/* ================= TABLE VIEW ================= */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
    <thead className="sticky top-0 bg-white">
      <tr className="border-b text-left text-slate-600">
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
          <td colSpan="6" className="py-4 text-slate-500">
            No requests found.
          </td>
        </tr>
      )}

      {requests.map((req, idx) => (
        <motion.tr
          key={req._id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.02 }}
          className="border-b transition hover:bg-cyan-50/40"
        >
          <td className="py-3">
            <p className="font-medium whitespace-nowrap">
              {req.user?.name}
            </p>
            <p className="text-xs text-slate-500 break-words">
              {req.user?.email}
            </p>
          </td>

          <td className="py-3 whitespace-nowrap">
            {req.type === "remote"
              ? "Remote Work"
              : "Leave"}
          </td>

          <td className="py-3 whitespace-nowrap">
            {new Date(req.dateFrom).toLocaleDateString()}
          </td>

          <td className="py-3 whitespace-nowrap">
            {new Date(req.dateTo).toLocaleDateString()}
          </td>

          <td className="py-3 break-words max-w-[260px]">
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
        </motion.tr>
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
