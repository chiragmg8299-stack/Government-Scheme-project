// src/components/common/SearchableSelect.jsx
import { useEffect, useRef, useState } from "react";

export default function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  disabled = false,
  noResultsText = "No matches found",
  lang = "en",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const normalized = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalized.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
        stopListening();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      stopListening();
    };
  }, []);

  useEffect(() => {
    if (open && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [open]);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore if already stopped
      }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  const handleVoiceSearch = () => {
    if (listening) {
      stopListening();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        lang === "kn"
          ? "ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿ ಹುಡುಕಾಟವನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ."
          : "Voice search is not supported in this browser."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "kn" ? "kn-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setQuery(transcript.trim());
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const q = query.trim().toLowerCase();
  const filtered = normalized.filter(
    (opt) =>
      opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)
  );

  const handleSelect = (optValue) => {
    onChange(optValue);
    setOpen(false);
    setQuery("");
    stopListening();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`h-12 w-full px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a] flex items-center justify-between text-left text-sm transition-colors ${
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <span
          className={
            value
              ? "text-gray-900 dark:text-gray-100 truncate"
              : "text-gray-400 dark:text-gray-300 truncate"
          }
        >
          {selectedOption ? selectedOption.label : value || placeholder}
        </span>
        <span className="text-xs text-gray-500 ml-2">▾</span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] shadow-lg overflow-hidden">
          <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                listening
                  ? lang === "kn"
                    ? "ಕೇಳಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Listening..."
                  : searchPlaceholder
              }
              className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-[#FEF6EF] dark:bg-[#1a1a1a] text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="button"
              onClick={handleVoiceSearch}
              title={lang === "kn" ? "ಧ್ವನಿ ಹುಡುಕಾಟ" : "Voice search"}
              aria-label={lang === "kn" ? "ಧ್ವನಿ ಹುಡುಕಾಟ" : "Voice search"}
              className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center border transition-colors ${
                listening
                  ? "bg-red-500 text-white border-red-500 animate-pulse"
                  : "bg-[#FEF6EF] dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:text-primary hover:border-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {listening ? "mic_off" : "mic"}
              </span>
            </button>
          </div>

          <ul className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                {noResultsText}
              </li>
            ) : (
              filtered.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-primary/10 dark:hover:bg-primary/20 transition-colors ${
                      value === opt.value
                        ? "bg-primary/15 font-semibold text-primary"
                        : "text-gray-800 dark:text-gray-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}