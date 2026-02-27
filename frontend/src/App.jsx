import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import History from "./pages/History";
import { useAuth } from "./context/AuthContext";

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute roles={["employee"]} />}>
        <Route path="/employee" element={<EmployeeDashboard />} />
      </Route>

      <Route element={<ProtectedRoute roles={["manager"]} />}>
        <Route path="/manager" element={<ManagerDashboard />} />
      </Route>

      <Route element={<ProtectedRoute roles={["employee", "manager"]} />}>
        <Route path="/history" element={<History />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? (user.role === "manager" ? "/manager" : "/employee") : "/login"} replace />}
      />
    </Routes>
  );
};

export default App;