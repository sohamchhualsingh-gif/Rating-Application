import React from "react";
import { Vote, PlusCircle, LayoutDashboard, Database } from "lucide-react";

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

export default function Navbar({ currentView, onNavigate }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-primary to-secondary text-white shadow-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center space-x-2 text-white font-bold text-xl select-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-300 rounded-lg p-1"
            id="nav-brand-logo"
          >
            <div className="p-1 px-1.5 bg-white/20 rounded-lg backdrop-blur-xs flex items-center justify-center">
              <Vote className="h-6 w-6 text-white animate-bounce" />
            </div>
            <span className="font-display tracking-tight">PollCraft</span>
          </button>

          {/* Navigation Items */}
          <div className="md:flex space-x-1 sm:space-x-2 select-none">
            <button
              id="nav-link-home"
              onClick={() => onNavigate("home")}
              className={`flex items-center space-x-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentView === "home"
                  ? "bg-white text-indigo-900 shadow-sm"
                  : "text-white/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Vote className="h-4 w-4" />
              <span>Explore</span>
            </button>

            <button
              id="nav-link-create"
              onClick={() => onNavigate("create-poll")}
              className={`flex items-center space-x-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentView === "create-poll"
                  ? "bg-white text-indigo-900 shadow-sm"
                  : "text-white/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Poll</span>
            </button>

            <button
              id="nav-link-dashboard"
              onClick={() => onNavigate("dashboard")}
              className={`flex items-center space-x-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentView === "dashboard"
                  ? "bg-white text-indigo-900 shadow-sm"
                  : "text-white/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
          </div>

          {/* Server Sync Pill Indicator */}
          <div className="hidden lg:flex items-center space-x-2">
            <div className="flex items-center px-2.5 py-1 text-xs font-semibold bg-white/20 rounded-full animate-pulse text-white">
              <span className="w-2 h-2 mr-1.5 bg-green-400 rounded-full"></span>
              <span>DB Sync Ready</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
