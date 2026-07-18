import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import CourseCard from "../components/CourseCard.jsx";

export default function Home() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api.listCourses().then((d) => setCourses(d.courses.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      <section className="bogolan-pattern text-cream">
        <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="uppercase text-xs tracking-[0.3em] text-gold">Se former, à son rythme</span>
            <h1 className="font-display text-5xl leading-tight mt-4 mb-6">
              Apprenez avec des vidéos de formation, où que vous soyez.
            </h1>
            <p className="text-cream/80 mb-8">
              Créez votre compte, abonnez-vous à une formation et suivez les vidéos
              directement depuis votre téléphone. Paiement simple et rapide par Orange Money.
            </p>
            <div className="flex gap-4">
              <Link to="/formations" className="bg-gold text-ink px-6 py-3 rounded-full font-semibold focus-ring">
                Voir les formations
              </Link>
              <Link to="/inscription" className="border border-cream/40 px-6 py-3 rounded-full font-semibold focus-ring">
                Créer un compte
              </Link>
            </div>
          </div>
          <div className="bg-cream/5 border border-cream/20 rounded-2xl p-6">
            <p className="font-display text-lg mb-4">Comment ça marche</p>
            <ol className="space-y-4 text-sm text-cream/85">
              <li className="flex gap-3"><span className="text-gold font-display">01</span> Créez votre compte élève en quelques secondes.</li>
              <li className="flex gap-3"><span className="text-gold font-display">02</span> Choisissez une formation et payez l'abonnement par Orange Money.</li>
              <li className="flex gap-3"><span className="text-gold font-display">03</span> Regardez les vidéos à votre rythme, sur ordinateur ou mobile.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl">Formations disponibles</h2>
          <Link to="/formations" className="text-clay font-medium underline">Tout voir</Link>
        </div>
        {courses.length === 0 ? (
          <p className="text-ink/60">Aucune formation publiée pour le moment.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {courses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        )}
      </section>
    </div>
  );
}
