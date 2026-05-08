import React from "react";
import {
  BookOpen,
  LogOut,
  User,
  Home,
  Settings,
  FileText,
  BarChart3
} from "lucide-react";

export default function Navbar({ user, onLogout, activeView, setActiveView }) {
  const isAdmin = user?.role === "admin";

  return (
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6" />
          <span className="font-bold text-xl">Library Management System</span>
        </div>

        {/* Menu */}
        <div className="flex items-center gap-6">

          {isAdmin ? (
            <>
              <NavBtn label="Home" icon={Home} view="home" {...{ activeView, setActiveView }} />
              <NavBtn label="Maintenance" icon={Settings} view="maintenance" {...{ activeView, setActiveView }} />
              <NavBtn label="Reports" icon={FileText} view="reports" {...{ activeView, setActiveView }} />
              <NavBtn label="Transactions" icon={BarChart3} view="transactions" {...{ activeView, setActiveView }} />
            </>
          ) : (
            <>
              <NavBtn label="Home" icon={Home} view="home" {...{ activeView, setActiveView }} />
              <NavBtn label="Transactions" icon={BarChart3} view="transactions" {...{ activeView, setActiveView }} />
            </>
          )}

          {/* User */}
          <div className="flex items-center gap-2 ml-4 border-l border-indigo-400 pl-4">
            <User className="w-5 h-5" />
            <span>{user?.name}</span>
            <button
              onClick={onLogout}
              className="bg-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-800 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}

function NavBtn({ label, icon: Icon, view, activeView, setActiveView }) {
  return (
    <button
      onClick={() => setActiveView(view)}
      className={`flex items-center gap-2 hover:text-indigo-200 ${
        activeView === view ? "text-indigo-200 font-semibold" : ""
      }`}
    >
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}
