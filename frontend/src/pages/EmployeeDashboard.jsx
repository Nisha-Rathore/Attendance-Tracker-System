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

const reverseGeocode = async (latitude, longitude) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.display_name || null;
  } catch {
    return null;
  }
};

const EmployeeDashboard = () => {
  const [summary, setSummary] = useState({ status: "absent", lastAttendance: null, currentLocation: null });
  const [requests, setRequests] = useState([]);
  const [requestForm, setRequestForm] = useState({
    type: "leave",
    dateFrom: "",
    dateTo: "",
    reason: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [liveLocation, setLiveLocation] = useState(null);

  const fetchSummary = async () => {
    const { data } = await api.get("/attendance");
    setSummary(data);
  };

  const fetchRequests = async () => {
    const { data } = await api.get("/requests/my");
    setRequests(data.requests || []);
  };

  useEffect(() => {
    fetchSummary();
    fetchRequests();
  }, []);

  const getLocation = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: null, longitude: null, address: null });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const latitude = pos.coords.latitude;
          const longitude = pos.coords.longitude;
          const address = await reverseGeocode(latitude, longitude);
          resolve({ latitude, longitude, address });
        },
        () => resolve({ latitude: null, longitude: null, address: null }),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });

  useEffect(() => {
    const loadLiveLocation = async () => {
      const loc = await getLocation();
      if (loc.latitude != null && loc.longitude != null) {
        setLiveLocation(loc);
      }
    };
    loadLiveLocation();
  }, []);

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

  const submitRequest = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!requestForm.dateFrom || !requestForm.dateTo || !requestForm.reason.trim()) {
      setMessage("Please fill request dates and reason.");
      return;
    }

    setRequestLoading(true);
    try {
      const { data } = await api.post("/requests", requestForm);
      setMessage(data.message);
      setRequestForm({ type: "leave", dateFrom: "", dateTo: "", reason: "" });
      await fetchRequests();
    } catch (err) {
      setMessage(err.response?.data?.message || "Request submission failed");
    } finally {
      setRequestLoading(false);
    }
  };

  const requestStatusClass = (status) => {
    if (status === "approved") return "badge badge-success";
    if (status === "rejected") return "badge badge-muted";
    return "badge";
  };

  const formatLocation = (location) => {
    if (!location || location.latitude == null || location.longitude == null) return "Location unavailable";
    return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
  };

  return (
    <Layout>
      <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-3">
        <motion.div variants={item} className="card md:col-span-2">
          <h2 className="section-title">Employee Dashboard</h2>
          <p className="mt-2 text-sm text-slate-500">Manage your attendance with one-click actions.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button className="btn-primary w-full sm:w-auto" onClick={() => action("in")} disabled={loading}>
              Clock In
            </button>
            <button className="btn-secondary w-full sm:w-auto" onClick={() => action("out")} disabled={loading}>
              Clock Out
            </button>
          </div>
          {message && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-cyan-800"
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
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Current location</p>
            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
              {formatLocation(liveLocation || summary.currentLocation)}
            </p>
            <p className="mt-1 break-words text-xs text-slate-600">
              {liveLocation?.address || summary.currentLocation?.address || summary.currentLocation?.officeAddress || "Address unavailable"}
            </p>
          </div>
        </motion.div>

        <motion.div variants={item} className="card md:col-span-3">
          <h3 className="text-lg font-bold text-slate-900">Request Leave / Remote Work</h3>
          <p className="mt-1 text-sm text-slate-500">Submit a request and track status updates.</p>

          <form onSubmit={submitRequest} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              className="input-base"
              value={requestForm.type}
              onChange={(e) => setRequestForm((prev) => ({ ...prev, type: e.target.value }))}
            >
              <option value="leave">Leave</option>
              <option value="remote">Remote Work</option>
            </select>
            <input
              className="input-base"
              type="date"
              value={requestForm.dateFrom}
              onChange={(e) => setRequestForm((prev) => ({ ...prev, dateFrom: e.target.value }))}
            />
            <input
              className="input-base"
              type="date"
              value={requestForm.dateTo}
              onChange={(e) => setRequestForm((prev) => ({ ...prev, dateTo: e.target.value }))}
            />
            <button className="btn-primary sm:col-span-2 lg:col-span-1" type="submit" disabled={requestLoading}>
              {requestLoading ? "Submitting..." : "Submit Request"}
            </button>
            <textarea
              className="input-base sm:col-span-2 lg:col-span-4"
              rows="3"
              placeholder="Reason"
              value={requestForm.reason}
              onChange={(e) => setRequestForm((prev) => ({ ...prev, reason: e.target.value }))}
            />
          </form>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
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
                    <td colSpan="5" className="py-4 text-slate-500">No requests submitted yet.</td>
                  </tr>
                )}
                {requests.map((request) => (
                  <tr key={request._id} className="border-b border-slate-100 transition hover:bg-cyan-50/40">
                    <td className="whitespace-nowrap py-3 capitalize">{request.type === "remote" ? "Remote Work" : request.type}</td>
                    <td className="whitespace-nowrap py-3">{new Date(request.dateFrom).toLocaleDateString()}</td>
                    <td className="whitespace-nowrap py-3">{new Date(request.dateTo).toLocaleDateString()}</td>
                    <td className="max-w-[280px] break-words py-3">{request.reason}</td>
                    <td className="py-3">
                      <span className={`${requestStatusClass(request.status)} capitalize`}>{request.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </Layout>
  );
};

export default EmployeeDashboard;
