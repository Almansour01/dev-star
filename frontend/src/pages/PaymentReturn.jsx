import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../api.js";

export default function PaymentReturn() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");
  const [status, setStatus] = useState("pending");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await api.checkPaymentStatus(orderId);
        setStatus(res.status);
        if (res.status === "pending" && attempts < 10) {
          attempts++;
          setTimeout(poll, 2000);
        }
      } catch (e) {
        setError(e.message);
      }
    };
    poll();
  }, [orderId]);

  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      {status === "success" && (
        <>
          <div className="text-5xl mb-4">✅</div>
          <h1 className="font-display text-2xl mb-2">Paiement confirmé</h1>
          <p className="text-ink/60 mb-8">Votre abonnement est maintenant actif. Bon apprentissage !</p>
          <Link to="/mon-espace" className="bg-moss text-cream px-6 py-3 rounded-full font-semibold focus-ring">
            Accéder à mes formations
          </Link>
        </>
      )}
      {status === "pending" && (
        <>
          <div className="text-5xl mb-4">⏳</div>
          <h1 className="font-display text-2xl mb-2">Vérification du paiement...</h1>
          <p className="text-ink/60">Cela peut prendre quelques instants.</p>
        </>
      )}
      {status === "failed" && (
        <>
          <div className="text-5xl mb-4">❌</div>
          <h1 className="font-display text-2xl mb-2">Le paiement a échoué</h1>
          <p className="text-ink/60 mb-8">{error || "Veuillez réessayer."}</p>
          <Link to="/formations" className="bg-clay text-cream px-6 py-3 rounded-full font-semibold focus-ring">
            Retour aux formations
          </Link>
        </>
      )}
    </div>
  );
}
