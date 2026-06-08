import React, { useState, useEffect } from "react";
import { ArrowLeft, Check, Ticket, HelpCircle, ShieldAlert, Sparkles } from "lucide-react";
import { PollWithResults } from "../types";
import { ErrorView } from "./ErrorViews";

interface VoteViewProps {
  pollId: string;
  onNavigate: (view: string, params?: Record<string, string>) => void;
  showToast: (message: string, type: "success" | "error") => void;
}

export default function VoteView({ pollId, onNavigate, showToast }: VoteViewProps) {
  const [poll, setPoll] = useState<PollWithResults | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadPollDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/polls/${pollId}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("The selected poll doesn't exist or was removed.");
        }
        throw new Error("Failed to communicate with polling servers.");
      }
      const data = await res.json();
      setPoll(data);
      setErrorMsg("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred while fetching poll parameters.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pollId) {
      loadPollDetails();
    }
  }, [pollId]);

  const handleSubmitVote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOptionId) {
      showToast("Please make a choice before submitting your ballot.", "error");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ optionId: selectedOptionId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit ballot.");
      }

      // Success
      showToast(data.message || "Your vote has been submitted successfully!", "success");
      
      // Auto-transition user to results page to see dynamic visual percentages!
      onNavigate("results", { id: pollId });
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Error submitting ballot selection.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-8 animate-pulse" id="vote-loading-skeleton">
        <div className="h-4 bg-slate-200 rounded-md w-1/4"></div>
        <div className="bg-white border rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="h-6 bg-slate-200 rounded-md w-3/4"></div>
          <div className="h-4 bg-slate-100 rounded-md w-5/6"></div>
          <div className="h-4 bg-slate-100 rounded-md w-2/3"></div>
          <div className="space-y-3 pt-4">
            <div className="h-12 bg-slate-100 rounded-xl w-full"></div>
            <div className="h-12 bg-slate-100 rounded-xl w-full"></div>
            <div className="h-12 bg-slate-100 rounded-xl w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !poll) {
    return (
      <ErrorView
        type="404"
        message={errorMsg || "Requested survey item is unavailable."}
        onRetry={loadPollDetails}
        onGoHome={() => onNavigate("home")}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in" id="vote-view-container">
      {/* Return link */}
      <button
        onClick={() => onNavigate("home")}
        id="vote-back-btn"
        className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors py-1 select-none cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        <span>Back to Poll Feed</span>
      </button>

      {/* Main Ballot Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-md overflow-hidden">
        {/* Banner Decor */}
        <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-primary to-purple-500"></div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Header metadata */}
          <div className="space-y-2">
            <div className="flex items-center text-indigo-600 text-xs font-semibold uppercase tracking-wider space-x-1.5">
              <Ticket className="h-3.5 w-3.5 animate-pulse" />
              <span>Active Ballot Panel</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight font-display leading-tight" id="vote-poll-title">
              {poll.title}
            </h2>
            
            <p className="text-slate-500 text-sm leading-relaxed sm:text-base font-medium prose" id="vote-poll-desc">
              {poll.description}
            </p>
          </div>

          <hr className="border-slate-100" />

          {/* Voting Options Container Form */}
          <form onSubmit={handleSubmitVote} className="space-y-6" id="ballot-voting-form">
            <div className="space-y-3" id="ballot-options-list">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">
                Select exactly one option of your interest:
              </div>

              {poll.options.map((option) => {
                const isSelected = selectedOptionId === option.id;
                return (
                  <label
                    key={option.id}
                    id={`label-option-${option.id}`}
                    onClick={() => {
                      setSelectedOptionId(option.id);
                    }}
                    className={`group relative flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer select-none ${
                      isSelected
                        ? "bg-indigo-50/50 border-indigo-600 shadow-xs ring-1 ring-indigo-500"
                        : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/40"
                    }`}
                  >
                    {/* Ghost Native Radio to retain HTML semantics and aid accessibility */}
                    <input
                      type="radio"
                      name="poll-option-radio"
                      id={`radio-opt-${option.id}`}
                      value={option.id}
                      checked={isSelected}
                      onChange={() => setSelectedOptionId(option.id)}
                      className="sr-only"
                    />

                    <div className="flex items-center space-x-3.5 pr-4 flex-1">
                      {/* Checkbox Styled Radio Bullet */}
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-150 ${
                          isSelected
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "bg-white border-slate-300 group-hover:border-slate-400"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-transparent"></span>
                        )}
                      </div>

                      <span
                        className={`text-sm sm:text-base font-semibold leading-snug transition-colors ${
                          isSelected ? "text-indigo-900" : "text-slate-700 group-hover:text-slate-800"
                        }`}
                      >
                        {option.optionText}
                      </span>
                    </div>

                    {/* Sparkle decorative effect */}
                    {isSelected && (
                      <span className="shrink-0 text-indigo-500 bg-indigo-100/60 p-1.5 rounded-md text-xs sm:flex items-center hidden animate-fade-in">
                        <Sparkles className="h-3 w-3 mr-1" />
                        Selected
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Voting Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <span className="inline-flex items-center text-xs font-medium text-slate-400 font-mono">
                <HelpCircle className="h-3.5 w-3.5 text-slate-300 mr-1.5 shrink-0" />
                This ballot selection is single-choice only.
              </span>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  id="btn-view-stats-instead"
                  onClick={() => onNavigate("results", { id: pollId })}
                  className="w-full sm:w-auto text-slate-600 hover:text-indigo-600 hover:bg-slate-50 font-semibold text-sm px-4.5 py-2.5 rounded-lg border border-slate-200 transition-all text-center cursor-pointer select-none"
                >
                  View Stats
                </button>

                <button
                  type="submit"
                  id="btn-submit-ballot"
                  disabled={submitting || !selectedOptionId}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-indigo-600/10 cursor-pointer select-none"
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>Casting...</span>
                    </>
                  ) : (
                    <span>Submit Vote</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
