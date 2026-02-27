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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* HEADER CARD */}
      <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* LEFT SIDE */}
        <div className="w-full sm:w-auto">
          <h2 className="section-title text-lg sm:text-xl">
            Attendance History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review shifts and export reports
          </p>
        </div>

        {/* RIGHT SIDE BUTTONS */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="btn-secondary w-full sm:w-auto"
            onClick={() => exportFile("csv")}
          >
            Export CSV
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full sm:w-auto"
            onClick={() => exportFile("pdf")}
          >
            Export PDF
          </motion.button>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="w-full">
        <AttendanceTable records={records} />
      </div>
    </motion.div>
  </Layout>
);
};

export default History;