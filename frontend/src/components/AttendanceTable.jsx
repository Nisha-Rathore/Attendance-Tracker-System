import { motion } from "framer-motion";

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 }
};

const AttendanceTable = ({ records = [] }) => {
  const formatLocation = (location) => {
    if (!location) return "-";
    if (location.latitude != null && location.longitude != null) {
      return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    }
    return location.officeName || location.officeAddress || "-";
  };

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-600">
            <th className="py-3">Date</th>
            <th className="py-3">Clock In</th>
            <th className="py-3">Clock Out</th>
            <th className="py-3">Location</th>
            <th className="py-3">Duration</th>
            <th className="py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {records.length === 0 && (
            <tr>
              <td colSpan="6" className="py-6 text-slate-500">No attendance records found.</td>
            </tr>
          )}
          {records.map((item, idx) => {
            const inDate = item.clockIn ? new Date(item.clockIn) : null;
            const outDate = item.clockOut ? new Date(item.clockOut) : null;
            const duration = inDate && outDate ? ((outDate - inDate) / (1000 * 60 * 60)).toFixed(2) : "-";
            const locationLabel = formatLocation(item.locationIn);
            return (
              <motion.tr
                variants={rowVariants}
                initial="hidden"
                animate="show"
                transition={{ delay: idx * 0.03 }}
                key={item._id}
                className="border-b border-slate-100 transition hover:bg-slate-50/70"
              >
                <td className="py-3 font-medium text-slate-700">{inDate ? inDate.toLocaleDateString() : "-"}</td>
                <td className="py-3">{inDate ? inDate.toLocaleTimeString() : "-"}</td>
                <td className="py-3">{outDate ? outDate.toLocaleTimeString() : "-"}</td>
                <td className="py-3">{locationLabel}</td>
                <td className="py-3">{duration === "-" ? "-" : `${duration}h`}</td>
                <td className="py-3">
                  <span className={`badge ${item.status === "present" ? "badge-success" : "badge-muted"}`}>
                    {item.status}
                  </span>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;
