import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(form);
      login(data.token, data.user);
      navigate(location.state?.from || "/mon-espace");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-20">
      <h1 className="font-display text-3xl mb-2">Connexion</h1>
      <p className="text-ink/60 mb-8">Accédez à vos formations.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Email</label>
          <input
            type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mot de passe</label>
          <input
            type="password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full bg-ink text-cream py-3 rounded-full font-semibold hover:bg-moss transition focus-ring disabled:opacity-60"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-6">
        Pas encore de compte ? <Link to="/inscription" className="text-clay underline">Créer un compte</Link>
      </p>
    </div>
  );
}
