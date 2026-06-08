import React, { useState } from "react";
import { Plus, Trash2, HelpCircle, Save, ArrowLeft, Info, AlertTriangle } from "lucide-react";

interface CreatePollViewProps {
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

export default function CreatePollView({ onNavigate }: CreatePollViewProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]); // User starts with standard minimum 2 options
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Function to add a brand new option slot
  const handleAddOption = () => {
    if (options.length >= 6) {
      setErrorMsg("A maximum of 6 voting options is permitted.");
      return;
    }
    setOptions([...options, ""]);
    setErrorMsg("");
  };

  // Function to remove a targeted option slot
  const handleRemoveOption = (indexToRemove: number) => {
    if (options.length <= 2) {
      setErrorMsg("A minimum of 2 options is required to cast votes.");
      return;
    }
    setOptions(options.filter((_, idx) => idx !== indexToRemove));
    setErrorMsg("");
  };

  // Function to change string value in standard slot index
  const handleOptionChange = (idx: number, walkText: string) => {
    const updated = [...options];
    updated[idx] = walkText;
    setOptions(updated);
    setErrorMsg("");
  };

  // Form submission handling logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!title.trim()) {
      setErrorMsg("Poll Title is a required field.");
      return;
    }
    if (!description.trim()) {
      setErrorMsg("Poll Description is a required field.");
      return;
    }

    const sanitized = options
      .map(o => o.trim())
      .filter(o => o.length > 0);

    if (sanitized.length < 2) {
      setErrorMsg("At least 2 non-empty options are required.");
      return;
    }

    // Check for duplicate options (insensitive matching)
    const normalizedOptions = sanitized.map(text => text.toLowerCase());
    const uniqueOptions = new Set(normalizedOptions);
    if (uniqueOptions.size !== sanitized.length) {
      setErrorMsg("Duplicate options are not permitted. Please revise.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");

      const response = await fetch("/api/polls", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          options: sanitized,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || "Failed to submit survey creation.");
      }

      // Success! Route the creator to the fresh vote page to cast their candidate vote
      onNavigate("vote", { id: body.id });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong creating the poll.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" id="create-poll-container">
      {/* Return Navigation Anchor */}
      <button
        onClick={() => onNavigate("home")}
        id="btn-back-home"
        className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors py-1 select-none cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        <span>Back to Poll Feed</span>
      </button>

      {/* Primary Card View container */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden">
        {/* Custom Header Decoration banner */}
        <div className="bg-gradient-to-r from-primary via-indigo-600 to-secondary text-white p-6 sm:p-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
            Formulate a Survey
          </h2>
          <p className="text-white/80 text-sm mt-2">
            Build your private polling questions easily. Fill in titles, details, and choice entries to construct a metrics sheet.
          </p>
        </div>

        {/* Core Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          {/* Validation Banner */}
          {errorMsg && (
            <div
              className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-medium flex items-start space-x-2 border border-red-100 animate-shake"
              id="create-error-banner"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Fields: Title & Content */}
          <div className="space-y-4">
            <div>
              <label htmlFor="poll-title-input" className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Poll Title *</span>
                <span className="text-xs font-normal text-slate-400">Clear focus-driven title</span>
              </label>
              <input
                id="poll-title-input"
                type="text"
                required
                maxLength={100}
                placeholder="What is your stance on Remote Work vs Cubicle Offices in 2026?"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
              />
            </div>

            <div>
              <label htmlFor="poll-desc-input" className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Poll Description *</span>
                <span className="text-xs font-normal text-slate-400">Contextual details of the survey</span>
              </label>
              <textarea
                id="poll-desc-input"
                required
                rows={4}
                maxLength={500}
                placeholder="Explain the background context, guidelines, specific terms, or why this opinion matters to developers worldwide."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all leading-relaxed"
              ></textarea>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Options Management Header */}
          <div className="space-y-4" id="options-manager-panel">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center">
                  <span>Poll Options</span>
                  <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded-md">
                    {options.length}/6
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">At least 2 required, up to 6 unique options max.</p>
              </div>

              {options.length < 6 && (
                <button
                  type="button"
                  id="btn-add-option-row"
                  onClick={handleAddOption}
                  className="flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 p-2 px-3 rounded-lg border border-indigo-100 hover:border-indigo-200 transition-all select-none cursor-pointer"
                >
                  <Plus className="h-4.5 w-4.5" />
                  <span>Add Option</span>
                </button>
              )}
            </div>

            {/* Render dynamically defined entry inputs list */}
            <div className="space-y-3">
              {options.map((optionValue, index) => (
                <div key={index} className="flex items-center space-x-2 animate-fade-in" id={`option-row-${index}`}>
                  <div className="flex-1 relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold font-mono text-slate-400">
                      Option {index + 1}
                    </span>
                    <input
                      id={`option-input-${index}`}
                      type="text"
                      required
                      placeholder={`Enter option choice ${index + 1}`}
                      value={optionValue}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-22 pr-4 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                    />
                  </div>

                  {options.length > 2 && (
                    <button
                      type="button"
                      id={`btn-remove-option-${index}`}
                      onClick={() => handleRemoveOption(index)}
                      className="shrink-0 p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-red-100"
                      title="Delete Option Entry"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              id="btn-cancel-create"
              onClick={() => onNavigate("home")}
              className="px-5 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 rounded-lg font-semibold text-sm transition-all cursor-pointer select-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-create"
              disabled={submitting}
              className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-semibold text-sm transition-all shadow-md shadow-indigo-600/10 cursor-pointer select-none"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Save className="h-4.5 w-4.5" />
                  <span>Publish Poll</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Guide/Tip card */}
      <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl flex items-start space-x-3 text-slate-500 text-xs leading-relaxed">
        <Info className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-slate-700 block">Pro Tips for Stellar Polls:</span>
          <ul className="list-disc pl-4 space-y-1">
            <li>Keep option titles short and distinct (under 4 words yields the best visual percentage chart representation).</li>
            <li>Frame options query neutrally to prevent biassed selections.</li>
            <li>Once created, pools can immediately start accumulating vote records securely which persist across computer sessions.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
