import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "employee" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password) {
      setError("All fields are required.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      const { data } = await api.post("/auth/register", form);
      login(data.token, data.user);
      navigate(data.user.role === "manager" ? "/manager" : "/employee");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="grid min-h-screen items-center gap-8 px-4 py-8 lg:grid-cols-2 lg:px-10">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="hidden rounded-2xl border border-white/60 bg-gradient-to-br from-cyan-500 to-blue-700 p-10 text-white shadow-xl lg:block"
      >
        <h1 className="text-4xl font-black leading-tight">Build reliable attendance from day one.</h1>
        <p className="mt-4 max-w-md text-sm text-blue-100">
          Create your employee or manager account and start tracking attendance with realtime synchronization.
        </p>
      </motion.section>

      <motion.form
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        onSubmit={submit}
        className="card mx-auto w-full max-w-md space-y-4"
      >
        <div>
          <h2 className="section-title">Create account</h2>
          <p className="mt-1 text-sm text-slate-500">Set up your attendance workspace</p>
        </div>
        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}
        <input className="input-base" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input-base" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input-base" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className="input-base" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
        </select>
        <button className="btn-primary w-full" type="submit">Create account</button>
        <p className="text-sm text-slate-600">Have an account? <Link className="font-semibold text-brand-700" to="/login">Login</Link></p>
      </motion.form>
    </div>
  );
};

export default Register;
