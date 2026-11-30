import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Search, X, Mic, MicOff, Clock, TrendingUp, Trash2 } from "lucide-react";
import debounce from "lodash/debounce";

const ItemSearch = () => {
  const [query, setQuery] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("jewelrySearchHistory");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [popularSearches, setPopularSearches] = useState([
    "Ring", "Necklace", "Bracelet",
    "Earrings", "Engagement Ring", "Wedding Band",
    "Pendant", "Chain", "Bangle", "Stud Earrings"
  ]);

  const navigate = useNavigate();
  const location = useLocation();
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Load search query from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get("search");
    if (searchParam) {
      setQuery(searchParam);
    }
  }, [location.search]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const localData = [
    "Ring",
    "Necklace",
    "Earrings",
    "Bracelet",
    "Gold",
    "Silver",
    "Chain",
    "Pendant",
  ];
  // Fetch suggestions from API (simulated)
  const fetchSuggestions = useCallback(
    debounce(async (searchTerm) => {
      if (!searchTerm.trim()) {
        setSuggestions([]);
        return;
      }

      setIsLoadingSuggestions(true);

      // Simulate API delay (optional)
      setTimeout(() => {
        const filtered = localData
          .filter((item) =>
            item.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .slice(0, 5); // Limit 5 suggestions

        setSuggestions(filtered);
        setIsLoadingSuggestions(false);
      }, 200); // 200ms delay to mimic API
    }, 300),
    []
  );

  // Update suggestions when query changes
  useEffect(() => {
    fetchSuggestions(query);
    return () => fetchSuggestions.cancel();
  }, [query, fetchSuggestions]);

  // Voice recognition setup
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    setSpeechSupported(true);

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US";
    recognitionRef.current.maxAlternatives = 1;

    recognitionRef.current.onstart = () => {
      setIsListening(true);
      setQuery("");
      setIsFocused(true);
    };

    recognitionRef.current.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join('');
      setQuery(transcript);
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);

      // User-friendly error messages
      const errorMessages = {
        'no-speech': 'No speech was detected. Please try again.',
        'audio-capture': 'No microphone was found. Ensure a microphone is installed.',
        'not-allowed': 'Microphone permission was denied. Please allow microphone access.',
        'network': 'Network error occurred. Please check your connection.',
        'aborted': 'Speech recognition was aborted.',
        'language-not-supported': 'Language not supported.'
      };

      alert(`Voice search failed: ${errorMessages[event.error] || event.error}`);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      if (query.trim()) {
        handleSearch(query.trim());
      }
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [query]);

  // Save search to history
  const saveToHistory = (term) => {
    if (!term.trim()) return;

    const cleanedTerm = term.trim().toLowerCase();
    const updatedHistory = [
      { term: cleanedTerm, timestamp: Date.now() },
      ...searchHistory.filter(item => item.term !== cleanedTerm)
    ].slice(0, 10); // Keep only 10 most recent

    setSearchHistory(updatedHistory);
    try {
      localStorage.setItem("jewelrySearchHistory", JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Failed to save search history:", error);
    }
  };

  // Remove item from history
  const removeFromHistory = (term, e) => {
    e.stopPropagation();
    const updatedHistory = searchHistory.filter(item => item.term !== term);
    setSearchHistory(updatedHistory);
    localStorage.setItem("jewelrySearchHistory", JSON.stringify(updatedHistory));
  };

  // Clear entire history
  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("jewelrySearchHistory");
  };

  // Handle search
  const handleSearch = (searchTerm = query) => {
    const term = searchTerm?.trim();
    if (!term) return;

    saveToHistory(term);
    const params = new URLSearchParams();
    params.append("search", term);
    navigate(`/products-page?${params.toString()}`);
    setQuery("");
    setIsFocused(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    } else if (e.key === "Escape") {
      setIsFocused(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleVoiceSearch = () => {
    if (!speechSupported) {
      alert("Voice search is not supported in your browser. Try Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error("Failed to start voice recognition:", error);
        alert("Could not start voice recognition. Please check microphone permissions.");
      }
    }
  };

  // Format timestamp for display
  const formatTimeAgo = (timestamp) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  const showDropdown = isFocused && (query.trim() || searchHistory.length > 0);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl mx-auto">
      <div className="group relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 size-[18px] text-black/50 transition-colors group-focus-within:text-primary max-[991px]:left-3.5 max-[991px]:size-4"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          className="h-11 w-full rounded-full border border-border bg-muted/70 pr-[6.5rem] pl-11 font-sans text-sm text-black transition-[background-color,border-color,box-shadow] outline-none placeholder:font-light placeholder:text-black/45 hover:border-black/20 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60 max-[991px]:h-10 max-[991px]:pl-10"
          placeholder={isListening ? "Listening... speak now" : "Search rings, necklaces, bangles"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          disabled={isListening}
          aria-label="Search products"
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {query && !isListening && (
            <button
              type="button"
              onClick={handleClear}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-black/50 transition-colors hover:bg-black/5 hover:text-black"
              aria-label="Clear search"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          )}

          {speechSupported && (
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors ${isListening
                ? "animate-pulse bg-primary-soft text-primary"
                : "text-black/55 hover:bg-black/5 hover:text-black"
                }`}
              aria-label={isListening ? "Stop listening" : "Start voice search"}
              title={isListening ? "Stop listening" : "Voice search"}
            >
              {isListening ? <MicOff size={17} strokeWidth={1.75} /> : <Mic size={17} strokeWidth={1.75} />}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSearch()}
            disabled={isListening || !query.trim()}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Search"
          >
            <Search size={15} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Dropdown Suggestions */}
      {showDropdown && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden animate-fadeIn">
          {/* Current Suggestions */}
          {query.trim() && suggestions.length > 0 && (
            <div className="p-2 border-b border-gray-100">
              <div className="px-2 py-1 text-xs font-semibold text-[var(--primary-hover-color)] uppercase tracking-wider">
                Suggestions
              </div>
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSearch(suggestion)}
                  className="w-full px-2 py-1 text-left text-[var(--primary-text-color)] hover:bg-[var(--primary-text-color)] hover:text-[var(--white-color)] rounded-lg transition-colors duration-150 flex items-center gap-3 h-[40px]"
                >
                  <Search size={14} className="text-gray-400" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* Search History */}
          {searchHistory.length > 0 && (
            <div className="p-2 border-b border-gray-100">
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--primary-hover-color)] uppercase tracking-wider">
                  <Clock size={12} />
                  Recent Searches
                </div>
                <button
                  onClick={clearHistory}
                  className="text-xs text-[var(--primary-hover-color)] hover:text-red-700 transition-colors duration-150 flex items-center gap-1"
                >
                  <Trash2 size={10} />
                  Clear All
                </button>
              </div>
              {searchHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors duration-150 group"
                >
                  <button
                    onClick={() => handleSearch(item.term)}
                    className="flex-1 text-left text-gray-700  h-[30px] flex items-center gap-3"
                  >
                    <Clock size={14} className="text-gray-400" />
                    <div className="flex w-full items-center justify-between ">
                      <span className="text-sm text-[var(--primary-text-color)] capitalize">{item.term}</span>
                      <span className="text-xs ">
                        {formatTimeAgo(item.timestamp)}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={(e) => removeFromHistory(item.term, e)}
                    className="p-1 text-[var(--primary-hover-color)] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-150"
                    aria-label={`Remove ${item.term} from history`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Popular Searches */}
          {!query.trim() && (
            <div className="p-2">
              <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--primary-hover-color)] uppercase tracking-wider">
                <TrendingUp size={12} />
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-2 px-3 pb-2">
                {popularSearches.map((popular, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSearch(popular)}
                    className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors duration-150"
                  >
                    {popular}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoadingSuggestions && query.trim() && (
            <div className="p-4 text-center">
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
              <span className="ml-2 text-sm text-gray-500">Finding suggestions...</span>
            </div>
          )}

          {/* Empty State */}
          {query.trim() && !isLoadingSuggestions && suggestions.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              No suggestions found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ItemSearch;