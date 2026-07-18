import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function PaymentSimulation() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("order_id");
  const amount = params.get("amount");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  function handlePay(e) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      navigate(`/paiement-retour?order_id=${orderId}`);
    }, 1200);
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-20">
      <div className="border-2 border-dashed border-clay/40 rounded-xl p-4 mb-6 text-xs text-clay bg-clay/5">
        Mode simulation — aucun vrai paiement n'est effectué. Configurez vos clés Orange Money
        dans le fichier .env du backend pour activer les paiements réels.
      </div>
      <div className="bg-[#FF6600] text-white rounded-2xl p-6">
        <p className="font-display text-xl mb-1">Orange Money</p>
        <p className="text-sm opacity-90 mb-6">Paiement sécurisé</p>
        <p className="text-3xl font-semibold mb-6">{Number(amount).toLocaleString("fr-FR")} FCFA</p>
        <form onSubmit={handlePay} className="space-y-3">
          <input
            required placeholder="Code secret Orange Money" value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-lg px-4 py-3 text-ink focus-ring"
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-ink text-cream py-3 rounded-lg font-semibold disabled:opacity-60"
          >
            {loading ? "Traitement..." : "Confirmer le paiement"}
          </button>
        </form>
      </div>
    </div>
  );
}
