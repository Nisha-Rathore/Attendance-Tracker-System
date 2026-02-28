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
  const [summary, setSummary] = useState({
    status: "absent",
    lastAttendance: null,
    currentLocation: null
  });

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
      if (loc.latitude != null) setLiveLocation(loc);
    };
    loadLiveLocation();
  }, []);

  const action = async (type) => {
    setLoading(true);
    setMessage("");

    try {
      const location = await getLocation();
      const url =
        type === "in" ? "/attendance/clockin" : "/attendance/clockout";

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
    if (!location || location.latitude == null)
      return "Location unavailable";
    return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
  };

  return (
    <Layout>
      <div className="w-full px-3 sm:px-5 lg:px-8 2xl:px-16">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 2xl:gap-6"
        >
          {/* MAIN CARD */}
          <motion.div
            variants={item}
            className="card col-span-1 md:col-span-2 xl:col-span-2 p-4 sm:p-6"
          >
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold">
              Employee Dashboard
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-slate-500">
              Manage your attendance with one-click actions.
            </p>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 text-sm bg-cyan-50 text-cyan-800 p-2 rounded-lg break-words"
              >
                {message}
              </motion.p>
            )}
          </motion.div>

          {/* TODAY CARD */}
          <motion.div variants={item} className="card p-4 sm:p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-bold">Today</h3>

            <div>
              <p className="text-xs text-slate-500">Current Status</p>
              <span className={`badge mt-2 capitalize ${statusClass}`}>
                {summary.status}
              </span>
            </div>

            <div>
              <p className="text-xs text-slate-500">Last Attendance</p>
              <p className="text-sm break-words">
                {summary.lastAttendance
                  ? new Date(summary.lastAttendance.clockIn).toLocaleString()
                  : "No records yet"}
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border">
              <p className="text-xs text-slate-500">Current Location</p>
              <p className="text-xs sm:text-sm font-semibold break-all">
                {formatLocation(liveLocation || summary.currentLocation)}
              </p>
              <p className="text-xs text-slate-600 break-all">
                {liveLocation?.address ||
                  summary.currentLocation?.address ||
                  "Address unavailable"}
              </p>
            </div>
          </motion.div>

          {/* REQUEST SECTION */}
          <motion.div
            variants={item}
            className="card col-span-1 md:col-span-2 xl:col-span-3 p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-bold">
              Request Leave / Remote Work
            </h3>

            <form
              onSubmit={submitRequest}
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <select
                className="input-base"
                value={requestForm.type}
                onChange={(e) =>
                  setRequestForm((p) => ({ ...p, type: e.target.value }))
                }
              >
                <option value="leave">Leave</option>
                <option value="remote">Remote Work</option>
              </select>

              <input
                className="input-base"
                type="date"
                value={requestForm.dateFrom}
                onChange={(e) =>
                  setRequestForm((p) => ({ ...p, dateFrom: e.target.value }))
                }
              />

              <input
                className="input-base"
                type="date"
                value={requestForm.dateTo}
                onChange={(e) =>
                  setRequestForm((p) => ({ ...p, dateTo: e.target.value }))
                }
              />

              <button className="btn-primary w-full" type="submit">
                {requestLoading ? "Submitting..." : "Submit"}
              </button>

              <textarea
                rows="3"
                placeholder="Reason"
                className="input-base col-span-1 sm:col-span-2 lg:col-span-4"
                value={requestForm.reason}
                onChange={(e) =>
                  setRequestForm((p) => ({ ...p, reason: e.target.value }))
                }
              />
            </form>

            {/* RESPONSIVE TABLE */}
            <div className="mt-6 w-full overflow-x-auto">
              <table className="min-w-[650px] w-full text-xs sm:text-sm">
                <thead>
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
                    <tr key={request._id} className="border-b hover:bg-cyan-50/40">
                      <td className="py-3 capitalize">
                        {request.type === "remote"
                          ? "Remote Work"
                          : request.type}
                      </td>
                      <td className="py-3">
                        {new Date(request.dateFrom).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        {new Date(request.dateTo).toLocaleDateString()}
                      </td>
                      <td className="py-3 max-w-[260px] break-words">
                        {request.reason}
                      </td>
                      <td className="py-3">
                        <span className={`${requestStatusClass(request.status)} capitalize`}>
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
      </div>
    </Layout>
  );
};

export default EmployeeDashboard;