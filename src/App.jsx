import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ChurnCustomers from "./pages/ChurnCustomers";
import Predictions from "./pages/Predictions";

function RequireAuth({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/" replace />;
}

function GuestOnly({ children }) {
  return localStorage.getItem("token") ? (
    <Navigate to="/dashboard" replace />
  ) : (
    children
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/customers" element={<RequireAuth><ChurnCustomers /></RequireAuth>} />
        <Route path="/predictions" element={<RequireAuth><Predictions /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}