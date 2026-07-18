import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price: "", billing_period: "mensuel" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  function load() {
    setLoading(true);
    api.listCourses().then((d) => setCourses(d.courses)).finally(() => setLoading(false));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.createCourse({ ...form, price: Number(form.price) });
      setForm({ title: "", description: "", price: "", billing_period: "mensuel" });
      setShowForm(false);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer cette formation et toutes ses vidéos ?")) return;
    await api.deleteCourse(id);
    load();
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Administration</h1>
          <p className="text-ink/60">Gérez vos formations et vidéos.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="bg-ink text-cream px-5 py-2.5 rounded-full font-semibold focus-ring"
        >
          {showForm ? "Annuler" : "+ Nouvelle formation"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-ink/10 rounded-xl p-6 mb-10 space-y-4">
          <div>
            <label className="text-sm font-medium">Titre</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring" />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3} className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Prix (FCFA)</label>
              <input required type="number" min="0" value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring" />
            </div>
            <div>
              <label className="text-sm font-medium">Type d'abonnement</label>
              <select value={form.billing_period} onChange={(e) => setForm({ ...form, billing_period: e.target.value })}
                className="mt-1 w-full border border-ink/20 rounded-lg px-4 py-2 focus-ring">
                <option value="mensuel">Mensuel (renouvelable)</option>
                <option value="unique">Paiement unique (accès permanent)</option>
              </select>
            </div>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={saving}
            className="bg-clay text-cream px-6 py-2.5 rounded-full font-semibold focus-ring disabled:opacity-60">
            {saving ? "Création..." : "Créer la formation"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : (
        <div className="divide-y divide-ink/10 border border-ink/10 rounded-xl overflow-hidden bg-white">
          {courses.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="text-xs text-ink/50">{c.price.toLocaleString("fr-FR")} FCFA · {c.billing_period}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <Link to={`/admin/formations/${c.id}`} className="text-clay underline font-medium focus-ring">Gérer</Link>
                <button onClick={() => handleDelete(c.id)} className="text-red-600 focus-ring">Supprimer</button>
              </div>
            </div>
          ))}
          {courses.length === 0 && <p className="px-5 py-6 text-ink/50 text-sm">Aucune formation créée.</p>}
        </div>
      )}
    </div>
  );
}
