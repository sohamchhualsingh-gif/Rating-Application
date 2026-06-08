import React, { useState, useEffect } from "react";
import { Search, Calendar, BarChart2, CheckCircle2, ChevronRight, Vote } from "lucide-react";
import { PollWithResults } from "../types";
import { EmptyState } from "./ErrorViews";

interface HomeViewProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

export default function HomeView({ onNavigate }: HomeViewProps) {
  const [polls, setPolls] = useState<PollWithResults[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Handler for fetching polls (incorporating search term & sorting order)
  const fetchPolls = async (query: string, sort: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/polls?q=${encodeURIComponent(query)}&sort=${sort}`);
      if (!res.ok) {
        throw new Error("Unable to load polls database.");
      }
      const data = await res.json();
      setPolls(data);
      setErrorMessage("");
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Could not load polling list. Please check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  // Run initial loading and reload when query or sort shifts
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchPolls(searchQuery, sortBy);
    }, 200); // 200ms debounce to avoid spamming searches on typing
    
    return () => clearTimeout(delayDebounce);
  }, [searchQuery, sortBy]);

  // Utility function to format timestamp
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

  return (
    <div className="space-y-8 animate-fade-in" id="home-view-container">
      {/* Hero Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-50 rounded-full blur-2xl opacity-60"></div>
        <div className="absolute left-1/3 bottom-0 -mb-10 w-32 h-32 bg-purple-50 rounded-full blur-2xl opacity-60"></div>
        
        <div className="space-y-3 max-w-lg relative z-10 text-center md:text-left">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full tracking-wide">
            Interactive Community Polls
          </span>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight font-display">
            Every opinion counts. Let&apos;s build decision metrics!
          </h1>
          <p className="text-slate-500 text-sm">
            Discover real-time feedback, vote on contemporary subjects, or register your own customized survey with interactive options.
          </p>
        </div>
        <button
          onClick={() => onNavigate("create-poll")}
          id="hero-create-btn"
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-3 rounded-xl transition duration-200 shadow-md shadow-indigo-600/10 cursor-pointer w-full md:w-auto justify-center select-none"
        >
          <span>Launch Your Poll</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Search and Sort Toolbar */}
      <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            id="home-search-input"
            type="text"
            placeholder="Search polls by title or details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-11 pr-4 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>

        {/* Sort Field Options */}
        <div className="flex items-center space-x-3">
          <label htmlFor="home-sort-select" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Sort By
          </label>
          <select
            id="home-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
          >
            <option value="newest">🗓️ Newest First</option>
            <option value="votes">🔥 Most Popular</option>
          </select>
        </div>
      </div>

      {/* Poll Cards feed list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="polls-skeletons">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white border border-slate-200/60 rounded-xl p-6 space-y-4 animate-pulse">
              <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded-md w-full"></div>
                <div className="h-3 bg-slate-100 rounded-md w-5/6"></div>
              </div>
              <div className="h-px bg-slate-100 w-full my-1"></div>
              <div className="flex justify-between items-center">
                <div className="h-3 bg-slate-100 rounded-md w-1/4"></div>
                <div className="h-8 bg-slate-200 rounded-md w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      ) : errorMessage ? (
        <div className="p-8 text-center text-red-500 bg-red-50/50 border border-red-100 rounded-xl">
          {errorMessage}
        </div>
      ) : polls.length === 0 ? (
        <EmptyState
          title={searchQuery ? "No matching surveys found" : "Surveys feed is empty"}
          description={
            searchQuery
              ? `We couldn't locate any dynamic polls matching "${searchQuery}". Try modifying your constraints.`
              : "Let's kickstart things! Register your customized community ballot using the button below now."
          }
          actionLabel="Create the First Poll"
          onAction={() => onNavigate("create-poll")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="polls-list-grid">
          {polls.map((poll) => (
            <div
              key={poll.id}
              id={`poll-card-${poll.id}`}
              className="bg-white border border-slate-200/80 rounded-xl hover:border-indigo-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <h3 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors font-display tracking-tight line-clamp-1">
                    {poll.title}
                  </h3>
                  <span className="shrink-0 flex items-center bg-slate-50 text-slate-500 px-2.5 py-1 rounded-full text-xs font-mono font-medium border border-slate-100">
                    <Calendar className="mr-1 h-3 w-3" />
                    {formatDate(poll.createdAt)}
                  </span>
                </div>
                
                <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                  {poll.description}
                </p>
                
                {/* Visual Options Quick Preview */}
                <div className="py-2.5 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Options:</div>
                  <div className="grid grid-cols-2 gap-2">
                    {poll.options.map((opt, i) => (
                      <div key={opt.id} className="text-xs text-slate-600 flex items-center truncate">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></span>
                        {opt.optionText}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons footer */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center text-xs font-medium text-slate-400 bg-slate-50 p-1.5 px-3 rounded-lg border border-slate-100 font-mono">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 mr-1" />
                  <span>{poll.totalVotes} votes</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    id={`btn-results-${poll.id}`}
                    onClick={() => onNavigate("results", { id: poll.id })}
                    className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 text-xs font-semibold rounded-lg transition-all border border-slate-200 hover:border-indigo-100 cursor-pointer select-none"
                    title="View Survey Stats"
                  >
                    <BarChart2 className="h-3.5 w-3.5" />
                    <span>Stats</span>
                  </button>

                  <button
                    id={`btn-vote-${poll.id}`}
                    onClick={() => onNavigate("vote", { id: poll.id })}
                    className="flex items-center justify-center space-x-1.5 px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm shadow-indigo-600/5 transition-all cursor-pointer select-none"
                    title="Cast Ballot Choice"
                  >
                    <Vote className="h-3.5 w-3.5" />
                    <span>Cast Vote</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
