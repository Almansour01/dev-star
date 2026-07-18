import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [streamSrc, setStreamSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  async function load() {
    setLoading(true);
    try {
      const { course } = await api.getCourse(id);
      setCourse(course);

      if (user) {
        const { subscriptions } = await api.mySubscriptions();
        const sub = subscriptions.find((s) => s.course_id === Number(id) && s.status === "active");
        setIsSubscribed(!!sub || user.role === "admin");
        if (sub || user.role === "admin") {
          const { videos } = await api.getCourseVideos(id);
          setVideos(videos);
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function openVideo(video) {
    setActiveVideo(video);
    setStreamSrc(null);
    const info = await api.getStreamInfo(video.id);
    setStreamSrc(info);
  }

  async function handleSubscribe() {
    if (!user) return navigate("/connexion");
    setPayLoading(true);
    setError("");
    try {
      const { paymentUrl } = await api.initiatePayment(course.id);
      window.location.href = paymentUrl;
    } catch (e) {
      setError(e.message);
      setPayLoading(false);
    }
  }

  if (loading) return <div className="py-24 text-center text-ink/50">Chargement...</div>;
  if (!course) return <div className="py-24 text-center text-ink/50">Formation introuvable.</div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <Link to="/formations" className="text-sm text-ink/50 hover:text-clay">&larr; Retour aux formations</Link>
      <div className="grid md:grid-cols-3 gap-10 mt-4">
        <div className="md:col-span-2">
          <h1 className="font-display text-4xl mb-4">{course.title}</h1>
          <p className="text-ink/70 mb-8 whitespace-pre-line">{course.description}</p>

          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          {isSubscribed ? (
            <div>
              <h2 className="font-display text-2xl mb-4">Vidéos de la formation</h2>
              {activeVideo && (
                <div className="mb-6 bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
                  {streamSrc ? (
                    streamSrc.type === "file" ? (
                      <video controls className="w-full h-full" src={streamSrc.src} />
                    ) : (
                      <iframe
                        className="w-full h-full"
                        src={streamSrc.src}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    )
                  ) : (
                    <span className="text-cream/60 text-sm">Chargement de la vidéo...</span>
                  )}
                </div>
              )}
              <ul className="divide-y divide-ink/10 border border-ink/10 rounded-xl overflow-hidden">
                {videos.map((v, i) => (
                  <li key={v.id}>
                    <button
                      onClick={() => openVideo(v)}
                      className={`w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-cream focus-ring ${activeVideo?.id === v.id ? "bg-cream" : "bg-white"}`}
                    >
                      <span className="font-display text-clay">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="font-medium">{v.title}</p>
                        {v.description && <p className="text-xs text-ink/60">{v.description}</p>}
                      </div>
                    </button>
                  </li>
                ))}
                {videos.length === 0 && (
                  <li className="px-5 py-4 text-ink/50 text-sm">Aucune vidéo n'a encore été ajoutée à cette formation.</li>
                )}
              </ul>
            </div>
          ) : (
            <div className="bg-moss/5 border border-moss/20 rounded-xl p-6 text-sm text-ink/70">
              Abonnez-vous pour débloquer l'accès aux {course.video_count} vidéo(s) de cette formation.
            </div>
          )}
        </div>

        <aside className="bg-white border border-ink/10 rounded-2xl p-6 h-fit sticky top-6">
          <p className="text-xs uppercase tracking-widest text-ink/50 mb-2">
            {course.billing_period === "mensuel" ? "Abonnement mensuel" : "Accès unique"}
          </p>
          <p className="font-display text-3xl text-clay mb-6">
            {course.price.toLocaleString("fr-FR")} FCFA
            {course.billing_period === "mensuel" && <span className="text-base text-ink/50"> / mois</span>}
          </p>
          {isSubscribed ? (
            <p className="text-moss font-medium">Vous êtes abonné(e) à cette formation.</p>
          ) : (
            <button
              onClick={handleSubscribe}
              disabled={payLoading}
              className="w-full bg-clay text-cream py-3 rounded-full font-semibold hover:bg-ink transition focus-ring disabled:opacity-60"
            >
              {payLoading ? "Redirection..." : "S'abonner avec Orange Money"}
            </button>
          )}
          <p className="text-xs text-ink/40 mt-4">Paiement sécurisé via Orange Money.</p>
        </aside>
      </div>
    </div>
  );
}
