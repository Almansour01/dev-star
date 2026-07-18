import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MySpace() {
  const { user } = useAuth();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.mySubscriptions().then((d) => setSubs(d.subscriptions)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="font-display text-3xl mb-1">Bonjour {user?.name.split(" ")[0]} 👋</h1>
      <p className="text-ink/60 mb-10">Voici vos formations.</p>

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : subs.length === 0 ? (
        <div className="bg-white border border-ink/10 rounded-xl p-8 text-center">
          <p className="text-ink/60 mb-4">Vous n'êtes abonné(e) à aucune formation pour l'instant.</p>
          <Link to="/formations" className="text-clay underline font-medium">Découvrir les formations</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {subs.map((s) => (
            <Link
              key={s.id} to={`/formations/${s.course_id}`}
              className="flex items-center justify-between bg-white border border-ink/10 rounded-xl p-5 hover:shadow-md transition focus-ring"
            >
              <div>
                <p className="font-display text-lg">{s.title}</p>
                <p className="text-xs text-ink/50 mt-1">
                  {s.status === "active" ? "Abonnement actif" : s.status === "pending" ? "En attente de paiement" : "Expiré"}
                  {s.end_date && s.billing_period === "mensuel" && ` · jusqu'au ${new Date(s.end_date).toLocaleDateString("fr-FR")}`}
                </p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${s.status === "active" ? "bg-moss/10 text-moss" : "bg-gold/20 text-clay"}`}>
                {s.status === "active" ? "Actif" : s.status === "pending" ? "En attente" : "Expiré"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
