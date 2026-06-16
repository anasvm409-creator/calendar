import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { 
  Search, 
  Moon, 
  Sun, 
  Calendar as CalendarIcon, 
  Heart, 
  Info, 
  Printer, 
  ArrowLeft, 
  Clipboard,
  Check,
  Award,
  BookOpen,
  X,
  MapPin,
  Flame,
  Bookmark,
  Sparkles,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DATA, MONTHS, CAT_ML, CAT_EMOJI, CATEGORY_STYLES, MONTH_COLORS, Observance } from "./data";

export default function App() {
  // Application State
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("obsBookmarks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [selectedObservance, setSelectedObservance] = useState<Observance | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("obsTheme");
      return saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    } catch {
      return false;
    }
  });
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  
  // Dynamic Quote or Trivia state
  const [triviaItem, setTriviaItem] = useState<Observance | null>(null);
  const [triviaGuessed, setTriviaGuessed] = useState<boolean>(false);
  const [triviaOptionCorrect, setTriviaOptionCorrect] = useState<boolean | null>(null);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("obsTheme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("obsTheme", "light");
    }
  }, [isDarkMode]);

  // Sync bookmarks to LocalStorage
  useEffect(() => {
    localStorage.setItem("obsBookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Pick a random day for Trivia/PSC Quiz on load
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * DATA.length);
    setTriviaItem(DATA[randomIndex]);
    setTriviaGuessed(false);
    setTriviaOptionCorrect(null);
  }, []);

  // Today calculations
  const [todayDetails, setTodayDetails] = useState<{
    dayName: string;
    dayNum: string;
    monthNum: number;
    monthMl: string;
    todayEvents: Observance[];
    upcomingEvents: Observance[];
  } | null>(null);

  useEffect(() => {
    const now = new Date();
    const dayStr = String(now.getDate()).padStart(2, "0");
    const mNum = now.getMonth() + 1;
    
    const daysMalayalam = [
      "ഞായറാഴ്‌ച",
      "തിങ്കളാഴ്‌ച",
      "ചൊവ്വാഴ്‌ച",
      "ബുധനാഴ്‌ച",
      "വ്യാഴാഴ്‌ച",
      "വെള്ളിയാഴ്‌ച",
      "ശനിയാഴ്‌ച"
    ];
    const currentDayName = daysMalayalam[now.getDay()];
    
    const mMlName = MONTHS[mNum - 1]?.ml || "";
    
    // Exact match
    const matches = DATA.filter(d => d.month === mNum && d.date === dayStr);
    
    // Upcoming matches in the same month (or next month if empty)
    let upcoming = DATA.filter(d => {
      if (d.month === mNum) {
        return parseInt(d.date) > now.getDate();
      }
      return false;
    }).sort((a, b) => a.date.localeCompare(b.date));

    if (upcoming.length === 0) {
      // Get next month's events if current month has no more upcoming
      const nextMonth = mNum === 12 ? 1 : mNum + 1;
      upcoming = DATA.filter(d => d.month === nextMonth)
        .sort((a, b) => a.date.localeCompare(b.date));
    }
    
    setTodayDetails({
      dayName: currentDayName,
      dayNum: dayStr,
      monthNum: mNum,
      monthMl: mMlName,
      todayEvents: matches,
      upcomingEvents: upcoming.slice(0, 3)
    });
  }, []);

  // Handle Search Input Filter
  const filteredData = DATA.filter((item) => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;
    
    return (
      item.title.toLowerCase().includes(query) ||
      item.titleEn.toLowerCase().includes(query) ||
      item.importance.toLowerCase().includes(query) ||
      item.note.toLowerCase().includes(query) ||
      item.monthName.toLowerCase().includes(query) ||
      item.monthEn.toLowerCase().includes(query) ||
      item.org.toLowerCase().includes(query) ||
      (CAT_ML[item.cat] || "").toLowerCase().includes(query)
    );
  });

  // Calculate high-level stats
  const totalCount = DATA.length;
  const internationalCount = DATA.filter((d) => d.titleEn.toLowerCase().includes("world") || d.titleEn.toLowerCase().includes("intl") || d.titleEn.toLowerCase().includes("international")).length;
  const nationalCount = DATA.filter((d) => d.org === "ഇന്ത്യ" || d.org === "ഭാരത സർക്കാർ").length;
  const categoryCounts = Object.keys(CAT_ML).reduce<Record<string, number>>((acc, key) => {
    acc[key] = DATA.filter((d) => d.cat === key).length;
    return acc;
  }, {});

  // Toggle bookmark function Map
  const toggleBookmark = (id: number) => {
    setBookmarks((prev) => 
      prev.includes(id) ? prev.filter((bId) => bId !== id) : [...prev, id]
    );
  };

  // Copy details function
  const copyToClipboard = (obs: Observance) => {
    const textToCopy = `📅 ${obs.date} ${obs.monthName} - ${obs.title}\n(${obs.titleEn})\n\n🏢 വിഭാഗം: ${CAT_ML[obs.cat] || obs.cat}\n🌐 ആചരിക്കുന്നത്: ${obs.org}\n\n📝 പ്രാധാന്യം:\n${obs.importance}\n\n💡 വിദ്യാഭ്യാസ സൂചന:\n${obs.note}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedId(obs.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Print Observance format window
  const printObservance = (obs: Observance) => {
    const printContent = `
      <html>
        <head>
          <title>${obs.title}</title>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;700&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Noto Sans Malayalam', sans-serif; max-width: 650px; margin: 40px auto; color: #1e293b; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; }
            .header { border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; }
            .icon { font-size: 40px; margin-right: 15px; }
            .title-group { flex: 1; }
            h1 { color: #0f766e; font-size: 24px; margin: 0; }
            h2 { color: #64748b; font-size: 16px; margin: 4px 0 0 0; font-weight: normal; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; background: #f8fafc; padding: 12px; border-radius: 8px; font-size: 14px; }
            .meta-item { display: flex; flex-direction: column; }
            .meta-label { font-weight: bold; color: #475569; font-size: 11px; text-transform: uppercase; }
            .meta-value { color: #0f766e; font-weight: 500; }
            .desc-box { line-height: 1.8; margin-bottom: 20px; font-size: 15px; text-align: justify; }
            .note-box { background: #f0fdfa; border-left: 4px solid #14b8a6; padding: 16px; border-radius: 0 8px 8px 0; font-style: italic; font-size: 14px; }
            .footer-note { text-align: center; color: #94a3b8; font-size: 11px; margin-top: 40px; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="icon">${obs.icon}</div>
            <div class="title-group">
              <h1>${obs.title}</h1>
              <h2>${obs.titleEn}</h2>
            </div>
            <div style="text-align: right;">
              <span style="font-size: 20px; font-weight: bold; color: #0f766e;">${obs.date}</span><br/>
              <span style="font-size: 12px; color: #64748b; text-transform: uppercase;">${obs.monthEn}</span>
            </div>
          </div>
          
          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">വിഭാഗം (Category)</span>
              <span class="meta-value">${CAT_ML[obs.cat] || obs.cat}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">ആചരിക്കുന്നത് (Authority)</span>
              <span class="meta-value">${obs.org}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">തുടങ്ങിയ വർഷം (Est. Year)</span>
              <span class="meta-value">${obs.year}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">ആചരണ തീയതി (Date)</span>
              <span class="meta-value">${obs.date} ${obs.monthName}</span>
            </div>
          </div>

          <div class="desc-box">
            <strong style="display:block; margin-bottom: 8px; color: #0f766e;">പ്രാധാന്യവും ലക്ഷ്യവും:</strong>
            ${obs.importance}
          </div>

          <div class="note-box">
            <strong>💡 വിദ്യാഭ്യാസ കുറിപ്പ് / GK വിവരണം:</strong><br/>
            ${obs.note}
          </div>

          <div class="footer-note">
            ദേശീയ പ്രാധാന്യമുള്ള അറിവുകൾക്കായി വാർഷിക ദിനാചരണ കലണ്ടർ · Global & National Observance Calendar
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    } else {
      alert("പോപ്പ്-അപ്പ് വിൻഡോ തുറക്കാൻ കഴിഞ്ഞില്ല. ബ്രൗസർ സെറ്റിംഗ്സ് പരിശോധിക്കുക.");
    }
  };

  // PSC Quiz option checker
  const checkTriviaAnswer = (userChoice: string) => {
    if (!triviaItem) return;
    setTriviaGuessed(true);
    if (userChoice === triviaItem.date + " " + triviaItem.monthName) {
      setTriviaOptionCorrect(true);
      
      // Subtle confetti blast matching the app's aesthetic (teal, emerald, gold, cyan)
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.75 },
        colors: ["#2dd4bf", "#10b981", "#fbbf24", "#06b6d4"],
        disableForReducedMotion: true
      });
    } else {
      setTriviaOptionCorrect(false);
    }
  };

  const loadNewTrivia = () => {
    const randomIndex = Math.floor(Math.random() * DATA.length);
    setTriviaItem(DATA[randomIndex]);
    setTriviaGuessed(false);
    setTriviaOptionCorrect(null);
  };

  // Quick navigation helpers
  const handleMonthCardClick = (mNum: number) => {
    setSelectedMonth(mNum);
    setShowBookmarksOnly(false);
    setSearchTerm("");
  };

  const handleBackToHome = () => {
    setSelectedMonth(null);
    setShowBookmarksOnly(false);
    setSearchTerm("");
  };

  // Dynamic values based on search / category combinations
  const showResultsForSearch = searchTerm.trim().length > 0;
  
  // Categorized month count mapping
  const getCategorizedMonthCount = (mNum: number) => {
    return DATA.filter(d => d.month === mNum && (activeCategory === "all" || d.cat === activeCategory)).length;
  };

  // Get active items to display in detailing view
  const activeDetailItems = () => {
    let result = DATA;
    if (selectedMonth !== null) {
      result = result.filter(d => d.month === selectedMonth);
    }
    if (activeCategory !== "all") {
      result = result.filter(d => d.cat === activeCategory);
    }
    if (showBookmarksOnly) {
      result = result.filter(d => bookmarks.includes(d.id));
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(d => 
        d.title.toLowerCase().includes(q) ||
        d.titleEn.toLowerCase().includes(q) ||
        d.importance.toLowerCase().includes(q) ||
        d.note.toLowerCase().includes(q) ||
        d.monthName.toLowerCase().includes(q) ||
        d.org.toLowerCase().includes(q) ||
        (CAT_ML[d.cat] || "").toLowerCase().includes(q)
      );
    }
    return result.sort((a, b) => a.date.localeCompare(b.date));
  };

  const listItems = activeDetailItems();

  // Create alternate suggestions for PSC Trivia Options
  const getTriviaOptions = () => {
    if (!triviaItem) return [];
    const correctOption = triviaItem.date + " " + triviaItem.monthName;
    const optionsSet = new Set<string>([correctOption]);
    
    // Add 3 random incorrect options from other dates
    while (optionsSet.size < 4) {
      const randomItem = DATA[Math.floor(Math.random() * DATA.length)];
      const text = randomItem.date + " " + randomItem.monthName;
      optionsSet.add(text);
    }
    
    return Array.from(optionsSet).sort(() => Math.random() - 0.5);
  };

  const [currentTriviaOptions, setCurrentTriviaOptions] = useState<string[]>([]);
  
  useEffect(() => {
    if (triviaItem) {
      setCurrentTriviaOptions(getTriviaOptions());
    }
  }, [triviaItem]);

  return (
    <div className="min-h-screen bg-zinc-950 dark:bg-[#08080a] text-zinc-300 dark:text-zinc-100 selection:bg-teal-500/20 selection:text-teal-300 transition-colors duration-300">
      
      {/* 1. HEADER */}
      <header className="sticky top-0 z-40 bg-zinc-900/80 dark:bg-[#0c0c0f]/85 backdrop-blur-lg border-b border-zinc-800 shadow-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            
            {/* Logo */}
            <div 
              onClick={handleBackToHome}
              className="flex items-center gap-3 cursor-pointer group shrink-0"
              id="app_logo"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 bg-zinc-850 dark:bg-[#15151b] border border-zinc-800 rounded-xl shadow-lg flex items-center justify-center text-xl sm:text-2xl transition-all group-hover:border-teal-500/50 group-hover:shadow-teal-500/10 duration-200">
                📅
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-base sm:text-lg text-zinc-100 dark:text-white tracking-tight font-malayalam group-hover:text-teal-400 transition-colors">
                  വാർഷിക ദിനാചരണങ്ങൾ
                </span>
                <span className="text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase">
                  Global & National Observance Info
                </span>
              </div>
            </div>

            {/* In-header Search bar */}
            <div className="hidden md:flex flex-1 max-w-md relative group">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-teal-400 transition-colors">
                <Search size={18} />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                }}
                placeholder="തിരയുക (ദിനാചരണം, വർഗ്ഗം, കീവേഡ്, മാസം...)"
                className="w-full pl-10 pr-4 py-2 bg-zinc-900/60 dark:bg-[#0a0a0c]/80 border border-zinc-800/80 focus:border-teal-500/80 focus:bg-zinc-900/80 dark:focus:bg-[#121215]/95 focus:ring-2 focus:ring-teal-500/10 rounded-xl text-sm placeholder:text-zinc-550 dark:placeholder:text-zinc-500 text-zinc-100 outline-hidden transition-all duration-250"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => {
                  setShowHelpModal(true);
                }}
                className="p-2 sm:p-2.5 rounded-xl border border-zinc-800/85 bg-zinc-900/50 dark:bg-[#0f0f12]/90 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850 hover:border-zinc-700/80 active:scale-95 transition-all text-xs flex items-center gap-1.5"
                title="സഹായം / വിവരങ്ങൾ"
                id="help_btn"
              >
                <Info size={16} className="text-zinc-400" />
                <span className="hidden sm:inline text-xs font-semibold">വിവരങ്ങൾ</span>
              </button>

              <button
                onClick={() => {
                  setShowBookmarksOnly((prev) => !prev);
                }}
                className={`p-2 sm:p-2.5 rounded-xl border transition-all duration-200 active:scale-95 text-xs flex items-center gap-1.5 ${
                  showBookmarksOnly 
                    ? "bg-rose-950/20 border-rose-900 text-rose-400 font-semibold shadow-[0_0_12px_rgba(244,63,94,0.1)]" 
                    : "border-zinc-800/85 bg-zinc-900/50 dark:bg-[#0f0f12]/90 text-zinc-400 hover:text-rose-400 hover:bg-zinc-850"
                }`}
                title="സേവ് ചെയ്ത വിവരങ്ങൾ"
                id="bookmark_toggle_btn"
              >
                <Heart size={16} className={showBookmarksOnly ? "fill-rose-450 text-rose-400" : ""} />
                <span className="hidden sm:inline text-xs font-semibold">സേവ് ചെയ്തവ ({bookmarks.length})</span>
              </button>

              <button
                onClick={() => setIsDarkMode((prev) => !prev)}
                className="p-2 sm:p-2.5 rounded-xl border border-zinc-800/85 bg-zinc-900/50 dark:bg-[#0f0f12]/90 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850 active:scale-95 transition-all w-10 h-10 flex items-center justify-center"
                title={isDarkMode ? "Light Theme" : "Dark Theme"}
                id="theme_btn"
              >
                {isDarkMode ? <Sun size={16} className="text-amber-400 animate-pulse" /> : <Moon size={16} />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* MOBILE SEARCH BAR */}
      <div className="block md:hidden px-4 pt-4 bg-zinc-950 dark:bg-[#08080a]">
        <div className="relative group max-w-md mx-auto">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="തിരയുക..."
            className="w-full pl-9 pr-8 py-2 bg-zinc-900/60 dark:bg-[#0c0c10]/95 border border-zinc-800 focus:border-teal-500/70 focus:bg-zinc-900/80 rounded-xl text-sm placeholder:text-zinc-500 text-zinc-100 outline-hidden transition-all duration-200"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-300"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* 2. DYNAMIC BROADCAST VIEW (HOMEPAGE OR DRILL DOWN LIST) */}
        <AnimatePresence mode="wait">
          
          {selectedMonth === null && !showBookmarksOnly && !searchTerm.trim() ? (
            
            // ================= HOME VIEW =================
            <motion.div
              key="home-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              
              {/* HERO SECTION */}
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-zinc-900 via-[#0d0d11] to-black border border-zinc-800/80 shadow-2xl p-6 sm:p-10">
                <div className="absolute right-0 top-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none animate-pulse" style={{ animationDuration: '6s' }} />
                <div className="absolute left-1/4 bottom-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

                <div className="max-w-3xl relative z-10 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/40 border border-zinc-700/50 text-xs font-semibold tracking-wide text-zinc-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.6)] animate-pulse" />
                    ദേശീയ & അന്തർദേശീയ ദിനങ്ങൾ
                  </div>
                  
                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-malayalam leading-tight sm:leading-snug bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-100 to-zinc-400">
                    മലയാളം വാർഷിക ദിനാചരണ കലണ്ടർ
                  </h1>
                  
                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-normal font-malayalam max-w-2xl">
                    ജനുവരി 1 മുതൽ ഡിസംബർ 31 വരെയുള്ള പ്രധാന വിദ്യാഭ്യാസ, ചരിത്ര, ശാസ്ത്ര, പരിസ്ഥിതി, ആരോഗ്യ, സാമൂഹിക ദിനാചരണങ്ങൾ. വിദ്യാർത്ഥികൾ, അധ്യാപകർ, ക്വിസ് മത്സരത്തിൽ പങ്കെടുക്കുന്നവർ എന്നിവർക്കായി രൂപകല്പന ചെയ്ത സവിശേഷ റിസോഴ്സ്.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-300 pt-2">
                    <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-2 rounded-xl">
                      <span className="text-teal-400 font-bold">📆</span>
                      <span>12 മാസങ്ങൾ</span>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-2 rounded-xl">
                      <span className="text-teal-400 font-bold">🎯</span>
                      <span>86+ പ്രധാന വിവരങ്ങൾ</span>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 px-3 py-2 rounded-xl">
                      <span className="text-teal-400 font-bold">🎓</span>
                      <span>PSC / GK പരീക്ഷ സഹായകം</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* TWO COLUMN GRID FOR TODAY'S WIDGET & STATS QUICK ACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* 3. TODAY'S CELEBRATION WIDGET */}
                <div className="lg:col-span-2 bg-zinc-900/40 dark:bg-[#0c0c0f]/90 rounded-2xl border border-zinc-800/80 shadow-lg p-5 sm:p-6 relative overflow-hidden transition-colors duration-250">
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-teal-500 via-emerald-500 to-teal-600 rounded-l-2xl" />
                  
                  <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🗓️</span>
                      <p className="text-xs font-bold text-teal-400 tracking-wider uppercase font-malayalam">
                        ഇന്നത്തെ പ്രാധാന്യം
                      </p>
                    </div>
                    {todayDetails && (
                      <span className="text-xs font-medium text-zinc-400 bg-zinc-850/60 dark:bg-zinc-900/50 border border-zinc-800/40 px-2.5 py-1 rounded-md">
                        {todayDetails.dayName}, {todayDetails.dayNum} {todayDetails.monthMl}
                      </span>
                    )}
                  </div>

                  {todayDetails && todayDetails.todayEvents.length > 0 ? (
                    <div className="space-y-4">
                      {todayDetails.todayEvents.map((event) => (
                        <div 
                          key={event.id}
                          onClick={() => setSelectedObservance(event)}
                          className="group bg-zinc-900/30 hover:bg-zinc-850/50 dark:bg-[#121217]/50 dark:hover:bg-[#181820]/60 border border-zinc-800/60 dark:border-zinc-800/80 p-4 rounded-xl flex gap-4 cursor-pointer transition-all duration-200 active:scale-[0.99] shadow-xs"
                        >
                          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform border border-teal-500/10">
                            {event.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-zinc-100 text-base font-malayalam group-hover:text-teal-400 transition-colors">
                              {event.title}
                            </h3>
                            <p className="text-xs text-zinc-500 font-medium mb-1 tracking-wider uppercase">
                              {event.titleEn}
                            </p>
                            <p className="text-sm text-zinc-400 font-malayalam line-clamp-2">
                              {event.importance}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-zinc-900/20 dark:bg-[#111115]/30 border border-dashed border-zinc-800 p-5 rounded-xl text-center">
                        <p className="text-sm font-semibold text-zinc-400 font-malayalam">
                          ഇന്ന് বিশেষ ദിനാചരണങ്ങളൊന്നും ഉള്ളതായി രേഖപ്പെടുത്തിയിട്ടില്ല.
                        </p>
                        <p className="text-xs text-zinc-550 mt-1.5 font-malayalam">
                          തിരഞ്ഞെടുക്കാൻ താഴെയുള്ള മാസങ്ങൾ പരിശോധിക്കൂ. ഈ മാസത്തെ വരാനിരിക്കുന്ന പ്രധാന ദിനങ്ങൾ ദാ താഴെയുണ്ട്!
                        </p>
                      </div>

                      {/* Display upcoming observations as fallback */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-1 font-malayalam">
                          <Sparkles size={12} className="text-yellow-500" /> ഈ മാസത്തെ അടുത്ത പ്രധാന ദിനങ്ങൾ
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {todayDetails?.upcomingEvents.map(event => (
                            <div 
                              key={event.id}
                              onClick={() => setSelectedObservance(event)}
                              className="bg-zinc-900/20 hover:bg-zinc-800/40 dark:bg-[#111115]/80 dark:hover:bg-[#16161f]/80 p-3 rounded-xl border border-zinc-800/80 flex items-center gap-2.5 cursor-pointer text-left transition-all duration-150"
                            >
                              <div className="text-xl shrink-0">{event.icon}</div>
                              <div className="min-w-0">
                                <p className="text-[11px] font-bold text-teal-400">
                                  {event.date} {event.monthName.slice(0, 4)}
                                </p>
                                <p className="text-xs font-bold font-malayalam text-zinc-200 truncate">
                                  {event.title}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  )}
                </div>

                {/* PSC EXAM QUIZ CHALLENGE */}
                <div className="bg-gradient-to-br from-[#121216] to-[#0e0e12] rounded-2xl border border-[#22222e] p-5 sm:p-6 shadow-xl relative overflow-hidden transition-colors duration-250">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🏆</span>
                    <h3 className="font-bold text-zinc-100 text-md font-malayalam tracking-tight">
                      ദിനാചരണ ക്വിസ് (PSC Helper)
                    </h3>
                  </div>
                  
                  {triviaItem ? (
                    <div className="space-y-3">
                      <p className="text-xs text-zinc-500 dark:text-zinc-450 font-semibold uppercase tracking-widest">
                        ചോദ്യം
                      </p>
                      <p className="text-sm font-semibold text-zinc-200 font-malayalam leading-relaxed min-h-[50px]">
                        "{triviaItem.title}" ({triviaItem.titleEn}) ആചരിക്കുന്നത് എപ്പോഴാണ്?
                      </p>

                      <div className="space-y-1.5 pt-1">
                        {currentTriviaOptions.map((option, index) => {
                          const isCorrectOption = option === (triviaItem.date + " " + triviaItem.monthName);
                          return (
                            <button
                              key={index}
                              disabled={triviaGuessed}
                              onClick={() => checkTriviaAnswer(option)}
                              className={`w-full text-left px-3.5 py-2.5 text-xs rounded-xl border transition-all duration-150 flex items-center justify-between ${
                                triviaGuessed
                                  ? isCorrectOption
                                    ? "bg-[#102a1e] border-emerald-500/60 text-emerald-400 font-semibold shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                                    : "bg-[#0b0b0e] border-zinc-900 text-zinc-650"
                                  : "bg-[#18181f]/40 hover:bg-[#1e1e27] border-zinc-800 text-zinc-350 hover:border-zinc-700/80 hover:text-white"
                              }`}
                            >
                              <span>{option}</span>
                              {triviaGuessed && isCorrectOption && <Check size={14} className="text-emerald-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {triviaGuessed && (
                        <div className="pt-2 text-center">
                          <p className={`text-xs font-bold font-malayalam ${triviaOptionCorrect ? "text-emerald-400" : "text-rose-400 font-semibold"}`}>
                            {triviaOptionCorrect ? "🎉 ഉത്തരം ശരിയാണ്!" : "❌ തെറ്റായ ഉത്തരം!"}
                          </p>
                          <button
                            onClick={loadNewTrivia}
                            className="mt-2.5 text-[11px] font-bold text-indigo-405 hover:text-indigo-305 inline-flex items-center gap-1 bg-[#16161e] px-2.5 py-1.5 rounded-lg border border-indigo-900/60 transition-colors"
                          >
                            അടുത്ത ചോദ്യം →
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-40 flex items-center justify-center">
                      <span className="text-xs text-zinc-550 font-malayalam">ഡൗൺലോഡ് ചെയ്യുന്നു...</span>
                    </div>
                  )}
                </div>

              </div>

              {/* STATS STRIP */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                
                <div 
                  onClick={() => { setActiveCategory("all"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "all" 
                      ? "border-teal-500/80 bg-teal-950/15 text-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">ആകെ ദിനങ്ങൾ</p>
                  <p className="text-2xl font-black mt-1">{totalCount}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("education"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "education" 
                      ? "border-blue-500/80 bg-blue-950/15 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">🎓 വിദ്യാഭ്യാസം</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.education}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("environment"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "environment" 
                      ? "border-green-500/80 bg-green-950/15 text-green-400 shadow-[0_0_12px_rgba(34,197,94,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">🌿 പരിസ്ഥിതി</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.environment}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("health"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "health" 
                      ? "border-rose-500/80 bg-rose-950/15 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">❤️ ആരോഗ്യം</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.health}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("science"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "science" 
                      ? "border-purple-500/80 bg-purple-950/15 text-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">🔬 ശാസ്ത്രം</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.science}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("history"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "history" 
                      ? "border-amber-500/80 bg-amber-950/15 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">📜 ചരിത്രം</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.history}</p>
                </div>

                <div 
                  onClick={() => { setActiveCategory("social"); }}
                  className={`bg-zinc-900/30 dark:bg-[#0c0c0f]/80 rounded-xl border p-4 text-center cursor-pointer select-none hover:shadow-md hover:scale-[1.02] hover:border-zinc-700/85 transition-all ${
                    activeCategory === "social" 
                      ? "border-sky-500/80 bg-sky-950/15 text-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.08)]" 
                      : "border-zinc-800/80 text-zinc-400 font-medium"
                  }`}
                >
                  <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">👥 സാമൂഹികം</p>
                  <p className="text-2xl font-black mt-1">{categoryCounts.social}</p>
                </div>

              </div>

              {/* MONTH SELECTION FILTER LAYOUT */}
              <div className="space-y-5">
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🗂️</span>
                    <h2 className="font-bold text-zinc-100 dark:text-white text-lg font-malayalam tracking-tight">
                      ഒരു മാസം തിരഞ്ഞെടുക്കുക
                    </h2>
                  </div>
                  {activeCategory !== "all" && (
                    <span className="text-xs bg-teal-950/20 text-teal-400 border border-teal-900/40 px-3 py-1 rounded-full font-semibold font-malayalam">
                      ഫിൽട്ടർ: {CAT_ML[activeCategory]}
                    </span>
                  )}
                </div>

                {/* MONTH CARDS GRID */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                  {MONTHS.map((m) => {
                    const currentMonthCount = getCategorizedMonthCount(m.num);
                    const matchingEvents = DATA.filter(d => d.month === m.num && (activeCategory === "all" || d.cat === activeCategory));
                    const isCurrentCalendarMonth = (new Date().getMonth() + 1) === m.num;
                    
                    return (
                      <div
                        key={m.num}
                        onClick={() => handleMonthCardClick(m.num)}
                        className={`group bg-zinc-900/40 dark:bg-[#0c0c0f]/90 rounded-2xl border cursor-pointer overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 hover:border-zinc-700/80 transition-all duration-200 relative ${
                          isCurrentCalendarMonth 
                            ? "border-teal-500/80 ring-2 ring-teal-500/10 dark:border-teal-500/40" 
                            : "border-zinc-800/80"
                        }`}
                      >
                        {/* Current Month Badge */}
                        {isCurrentCalendarMonth && (
                          <div className="absolute top-0 right-0 bg-teal-500 text-black font-extrabold font-malayalam text-[9px] px-2.5 py-0.5 rounded-bl-lg tracking-wider">
                            ഈ മാസം
                          </div>
                        )}

                        <div className="p-4 sm:p-5">
                          
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${MONTH_COLORS[m.num]} text-white text-sm font-black flex items-center justify-center shrink-0 shadow-md`}>
                              {String(m.num).padStart(2, "0")}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-bold text-zinc-150 group-hover:text-teal-450 dark:text-zinc-100 text-md sm:text-lg tracking-tight font-malayalam transition-colors">
                                {m.ml}
                              </h3>
                              <p className="text-xs text-zinc-500 font-semibold tracking-wide uppercase">
                                {m.en}
                              </p>
                            </div>
                          </div>

                          <div className="text-xs text-zinc-450 border-t border-zinc-800/80 pt-3 mb-3 font-malayalam flex justify-between items-center">
                            <span>ആചരണങ്ങൾ:</span>
                            <span className="bg-zinc-800/60 dark:bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full text-zinc-300 font-bold">
                              {currentMonthCount}
                            </span>
                          </div>

                          {/* Preview Days */}
                          <div className="space-y-1.5">
                            {matchingEvents.slice(0, 2).map((evt) => (
                              <div key={evt.id} className="flex items-center gap-1.5 text-xs text-zinc-400 truncate">
                                <span className="bg-zinc-800/40 text-[10px] font-bold text-zinc-350 px-1.5 py-0.5 rounded border border-zinc-800/30 select-none shrink-0">
                                  {evt.date}
                                </span>
                                <span className="font-malayalam truncate group-hover:text-zinc-250">
                                  {evt.title}
                                </span>
                              </div>
                            ))}
                            {matchingEvents.length > 2 && (
                              <p className="text-[10px] text-zinc-500 font-medium font-malayalam pt-0.5 pl-1 italic">
                                കൂടാതെ {matchingEvents.length - 2} കാര്യങ്ങൾ കൂടി...
                              </p>
                            )}
                            {matchingEvents.length === 0 && (
                              <p className="text-[11px] text-zinc-650 font-medium font-malayalam py-2 select-none italic text-center">
                                ദിനാചരണങ്ങൾ ഇല്ല
                              </p>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </motion.div>

          ) : (

            // ================= DETAIL / SEARCH LIST VIEW =================
            <motion.div
              key="detail-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              
              {/* BACK BAR AND TITLE */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/85 pb-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleBackToHome}
                    className="p-2 sm:p-2.5 bg-zinc-900/60 dark:bg-[#0c0c0f]/90 border border-zinc-800 rounded-xl hover:bg-zinc-800 hover:border-zinc-700 hover:text-white active:scale-95 transition-all outline-hidden shrink-0"
                    title="തിരിച്ചു പോകുക"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black font-malayalam text-zinc-100 dark:text-white leading-tight">
                      {showBookmarksOnly ? (
                        <span className="flex items-center gap-2">
                          <Heart size={20} className="fill-rose-500 text-rose-500 shrink-0" />
                          സേവ് ചെയ്തവ ({bookmarks.length})
                        </span>
                      ) : showResultsForSearch ? (
                        <span>തിരയൽ ഫലങ്ങൾ: "{searchTerm}"</span>
                      ) : (
                        <span>{MONTHS[selectedMonth! - 1]?.ml} ({MONTHS[selectedMonth! - 1]?.en})</span>
                      )}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-wide uppercase mt-0.5">
                      {showBookmarksOnly 
                        ? "Saved Observance reference checklist" 
                        : showResultsForSearch 
                          ? `${listItems.length} results found matching your query` 
                          : `${MONTHS[selectedMonth! - 1]?.en} Observance Calendar of Events`}
                    </p>
                  </div>
                </div>

                {/* Sub category filter selection within Detail View */}
                <div className="flex flex-wrap items-center gap-1 bg-zinc-900/50 dark:bg-[#09090c]/80 p-1 rounded-xl border border-zinc-800/80">
                  <button
                    onClick={() => setActiveCategory("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-malayalam transition-all duration-150 ${
                      activeCategory === "all"
                        ? "bg-zinc-800 text-teal-400 shadow-xs border border-zinc-700/50"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    എല്ലാം
                  </button>
                  
                  {Object.entries(CAT_ML).map(([key, name]) => {
                    // Check if month has items of this category
                    const countInThisMonth = DATA.filter(d => 
                      (selectedMonth === null || d.month === selectedMonth) && 
                      d.cat === key && 
                      (!showBookmarksOnly || bookmarks.includes(d.id))
                    ).length;

                    if (countInThisMonth === 0 && selectedMonth !== null) return null;

                    return (
                      <button
                        key={key}
                        onClick={() => setActiveCategory(key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-malayalam transition-all duration-150 flex items-center gap-1 ${
                          activeCategory === key
                            ? "bg-zinc-800 text-teal-400 shadow-xs border border-zinc-700/50"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        <span>{CAT_EMOJI[key]}</span>
                        <span className="hidden sm:inline">{name}</span>
                        <span className="text-[10px] opacity-70">({countInThisMonth})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* OBSERVANCE EVENTS LIST CARDS */}
              {listItems.length > 0 ? (
                <div className="space-y-4">
                  {listItems.map((obs) => {
                    const isBookmarked = bookmarks.includes(obs.id);
                    const styles = CATEGORY_STYLES[obs.cat] || CATEGORY_STYLES.social;
                    const isCurrentDay = (new Date().getDate()) === parseInt(obs.date) && (new Date().getMonth() + 1) === obs.month;
                    
                    return (
                      <motion.div
                        layout
                        key={obs.id}
                        onClick={() => setSelectedObservance(obs)}
                        className={`bg-zinc-900/40 dark:bg-[#0c0c0f]/90 rounded-2xl border shadow-md hover:shadow-xl transition-all duration-200 p-5 flex flex-col md:flex-row gap-5 items-start cursor-pointer hover:border-zinc-700/80 relative group overflow-hidden ${
                          isCurrentDay 
                            ? "border-teal-500 ring-2 ring-teal-500/10 dark:border-teal-500/40" 
                            : "border-zinc-800/80"
                        }`}
                      >
                        {/* Current Date Ribbon Indicator inside the list card */}
                        {isCurrentDay && (
                          <div className="absolute top-0 right-0 bg-teal-500 text-black font-extrabold text-[8px] px-2.5 py-0.5 rounded-bl uppercase tracking-widest animate-pulse font-malayalam">
                            ഇന്നത്തെ ദിനം
                          </div>
                        )}

                        {/* Date Left Sider */}
                        <div className="flex md:flex-col items-center justify-center shrink-0 w-full md:w-16 h-12 md:h-20 bg-gradient-to-br from-teal-700 to-emerald-600 dark:from-zinc-850 dark:to-zinc-800 rounded-xl text-white shadow-xs gap-1 border border-teal-600/10">
                          <span className="text-xl md:text-2xl font-black tracking-tight">{obs.date}</span>
                          <span className="text-[10px] md:text-xs font-semibold tracking-widest uppercase opacity-90 font-malayalam md:-mt-1">
                            {MONTHS[obs.month - 1].ml.slice(0, 4)}
                          </span>
                        </div>

                        {/* Event Details Center */}
                        <div className="flex-1 min-w-0 space-y-2.5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${styles.bg} ${styles.darkBg}`}>
                                <span>{CAT_EMOJI[obs.cat]}</span>
                                <span>{CAT_ML[obs.cat] || obs.cat}</span>
                              </span>
                              <span className="inline-flex items-center text-[10px] font-semibold text-zinc-400 bg-zinc-800/60 dark:bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">
                                🏢 {obs.org}
                              </span>
                              {obs.year !== "-" && (
                                <span className="inline-flex items-center text-[10px] font-semibold text-zinc-400 bg-zinc-800/60 dark:bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">
                                  📅 {obs.year} മുതൽ
                                </span>
                              )}
                            </div>
                            
                            <h3 className="text-base sm:text-lg font-bold text-zinc-100 dark:text-white tracking-tight font-malayalam group-hover:text-teal-400 transition-colors flex items-center gap-2">
                              <span>{obs.icon}</span>
                              <span>{obs.title}</span>
                            </h3>
                            <p className="text-xs text-zinc-500 font-semibold tracking-wide uppercase italic">
                              {obs.titleEn}
                            </p>
                          </div>

                          <p className="text-sm text-zinc-400 font-normal font-malayalam leading-relaxed">
                            {obs.importance}
                          </p>

                          <div className="bg-zinc-950/60 dark:bg-[#07070a]/90 px-3.5 py-2.5 rounded-xl border border-zinc-850 flex items-start gap-2 text-xs">
                            <span className="text-teal-400 font-bold shrink-0">💡 Note:</span>
                            <span className="text-zinc-400 font-malayalam italic leading-relaxed">
                              {obs.note}
                            </span>
                          </div>
                        </div>

                        {/* Actions Right Column */}
                        <div className="flex md:flex-col items-center gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 border-zinc-800/60 pt-3 md:pt-0 self-stretch md:self-auto justify-end">
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(obs.id);
                            }}
                            className={`p-2.5 rounded-xl border transition-all ${
                              isBookmarked 
                                ? "bg-rose-950/20 border-rose-950 text-rose-400" 
                                : "bg-zinc-900/40 dark:bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-rose-450 hover:bg-zinc-850"
                            }`}
                            title={isBookmarked ? "സേവ് ചെയ്തത് ഒഴിവാക്കുക" : "സേവ് ചെയ്യുക (Bookmark)"}
                          >
                            <Heart size={16} className={isBookmarked ? "fill-rose-450" : ""} />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(obs);
                            }}
                            className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/40 dark:bg-zinc-900/60 text-zinc-400 hover:text-teal-400 hover:bg-zinc-850 transition-all relative"
                            title="വിവരങ്ങൾ കോപ്പി ചെയ്യുക"
                          >
                            {copiedId === obs.id ? <Check size={16} className="text-emerald-400" /> : <Clipboard size={16} />}
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              printObservance(obs);
                            }}
                            className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/40 dark:bg-zinc-900/60 text-zinc-400 hover:text-teal-400 hover:bg-zinc-850 transition-all"
                            title="പ്രിന്റ് ചെയ്യുക / വിൻഡോ തുറക്കുക"
                          >
                            <Printer size={16} />
                          </button>

                        </div>

                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-zinc-900/40 dark:bg-[#0c0c0f]/90 border border-zinc-800 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-xl">
                  <div className="text-4xl mb-4 text-zinc-650">🔍</div>
                  <h3 className="text-md font-bold text-zinc-150 dark:text-white font-malayalam mb-1">
                    വിവരങ്ങൾ ഒന്നും കണ്ടെത്തിയിട്ടില്ല
                  </h3>
                  <p className="text-xs text-zinc-500 font-malayalam">
                    ഈ വിഭാഗത്തിലോ തിരയലിലോ വിവരങ്ങൾ ഒന്നും തന്നെ ലഭ്യമല്ല. ദയവായി ഫിൽട്ടറുകൾ മാറ്റുകയോ സ്കൂൾ കലണ്ടർ മുഴുവനായി പരിശോധിക്കുകയോ ചെയ്യുക.
                  </p>
                  <button
                    onClick={handleBackToHome}
                    className="mt-5 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-black font-extrabold font-malayalam text-xs rounded-xl transition-all active:scale-95"
                  >
                    കലണ്ടർ ഹോം കാണുക
                  </button>
                </div>
              )}

            </motion.div>

          )}

        </AnimatePresence>

      </main>

      {/* 4. FOOTER */}
      <footer className="bg-zinc-950 dark:bg-[#060608]/90 border-t border-zinc-900 mt-24 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-md">
                📅
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-200 dark:text-white font-malayalam">
                  വാർഷിക ദിനാചരണം കലണ്ടർ ആപ്പ്
                </p>
                <p className="text-[10px] text-zinc-550 font-medium uppercase tracking-wider">
                  National & International Observance Days Database
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-zinc-500">
              <span>മലയാളം ഭാഷ പിന്തുണയോടെ തയ്യാറാക്കിയത് 🎓</span>
            </div>

            <div className="text-center md:text-right">
              <p className="text-[10px] text-zinc-500 font-semibold font-malayalam">
                © {new Date().getFullYear()} ദിനാചരണ കലണ്ടർ. All Rights Reserved.
              </p>
              <p className="text-[9px] text-zinc-600 mt-0.5">
                വിദ്യാർത്ഥികൾക്കും അധ്യാപകർക്കും പൊതുപരീക്ഷാ ആവശ്യങ്ങൾക്കും ഉപയോഗിക്കാം.
              </p>
            </div>

          </div>
        </div>
      </footer>

      {/* ===================== MODALS ===================== */}

      {/* 1. SELECTION DETAIL MODAL */}
      <AnimatePresence>
        {selectedObservance && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedObservance(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-zinc-900 dark:bg-[#0c0c0f]/95 w-full max-w-xl rounded-2xl shadow-2xl relative z-10 border border-zinc-800/90 overflow-hidden max-h-[85vh] flex flex-col"
            >
              
              {/* Top Close Button */}
              <button
                onClick={() => setSelectedObservance(null)}
                className="absolute top-4 right-4 p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 text-zinc-400 hover:text-white transition-all outline-hidden cursor-pointer"
                title="അടയ്ക്കുക"
              >
                <X size={15} />
              </button>

              {/* Scrollable Container */}
              <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
                
                {/* Modal Header */}
                <div className="flex gap-4 items-start pr-8">
                  <div className="w-14 h-14 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center text-3xl shrink-0 border border-teal-500/10">
                    {selectedObservance.icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-teal-400 tracking-widest uppercase bg-teal-950/40 border border-teal-800/55 px-2.5 py-1 rounded-lg">
                      {selectedObservance.date} {selectedObservance.monthName}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold font-malayalam tracking-tight text-zinc-100 dark:text-white mt-1.5 leading-tight">
                      {selectedObservance.title}
                    </h3>
                    <p className="text-xs text-zinc-500 font-semibold uppercase italic mt-0.5">
                      {selectedObservance.titleEn}
                    </p>
                  </div>
                </div>

                {/* Meta details horizontal box */}
                <div className="grid grid-cols-3 gap-2 bg-zinc-950 dark:bg-[#060608]/90 p-4 rounded-xl border border-zinc-800/80 text-center text-xs">
                  <div>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wide">വിഭാഗം</p>
                    <p className="font-bold text-teal-400 font-malayalam mt-0.5 truncate">
                      {CAT_ML[selectedObservance.cat] || selectedObservance.cat}
                    </p>
                  </div>
                  <div className="border-x border-zinc-800 px-1.5">
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wide">ആചരിക്കുന്നത്</p>
                    <p className="font-bold text-zinc-350 font-malayalam mt-0.5 truncate">
                      {selectedObservance.org}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wide">തുടങ്ങിയ വർഷം</p>
                    <p className="font-bold text-teal-400 mt-0.5">
                      {selectedObservance.year !== "-" ? selectedObservance.year : "ലഭ്യമല്ല"}
                    </p>
                  </div>
                </div>

                {/* Main Content Paragraphs */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-bold text-zinc-550 uppercase tracking-widest flex items-center gap-1 font-malayalam">
                      <Award size={12} className="text-teal-400" /> ആചരണ വിവരങ്ങൾ & പ്രാധാന്യം
                    </h4>
                    <p className="text-sm font-normal text-zinc-350 font-malayalam leading-relaxed">
                      {selectedObservance.importance}
                    </p>
                  </div>

                  <div className="bg-teal-950/15 p-4 rounded-xl border border-teal-500/10 space-y-1.5">
                    <h4 className="text-xs font-bold text-teal-400 flex items-center gap-1 font-malayalam">
                      💡 വിദ്യാഭ്യാസ കുറിപ്പ് (PSC / School Reference)
                    </h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-malayalam">
                      {selectedObservance.note}
                    </p>
                  </div>
                </div>

                {/* Footer Buttons selection */}
                <div className="flex gap-2 pt-2 border-t border-zinc-800/60">
                  <button
                    onClick={() => {
                      toggleBookmark(selectedObservance.id);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold font-malayalam transition-all active:scale-[0.98] border cursor-pointer flex items-center justify-center gap-2 ${
                      bookmarks.includes(selectedObservance.id)
                        ? "bg-rose-950/25 border-rose-955 text-rose-450"
                        : "bg-zinc-800 hover:bg-zinc-750 border-transparent text-zinc-300"
                    }`}
                  >
                    <Heart size={14} className={bookmarks.includes(selectedObservance.id) ? "fill-rose-500 text-rose-500" : ""} />
                    <span>{bookmarks.includes(selectedObservance.id) ? "സേവ് ചെയ്തതാണ്" : "സേവ് ചെയ്തു വെക്കുക"}</span>
                  </button>

                  <button
                    onClick={() => copyToClipboard(selectedObservance)}
                    className="py-3 px-4 rounded-xl text-xs font-bold font-malayalam bg-zinc-800 hover:bg-zinc-750 text-zinc-300 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    title="കോപ്പി ചെയ്യുക"
                  >
                    {copiedId === selectedObservance.id ? (
                      <>
                        <Check size={14} className="text-emerald-400" />
                        <span>കോപ്പി ചെയ്തു!</span>
                      </>
                    ) : (
                      <>
                        <Clipboard size={14} />
                        <span>കോപ്പി</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      printObservance(selectedObservance);
                    }}
                    className="py-3 px-4 rounded-xl text-xs font-bold font-malayalam bg-teal-600 hover:bg-teal-700 text-black font-extrabold transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 text-center shrink-0"
                    title="പ്രിന്റ് റഫറൻസ്"
                  >
                    <Printer size={14} />
                    <span>പ്രിന്റ്</span>
                  </button>
                </div>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* 2. HELP / INFO MODAL */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelpModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-zinc-900 dark:bg-[#0c0c0f]/95 w-full max-w-lg rounded-2xl shadow-2xl relative z-10 border border-zinc-800/90 overflow-hidden max-h-[80vh] flex flex-col p-6 sm:p-8 space-y-5"
            >
              <button
                onClick={() => setShowHelpModal(false)}
                className="absolute top-4 right-4 p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 text-zinc-400 hover:text-white transition-all outline-hidden cursor-pointer"
              >
                <X size={15} />
              </button>

              <div className="space-y-3 pr-4">
                <span className="text-2xl">🎓</span>
                <h3 className="text-lg font-bold text-zinc-100 dark:text-white font-malayalam tracking-tight leading-snug">
                  ദിനാചരണ കലണ്ടർ സഹായി (About & Help)
                </h3>
                <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider">
                  Malayalam General Knowledge and School Planner Resource
                </p>
              </div>

              <div className="space-y-4 overflow-y-auto text-sm text-zinc-400 leading-relaxed font-malayalam">
                
                <p>
                  വർഷത്തിലെ പ്രധാനപ്പെട്ട <strong>86-ലധികം ദേശീയ, അന്തർദേശീയ ആചരണ ദിവസങ്ങളെ</strong> ഇതിൽ ഒറ്റനോട്ടത്തിൽ കണ്ടെത്താം. സ്കൂൾ വിദ്യാർത്ഥികൾക്കും, അധ്യാപകർക്കും പൊതുപരീക്ഷകൾക്കായി തയ്യാറെടുക്കുന്നവർക്കും ഒരു വിവര സഹായി എന്ന നിലയിലാണ് ഇത് രൂപകൽപ്പന ചെയ്തിരിക്കുന്നത്.
                </p>

                <div className="space-y-2 border-t border-zinc-800/80 pt-3">
                  <h4 className="font-bold text-zinc-200 text-xs uppercase tracking-wider flex items-center gap-1.5 select-none">
                    ⭐ പ്രധാന സവിശേഷതകൾ:
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs text-zinc-400">
                    <li><strong>ദൈനംദിന വിവരണം (Today's Event):</strong> അതാത് തീയതികളിലെ വിശേഷങ്ങൾ ഹോംപേജിൽ തന്നെ കൃത്യമായി മനസ്സിലാക്കാം.</li>
                    <li><strong>വിദ്യാഭ്യാസ കുറിപ്പുകൾ (Edu Notes):</strong> ഓരോ ദിനത്തിനും പിന്നിലെ പശ്ചാത്തലവും GK വിവരങ്ങളും.</li>
                    <li><strong>ക്വിസ് അഥവാ Trivia:</strong> പൊതുപരീക്ഷകൾക്ക് സഹayകരമാകുന്ന വിധത്തിൽ ദിനങ്ങളെ അടിസ്ഥാനപ്പെടുത്തിയുള്ള ലളിതമായ പരീക്ഷണങ്ങൾ.</li>
                    <li><strong>സേവ് ചെയ്തു വെക്കാം (Bookmarks):</strong> നിങ്ങൾക്ക് താല്പര്യമുള്ളതോ പിന്നീട് പഠിക്കേണ്ടതോ ആയ ദിവസങ്ങൾ ബുക്ക്മാർക്ക് ചെയ്തു വെക്കാം.</li>
                    <li><strong>പ്രിന്റ് ഔട്ട് എടുക്കാം (Print Format):</strong> സ്കൂൾ നോട്ടീസ് ബോർഡുകളിലും മറ്റും പതിക്കാനായി മനോഹരമായ പ്രിന്റ് ഫോർമാറ്റ് ലഭ്യമാണ്.</li>
                  </ul>
                </div>

                <div className="bg-zinc-950 dark:bg-[#060608]/90 p-4 rounded-xl border border-zinc-850 text-xs flex gap-2 pt-3">
                  <span className="text-amber-500 text-lg">💡</span>
                  <p className="text-zinc-400">
                    ലോക്കൽ സ്റ്റോറേജ് ഉപയോഗിച്ചാണ് നിങ്ങളുടെ ബുക്ക്മാർക്കുകൾ ഈ ഫോണിലോ കമ്പ്യൂട്ടറിലോ തന്നെ സൂക്ഷിക്കുന്നത്. പരീക്ഷകളിൽ വിജയാശംസകൾ!
                  </p>
                </div>

              </div>

              <div className="pt-2">
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-black font-extrabold rounded-xl text-xs font-bold font-malayalam transition-all active:scale-[0.98] cursor-pointer text-center"
                >
                  മനസ്സിലായി
                </button>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
