import { motion } from "framer-motion";

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 }
};

const AttendanceTable = ({ records = [] }) => {
  const showEmployee = records.some((item) => item.user?.name || item.user?.email);

  const formatLocation = (location) => {
    if (!location) return "-";
    if (location.latitude != null && location.longitude != null) {
      return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
    }
    return location.officeName || location.officeAddress || "-";
  };

  return (
    <div className="card">
      {/* ================= MOBILE VIEW ================= */}
      <div className="space-y-3 sm:hidden">
        {records.length === 0 && (
          <p className="text-sm text-slate-500">
            No attendance records found.
          </p>
        )}

        {records.map((item, idx) => {
          const inDate = item.clockIn ? new Date(item.clockIn) : null;
          const outDate = item.clockOut ? new Date(item.clockOut) : null;

          const duration =
            inDate && outDate
              ? ((outDate - inDate) / (1000 * 60 * 60)).toFixed(2)
              : "-";

          return (
            <motion.div
              key={item._id}
              variants={rowVariants}
              initial="hidden"
              animate="show"
              transition={{ delay: idx * 0.05 }}
              className="rounded-xl border bg-slate-50 p-4 space-y-2"
            >
              {showEmployee && (
                <div>
                  <p className="font-semibold text-slate-800">{item.user?.name || "-"}</p>
                  <p className="text-xs text-slate-500">{item.user?.email || "-"}</p>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Date</span>
                <span className="font-medium">
                  {inDate ? inDate.toLocaleDateString() : "-"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span>In:</span>
                <span>{inDate?.toLocaleTimeString() || "-"}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Out:</span>
                <span>{outDate?.toLocaleTimeString() || "-"}</span>
              </div>

              <div className="text-sm break-words">
                <span className="text-slate-500">Location:</span>{" "}
                {formatLocation(item.locationIn)}
              </div>

              <div className="flex justify-between">
                <span>Duration</span>
                <span>{duration === "-" ? "-" : `${duration}h`}</span>
              </div>

              <span
                className={`badge ${
                  item.status === "present"
                    ? "badge-success"
                    : "badge-muted"
                }`}
              >
                {item.status}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* ================= TABLE VIEW ================= */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b text-left text-slate-600">
              {showEmployee && <th className="py-3">Employee</th>}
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
                <td colSpan={showEmployee ? 7 : 6} className="py-6 text-slate-500">
                  No attendance records found.
                </td>
              </tr>
            )}

            {records.map((item, idx) => {
              const inDate = item.clockIn
                ? new Date(item.clockIn)
                : null;
              const outDate = item.clockOut
                ? new Date(item.clockOut)
                : null;

              const duration =
                inDate && outDate
                  ? (
                      (outDate - inDate) /
                      (1000 * 60 * 60)
                    ).toFixed(2)
                  : "-";

              return (
                <motion.tr
                  key={item._id}
                  variants={rowVariants}
                  initial="hidden"
                  animate="show"
                  transition={{ delay: idx * 0.03 }}
                  className="border-b transition hover:bg-cyan-50/40"
                >
                  {showEmployee && (
                    <td className="py-3">
                      <p className="font-medium text-slate-800">{item.user?.name || "-"}</p>
                      <p className="text-xs text-slate-500">{item.user?.email || "-"}</p>
                    </td>
                  )}
                  <td className="py-3 font-medium">
                    {inDate?.toLocaleDateString() || "-"}
                  </td>

                  <td className="py-3">
                    {inDate?.toLocaleTimeString() || "-"}
                  </td>

                  <td className="py-3">
                    {outDate?.toLocaleTimeString() || "-"}
                  </td>

                  <td className="py-3 max-w-[260px] break-words">
                    {formatLocation(item.locationIn)}
                  </td>

                  <td className="py-3">
                    {duration === "-" ? "-" : `${duration}h`}
                  </td>

                  <td className="py-3">
                    <span
                      className={`badge ${
                        item.status === "present"
                          ? "badge-success"
                          : "badge-muted"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTable;
