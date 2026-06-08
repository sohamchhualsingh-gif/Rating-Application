import React from "react";
import { AlertCircle, RotateCcw, Home, PlusCircle } from "lucide-react";

interface ErrorViewProps {
  message?: string;
  onRetry?: () => void;
  onGoHome: () => void;
  type?: "404" | "500";
}

export function ErrorView({ message = "Something went wrong on our end.", onRetry, onGoHome, type = "500" }: ErrorViewProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-lg mx-auto" id="error-view-container">
      <div className="p-4 bg-red-50 rounded-full text-red-500 mb-6 border border-red-100 flex items-center justify-center animate-pulse">
        <AlertCircle className="h-12 w-12" />
      </div>
      
      <h1 className="text-3xl font-bold tracking-tight text-slate-800 mb-2 font-display">
        {type === "404" ? "404 - Poll Not Found" : "500 - Server Connection Failed"}
      </h1>
      
      <p className="text-slate-500 mb-8 max-w-md">
        {message}
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
        {onRetry && (
          <button
            onClick={onRetry}
            id="error-retry-btn"
            className="flex items-center justify-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition duration-150 w-full sm:w-auto cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            <span>Try Again</span>
          </button>
        )}
        <button
          onClick={onGoHome}
          id="error-home-btn"
          className="flex items-center justify-center px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition duration-150 w-full sm:w-auto cursor-pointer"
        >
          <Home className="h-4 w-4 mr-2" />
          <span>Return Home</span>
        </button>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white/50" id="empty-state-view">
      <div className="p-4 bg-slate-50 rounded-full text-slate-400 mb-4 flex items-center justify-center">
        <AlertCircle className="h-10 w-10 text-slate-300" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-1 font-display">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          id="empty-action-btn"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition duration-150 shadow-sm cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
