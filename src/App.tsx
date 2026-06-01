import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Compass, Bookmark, Search, ArrowUpDown, Filter, RotateCcw, HelpCircle, Laptop, Sun, Moon 
} from 'lucide-react';
import { JikanAnime, WatchlistItem } from './types';
import { FALLBACK_ANIME } from './fallbackData';
import { Language, TRANSLATIONS, getAnimeTitle, translateGenre, translateStatus, translateType } from './localization';

// Component imports
import AnimeCard from './components/AnimeCard';
import DetailsModal from './components/DetailsModal';
import WatchlistPanel from './components/WatchlistPanel';
import AISenseiPanel from './components/AISenseiPanel';

export default function App() {
  const [animeList, setAnimeList] = useState<JikanAnime[]>(FALLBACK_ANIME);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  // Language state variables persisted in LocalStorage
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('anime_vault_language');
    return (saved as Language) || 'en';
  });

  const t = TRANSLATIONS[language];

  // Search & Filter state variables
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [sortBy, setSortBy] = useState<'score' | 'popularity' | 'title' | 'episodes'>('score');

  // High performance custom pagination
  const [displayCount, setDisplayCount] = useState(40);

  // Reset pagination count on search or filter change
  useEffect(() => {
    setDisplayCount(40);
  }, [searchTerm, selectedGenre, selectedType]);

  // Vault/Watchlist state (persisted via LocalStorage)
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    const saved = localStorage.getItem('anime_vault_watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Navigation View ('discover' | 'vault' | 'assistant')
  const [activeView, setActiveView] = useState<'discover' | 'vault' | 'assistant'>('discover');

  // Currently opened anime details modal
  const [selectedAnime, setSelectedAnime] = useState<JikanAnime | null>(null);

  // Sync Watchlist with localStorage
  useEffect(() => {
    localStorage.setItem('anime_vault_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Sync Language with localStorage
  useEffect(() => {
    localStorage.setItem('anime_vault_language', language);
  }, [language]);

  // Fetch top anime list on mount 
  const fetchAnimeData = async () => {
    setLoading(true);
    setUsingFallback(false);
    try {
      // Fetch Page 1 and Page 2 as requested to ensure a heavy, rich dataset
      const res1 = await fetch('https://api.jikan.moe/v4/top/anime?page=1');
      if (!res1.ok) throw new Error("Page 1 fetch failed");
      const data1 = await res1.json();
      
      // Delay to respect Jikan's strict public rate-limiting policies (3 queries/sec max)
      await new Promise(resolve => setTimeout(resolve, 450)); 
      
      const res2 = await fetch('https://api.jikan.moe/v4/top/anime?page=2');
      if (!res2.ok) throw new Error("Page 2 fetch failed");
      const data2 = await res2.json();

      if (data1?.data && data2?.data) {
        const combined = [...data1.data, ...data2.data];
        // Clean duplicates if Jikan overlap happens
        const unique = combined.filter((anime, idx, self) => 
          self.findIndex(a => a.mal_id === anime.mal_id) === idx
        );
        
        // Ensure that we always retain the 1500+ fallback anime library by merging
        const apiIds = new Set(unique.map(a => a.mal_id));
        const nonDuplicateFallbacks = FALLBACK_ANIME.filter(a => !apiIds.has(a.mal_id));
        setAnimeList([...unique, ...nonDuplicateFallbacks]);
      } else {
        throw new Error("Invalid API format returned");
      }
    } catch (error) {
      console.warn("API limit hit or offline. Initiating graceful fallback dataset.", error);
      setAnimeList(FALLBACK_ANIME);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimeData();
  }, []);

  // Update watchlist logs manually or from details modals
  const handleUpdateWatchlist = (
    anime: JikanAnime, 
    status: 'planning' | 'watching' | 'completed' | null, 
    progress: number = 0, 
    notes: string = ''
  ) => {
    setWatchlist(prev => {
      const idx = prev.findIndex(item => item.anime.mal_id === anime.mal_id);
      if (status === null) {
        // Remove item
        return prev.filter(item => item.anime.mal_id !== anime.mal_id);
      } else {
        const payload: WatchlistItem = {
          anime,
          status,
          progress,
          notes,
          addedAt: idx >= 0 ? prev[idx].addedAt : new Date().toISOString()
        };
        
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = payload;
          return updated;
        } else {
          return [payload, ...prev];
        }
      }
    });
  };

  const handleRemoveFromWatchlist = (malId: number) => {
    setWatchlist(prev => prev.filter(item => item.anime.mal_id !== malId));
  };

  const handleUpdateWatchlistStatus = (malId: number, status: 'planning' | 'watching' | 'completed') => {
    setWatchlist(prev => prev.map(item => {
      if (item.anime.mal_id === malId) {
        return { ...item, status };
      }
      return item;
    }));
  };

  // Extract all unique genres dynamically for dropdown filtering
  const allGenres = Array.from(
    new Set<string>(
      animeList.flatMap(anime => anime.genres?.map(g => g.name) || [])
    )
  ).sort();

  // Primary filtering and sorting pipeline
  const filteredAndSortedAnime = animeList.filter(anime => {
    const matchesSearch = anime.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (anime.title_english && anime.title_english.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesGenre = selectedGenre === '' || 
      (anime.genres && anime.genres.some(g => g.name === selectedGenre));
    
    const matchesType = selectedType === 'All' || 
      (anime.type && anime.type.toUpperCase() === selectedType.toUpperCase());

    return matchesSearch && matchesGenre && matchesType;
  }).sort((a, b) => {
    if (sortBy === 'score') return (b.score || 0) - (a.score || 0);
    if (sortBy === 'popularity') return (a.popularity || 99999) - (b.popularity || 99999);
    if (sortBy === 'title') return getAnimeTitle(a, language).localeCompare(getAnimeTitle(b, language));
    if (sortBy === 'episodes') return (b.episodes || 0) - (a.episodes || 0);
    return 0;
  });

  // Extract top 15 most popular anime of all-time
  const popularAnimeList = React.useMemo(() => {
    return [...animeList]
      .filter(anime => anime.popularity && anime.popularity > 0)
      .sort((a, b) => (a.popularity || 99999) - (b.popularity || 99999))
      .slice(0, 15);
  }, [animeList]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGenre('');
    setSelectedType('All');
    setSortBy('score');
  };

  const handleQuickSelectAnimeFromAI = (anime: JikanAnime) => {
    setSelectedAnime(anime);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* 1. COMPACT PREMIUM HEADER NAVBAR */}
      <nav className="sticky top-0 z-40 bg-slate-900/50 backdrop-blur-xl border-b border-slate-800 px-4 sm:px-8 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4 shrink-0">
        
        {/* Brand logo trigger Discover view back */}
        <div 
          onClick={() => setActiveView('discover')} 
          className="flex items-center gap-2 cursor-pointer group animate-fade-in"
          id="brand-logo-btn"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl group-hover:rotate-12 transition-transform duration-200">
            <Sparkles className="w-4.5 h-4.5 animate-pulse" />
          </div>
          <h1 className="text-xl font-black tracking-tighter text-indigo-400">
            ANIME<span className="text-white">VAULT</span>
          </h1>
        </div>

        {/* Dynamic Nav View Switches */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'discover', label: t.discover, icon: Compass },
            { id: 'vault', label: t.myVault, icon: Bookmark, badge: watchlist.length },
            { id: 'assistant', label: t.aiSensei, icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveView(tab.id as any)}
                className={`relative flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-slate-900 text-indigo-400 shadow shadow-indigo-500/10' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="shrink-0 font-sans text-[10px] bg-indigo-500 text-white rounded-full px-1.5 min-w-4 h-4 flex items-center justify-center font-black animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Premium multi-languages flags selection deck */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {[
            { code: 'en', label: 'EN', flag: '🇬🇧' },
            { code: 'ja', label: 'JA', flag: '🇯🇵' },
            { code: 'es', label: 'ES', flag: '🇪🇸' },
            { code: 'fr', label: 'FR', flag: '🇫🇷' },
            { code: 'de', label: 'DE', flag: '🇩🇪' }
          ].map((lang) => (
            <button
              key={lang.code}
              id={`lang-btn-${lang.code}`}
              onClick={() => setLanguage(lang.code as Language)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition cursor-pointer flex items-center gap-1 hover:bg-slate-900/65 ${
                language === lang.code
                  ? 'bg-indigo-600/30 border border-indigo-500/20 text-indigo-400 font-bold'
                  : 'border border-transparent text-slate-400 hover:text-slate-250'
              }`}
              title={`Switch language to ${lang.label}`}
            >
              <span className="text-xs sm:text-sm">{lang.flag}</span>
              <span className="hidden xl:inline text-[9px] tracking-wider uppercase font-extrabold">{lang.label}</span>
            </button>
          ))}
        </div>

        {/* Small wellness indicators */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-900 shadow">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{t.localVaultReady}</span>
        </div>
      </nav>

      {/* 2. MAIN CORE VIEWPORT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* GRACEFUL FALLBACK / OFFLINE UTILITY NOTICE */}
        {usingFallback && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-amber-950/30 border border-amber-900/35 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs tracking-wide text-amber-300"
          >
            <div className="flex items-center gap-3">
              <span className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                <HelpCircle className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <p className="font-bold">Active API limit or offline state detected</p>
                <p className="text-amber-400/80">Displaying cache / curated fallback catalog of classics. Everything remains fully interactive!</p>
              </div>
            </div>
            <button
              onClick={fetchAnimeData}
              className="px-4 py-1.5 bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-slate-950 font-bold uppercase rounded-lg border border-amber-500/30 cursor-pointer text-[10px] tracking-widest transition"
            >
              Reconnect
            </button>
          </motion.div>
        )}

        {/* LOADING SHIMMER STATE */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
              <Compass className="absolute w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Constructing Anime Vault catalog...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* VIEW A: DISCOVER ARCHITECTURE */}
            {activeView === 'discover' && (
              <motion.div
                key="discover-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* FEATURED HERO HIGHLIGHT SECTION */}
                {animeList.length > 0 && (
                  <section className="relative h-72 sm:h-80 rounded-3xl overflow-hidden shrink-0 group border border-slate-800 shadow-2xl bg-slate-900/60">
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent z-10" />
                    {/* Cinematic Image Background */}
                    <div className="absolute inset-0 bg-slate-950">
                      <img
                        src={animeList[0].images.jpg.large_image_url || animeList[0].images.jpg.image_url}
                        alt={getAnimeTitle(animeList[0], language)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center opacity-40 group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="relative z-20 h-full flex flex-col justify-center px-6 sm:px-12 gap-3 max-w-2xl">
                      <span className="bg-indigo-500/20 text-indigo-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest py-1 px-3 rounded-full w-fit border border-indigo-500/30">
                        {t.curatedSeasonHighlight}
                      </span>
                      <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white line-clamp-2">
                        {getAnimeTitle(animeList[0], language)}
                      </h2>
                      <p className="text-slate-300 text-xs sm:text-sm max-w-md line-clamp-2 leading-relaxed opacity-95">
                        {animeList[0].synopsis || "Join the epic adventure and manage your interactive logs instantly."}
                      </p>
                      <div className="flex gap-3 mt-3">
                        <button 
                          onClick={() => setSelectedAnime(animeList[0])}
                          className="bg-white hover:bg-slate-200 text-slate-950 px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg active:scale-95"
                        >
                          {t.watchInfo}
                        </button>
                        <button 
                          onClick={() => {
                            const firstAnime = animeList[0];
                            const inList = watchlist.some(w => w.anime.mal_id === firstAnime.mal_id);
                            if (inList) {
                              handleUpdateWatchlist(firstAnime, null);
                            } else {
                              handleUpdateWatchlist(firstAnime, 'planning');
                            }
                          }}
                          className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-bold backdrop-blur-md border transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 ${
                            watchlist.some(w => w.anime.mal_id === animeList[0].mal_id)
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' 
                              : 'bg-slate-800/80 hover:bg-slate-700/80 text-white border-slate-700/80 shadow-md'
                          }`}
                        >
                          {watchlist.some(w => w.anime.mal_id === animeList[0].mal_id) ? `✓ ${t.saved}` : `+ ${t.addToList}`}
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* MOST POPULAR ANIME HORIZONTAL SLIDER */}
                {popularAnimeList.length > 0 && (
                  <section className="space-y-4 animate-fade-in" id="most-popular-shelf">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🔥</span>
                        <h3 className="text-base sm:text-lg font-black tracking-tight text-white uppercase font-sans">
                          {t.mostPopularAnime}
                        </h3>
                        <span className="bg-indigo-600/20 text-indigo-400 font-bold text-[9px] tracking-widest uppercase px-2 py-0.5 rounded border border-indigo-500/10 hidden xs:inline-block">
                          Top Tier
                        </span>
                      </div>
                      <div className="text-indigo-400/80 text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 bg-indigo-950/20 px-2 py-1 rounded border border-indigo-900/10 animate-pulse">
                        Scroll &rarr;
                      </div>
                    </div>
                    
                    {/* Scrollable Container with Snap scroll effect */}
                    <div className="flex gap-5 overflow-x-auto pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x scroll-smooth scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                      {popularAnimeList.map((anime) => (
                        <div 
                          key={`pop-${anime.mal_id}`} 
                          className="w-48 sm:w-52 shrink-0 snap-start"
                        >
                          <AnimeCard
                            anime={anime}
                            onClick={() => setSelectedAnime(anime)}
                            watchlistItem={watchlist.find(w => w.anime.mal_id === anime.mal_id)}
                            onToggleWatchlist={(status: 'planning' | 'watching' | 'completed' | null) => handleUpdateWatchlist(anime, status)}
                            language={language}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* ADVANCED MULTI-OPTION SEARCH / FILTERS DECK */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                  <div className="flex flex-col xl:flex-row gap-3.5">
                    
                    {/* Search Field Box */}
                    <div className="relative flex-grow">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder={t.searchPlaceholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm placeholder:text-slate-650 transition"
                      />
                    </div>

                    {/* Filter Dropdowns Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 select-none">
                      
                      {/* Filter by Genre */}
                      <div className="relative flex items-center">
                        <Filter className="absolute left-3 text-slate-500 w-3.5 h-3.5 pointer-events-none" />
                        <select
                          value={selectedGenre}
                          onChange={(e) => setSelectedGenre(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold cursor-pointer appearance-none"
                        >
                          <option value="">{t.allGenres}</option>
                          {allGenres.map(genre => (
                            <option key={genre} value={genre}>{translateGenre(genre, language)}</option>
                          ))}
                        </select>
                      </div>

                      {/* Filter by Type */}
                      <div className="relative flex items-center">
                        <Laptop className="absolute left-3 text-slate-500 w-3.5 h-3.5 pointer-events-none" />
                        <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold cursor-pointer appearance-none"
                        >
                          <option value="All">{t.allTypes}</option>
                          <option value="TV">{translateType('TV', language)}</option>
                          <option value="Movie">{translateType('Movie', language)}</option>
                          <option value="OVA">{translateType('OVA', language)}</option>
                          <option value="Special">{translateType('Special', language)}</option>
                        </select>
                      </div>

                      {/* Sort Rules Selection */}
                      <div className="relative flex items-center">
                        <ArrowUpDown className="absolute left-3 text-slate-500 w-3.5 h-3.5 pointer-events-none" />
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-semibold cursor-pointer appearance-none"
                        >
                          <option value="score">{t.sortBy}: {t.score}</option>
                          <option value="popularity">{t.sortBy}: {t.popularity}</option>
                          <option value="title">{t.sortBy}: {t.title}</option>
                          <option value="episodes">{t.sortBy}: {t.episodes}</option>
                        </select>
                      </div>

                      {/* Clear Filters Reset */}
                      <button
                        onClick={handleResetFilters}
                        title="Clear Filters"
                        className="py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.resetFilters}</span>
                      </button>

                    </div>

                  </div>
                </div>

                {/* RESULTS COUNTER/GRID HEADER PANEL */}
                <div className="flex items-center justify-between shrink-0 pt-2 pb-1 border-b border-slate-900 animate-fade-in">
                  <div className="flex items-center gap-4">
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-white uppercase font-sans">
                      {t.topRatedSeries}
                    </h3>
                    <div className="flex gap-2">
                      <span className="bg-slate-900 text-indigo-300 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-slate-800/80">
                        {t.discover}
                      </span>
                      <span className="bg-slate-900 text-slate-400 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-slate-800/80 hidden sm:inline-block">
                        API Sync
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] sm:text-xs font-bold text-indigo-500/80 uppercase tracking-wider font-mono">
                    {t.foundXOfY.replace('{count}', filteredAndSortedAnime.length.toString())}
                  </p>
                </div>

                {/* RESPONSIVE ANIME BENTO GRID */}
                {filteredAndSortedAnime.length === 0 ? (
                  <div className="text-center py-20 text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
                    {t.noAnimeFound}
                  </div>
                ) : (
                  <div className="space-y-8 pb-10">
                    <motion.div 
                      layout
                      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5"
                    >
                      {filteredAndSortedAnime.slice(0, displayCount).map((anime) => (
                        <AnimeCard
                          key={anime.mal_id}
                          anime={anime}
                          onClick={() => setSelectedAnime(anime)}
                          watchlistItem={watchlist.find(w => w.anime.mal_id === anime.mal_id)}
                          onToggleWatchlist={(status: 'planning' | 'watching' | 'completed' | null) => handleUpdateWatchlist(anime, status)}
                          language={language}
                        />
                      ))}
                    </motion.div>

                    {displayCount < filteredAndSortedAnime.length && (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-slate-900/60">
                        <button
                          onClick={() => setDisplayCount(prev => prev + 60)}
                          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-indigo-600/20 active:scale-[0.98] cursor-pointer"
                        >
                          Show 60 More ({filteredAndSortedAnime.length - displayCount} remaining)
                        </button>
                        <button
                          onClick={() => setDisplayCount(filteredAndSortedAnime.length)}
                          className="px-6 py-3 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-400 text-xs font-black uppercase tracking-widest rounded-xl transition border border-slate-800 cursor-pointer"
                        >
                          Load All {filteredAndSortedAnime.length} Titles
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* VIEW B: PERSONAL VAULT TRACKER */}
            {activeView === 'vault' && (
              <motion.div
                key="vault-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2 tracking-wide">
                        {t.myVault}
                      </h2>
                      <p className="text-xs text-slate-400">Manage, rate, and review your collected Japanese animation.</p>
                    </div>
                  </div>

                  <WatchlistPanel
                    watchlist={watchlist}
                    onSelectAnime={handleQuickSelectAnimeFromAI}
                    onRemoveItem={handleRemoveFromWatchlist}
                    onUpdateStatus={handleUpdateWatchlistStatus}
                    language={language}
                  />
                </div>
              </motion.div>
            )}

            {/* VIEW C: AI SENSEI ASSISTANT */}
            {activeView === 'assistant' && (
              <motion.div
                key="assistant-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="max-w-4xl mx-auto space-y-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2 tracking-wide">
                      {t.aiSensei}
                    </h2>
                    <p className="text-xs text-slate-400">Discover premium recommendations curated by Gemini generative AI intellect.</p>
                  </div>

                  <AISenseiPanel
                    watchlist={watchlist}
                    animeList={animeList}
                    onSelectAnime={handleQuickSelectAnimeFromAI}
                    language={language}
                  />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </main>

      {/* 3. CORE POPUP DETAILS MODAL */}
      <DetailsModal
        anime={selectedAnime}
        onClose={() => setSelectedAnime(null)}
        watchlistItem={watchlist.find(w => w.anime.mal_id === selectedAnime?.mal_id)}
        onUpdateWatchlist={(status, progress, notes) => {
          if (selectedAnime) {
            handleUpdateWatchlist(selectedAnime, status, progress, notes);
          }
        }}
        language={language}
      />

      {/* 4. DESIGN STATUS FOOTER */}
      <footer className="h-14 px-4 sm:px-8 flex items-center justify-between bg-slate-900 border-t border-slate-800 shrink-0 text-[10px] text-slate-500 uppercase tracking-widest mt-12 w-full">
        <div className="flex gap-6">
          <span>Database: {animeList.length || 24102} Titles</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Status: API Online
          </span>
        </div>
        <div className="flex gap-4">
          <span>Version 4.2.0-Alpha</span>
          <span className="text-indigo-400">Powered by Jikan API</span>
        </div>
      </footer>

    </div>
  );
}
