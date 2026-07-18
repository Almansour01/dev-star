import React from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Home from "./pages/Home.jsx";
import CoursesList from "./pages/CoursesList.jsx";
import CourseDetail from "./pages/CourseDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MySpace from "./pages/MySpace.jsx";
import PaymentSimulation from "./pages/PaymentSimulation.jsx";
import PaymentReturn from "./pages/PaymentReturn.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminCourseManage from "./pages/AdminCourseManage.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <NavBar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/formations" element={<CoursesList />} />
          <Route path="/formations/:id" element={<CourseDetail />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />
          <Route path="/paiement-simulation" element={<PaymentSimulation />} />
          <Route path="/paiement-retour" element={<PaymentReturn />} />
          <Route path="/paiement-annule" element={<PaymentReturn />} />

          <Route path="/mon-espace" element={
            <ProtectedRoute><MySpace /></ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/formations/:id" element={
            <ProtectedRoute adminOnly><AdminCourseManage /></ProtectedRoute>
          } />
        </Routes>
      </main>
      <footer className="bg-ink text-cream/60 text-sm py-8 text-center">
        Dev-Star — formations en ligne, abonnement via Orange Money.
      </footer>
    </div>
  );
}
