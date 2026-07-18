import React from "react";
import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <Link
      to={`/formations/${course.id}`}
      className="block bg-white border border-ink/10 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all focus-ring"
    >
      <div className="h-36 bg-moss flex items-end p-4">
        <span className="text-cream/70 text-xs uppercase tracking-widest">
          {course.billing_period === "mensuel" ? "Abonnement mensuel" : "Accès unique"}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl mb-1">{course.title}</h3>
        <p className="text-sm text-ink/70 line-clamp-2 mb-4">{course.description}</p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-clay">
            {course.price.toLocaleString("fr-FR")} FCFA
            {course.billing_period === "mensuel" ? " / mois" : ""}
          </span>
          <span className="text-sm font-medium underline">Voir la formation</span>
        </div>
      </div>
    </Link>
  );
}
