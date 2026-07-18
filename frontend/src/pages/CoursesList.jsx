import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import CourseCard from "../components/CourseCard.jsx";

export default function CoursesList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listCourses().then((d) => setCourses(d.courses)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="font-display text-4xl mb-2">Nos formations</h1>
      <p className="text-ink/60 mb-10">Choisissez une formation et abonnez-vous pour accéder aux vidéos.</p>
      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : courses.length === 0 ? (
        <p className="text-ink/60">Aucune formation publiée pour le moment.</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {courses.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      )}
    </div>
  );
}
