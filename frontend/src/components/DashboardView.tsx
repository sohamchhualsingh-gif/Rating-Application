import React, { useState, useEffect } from "react";
import { Vote, FileText, BarChart3, TrendingUp, Sparkles, Clock, ChevronRight, RefreshCw, Calendar } from "lucide-react";
import { DashboardStats } from "../types";

interface DashboardViewProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadStats = async (isRef = false) => {
    try {
      if (isRef) setRefreshing(true);
      else setLoading(true);

      const res = await fetch("/api/dashboard");
      if (!res.ok) {
        throw new Error("Unable to retrieve dashboard compile data.");
      }
      const data = await res.json();
      setStats(data);
      setErrorMsg("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to connect to stats engine. Please retry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (e) {
      return "Recently";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 py-4 animate-pulse" id="dashboard-loading-skeleton">
        {/* Skeleton cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="h-28 bg-slate-200 rounded-xl"></div>
          <div className="h-28 bg-slate-200 rounded-xl"></div>
          <div className="h-28 bg-slate-200 rounded-xl"></div>
        </div>
        <div className="h-48 bg-slate-100 rounded-2xl w-full"></div>
      </div>
    );
  }

  if (errorMsg || !stats) {
    return (
      <div className="p-8 text-center bg-red-50 border border-red-100 text-red-500 rounded-xl max-w-lg mx-auto space-y-4">
        <p className="font-semibold">{errorMsg || "Calculations could not be extracted."}</p>
        <button
          onClick={() => loadStats()}
          className="px-4 py-2 bg-red-600 font-medium text-white text-xs rounded-lg hover:bg-red-700 transition"
        >
          Try Loading Stats Again
        </button>
      </div>
    );
  }

  // Find the winning choice of the most popular survey
  let popularPollWinnerOption = "";
  if (stats.mostPopularPoll && stats.mostPopularPoll.options.length > 0) {
    let maxVotes = -1;
    stats.mostPopularPoll.options.forEach((opt) => {
      if (opt.voteCount > maxVotes) {
        maxVotes = opt.voteCount;
        popularPollWinnerOption = opt.optionText;
      }
    });
  }

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-view-container">
      {/* Page header controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight font-display">
            Analytics Dashboard
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Overview statistics of user participation across the ecosystem.
          </p>
        </div>

        <button
          onClick={() => loadStats(true)}
          id="dashboard-refresh-btn"
          disabled={refreshing}
          className="flex items-center space-x-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-600 text-xs font-semibold rounded-lg shadow-xs transition-all select-none cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>{refreshing ? "Updating..." : "Refresh"}</span>
        </button>
      </div>

      {/* Grid of Statistical Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5" id="stats-cards-grid">
        {/* Total Polls Card */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center space-x-4">
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <FileText className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Total Surveys</div>
            <div className="text-2xl font-black text-slate-800 font-mono tracking-tight">{stats.totalPolls}</div>
          </div>
        </div>

        {/* Total Votes Card */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center space-x-4">
          <div className="p-3.5 bg-purple-50 text-purple-600 rounded-xl shrink-0">
            <Vote className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Aggregate Votes</div>
            <div className="text-2xl font-black text-slate-800 font-mono tracking-tight">{stats.totalVotes}</div>
          </div>
        </div>

        {/* Engagement Card */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all flex items-center space-x-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Mean Responses</div>
            <div className="text-2xl font-black text-slate-800 font-mono tracking-tight">
              {stats.totalPolls > 0 ? (stats.totalVotes / stats.totalPolls).toFixed(1) : "0.0"}
            </div>
          </div>
        </div>
      </div>

      {/* Main popular poll spotlight banner */}
      {stats.mostPopularPoll ? (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-6 sm:p-8 rounded-2xl shadow-xs relative overflow-hidden flex flex-col md:flex-row items-start justify-between gap-6" id="dashboard-popular-panel">
          <div className="absolute right-0 top-0 -mt-8 -mr-8 w-40 h-40 bg-indigo-200/20 rounded-full blur-2xl"></div>
          
          <div className="space-y-4 max-w-xl relative z-10">
            <span className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-600 text-white text-xxs font-extrabold uppercase rounded-full tracking-wider shadow-sm shadow-indigo-600/10">
              <Sparkles className="h-2.5 w-2.5 animate-spin" />
              <span>Spotlight: Highest Voted</span>
            </span>

            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black text-slate-800 font-display tracking-tight leading-snug">
                {stats.mostPopularPoll.title}
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm line-clamp-2">
                {stats.mostPopularPoll.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 text-xs text-slate-500 font-medium">
              <div className="flex items-center">
                <Vote className="h-4 w-4 mr-1.5 text-indigo-500 shrink-0" />
                <span className="font-semibold text-indigo-900">{stats.mostPopularPoll.voteCount} total votes</span>
              </div>
              {popularPollWinnerOption && (
                <div className="flex items-center">
                  <span className="font-semibold text-emerald-800 bg-emerald-100/70 p-1 px-2.5 rounded-md truncate max-w-xs block">
                    👑 Lead Choice: {popularPollWinnerOption}
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate("results", { id: stats.mostPopularPoll!.id })}
            id="btn-inspect-popular"
            className="flex items-center space-x-1.5 bg-white hover:bg-slate-50 text-indigo-700 font-bold px-4.5 py-2.5 rounded-xl border border-indigo-100 hover:border-indigo-200 hover:shadow-md transition-all duration-200 mt-2 md:mt-0 select-none cursor-pointer text-sm shrink-0"
          >
            <span>Explore Stats</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Recent Survey List Table Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden" id="dashboard-recent-surveys-panel">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-indigo-500" />
            <h3 className="font-bold text-slate-800 text-lg font-display">Recent Survey Submissions</h3>
          </div>
          <button
            onClick={() => onNavigate("home")}
            id="dashboard-explore-all-btn"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 tracking-wide select-none cursor-pointer"
          >
            Explore All Feed
          </button>
        </div>

        {stats.recentPolls.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No recent survey records found. Be the pioneer by designing a brand new poll!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse select-none">
              <thead>
                <tr className="bg-slate-50/70 text-slate-400 text-xxs font-bold tracking-wider uppercase border-b border-slat-100">
                  <th className="py-3 px-6">Survey Detail</th>
                  <th className="py-3 px-4">Launch Date</th>
                  <th className="py-3 px-4">Responses</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {stats.recentPolls.map((poll) => (
                  <tr key={poll.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="py-4 px-6 max-w-sm">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-700 block truncate">{poll.title}</span>
                        <span className="text-xs text-slate-400 line-clamp-1">{poll.description}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-xs">
                      <div className="flex items-center">
                        <Calendar className="mr-1.5 h-3.5 w-3.5 text-slate-300" />
                        <span>{formatDate(poll.createdAt)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="p-1 px-2.5 bg-slate-100 text-slate-600 font-bold rounded-lg text-xs font-mono">
                        {poll.totalVotes}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center space-x-2">
                        <button
                          id={`dash-btn-vote-${poll.id}`}
                          onClick={() => onNavigate("vote", { id: poll.id })}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          Vote
                        </button>
                        <button
                          id={`dash-btn-results-${poll.id}`}
                          onClick={() => onNavigate("results", { id: poll.id })}
                          className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          Results
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
