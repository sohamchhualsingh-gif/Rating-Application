import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HomeView from "./components/HomeView";
import CreatePollView from "./components/CreatePollView";
import VoteView from "./components/VoteView";
import ResultsView from "./components/ResultsView";
import DashboardView from "./components/DashboardView";
import { CheckCircle2, AlertCircle, X, HelpCircle, Heart } from "lucide-react";

interface Toast {
  id: string; // unique stamp
  message: string;
  type: "success" | "error";
}

export default function App() {
  const [currentView, setCurrentView] = useState("home");
  const [viewParams, setViewParams] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Function to add a floating toast message slot
  const showToast = (message: string, type: "success" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    const newToast: Toast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);
    
    // Automatically dismiss toast after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync hash routing triggers
  const handleHashChange = () => {
    const hash = window.location.hash || "#/";
    
    if (hash === "#/" || hash === "") {
      setCurrentView("home");
      setViewParams({});
    } else if (hash === "#/poll/create") {
      setCurrentView("create-poll");
      setViewParams({});
    } else if (hash === "#/dashboard") {
      setCurrentView("dashboard");
      setViewParams({});
    } else if (hash.startsWith("#/poll/") && hash.endsWith("/results")) {
      const parts = hash.split("/");
      const id = parts[2];
      setCurrentView("results");
      setViewParams({ id });
    } else if (hash.startsWith("#/poll/")) {
      const parts = hash.split("/");
      const id = parts[2];
      setCurrentView("vote");
      setViewParams({ id });
    } else {
      // Fallback
      setCurrentView("home");
      setViewParams({});
    }
  };

  // On mount, listen to hash changes
  useEffect(() => {
    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Set the window hash to trigger routing state modifications
  const handleNavigate = (view: string, params?: Record<string, string>) => {
    let hash = "#/";
    if (view === "create-poll") {
      hash = "#/poll/create";
    } else if (view === "vote" && params?.id) {
      hash = `#/poll/${params.id}`;
    } else if (view === "results" && params?.id) {
      hash = `#/poll/${params.id}/results`;
    } else if (view === "dashboard") {
      hash = "#/dashboard";
    }
    window.location.hash = hash;
  };

  // Switch view rendering based on active state parameters
  const renderActiveView = () => {
    switch (currentView) {
      case "home":
        return <HomeView onNavigate={handleNavigate} />;
      case "create-poll":
        return <CreatePollView onNavigate={handleNavigate} />;
      case "vote":
        return (
          <VoteView
            pollId={viewParams.id || ""}
            onNavigate={handleNavigate}
            showToast={showToast}
          />
        );
      case "results":
        return (
          <ResultsView
            pollId={viewParams.id || ""}
            onNavigate={handleNavigate}
            showToast={showToast}
          />
        );
      case "dashboard":
        return <DashboardView onNavigate={handleNavigate} />;
      default:
        return <HomeView onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800" id="polling-app-root">
      {/* Dynamic Floating Action Toasts */}
      <div className="fixed top-5 right-5 z-[999] p-4 space-y-2 max-w-sm w-full pointer-events-none" id="toasts-dock">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto flex items-start p-4 rounded-xl shadow-lg border text-sm transition-all duration-300 transform translate-y-0 animate-fade-in ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                : "bg-red-50 border-red-100 text-red-850"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mr-2.5 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mr-2.5 mt-0.5" />
            )}
            
            <div className="flex-1 font-medium">{toast.message}</div>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 ml-3 shrink-0 rounded-full hover:bg-slate-200/50 p-0.5 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Styled Gradient Shared Navigation Navbar */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      {/* Primary Layout Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {renderActiveView()}
      </main>

      {/* Professional Footer Styling */}
      <footer className="bg-white border-t border-slate-200/60 py-6 text-center select-none text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-1.5">
            <CheckCircle2 className="h-4 w-4 text-indigo-500" />
            <span className="font-semibold text-slate-500 font-display">PollCraft Engine v1.0</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>Formulated with</span>
            <Heart className="h-3 w-3 fill-rose-500 text-rose-500 animate-pulse" />
            <span>using React, Express &amp; Tailwind CSS</span>
          </div>
          <div>
            <span>&copy; {new Date().getFullYear()} PollCraft Inc. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
