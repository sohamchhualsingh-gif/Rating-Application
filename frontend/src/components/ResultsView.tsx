import React, { useState, useEffect } from "react";
import { ArrowLeft, BarChart3, Users, Crown, RefreshCw, Vote as VoteIcon, Share2 } from "lucide-react";
import { PollWithResults, PollOption } from "../types";
import { ErrorView } from "./ErrorViews";

interface ResultsViewProps {
  pollId: string;
  onNavigate: (view: string, params?: Record<string, string>) => void;
  showToast: (message: string, type: "success" | "error") => void;
}

export default function ResultsView({ pollId, onNavigate, showToast }: ResultsViewProps) {
  const [poll, setPoll] = useState<PollWithResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Load detailed poll and current vote metrics
  const loadPollResults = async (isRef = false) => {
    try {
      if (isRef) setRefreshing(true);
      else setLoading(true);

      const res = await fetch(`/api/polls/${pollId}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Unable to locate results. This survey may not exist.");
        }
        throw new Error("Unable to contact polling endpoints.");
      }
      const data = await res.json();
      setPoll(data);
      setErrorMsg("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred while compiling poll calculations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (pollId) {
      loadPollResults();
    }
  }, [pollId]);

  // Utility to copy share link or notify
  const handleShare = () => {
    try {
      const shareUrl = `${window.location.origin}/#/poll/${pollId}/results`;
      navigator.clipboard.writeText(shareUrl);
      showToast("Results link copied to your clipboard!", "success");
    } catch (e) {
      showToast("Unable to copy link automatically.", "error");
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-8 animate-pulse" id="results-skeleton">
        <div className="h-4 bg-slate-200 rounded-md w-1/4"></div>
        <div className="bg-white border rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="h-6 bg-slate-200 rounded-md w-3/4"></div>
          <div className="space-y-4 pt-4">
            <div className="h-6 bg-slate-100 rounded-full w-full"></div>
            <div className="h-6 bg-slate-100 rounded-full w-full"></div>
            <div className="h-6 bg-slate-100 rounded-full w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !poll) {
    return (
      <ErrorView
        type="404"
        message={errorMsg || "Requested poll metadata is unavailable."}
        onRetry={() => loadPollResults()}
        onGoHome={() => onNavigate("home")}
      />
    );
  }

  // Calculate percentages and max vote counts
  const totalVotes = poll.totalVotes;
  const maxVotes = Math.max(...poll.options.map((o) => o.voteCount));
  const hasVotes = totalVotes > 0;

  // Sorting options to show the current standings dynamically is neat,
  // but we can also display them in the exact order created but with special highlighted flags.
  // Highlighting the overall winner with a crown and green accent matches the request.
  
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in" id="results-view-container">
      {/* Navigation Headers and Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate("home")}
          id="results-back-btn"
          className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors py-1 select-none cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          <span>Back to Poll Feed</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => loadPollResults(true)}
            id="results-refresh-btn"
            disabled={refreshing}
            className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-all cursor-pointer select-none"
            title="Refresh statistics stats"
          >
            <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Updating..." : "Refresh"}</span>
          </button>
          
          <button
            onClick={handleShare}
            id="results-share-btn"
            className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-all cursor-pointer select-none"
            title="Share Survey link"
          >
            <Share2 className="h-3 w-3" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Stats Output Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-md overflow-hidden">
        {/* Colorful Gradient Header Panel */}
        <div className="bg-gradient-to-r from-emerald-500 via-teal-600 to-indigo-600 p-6 sm:p-8 text-white">
          <div className="flex items-center space-x-1.5 text-white/90 text-xs font-bold uppercase tracking-widest">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Survey Statistics standing</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display mt-2 leading-tight" id="results-poll-title">
            {poll.title}
          </h2>

          <p className="text-white/80 text-sm mt-2 leading-relaxed" id="results-poll-desc">
            {poll.description}
          </p>

          <div className="flex items-center space-x-4 mt-6 pt-4 border-t border-white/10 text-xs font-mono font-semibold">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1.5 opacity-80" />
              <span>{poll.totalVotes} Total Respondents</span>
            </div>
          </div>
        </div>

        {/* Dynamic Percentage Options Grid List */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-4" id="results-percentage-list">
            {poll.options.map((option) => {
              // Safe percentage calculating
              const pct = hasVotes ? (option.voteCount / totalVotes) * 100 : 0;
              const formattedPct = pct.toFixed(1);
              
              // Determine if this is a winning choice entry
              const isWinner = hasVotes && option.voteCount === maxVotes;

              return (
                <div
                  key={option.id}
                  id={`results-option-card-${option.id}`}
                  className={`p-4 rounded-xl border transition-all duration-300 relative overflow-hidden ${
                    isWinner
                      ? "bg-emerald-50/50 border-emerald-500 shadow-xs"
                      : "bg-slate-50/30 border-slate-200/60"
                  }`}
                >
                  <div className="flex items-start justify-between relative z-10 mb-2.5">
                    <div className="space-y-0.5 max-w-[80%]">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`text-sm sm:text-base font-bold leading-tight ${
                            isWinner ? "text-emerald-800" : "text-slate-800"
                          }`}
                        >
                          {option.optionText}
                        </span>

                        {isWinner && (
                          <span className="inline-flex items-center justify-center p-0.5 px-2 bg-emerald-100 text-emerald-700 text-xxs font-extrabold uppercase rounded-full tracking-wide shrink-0 font-display">
                            <Crown className="h-2.5 w-2.5 mr-0.5 text-emerald-600" />
                            Winner
                          </span>
                        )}
                      </span>
                      
                      <span className="text-xs text-slate-400 font-mono font-medium block">
                        {option.voteCount} {option.voteCount === 1 ? "vote" : "votes"}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-sm sm:text-lg font-black font-mono text-slate-800">
                        {formattedPct}%
                      </span>
                    </div>
                  </div>

                  {/* Core Custom Bar Chart Graph */}
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden relative" id={`results-bar-container-${option.id}`}>
                    <div
                      id={`results-bar-fill-${option.id}`}
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${
                        isWinner ? "bg-gradient-to-r from-emerald-400 to-emerald-500" : "bg-gradient-to-r from-indigo-400 to-indigo-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {!hasVotes && (
            <div className="text-center p-6 bg-slate-50 border border-dashed rounded-xl text-slate-400 text-sm font-medium">
              No votes have been recorded for this survey yet. Be the first to express an opinion!
            </div>
          )}

          <hr className="border-slate-100" />

          {/* Card action footers */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={() => onNavigate("home")}
              id="results-feed-footer-btn"
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-all text-center cursor-pointer select-none"
            >
              Back to Surveys
            </button>

            <button
              onClick={() => onNavigate("vote", { id: pollId })}
              id="results-revote-btn"
              className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg transition-all shadow-md shadow-indigo-600/5 cursor-pointer select-none"
            >
              <VoteIcon className="h-4 w-4" />
              <span>Cast Ballot Again</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
