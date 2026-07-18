import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.register(form);
      login(data.token, data.user);
      navigate("/mon-espace");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-20">
      <h1 className="font-display text-3xl mb-2">Créer un compte élève</h1>
      <p className="text-ink/60 mb-8">Quelques secondes suffisent.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Nom complet</label>
          <input
            required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <input
            type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Numéro Orange Money (optionnel)</label>
          <input
            value={form.phone} placeholder="+223 70 00 00 00"
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Mot de passe</label>
          <input
            type="password" required minLength={6} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring"
          />
          <p className="text-xs text-ink/40 mt-1">6 caractères minimum.</p>
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full bg-clay text-cream py-3 rounded-full font-semibold hover:bg-ink transition focus-ring disabled:opacity-60"
        >
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-6">
        Déjà inscrit(e) ? <Link to="/connexion" className="text-clay underline">Se connecter</Link>
      </p>
    </div>
  );
}
