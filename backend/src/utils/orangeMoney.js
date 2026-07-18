import fetch from "node-fetch";

// Documentation officielle : https://developer.orange.com/apis/om-webpay
// Ce module fonctionne en "mode simulation" tant que les variables d'environnement
// ORANGE_MONEY_CLIENT_ID / ORANGE_MONEY_CLIENT_SECRET / ORANGE_MONEY_MERCHANT_KEY
// ne sont pas renseignées, ce qui permet de tester toute l'application sans compte marchand réel.

const CLIENT_ID = process.env.ORANGE_MONEY_CLIENT_ID;
const CLIENT_SECRET = process.env.ORANGE_MONEY_CLIENT_SECRET;
const MERCHANT_KEY = process.env.ORANGE_MONEY_MERCHANT_KEY;
const OM_ENV = process.env.ORANGE_MONEY_ENV || "mali"; // ex: mali, senegal, cotedivoire...

export const isSimulationMode = !CLIENT_ID || !CLIENT_SECRET || !MERCHANT_KEY;

async function getAccessToken() {
  const basic = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");
  const resp = await fetch("https://api.orange.com/oauth/v3/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!resp.ok) throw new Error("Impossible d'obtenir le jeton Orange Money.");
  const data = await resp.json();
  return data.access_token;
}

/**
 * Initie un paiement Orange Money Web.
 * En mode simulation, renvoie directement une URL de paiement factice gérée par notre propre backend,
 * afin que le parcours complet (redirection -> retour -> validation de l'abonnement) puisse être testé.
 */
export async function initiatePayment({ orderId, amount, returnUrl, cancelUrl, notifUrl, reference }) {
  if (isSimulationMode) {
    return {
      payToken: "SIMULATION-" + orderId,
      paymentUrl: `${process.env.FRONTEND_URL}/paiement-simulation?order_id=${orderId}&amount=${amount}`,
    };
  }

  const accessToken = await getAccessToken();
  const resp = await fetch(
    `https://api.orange.com/orange-money-webpay/${OM_ENV}/v1/webpayment`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        merchant_key: MERCHANT_KEY,
        currency: "OUV", // unité Orange Money (le montant réel est en devise locale)
        order_id: orderId,
        amount,
        return_url: returnUrl,
        cancel_url: cancelUrl,
        notif_url: notifUrl,
        lang: "fr",
        reference: reference || orderId,
      }),
    }
  );
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error("Échec de l'initialisation du paiement Orange Money: " + text);
  }
  const data = await resp.json();
  return { payToken: data.pay_token, paymentUrl: data.payment_url };
}

/** Vérifie le statut réel d'une transaction auprès d'Orange Money. */
export async function checkTransactionStatus({ orderId, amount, payToken }) {
  if (isSimulationMode) {
    // En simulation, on considère le paiement réussi (le frontend simule le clic "payer").
    return { status: "SUCCESS" };
  }
  const accessToken = await getAccessToken();
  const resp = await fetch(
    `https://api.orange.com/orange-money-webpay/${OM_ENV}/v1/transactionstatus`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ order_id: orderId, amount, pay_token: payToken }),
    }
  );
  if (!resp.ok) throw new Error("Impossible de vérifier la transaction.");
  const data = await resp.json();
  return { status: data.status }; // 'SUCCESS' | 'FAILED' | 'PENDING' | 'EXPIRED'
}
