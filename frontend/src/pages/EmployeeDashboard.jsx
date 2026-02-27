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
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="
        grid gap-4
        grid-cols-1
        sm:grid-cols-1
        md:grid-cols-2
        xl:grid-cols-3
      "
    >
      {/* DASHBOARD CARD */}
      <motion.div
        variants={item}
        className="card md:col-span-2 xl:col-span-2"
      >
        <h2 className="section-title text-lg sm:text-xl">
          Employee Dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Manage your attendance with one-click actions.
        </p>

        {/* ACTION BUTTONS */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            className="btn-primary w-full sm:w-auto"
            onClick={() => action("in")}
            disabled={loading}
          >
            Clock In
          </button>

          <button
            className="btn-secondary w-full sm:w-auto"
            onClick={() => action("out")}
            disabled={loading}
          >
            Clock Out
          </button>
        </div>

        {message && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700 break-words"
          >
            {message}
          </motion.p>
        )}
      </motion.div>

      {/* TODAY CARD */}
      <motion.div variants={item} className="card space-y-4">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          Today
        </h3>

        <div>
          <p className="text-xs uppercase text-slate-500">
            Current status
          </p>
          <span className={`badge mt-2 capitalize ${statusClass}`}>
            {summary.status}
          </span>
        </div>

        <div>
          <p className="text-xs uppercase text-slate-500">
            Last attendance
          </p>
          <p className="mt-1 text-sm font-medium text-slate-700 break-words">
            {summary.lastAttendance
              ? new Date(
                  summary.lastAttendance.clockIn
                ).toLocaleString()
              : "No records yet"}
          </p>
        </div>

        <div className="rounded-lg border bg-slate-50 p-3">
          <p className="text-xs uppercase text-slate-500">
            Current location
          </p>

          <p className="mt-1 text-sm font-semibold break-all">
            {formatLocation(
              liveLocation || summary.currentLocation
            )}
          </p>

          <p className="mt-1 text-xs text-slate-600 break-words">
            {liveLocation?.address ||
              summary.currentLocation?.address ||
              summary.currentLocation?.officeAddress ||
              "Address unavailable"}
          </p>
        </div>
      </motion.div>

      {/* REQUEST SECTION */}
      <motion.div
        variants={item}
        className="card md:col-span-2 xl:col-span-3"
      >
        <h3 className="text-lg font-bold text-slate-900">
          Request Leave / Remote Work
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Submit a request and track status updates.
        </p>

        {/* FORM */}
        <form
          onSubmit={submitRequest}
          className="
            mt-4
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          <select
            className="input-base w-full"
            value={requestForm.type}
            onChange={(e) =>
              setRequestForm((p) => ({
                ...p,
                type: e.target.value
              }))
            }
          >
            <option value="leave">Leave</option>
            <option value="remote">Remote Work</option>
          </select>

          <input
            className="input-base w-full"
            type="date"
            value={requestForm.dateFrom}
            onChange={(e) =>
              setRequestForm((p) => ({
                ...p,
                dateFrom: e.target.value
              }))
            }
          />

          <input
            className="input-base w-full"
            type="date"
            value={requestForm.dateTo}
            onChange={(e) =>
              setRequestForm((p) => ({
                ...p,
                dateTo: e.target.value
              }))
            }
          />

          <button
            className="btn-primary w-full"
            type="submit"
            disabled={requestLoading}
          >
            {requestLoading ? "Submitting..." : "Submit"}
          </button>

          <textarea
            className="input-base col-span-1 sm:col-span-2 lg:col-span-4 w-full"
            rows="3"
            placeholder="Reason"
            value={requestForm.reason}
            onChange={(e) =>
              setRequestForm((p) => ({
                ...p,
                reason: e.target.value
              }))
            }
          />
        </form>

        {/* RESPONSIVE TABLE */}
        {/* ================= MOBILE VIEW ================= */}
<div className="mt-5 space-y-3 sm:hidden">
  {requests.length === 0 && (
    <p className="text-sm text-slate-500">
      No requests submitted yet.
    </p>
  )}

  {requests.map((request) => (
    <div
      key={request._id}
      className="rounded-xl border bg-slate-50 p-4 space-y-2 shadow-sm"
    >
      <div className="flex justify-between items-start">
        <p className="font-semibold capitalize">
          {request.type === "remote"
            ? "Remote Work"
            : request.type}
        </p>

        <span
          className={`${requestStatusClass(
            request.status
          )} capitalize`}
        >
          {request.status}
        </span>
      </div>

      <div className="text-sm space-y-1">
        <p>
          <span className="text-slate-500">From:</span>{" "}
          {new Date(request.dateFrom).toLocaleDateString()}
        </p>

        <p>
          <span className="text-slate-500">To:</span>{" "}
          {new Date(request.dateTo).toLocaleDateString()}
        </p>
      </div>

      <p className="text-sm break-words">
        <span className="text-slate-500">Reason:</span>{" "}
        {request.reason}
      </p>
    </div>
  ))}
</div>

{/* ================= TABLE VIEW ================= */}
<div className="mt-5 hidden w-full overflow-x-auto rounded-lg sm:block">
  <table className="w-full min-w-[650px] text-sm lg:min-w-[750px]">
    <thead className="bg-white sticky top-0">
      <tr className="border-b text-left text-slate-600">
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
          <td colSpan="5" className="py-4 text-slate-500">
            No requests submitted yet.
          </td>
        </tr>
      )}

      {requests.map((request) => (
        <tr
          key={request._id}
          className="border-b border-slate-100 hover:bg-slate-50 transition"
        >
          <td className="py-3 whitespace-nowrap capitalize">
            {request.type === "remote"
              ? "Remote Work"
              : request.type}
          </td>

          <td className="py-3 whitespace-nowrap">
            {new Date(request.dateFrom).toLocaleDateString()}
          </td>

          <td className="py-3 whitespace-nowrap">
            {new Date(request.dateTo).toLocaleDateString()}
          </td>

          <td className="py-3 break-words max-w-[260px]">
            {request.reason}
          </td>

          <td className="py-3">
            <span
              className={`${requestStatusClass(
                request.status
              )} capitalize`}
            >
              {request.status}
            </span>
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
