import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-ink text-cream">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl tracking-tight">
          Dev<span className="text-gold">-Star</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link to="/formations" className="hover:text-gold focus-ring">Formations</Link>
          {user && (
            <Link to="/mon-espace" className="hover:text-gold focus-ring">Mon espace</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="hover:text-gold focus-ring">Administration</Link>
          )}
          {!user ? (
            <>
              <Link to="/connexion" className="hover:text-gold focus-ring">Connexion</Link>
              <Link
                to="/inscription"
                className="bg-gold text-ink px-4 py-2 rounded-full font-semibold hover:bg-cream transition focus-ring"
              >
                Créer un compte
              </Link>
            </>
          ) : (
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="hover:text-gold focus-ring"
            >
              Déconnexion
            </button>
          )}
        </nav>
      </div>
      <div className="path-divider" />
    </header>
  );
}
