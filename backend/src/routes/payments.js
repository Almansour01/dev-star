import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";
import { initiatePayment, checkTransactionStatus, isSimulationMode } from "../utils/orangeMoney.js";

const router = Router();

function activateSubscription(userId, courseId, billingPeriod) {
  const now = new Date();
  const end = new Date(now);
  if (billingPeriod === "mensuel") end.setMonth(end.getMonth() + 1);
  else end.setFullYear(end.getFullYear() + 100); // "unique" = accès permanent

  const existing = db
    .prepare("SELECT id FROM subscriptions WHERE user_id = ? AND course_id = ?")
    .get(userId, courseId);
  if (existing) {
    db.prepare(
      "UPDATE subscriptions SET status='active', start_date=?, end_date=? WHERE id=?"
    ).run(now.toISOString(), end.toISOString(), existing.id);
  } else {
    db.prepare(
      "INSERT INTO subscriptions (user_id, course_id, status, start_date, end_date) VALUES (?, ?, 'active', ?, ?)"
    ).run(userId, courseId, now.toISOString(), end.toISOString());
  }
}

// Démarrer un paiement pour s'abonner à une formation
router.post("/orange-money/initiate", requireAuth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(courseId);
    if (!course) return res.status(404).json({ error: "Formation introuvable." });

    const orderId = uuidv4();
    const { payToken, paymentUrl } = await initiatePayment({
      orderId,
      amount: course.price,
      returnUrl: `${process.env.FRONTEND_URL}/paiement-retour?order_id=${orderId}`,
      cancelUrl: `${process.env.FRONTEND_URL}/paiement-annule?order_id=${orderId}`,
      notifUrl: `${req.protocol}://${req.get("host")}/api/payments/orange-money/callback`,
      reference: `Abonnement - ${course.title}`,
    });

    db.prepare(
      "INSERT INTO payments (user_id, course_id, amount, order_id, pay_token, status) VALUES (?, ?, ?, ?, ?, 'pending')"
    ).run(req.user.id, course.id, course.price, orderId, payToken);

    res.json({ paymentUrl, orderId, simulation: isSimulationMode });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Erreur lors de l'initialisation du paiement." });
  }
});

// Webhook appelé par Orange Money pour notifier le résultat (mode production)
router.post("/orange-money/callback", async (req, res) => {
  try {
    const { order_id, status } = req.body;
    const payment = db.prepare("SELECT * FROM payments WHERE order_id = ?").get(order_id);
    if (!payment) return res.status(404).end();

    if (status === "SUCCESS") {
      db.prepare("UPDATE payments SET status='success', updated_at=datetime('now') WHERE id=?").run(payment.id);
      const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(payment.course_id);
      activateSubscription(payment.user_id, payment.course_id, course.billing_period);
    } else if (status === "FAILED" || status === "EXPIRED") {
      db.prepare("UPDATE payments SET status='failed', updated_at=datetime('now') WHERE id=?").run(payment.id);
    }
    res.status(200).end();
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

// Le frontend appelle cette route après retour de paiement pour vérifier/finaliser le statut
router.get("/orange-money/status/:orderId", requireAuth, async (req, res) => {
  try {
    const payment = db.prepare("SELECT * FROM payments WHERE order_id = ?").get(req.params.orderId);
    if (!payment) return res.status(404).json({ error: "Paiement introuvable." });
    if (payment.user_id !== req.user.id) return res.status(403).json({ error: "Accès refusé." });

    if (payment.status === "success") {
      return res.json({ status: "success" });
    }

    const result = await checkTransactionStatus({
      orderId: payment.order_id,
      amount: payment.amount,
      payToken: payment.pay_token,
    });

    if (result.status === "SUCCESS") {
      db.prepare("UPDATE payments SET status='success', updated_at=datetime('now') WHERE id=?").run(payment.id);
      const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(payment.course_id);
      activateSubscription(payment.user_id, payment.course_id, course.billing_period);
      return res.json({ status: "success" });
    }
    if (result.status === "FAILED" || result.status === "EXPIRED") {
      db.prepare("UPDATE payments SET status='failed', updated_at=datetime('now') WHERE id=?").run(payment.id);
      return res.json({ status: "failed" });
    }
    res.json({ status: "pending" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la vérification du paiement." });
  }
});

// Mes abonnements
router.get("/my-subscriptions", requireAuth, (req, res) => {
  const subs = db
    .prepare(
      `SELECT s.*, c.title, c.description, c.price, c.billing_period, c.cover_image
       FROM subscriptions s JOIN courses c ON c.id = s.course_id
       WHERE s.user_id = ? ORDER BY s.created_at DESC`
    )
    .all(req.user.id);
  res.json({ subscriptions: subs });
});

export default router;
