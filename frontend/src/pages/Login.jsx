import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }

    try {
      const { data } = await api.post("/auth/login", form);
      login(data.token, data.user);
      navigate(data.user.role === "manager" ? "/manager" : "/employee");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="grid min-h-screen items-center gap-8 px-4 py-8 lg:grid-cols-2 lg:px-10">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="hidden rounded-2xl border border-white/60 bg-gradient-to-br from-cyan-500 to-blue-700 p-10 text-white shadow-xl lg:block"
      >
        <h1 className="text-4xl font-black leading-tight">Track time with clarity and speed.</h1>
        <p className="mt-4 max-w-md text-sm text-blue-100">
          Clock in with location, keep attendance history organized, and give managers a realtime operating view.
        </p>
      </motion.section>

      <motion.form
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        onSubmit={submit}
        className="card mx-auto w-full max-w-md space-y-4"
      >
        <div>
          <h2 className="section-title">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">Login to your account</p>
        </div>
        {error && <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}
        <input className="input-base" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input-base" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn-primary w-full" type="submit">Login</button>
        <p className="text-sm text-slate-600">No account? <Link className="font-semibold text-brand-700" to="/register">Register</Link></p>
      </motion.form>
    </div>
  );
};

export default Login;
