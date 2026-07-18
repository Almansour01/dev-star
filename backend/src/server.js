import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import paymentRoutes from "./routes/payments.js";
import { isSimulationMode } from "./utils/orangeMoney.js";
import "./db/index.js"; // initialise la base de données au démarrage

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, orangeMoneySimulation: isSimulationMode });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Serveur backend démarré sur http://localhost:${PORT}`);
  if (isSimulationMode) {
    console.log("⚠️  Orange Money en MODE SIMULATION (aucune clé API configurée). Voir .env.example.");
  }
});
