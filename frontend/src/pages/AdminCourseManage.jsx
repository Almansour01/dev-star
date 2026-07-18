import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, uploadVideoFile } from "../api.js";

export default function AdminCourseManage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [tab, setTab] = useState("videos");
  const [urlForm, setUrlForm] = useState({ title: "", description: "", url: "" });
  const [file, setFile] = useState(null);
  const [fileTitle, setFileTitle] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadProgressLabel, setUploadProgressLabel] = useState("");

  useEffect(() => { load(); }, [id]);

  function load() {
    api.getCourse(id).then((d) => setCourse(d.course));
    api.adminListVideos(id).then((d) => setVideos(d.videos));
    api.listSubscribers(id).then((d) => setSubscribers(d.subscribers));
  }

  async function handleAddUrl(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.addVideoUrl(id, { ...urlForm, order_index: videos.length });
      setUrlForm({ title: "", description: "", url: "" });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadFile(e) {
    e.preventDefault();
    if (!file) return;
    setSaving(true);
    setError("");
    setUploadProgressLabel("Envoi en cours...");
    try {
      const fd = new FormData();
      fd.append("video", file);
      fd.append("title", fileTitle || file.name);
      fd.append("order_index", videos.length);
      await uploadVideoFile(id, fd);
      setFile(null);
      setFileTitle("");
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
      setUploadProgressLabel("");
    }
  }

  async function handleDeleteVideo(videoId) {
    if (!confirm("Supprimer cette vidéo ?")) return;
    await api.deleteVideo(videoId);
    load();
  }

  if (!course) return <div className="py-24 text-center text-ink/50">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <Link to="/admin" className="text-sm text-ink/50 hover:text-clay">&larr; Toutes les formations</Link>
      <h1 className="font-display text-3xl mt-2 mb-8">{course.title}</h1>

      <div className="flex gap-6 border-b border-ink/10 mb-8">
        <button onClick={() => setTab("videos")}
          className={`pb-3 font-medium focus-ring ${tab === "videos" ? "border-b-2 border-clay text-clay" : "text-ink/50"}`}>
          Vidéos ({videos.length})
        </button>
        <button onClick={() => setTab("subscribers")}
          className={`pb-3 font-medium focus-ring ${tab === "subscribers" ? "border-b-2 border-clay text-clay" : "text-ink/50"}`}>
          Abonnés ({subscribers.length})
        </button>
      </div>

      {tab === "videos" && (
        <div className="space-y-10">
          <div className="grid md:grid-cols-2 gap-6">
            <form onSubmit={handleAddUrl} className="bg-white border border-ink/10 rounded-xl p-5 space-y-3">
              <p className="font-medium mb-1">Ajouter une vidéo par lien (YouTube, Vimeo...)</p>
              <input required placeholder="Titre" value={urlForm.title}
                onChange={(e) => setUrlForm({ ...urlForm, title: e.target.value })}
                className="w-full border border-ink/20 rounded-lg px-3 py-2 text-sm focus-ring" />
              <input required placeholder="URL d'intégration (embed)" value={urlForm.url}
                onChange={(e) => setUrlForm({ ...urlForm, url: e.target.value })}
                className="w-full border border-ink/20 rounded-lg px-3 py-2 text-sm focus-ring" />
              <textarea placeholder="Description (optionnel)" value={urlForm.description}
                onChange={(e) => setUrlForm({ ...urlForm, description: e.target.value })}
                className="w-full border border-ink/20 rounded-lg px-3 py-2 text-sm focus-ring" rows={2} />
              <button disabled={saving} className="bg-ink text-cream px-4 py-2 rounded-full text-sm font-semibold focus-ring">
                Ajouter le lien
              </button>
            </form>

            <form onSubmit={handleUploadFile} className="bg-white border border-ink/10 rounded-xl p-5 space-y-3">
              <p className="font-medium mb-1">Ou envoyer un fichier vidéo</p>
              <input placeholder="Titre (optionnel)" value={fileTitle}
                onChange={(e) => setFileTitle(e.target.value)}
                className="w-full border border-ink/20 rounded-lg px-3 py-2 text-sm focus-ring" />
              <input required type="file" accept="video/*" onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-sm" />
              <button disabled={saving} className="bg-ink text-cream px-4 py-2 rounded-full text-sm font-semibold focus-ring">
                {uploadProgressLabel || "Envoyer la vidéo"}
              </button>
            </form>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <ul className="divide-y divide-ink/10 border border-ink/10 rounded-xl overflow-hidden bg-white">
            {videos.map((v, i) => (
              <li key={v.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium">{String(i + 1).padStart(2, "0")} · {v.title}</p>
                  <p className="text-xs text-ink/50">{v.video_type === "file" ? "Fichier téléversé" : "Lien externe"}</p>
                </div>
                <button onClick={() => handleDeleteVideo(v.id)} className="text-red-600 text-sm focus-ring">Supprimer</button>
              </li>
            ))}
            {videos.length === 0 && <li className="px-5 py-6 text-ink/50 text-sm">Aucune vidéo pour l'instant.</li>}
          </ul>
        </div>
      )}

      {tab === "subscribers" && (
        <ul className="divide-y divide-ink/10 border border-ink/10 rounded-xl overflow-hidden bg-white">
          {subscribers.map((s) => (
            <li key={s.id} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="text-xs text-ink/50">{s.email}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${s.status === "active" ? "bg-moss/10 text-moss" : "bg-gold/20 text-clay"}`}>
                {s.status}
              </span>
            </li>
          ))}
          {subscribers.length === 0 && <li className="px-5 py-6 text-ink/50 text-sm">Aucun abonné pour l'instant.</li>}
        </ul>
      )}
    </div>
  );
}
