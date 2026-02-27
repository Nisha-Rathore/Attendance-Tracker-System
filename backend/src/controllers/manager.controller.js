import User from "../models/User.js";
import Attendance from "../models/Attendance.js";

const start = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const end = () => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

export const getDashboard = async (req, res) => {
  const filter = req.query.filter || "all";

  const employees = await User.find({ role: "employee" }).select("name email");
  const todayRecords = await Attendance.find({ clockIn: { $gte: start(), $lte: end() } }).sort({ clockIn: -1 });

  const latestByUser = new Map();
  for (const record of todayRecords) {
    const key = String(record.user);
    if (!latestByUser.has(key)) {
      latestByUser.set(key, record);
    }
  }

  let rows = employees.map((emp) => {
    const today = latestByUser.get(String(emp._id));
    const status = today && !today.clockOut ? "present" : "absent";

    return {
      userId: emp._id,
      name: emp.name,
      email: emp.email,
      status,
      today: today || null
    };
  });

  if (filter === "present") rows = rows.filter((r) => r.status === "present");
  if (filter === "absent") rows = rows.filter((r) => r.status === "absent");
  if (filter === "today") rows = rows.filter((r) => Boolean(r.today));

  res.json({ employees: rows });
};