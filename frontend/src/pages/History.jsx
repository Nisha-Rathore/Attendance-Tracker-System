import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";
import Layout from "../components/Layout";
import AttendanceTable from "../components/AttendanceTable";

const History = () => {
  const [records, setRecords] = useState([]);

  const fetchHistory = async () => {
    const { data } = await api.get("/attendance/history");
    setRecords(data.records);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const exportFile = async (type) => {
    const response = await api.get(`/export/${type}`, { responseType: "blob" });
    const blob = new Blob([response.data], { type: type === "csv" ? "text/csv" : "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance.${type}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Attendance History</h2>
            <p className="mt-1 text-sm text-slate-500">Review shifts and export reports</p>
          </div>
          <div className="flex gap-2">
            <motion.button whileHover={{ y: -1 }} className="btn-secondary" onClick={() => exportFile("csv")}>Export CSV</motion.button>
            <motion.button whileHover={{ y: -1 }} className="btn-primary" onClick={() => exportFile("pdf")}>Export PDF</motion.button>
          </div>
        </div>
        <AttendanceTable records={records} />
      </motion.div>
    </Layout>
  );
};

export default History;