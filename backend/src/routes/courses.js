import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { db } from "../db/index.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "..", "uploads", "videos");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 1024 }, // 1 Go max par vidéo
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("video/")) {
      return cb(new Error("Seuls les fichiers vidéo sont acceptés."));
    }
    cb(null, true);
  },
});

const router = Router();

function hasActiveSubscription(userId, courseId) {
  const sub = db
    .prepare(
      `SELECT * FROM subscriptions WHERE user_id = ? AND course_id = ? AND status = 'active'
       AND (end_date IS NULL OR end_date >= datetime('now'))`
    )
    .get(userId, courseId);
  return !!sub;
}

// Liste publique des formations
router.get("/", (req, res) => {
  const courses = db
    .prepare("SELECT id, title, description, price, billing_period, cover_image FROM courses WHERE published = 1")
    .all();
  res.json({ courses });
});

// Détail d'une formation (public), + statut d'abonnement si connecté
router.get("/:id", (req, res) => {
  const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(req.params.id);
  if (!course) return res.status(404).json({ error: "Formation introuvable." });
  const videoCount = db
    .prepare("SELECT COUNT(*) as c FROM videos WHERE course_id = ?")
    .get(course.id).c;
  res.json({ course: { ...course, video_count: videoCount } });
});

// Liste des vidéos d'une formation - réservé aux abonnés actifs (ou admin)
router.get("/:id/videos", requireAuth, (req, res) => {
  const courseId = req.params.id;
  if (req.user.role !== "admin" && !hasActiveSubscription(req.user.id, courseId)) {
    return res.status(403).json({ error: "Abonnement requis pour accéder à ces vidéos." });
  }
  const videos = db
    .prepare("SELECT id, title, description, video_type, order_index FROM videos WHERE course_id = ? ORDER BY order_index ASC, id ASC")
    .all(courseId);
  res.json({ videos });
});

// Récupérer l'URL/lien de lecture d'une vidéo précise - réservé aux abonnés
router.get("/videos/:videoId/stream-info", requireAuth, (req, res) => {
  const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.videoId);
  if (!video) return res.status(404).json({ error: "Vidéo introuvable." });
  if (req.user.role !== "admin" && !hasActiveSubscription(req.user.id, video.course_id)) {
    return res.status(403).json({ error: "Abonnement requis." });
  }
  if (video.video_type === "url") {
    return res.json({ type: "url", src: video.video_source });
  }
  // fichier local -> URL relative servie par /uploads (protégée en amont par cette route)
  return res.json({ type: "file", src: `/api/courses/videos/${video.id}/file` });
});

// Diffusion du fichier vidéo local avec support du "range" (streaming)
router.get("/videos/:videoId/file", requireAuth, (req, res) => {
  const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.videoId);
  if (!video || video.video_type !== "file") return res.status(404).end();
  if (req.user.role !== "admin" && !hasActiveSubscription(req.user.id, video.course_id)) {
    return res.status(403).end();
  }
  const filePath = path.join(uploadsDir, video.video_source);
  if (!fs.existsSync(filePath)) return res.status(404).end();

  const stat = fs.statSync(filePath);
  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, { "Content-Length": stat.size, "Content-Type": "video/mp4" });
    return fs.createReadStream(filePath).pipe(res);
  }
  const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
  const start = parseInt(startStr, 10);
  const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
  const chunkSize = end - start + 1;
  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${stat.size}`,
    "Accept-Ranges": "bytes",
    "Content-Length": chunkSize,
    "Content-Type": "video/mp4",
  });
  fs.createReadStream(filePath, { start, end }).pipe(res);
});

// ---- Routes ADMIN ----

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { title, description, price, billing_period, cover_image } = req.body;
  if (!title || price === undefined) {
    return res.status(400).json({ error: "Titre et prix sont requis." });
  }
  const info = db
    .prepare(
      "INSERT INTO courses (title, description, price, billing_period, cover_image) VALUES (?, ?, ?, ?, ?)"
    )
    .run(title, description || "", price, billing_period || "mensuel", cover_image || null);
  const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ course });
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const { title, description, price, billing_period, cover_image, published } = req.body;
  const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(req.params.id);
  if (!course) return res.status(404).json({ error: "Formation introuvable." });
  db.prepare(
    `UPDATE courses SET title=?, description=?, price=?, billing_period=?, cover_image=?, published=? WHERE id=?`
  ).run(
    title ?? course.title,
    description ?? course.description,
    price ?? course.price,
    billing_period ?? course.billing_period,
    cover_image ?? course.cover_image,
    published ?? course.published,
    req.params.id
  );
  const updated = db.prepare("SELECT * FROM courses WHERE id = ?").get(req.params.id);
  res.json({ course: updated });
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.prepare("DELETE FROM courses WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// Admin: liste TOUTES les vidéos d'une formation (sans exiger d'abonnement)
router.get("/:id/videos/admin", requireAuth, requireAdmin, (req, res) => {
  const videos = db
    .prepare("SELECT * FROM videos WHERE course_id = ? ORDER BY order_index ASC, id ASC")
    .all(req.params.id);
  res.json({ videos });
});

// Admin: ajouter une vidéo par URL externe (YouTube, Vimeo, etc.)
router.post("/:id/videos/url", requireAuth, requireAdmin, (req, res) => {
  const { title, description, url, order_index } = req.body;
  if (!title || !url) return res.status(400).json({ error: "Titre et URL requis." });
  const info = db
    .prepare(
      "INSERT INTO videos (course_id, title, description, video_type, video_source, order_index) VALUES (?, ?, ?, 'url', ?, ?)"
    )
    .run(req.params.id, title, description || "", url, order_index || 0);
  const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ video });
});

// Admin: uploader un fichier vidéo directement
router.post("/:id/videos/upload", requireAuth, requireAdmin, upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Aucun fichier reçu." });
  const { title, description, order_index } = req.body;
  const info = db
    .prepare(
      "INSERT INTO videos (course_id, title, description, video_type, video_source, order_index) VALUES (?, ?, ?, 'file', ?, ?)"
    )
    .run(req.params.id, title || req.file.originalname, description || "", req.file.filename, order_index || 0);
  const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ video });
});

router.delete("/videos/:videoId", requireAuth, requireAdmin, (req, res) => {
  const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.videoId);
  if (video && video.video_type === "file") {
    const filePath = path.join(uploadsDir, video.video_source);
    fs.existsSync(filePath) && fs.unlinkSync(filePath);
  }
  db.prepare("DELETE FROM videos WHERE id = ?").run(req.params.videoId);
  res.json({ ok: true });
});

// Admin: liste des abonnés d'une formation
router.get("/:id/subscribers", requireAuth, requireAdmin, (req, res) => {
  const subs = db
    .prepare(
      `SELECT s.*, u.name, u.email FROM subscriptions s JOIN users u ON u.id = s.user_id WHERE s.course_id = ? ORDER BY s.created_at DESC`
    )
    .all(req.params.id);
  res.json({ subscribers: subs });
});

export default router;
