import React, { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import AuthForm from "./components/AuthForm";

/* ===== ADMIN ===== */
import AdminHome from "./components/admin/AdminHome";
import Maintenance from "./components/admin/Maintenance";
import Reports from "./components/admin/Reports";
import AdminTransactions from "./components/admin/AdminTransactions";

/* ===== USER ===== */
import UserHome from "./components/user/UserHome";
import UserTransactions from "./components/user/UserTransactions";
import IssueBookRequest from "./components/user/IssueBookRequest";
import ReturnBook from "./components/user/ReturnBook";
import PayFine from "./components/user/PayFine";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeView, setActiveView] = useState("home");

  /* 🔐 Restore session */
  useEffect(() => {
    const t = localStorage.getItem("token");
    const u = localStorage.getItem("user");
    if (t && u) {
      setToken(t);
      setUser(JSON.parse(u));
    }
  }, []);

  /* 🔓 Login */
  const handleLogin = (newToken, userData) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setActiveView("home");
  };

  /* 🚪 Logout */
  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    setActiveView("home");
  };

  /* ❌ Not logged in */
  if (!user || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <AuthForm onLogin={handleLogin} />
      </div>
    );
  }

  /* 🎯 VIEW SWITCHER */
  const renderView = () => {
    /* ========== ADMIN ========== */
    if (user.role === "admin") {
      switch (activeView) {
        case "home":
          return <AdminHome />;

        case "maintenance":
          return <Maintenance token={token} />;

        case "reports":
          return <Reports token={token} />;

        case "transactions":
          return <AdminTransactions token={token} />;

        default:
          return <AdminHome />;
      }
    }

    /* ========== USER ========== */
    switch (activeView) {
      case "transactions":
        return <UserTransactions token={token} />;

      case "issue_request":
        return <IssueBookRequest />;

      case "return":   {/* ✅ FIXED */}
        return <ReturnBook />;

      case "pay_fine":
        return <PayFine />;

      default:
        return <UserHome setActiveView={setActiveView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        user={user}
        activeView={activeView}
        setActiveView={setActiveView}
        onLogout={handleLogout}
      />

      <div className="p-4">{renderView()}</div>
    </div>
  );
}
