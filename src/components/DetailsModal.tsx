import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Star, Calendar, Clock, Film, Award, Hash, Zap, Sparkles, BookOpen, 
  MessageSquare, Plus, Minus, BookmarkCheck, Heart, Save, CheckCircle,
  Play, Download, Minimize2, Maximize2, Volume2, VolumeX, Tv, Search, Database, RefreshCw, Globe
} from 'lucide-react';
import { JikanAnime, WatchlistItem } from '../types';
import { Language, TRANSLATIONS, getAnimeTitle, translateGenre, translateStatus, translateType } from '../localization';

interface DetailsModalProps {
  anime: JikanAnime | null;
  onClose: () => void;
  watchlistItem?: WatchlistItem;
  onUpdateWatchlist: (status: 'planning' | 'watching' | 'completed' | null, progress?: number, notes?: string) => void;
  language: Language;
}

export default function DetailsModal({
  anime,
  onClose,
  watchlistItem,
  onUpdateWatchlist,
  language,
}: DetailsModalProps) {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'info' | 'tracker' | 'watch' | 'ai'>('info');
  const [trackerStatus, setTrackerStatus] = useState<'planning' | 'watching' | 'completed' | 'none'>('none');
  const [trackerProgress, setTrackerProgress] = useState(0);
  const [trackerNotes, setTrackerNotes] = useState('');
  
  // Custom video streaming & catalog extended state
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [isUnlocked1500, setIsUnlocked1500] = useState(false);
  const [episodeSearchTerm, setEpisodeSearchTerm] = useState('');
  const [activeLanguage, setActiveLanguage] = useState<'hindi' | 'english' | 'tamil' | 'spanish' | 'japanese'>('english');
  const [activeQuality, setActiveQuality] = useState<'480p' | '720p' | '1080p' | '1500p'>('1080p');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(3);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(85);
  const [isBuffering, setIsBuffering] = useState(false);
  const [activeServer, setActiveServer] = useState<'alpha' | 'beta'>('alpha');
  const [activeRangeIdx, setActiveRangeIdx] = useState(0);

  // Player clock loop
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && !isBuffering) {
      interval = setInterval(() => {
        setCurrentTime((prev) => (prev >= 20 ? 0 : prev + 1));
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isBuffering]);

  const triggerBuffer = () => {
    setIsBuffering(true);
    const delay = 400 + Math.random() * 400;
    setTimeout(() => {
      setIsBuffering(false);
    }, delay);
  };
  
  // Dynamic synopsis translation state
  const [translatedSynopsis, setTranslatedSynopsis] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);

  // AI summary state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState<{ summary: string; themes: string[]; watchReasons: string[] } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (anime) {
      // Sync local component state with external watchlistItem context
      if (watchlistItem) {
        setTrackerStatus(watchlistItem.status);
        setTrackerProgress(watchlistItem.progress || 0);
        setTrackerNotes(watchlistItem.notes || '');
      } else {
        setTrackerStatus('none');
        setTrackerProgress(0);
        setTrackerNotes('');
      }
      // Reset AI data and synopsis translation for new anime selection
      setAiData(null);
      setAiError(null);
      setTranslatedSynopsis(null);
      setTranslating(false);
      setActiveTab('info');
    }
  }, [anime, watchlistItem]);

  if (!anime) return null;

  // Handle saving the tracker stats
  const handleSaveTracker = () => {
    if (trackerStatus === 'none') {
      onUpdateWatchlist(null);
    } else {
      onUpdateWatchlist(trackerStatus, trackerProgress, trackerNotes);
    }
  };

  // Trigger on-the-fly synopsis translator hitting backend
  const handleTranslateSynopsis = async () => {
    if (!anime.synopsis || translating) return;
    setTranslating(true);
    try {
      const res = await fetch('/api/gemini/translate-synopsis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          synopsis: anime.synopsis,
          targetLanguage: language
        })
      });
      const data = await res.json();
      if (data.translatedText) {
        setTranslatedSynopsis(data.translatedText);
      }
    } catch (err) {
      console.error("Synopsis translation failed:", err);
    } finally {
      setTranslating(false);
    }
  };

  // Trigger server-side Gemini summary
  const fetchAISummary = async () => {
    if (aiData) return; // cache locally for this session
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/gemini/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: anime.title,
          synopsis: anime.synopsis,
          language: language
        })
      });
      const data = await res.json();
      if (data.error) {
        setAiError(data.error);
      } else {
        setAiData(data);
      }
    } catch (err: any) {
      console.error(err);
      setAiError("Connection to AI Sensei failed.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[90vh] md:max-h-[85vh]"
        >
          {/* Header Banner controls */}
          <div className="absolute top-4 right-4 z-20">
            <button
              onClick={onClose}
              id="close-modal-btn"
              className="p-2 bg-slate-950/60 hover:bg-slate-950 text-slate-300 hover:text-white rounded-full backdrop-blur-md border border-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Hero Banner Grid (Poster and Title Overlay or Trailer) */}
          <div className="relative shrink-0 w-full h-[220px] sm:h-[300px] bg-slate-950 overflow-hidden flex items-end">
            {anime.trailer?.youtube_id ? (
              <div className="absolute inset-0 w-full h-full">
                <iframe
                  title={`${getAnimeTitle(anime, language)} Trailer`}
                  src={`https://www.youtube.com/embed/${anime.trailer.youtube_id}?autoplay=0&mute=1&controls=1&showinfo=0`}
                  className="w-full h-full border-0 absolute"
                  allowFullScreen
                />
              </div>
            ) : (
              <>
                <img
                  src={anime.images.jpg.large_image_url}
                  alt={getAnimeTitle(anime, language)}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover blur-sm opacity-35"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900 to-transparent h-48" />
              </>
            )}

            {/* Dark bottom block representing title area */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent p-4 sm:p-6 flex flex-col justify-end pointer-events-none">
              <div className="space-y-1 max-w-[85%]">
                {anime.title_japanese && language !== 'ja' && (
                  <p className="text-indigo-400 font-mono text-xs tracking-wider">{anime.title_japanese}</p>
                )}
                <h2 className="text-xl sm:text-3xl font-black text-white tracking-wide drop-shadow-md line-clamp-1">
                  {getAnimeTitle(anime, language)}
                </h2>
              </div>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex border-b border-slate-800 bg-slate-950/60 px-6 shrink-0 overflow-x-auto gap-2">
            {[
              { id: 'info', label: t.synopsisAndDetails, icon: BookOpen },
              { id: 'tracker', label: t.myVaultTracker, icon: BookmarkCheck },
              { id: 'watch', label: t.watchEpisodesAndMovies, icon: Play },
              { id: 'ai', label: t.aiThemeAnalyzer, icon: Sparkles }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    if (tab.id === 'ai') fetchAISummary();
                  }}
                  className={`flex items-center gap-2 py-3 px-3 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-400 font-bold'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.id === 'tracker' && watchlistItem && (
                    <span className="w-2 h-2 rounded-full bg-indigo-505 bg-indigo-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Modal Content Scroll Container */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6">
            
            {/* TAB 1: GENERAL INFO */}
            {activeTab === 'info' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left col: Stats Info cards */}
                <div className="md:col-span-1 space-y-4">
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/60 space-y-3.5 text-xs text-slate-300">
                    
                    {/* Score detail */}
                    {anime.score && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">{t.globalRating}:</span>
                        <div className="flex items-center gap-1.5 font-bold text-amber-400">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span>{anime.score} / 10 <span className="text-[10px] text-slate-500 font-normal">({anime.scored_by?.toLocaleString()} votes)</span></span>
                        </div>
                      </div>
                    )}

                    {/* Rank */}
                    {anime.rank && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium font-sans">{t.rankStatus}:</span>
                        <span className="font-bold text-slate-200">#{anime.rank}</span>
                      </div>
                    )}

                    {/* Popularity */}
                    {anime.popularity && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">{t.popularityRank}:</span>
                        <span className="font-bold text-slate-200">#{anime.popularity}</span>
                      </div>
                    )}

                    {/* Episodes */}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">{t.typeEpCount}:</span>
                      <span className="font-bold text-slate-200">
                        {translateType(anime.type, language)} ({anime.episodes ? `${anime.episodes} eps` : 'Ongoing'})
                      </span>
                    </div>

                    {/* Duration */}
                    {anime.duration && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">{t.averageLength}:</span>
                        <span className="font-bold text-slate-200">{anime.duration}</span>
                      </div>
                    )}

                    {/* Status */}
                    {anime.status && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">{t.airingStatus}:</span>
                        <span className="font-bold text-indigo-400">{translateStatus(anime.status, language)}</span>
                      </div>
                    )}

                    {/* Rating PG etc */}
                    {anime.rating && (
                      <div className="flex items-center justify-between col-span-2">
                        <span className="text-slate-500 font-medium shrink-0">{t.ageRating}:</span>
                        <span className="font-semibold text-slate-200 text-[10px] sm:text-[11px] bg-slate-800 px-1.5 py-0.5 rounded text-right truncate max-w-[150px]" title={anime.rating}>
                          {anime.rating}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Studios & Producers */}
                  {anime.studios?.length > 0 && (
                    <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800/60">
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t.productionStudio}</h4>
                      <div className="flex flex-wrap gap-2">
                        {anime.studios.map(studio => (
                          <span key={studio.mal_id} className="text-xs font-medium text-slate-200 bg-slate-800 px-2.5 py-1 rounded">
                            {studio.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Details Quick Links */}
                  <a
                    href={anime.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full text-center py-2.5 bg-slate-800/60 hover:bg-slate-800 text-indigo-400 hover:text-indigo-300 text-xs font-bold rounded-lg border border-slate-700 transition"
                  >
                    {t.viewOnMAL}
                  </a>
                </div>

                {/* Right col: Synopsis & Genres */}
                <div className="md:col-span-2 space-y-5">
                  {/* Genres layout */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.genresAndThemes}</h4>
                    <div className="flex flex-wrap gap-2">
                      {anime.genres.concat(anime.themes || []).map(genre => (
                        <span key={genre.mal_id} className="text-xs font-medium text-indigo-300 bg-indigo-950/60 border border-indigo-900/40 px-3 py-1 rounded-full">
                          {translateGenre(genre.name, language)}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Synopsis text with dynamic Translate button */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.synopsis}</h4>
                      
                      {language !== 'en' && anime.synopsis && (
                        <button
                          onClick={handleTranslateSynopsis}
                          disabled={translating || !!translatedSynopsis}
                          className="px-3 py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 disabled:text-indigo-400 border border-indigo-500/10 hover:border-indigo-500/30 rounded-lg text-[10px] sm:text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                        >
                          {translating ? (
                            <>
                              <span className="w-2.5 h-2.5 rounded-full border-2 border-t-transparent border-indigo-300 animate-spin" />
                              {t.translating}
                            </>
                          ) : translatedSynopsis ? (
                            <>✓ Translated</>
                          ) : (
                            <>{t.translateSynopsis}</>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line bg-slate-950/20 p-4 rounded-xl border border-slate-800/50">
                      {translatedSynopsis || anime.synopsis || t.noSynopsis}
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* TAB: VIDEO WATCH AND STREAMING CONTROLLER */}
            {activeTab === 'watch' && (() => {
              const soccerRef = anime.type || "TV";
              const isMovie = soccerRef.toLowerCase() === "movie" || soccerRef === "Movie";
              
              const getSubtitlesText = () => {
                const subs: Record<string, { range: [number, number]; text: string }[]> = {
                  hindi: [
                    { range: [0, 4], text: "नमस्ते यात्री! स्वागत है आपका इस शानदार गाथा में।" },
                    { range: [5, 9], text: "क्या आप रहस्यमयी शक्तियों और प्राचीन कीमिया की कहानी देखने के लिए तैयार हैं?" },
                    { range: [10, 14], text: "रहस्यों से पर्दा उठ रहा है! अपनी सीट की बेल्ट बांध लें।" },
                    { range: [15, 20], text: "महान कीमियागरों की यह कहानी सदैव बनी रहेगी! देखते रहिए।" }
                  ],
                  english: [
                    { range: [0, 4], text: "Hi traveler! Welcome to this magnificent story on AnimeVault." },
                    { range: [5, 9], text: "Are you ready to dive into the mystery of forbidden alchemy and forgotten truths?" },
                    { range: [10, 14], text: "The gate of truth is opening wide, presenting incredible secrets!" },
                    { range: [15, 20], text: "Witness the cosmic journey of legendary brothers! Enjoy streaming." }
                  ],
                  tamil: [
                    { range: [0, 4], text: "வணக்கம்! உங்களை அன்போடு இந்த அற்புதமான கதைக்கு வரவேற்கிறோம்." },
                    { range: [5, 9], text: "ரகசியங்கள் மற்றும் மறக்கப்பட்ட உண்மைகளை தேடி பயணிக்க நீங்கள் தயாரா?" },
                    { range: [10, 14], text: "உண்மையின் கதவுகள் திறக்கப்படுகின்றன, ஆச்சரியங்கள் காத்திருக்கின்றன!" },
                    { range: [15, 20], text: "சகோதரர்களின் இந்த பிரம்மாண்ட காவியத்தை தொடர்ந்து பார்த்து மகிழுங்கள்." }
                  ],
                  spanish: [
                    { range: [0, 4], text: "¡Hola viajero! Bienvenido a esta magnífica historia en AnimeVault." },
                    { range: [5, 9], text: "¿Estás listo para adentrarte en el misterio de la alquimia prohibida?" },
                    { range: [10, 14], text: "¡Las puertas de las verdades olvidadas se abren ante nosotros!" },
                    { range: [15, 20], text: "¡Vive el viaje épico de los hermanos legendarios en alta definición!" }
                  ],
                  japanese: [
                    { range: [0, 4], text: "こんにちは、旅人よ！この壮大なアニメーションの世界へようこそ。" },
                    { range: [5, 9], text: "禁忌とされた錬金術の謎と、失われた真実を追い求める準備はできていますか？" },
                    { range: [10, 14], text: "真理の扉が今、開きかけている। 大いなる秘密を見届けよ！" },
                    { range: [15, 20], text: "伝説となる兄弟の絆、その行く末を目撃せよ。高画質配信中。" }
                  ]
                };

                const lines = subs[activeLanguage] || subs['english'];
                const activeLine = lines.find(l => currentTime >= l.range[0] && currentTime <= l.range[1]);
                return activeLine ? activeLine.text : "...";
              };

              const getDownloadSize = (qual: string, isMovieVal: boolean) => {
                if (isMovieVal) {
                  if (qual === '480p') return "350 MB";
                  if (qual === '720p') return "720 MB";
                  if (qual === '1080p') return "1.4 GB";
                  return "2.9 GB";
                } else {
                  if (qual === '480p') return "120 MB";
                  if (qual === '720p') return "240 MB";
                  if (qual === '1080p') return "480 MB";
                  return "910 MB";
                }
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in font-sans">
                  
                  {/* Left Column: Video Stream Player */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Cinematic Video Player viewport */}
                    <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col justify-center items-center group">
                      
                      {/* Background Visual Loop using Anime Large Image Poster */}
                      <img 
                        src={anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url} 
                        alt="Player Backdrop" 
                        className={`absolute inset-0 w-full h-full object-cover blur-md opacity-20 pointer-events-none transition-transform duration-1000 ${isPlaying && !isBuffering ? 'scale-105' : 'scale-100'}`}
                      />
                      
                      {/* Ambient Gradient Overlays */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40 pointer-events-none" />

                      {/* Subtitle overlay container */}
                      {isPlaying && !isBuffering && (
                        <div className="absolute bottom-16 inset-x-4 flex justify-center text-center pointer-events-none z-10">
                          <span className="bg-slate-950/85 text-slate-100 font-medium px-4 py-1.5 rounded-xl border border-slate-800/80 shadow-lg text-xs sm:text-sm max-w-lg leading-snug tracking-wide drop-shadow-md">
                            <span className="text-amber-400 font-bold mr-1.5">[{activeLanguage.toUpperCase()}]:</span> 
                            {getSubtitlesText()}
                          </span>
                        </div>
                      )}

                      {/* PLAYER STATE OVERLAYS */}
                      {isBuffering ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm z-20 space-y-3">
                          <div className="relative flex items-center justify-center animate-pulse">
                            <div className="animate-spin rounded-full h-12 w-12 border-2 border-t-indigo-500 border-r-transparent border-b-indigo-500 border-l-transparent"></div>
                            <Tv className="absolute w-4 h-4 text-indigo-400" />
                          </div>
                          <div className="text-center space-y-1">
                            <p className="text-xs font-mono font-bold text-slate-200 uppercase tracking-widest">BUFFERS IN PROGRESS...</p>
                            <p className="text-[10px] font-mono text-slate-400">Loading {activeQuality} {activeLanguage.toUpperCase()} Audio • Server {activeServer.toUpperCase()}</p>
                          </div>
                        </div>
                      ) : !isPlaying ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45 hover:bg-slate-950/60 transition-colors duration-300 z-10 cursor-pointer" onClick={() => setIsPlaying(true)}>
                          <motion.button 
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-14 sm:w-16 h-14 sm:h-16 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40 border border-indigo-400/40 cursor-pointer"
                          >
                            <Play className="w-5 sm:w-6 h-5 sm:h-6 fill-white ml-0.5" />
                          </motion.button>
                        </div>
                      ) : null}

                      {/* WATERMARK LABEL */}
                      <div className="absolute top-4 left-4 bg-slate-950/70 border border-slate-800 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-mono font-black uppercase tracking-wider text-slate-200 z-10 flex items-center gap-1.5 shadow-md">
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
                        <span>{isMovie ? "MOVIE BROADCAST" : `EPISODE ${selectedEpisode} STREAM`}</span>
                      </div>

                      {/* TOP SPECIFICATIONS DECK */}
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex gap-2">
                        <span className="bg-slate-950/80 border border-slate-850 text-indigo-300 text-[9px] font-mono font-bold px-2 py-0.5 rounded shadow-sm">
                          H.265 Main10
                        </span>
                        <span className="bg-slate-950/80 border border-slate-850 text-emerald-400 text-[9px] font-mono font-bold px-2 py-0.5 rounded shadow-sm">
                          {activeServer === 'alpha' ? "Alpha CDN" : "Beta Host"}
                        </span>
                      </div>

                      {/* CONTROL BAR INTERACTION BLOCK */}
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 flex flex-col gap-3 opacity-95 group-hover:opacity-100 transition-opacity duration-300 z-20">
                        
                        {/* PROGRESS TIMELINE TRAIL */}
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-mono text-slate-300">
                            {isMovie ? `01:${currentTime < 10 ? '0' + currentTime : currentTime}:15` : `00:${currentTime < 10 ? '0' + currentTime : currentTime}:45`}
                          </span>
                          
                          <div 
                            className="flex-grow h-1.5 bg-slate-800 hover:h-2 rounded-full overflow-hidden cursor-pointer relative transition-all"
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const pct = (e.clientX - rect.left) / rect.width;
                              setCurrentTime(Math.floor(pct * 20));
                            }}
                          >
                            <div className="absolute inset-y-0 left-0 bg-slate-700/40 w-[84%] rounded-full" />
                            <div 
                              className="bg-indigo-500 absolute inset-y-0 left-0 rounded-full shadow" 
                              style={{ width: `${(currentTime / 20) * 100}%` }}
                            />
                          </div>

                          <span className="text-[10px] font-mono text-slate-400">
                            {isMovie ? "02:15:00" : "24:00"}
                          </span>
                        </div>

                        {/* CONTROLS BUTTONS AND TRACKS DECK */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            {/* Play Toggle */}
                            <button 
                              onClick={() => setIsPlaying(!isPlaying)}
                              className="text-slate-200 hover:text-white transition cursor-pointer"
                              title={isPlaying ? "Pause" : "Play"}
                            >
                              {isPlaying ? (
                                <span className="flex items-center justify-center p-1.5 bg-slate-900/50 hover:bg-slate-900 rounded border border-slate-800/80">
                                  <span className="w-1 h-3 bg-white mr-1 rounded-sm" />
                                  <span className="w-1 h-3 bg-white rounded-sm" />
                                </span>
                              ) : (
                                <span className="flex items-center justify-center p-1.5 bg-slate-900/50 hover:bg-slate-900 rounded border border-slate-800/80">
                                  <Play className="w-3 h-3 fill-white text-white" />
                                </span>
                              )}
                            </button>

                            {/* Sound Control volume slider */}
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => setIsMuted(!isMuted)}
                                className="text-slate-300 hover:text-white transition p-1 hover:bg-slate-900/60 rounded"
                              >
                                {isMuted ? (
                                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5 text-slate-300 hover:text-white" />
                                )}
                              </button>
                              <input 
                                type="range"
                                min="0"
                                max="100"
                                value={volume}
                                onChange={(e) => {
                                  setVolume(Number(e.target.value));
                                  setIsMuted(false);
                                }}
                                className="w-14 accent-indigo-500 h-1 bg-slate-850 cursor-pointer rounded"
                              />
                            </div>

                            {/* Server Toggle indicators */}
                            <div className="hidden md:flex items-center gap-1.5 text-[10px] text-slate-400 font-mono bg-slate-900/40 p-1 rounded border border-slate-850">
                              <span className="text-slate-500 font-bold px-1 uppercase scale-90">SRV:</span>
                              <button 
                                onClick={() => { setActiveServer('alpha'); triggerBuffer(); }}
                                className={`px-2 py-0.5 rounded font-bold transition text-[9px] ${activeServer === 'alpha' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-850 hover:text-slate-200'}`}
                              >
                                ALPHA
                              </button>
                              <button 
                                onClick={() => { setActiveServer('beta'); triggerBuffer(); }}
                                className={`px-2 py-0.5 rounded font-bold transition text-[9px] ${activeServer === 'beta' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-850 hover:text-slate-200'}`}
                              >
                                BETA
                              </button>
                            </div>
                          </div>

                          {/* Velocities and Screen Ratio sliders */}
                          <div className="flex items-center gap-3">
                            {/* Speeds button scale list */}
                            <div className="flex items-center gap-1 text-[9px] font-mono">
                              <span className="text-slate-500 uppercase font-bold mr-1">SPD:</span>
                              {[1, 1.5, 2].map(speed => (
                                <button 
                                  key={speed}
                                  onClick={() => setPlaybackSpeed(speed)}
                                  className={`px-1.5 py-0.5 rounded font-black transition ${playbackSpeed === speed ? 'bg-slate-800 text-indigo-400 border border-slate-700/60 shadow-sm' : 'text-slate-400 hover:text-white'}`}
                                >
                                  {speed}x
                                </button>
                              ))}
                            </div>

                            {/* Fullscreen indicator mock */}
                            <button 
                              className="p-1 hover:bg-slate-900/60 rounded text-slate-400 hover:text-white transition cursor-pointer"
                              title="Engage Theatre Viewport"
                              onClick={() => {
                                alert(`Theatre View enabled for "${getAnimeTitle(anime, language)}"! Sit back and relax.`);
                              }}
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* SELECT TRACK AND VIDEO QUALITY SELECTION BOXES */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Audio track language container card */}
                      <div className="bg-slate-950/45 border border-slate-800/80 p-4 rounded-xl space-y-3.5 select-none shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                            <Globe className="w-3.5 h-3.5 text-indigo-400" />
                            {t.selectTrack}
                          </h4>
                          <span className="bg-indigo-600/10 text-indigo-400 text-[10px] font-black px-1.5 py-0.5 rounded font-mono uppercase border border-indigo-500/15 font-bold">
                            DUAL STREAM
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-2">
                          {[
                            { id: 'hindi', label: t.hindiTrack, flag: "🇮🇳" },
                            { id: 'english', label: t.englishTrack, flag: "🇬🇧" },
                            { id: 'tamil', label: t.tamilTrack, flag: "🇮🇳" },
                            { id: 'spanish', label: t.spanishTrack, flag: "🇪🇸" },
                            { id: 'japanese', label: t.japaneseTrack, flag: "🇯🇵" },
                          ].map(lang => (
                            <button
                              key={lang.id}
                              onClick={() => { setActiveLanguage(lang.id as any); triggerBuffer(); }}
                              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold border transition text-left cursor-pointer ${
                                activeLanguage === lang.id 
                                  ? 'bg-indigo-600/15 text-indigo-300 border-indigo-500/40 shadow-sm font-bold' 
                                  : 'bg-slate-900/50 border-slate-850 text-slate-300 hover:bg-slate-900 hover:text-slate-100'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <span className="text-sm select-none">{lang.flag}</span>
                                <span>{lang.label}</span>
                              </span>
                              {activeLanguage === lang.id && (
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Video Quality choice container card */}
                      <div className="bg-slate-950/45 border border-slate-800/80 p-4 rounded-xl space-y-3.5 select-none shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                            <Tv className="w-3.5 h-3.5 text-indigo-400" />
                            {t.videoQuality}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono">PREMIUM COMPRESSION</span>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                          {[
                            { id: '480p', label: "480p (Standard Definition)", tag: "DATA SAVER" },
                            { id: '720p', label: "720p (Crisp High Definition)", tag: "HD 720P" },
                            { id: '1080p', label: "1080p (1K True Full HD)", tag: "1K FULL HD" },
                            { id: '1500p', label: "1500p (1.5K Ultra QHD Premium)", tag: "1.5K QHD" },
                          ].map(qual => (
                            <button
                              key={qual.id}
                              onClick={() => { setActiveQuality(qual.id as any); triggerBuffer(); }}
                              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold border transition text-left cursor-pointer ${
                                activeQuality === qual.id 
                                  ? 'bg-indigo-600/15 text-indigo-300 border-indigo-500/40 shadow-sm' 
                                  : 'bg-slate-900/50 border-slate-850 text-slate-300 hover:bg-slate-900 hover:text-slate-100'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <p className="font-bold">{qual.label}</p>
                                <p className="text-[10px] text-slate-500 font-mono font-bold">SIZE: ~{getDownloadSize(qual.id, isMovie)}</p>
                              </div>
                              <span className="text-[9px] font-mono font-black text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/30 uppercase tracking-widest scale-95 font-bold">
                                {qual.tag}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* Right Column: Episode Catalog Guide & Downloads */}
                  <div className="space-y-6">
                    
                    {/* Catalog Index layout for series */}
                    {!isMovie ? (
                      <div className="bg-slate-950/45 border border-slate-800 p-4 rounded-xl space-y-4 shadow-sm">
                        
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black uppercase text-slate-300 tracking-wider flex items-center gap-1.5 font-mono">
                              <Database className="w-3.5 h-3.5 text-indigo-400" />
                              EPISODES PANEL
                            </h4>
                            <span className="bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-black max-w-fit uppercase">
                              CATALOG LIVE
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 tracking-wide">
                            Configure massive streaming lists going up to 1500 episodes with smart jump index.
                          </p>
                        </div>

                        {/* ACTIVATE 1500 EPISODES CATALOG SLIDER */}
                        <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-850 flex items-center justify-between gap-3">
                          <div className="space-y-0.5 max-w-[70%]">
                            <p className="text-xs font-bold text-white uppercase tracking-wider">1500 EP CATALOG DOCK</p>
                            <p className="text-[10px] text-indigo-400 font-mono font-semibold">Simulate heavy 1.5K episode dataset</p>
                          </div>
                          
                          <label className="relative inline-flex items-center cursor-pointer scale-90">
                            <input 
                              type="checkbox" 
                              checked={isUnlocked1500} 
                              onChange={(e) => {
                                setIsUnlocked1500(e.target.checked);
                                setSelectedEpisode(1);
                                setActiveRangeIdx(0);
                                triggerBuffer();
                              }}
                              className="sr-only peer w-full" 
                            />
                            <div className="w-10 h-5 bg-slate-800 rounded-full peer peer-focus:ring-1 peer-focus:ring-indigo-500/55 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
                          </label>
                        </div>

                        {/* FAST SEARCH NUMERIC JUMP */}
                        <div className="relative">
                          <Search className="absolute top-2.5 left-3 text-slate-500 w-3.5 h-3.5" />
                          <input
                            type="text"
                            placeholder="Type Ep # to watch (1 - 1500)..."
                            value={episodeSearchTerm}
                            onChange={(e) => {
                              const v = e.target.value;
                              setEpisodeSearchTerm(v);
                              const parsed = parseInt(v);
                              const limit = isUnlocked1500 ? 1500 : (anime.episodes || 24);
                              if (parsed && parsed >= 1 && parsed <= limit) {
                                setSelectedEpisode(parsed);
                                const rIdx = Math.floor((parsed - 1) / 50);
                                setActiveRangeIdx(rIdx);
                                triggerBuffer();
                              }
                            }}
                            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-850 text-xs font-semibold rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-505 placeholder:text-slate-600 font-mono"
                          />
                        </div>

                        {/* HIGH-COUNT PAGES DECK ACCORDIONS */}
                        {(() => {
                          const maxEp = isUnlocked1500 ? 1500 : (anime.episodes || 24);
                          if (maxEp <= 50) return null;
                          const rangesList: { start: number; end: number; label: string }[] = [];
                          const rangeSize = 50;
                          for (let r = 1; r <= maxEp; r += rangeSize) {
                            rangesList.push({
                              start: r,
                              end: Math.min(r + rangeSize - 1, maxEp),
                              label: `${r}-${Math.min(r + rangeSize - 1, maxEp)}`
                            });
                          }

                          return (
                            <div className="space-y-1.5 pb-1">
                              <label className="text-[9px] font-mono font-black text-indigo-400 uppercase tracking-widest">BATCH JUMP INDEX:</label>
                              <div className="flex flex-wrap gap-1 max-h-[105px] overflow-y-auto pr-1">
                                {rangesList.map((rangeObj, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      setActiveRangeIdx(idx);
                                      setSelectedEpisode(rangeObj.start);
                                      triggerBuffer();
                                    }}
                                    className={`text-[9px] font-black px-2 py-1 rounded border tracking-wider transition cursor-pointer font-mono font-bold ${
                                      activeRangeIdx === idx 
                                        ? 'bg-indigo-650 text-white border-indigo-500 shadow-sm'
                                        : 'bg-slate-900/80 text-slate-400 border-slate-850 hover:text-white hover:bg-slate-850'
                                    }`}
                                  >
                                    {rangeObj.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {/* SELECT EPISODE TILES */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 font-bold uppercase">
                            <span>GRID SELECTOR:</span>
                            <span className="text-indigo-400 font-black">Playing Ep #{selectedEpisode}</span>
                          </div>

                          <div className="grid grid-cols-6 gap-1 max-h-[220px] overflow-y-auto pr-1.5 bg-slate-900/30 p-2 rounded-lg border border-slate-850">
                            {(() => {
                              const maxEp = isUnlocked1500 ? 1500 : (anime.episodes || 24);
                              
                              const startNum = activeRangeIdx * 50 + 1;
                              const endNum = Math.min(startNum + 49, maxEp);
                              const list = [];
                              for (let i = startNum; i <= endNum; i++) {
                                list.push(i);
                              }

                              return list.map((epNum) => (
                                <button
                                  key={epNum}
                                  onClick={() => { setSelectedEpisode(epNum); triggerBuffer(); }}
                                  className={`h-7 rounded text-[10px] font-black transition cursor-pointer flex items-center justify-center border font-mono font-bold ${
                                    selectedEpisode === epNum 
                                      ? 'bg-indigo-650 border-indigo-550 text-indigo-100 shadow-inner'
                                      : 'bg-slate-900 border-slate-850 text-slate-400 hover:bg-slate-850 hover:text-white hover:border-slate-800'
                                  }`}
                                >
                                  {epNum}
                                </button>
                              ));
                            })()}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="bg-slate-950/45 border border-slate-800 p-5 rounded-xl text-center space-y-3.5 shadow-sm">
                        <Film className="w-8 h-8 text-indigo-400 mx-auto animate-pulse" />
                        <div className="space-y-1 text-center">
                          <p className="text-xs font-black text-slate-200 uppercase tracking-widest font-mono">SINGLE MOVIE RELEASE</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-sans max-w-xs mx-auto">This anime is compiled as a single continuous cinematic movie feature. Enjoy custom translations on-the-fly!</p>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs font-mono text-indigo-300">
                          <span>Total Length:</span>
                          <span className="font-bold text-slate-100">{anime.duration || "N/A Length"}</span>
                        </div>
                      </div>
                    )}

                    {/* DIRECT SECURE DOWNLOAD MIRRORS CARD */}
                    <div className="bg-slate-950/45 border border-slate-800 p-4 rounded-xl space-y-3 shadow-sm">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 font-mono">
                        <Download className="w-3.5 h-3.5 text-indigo-400" />
                        {t.directDownload}
                      </h4>

                      <div className="space-y-2">
                        {[
                          { server: "Server Cloud CDN", speed: "10 Gbps Unlimited Pipeline", secure: true },
                          { server: "P2P Torrent Mirror", speed: "Magnet Sync Seeding", secure: false }
                        ].map((mirror, index) => (
                          <div 
                            key={index}
                            className="bg-slate-900/55 p-3 rounded-lg border border-slate-850 text-xs flex flex-col gap-2"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-extrabold text-slate-200 leading-snug">{mirror.server}</p>
                                <p className="text-[9px] text-slate-500 font-mono">Broadband: {mirror.speed}</p>
                              </div>
                              <span className="text-[8.5px] font-mono text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded uppercase border border-emerald-500/15">
                                {mirror.secure ? "ACTIVE ✓" : "PEER LIVE"}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-1 border-t border-slate-850 pt-2 shrink-0">
                              <span className="text-[9px] text-indigo-300 font-mono uppercase font-black tracking-wide">
                                {activeQuality} • {activeLanguage.toUpperCase()}
                              </span>
                              
                              <button
                                onClick={() => {
                                  alert(`Triggering high-speed link download generator: "${getAnimeTitle(anime, language)}" ${isMovie ? 'Feature Film' : 'Episode ' + selectedEpisode} (${activeLanguage.toUpperCase()} Dual-Audio) in ${activeQuality} quality. Initializing secure download handshake...`);
                                }}
                                className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.02] active:bg-indigo-700 text-white font-extrabold text-[9.5px] px-2.5 py-1 rounded tracking-wide transition-all cursor-pointer"
                              >
                                <Download className="w-2.5 h-2.5" />
                                {getDownloadSize(activeQuality, isMovie)}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>

                  </div>
                </div>
              );
            })()}

            {/* TAB 2: WATCHLIST TRACKER */}
            {activeTab === 'tracker' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-slate-950/45 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <h3 className="text-md sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-indigo-400 fill-indigo-400" />
                    {t.configureVaultLog}
                  </h3>

                  {/* Watch Status selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.watchStatus}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'planning', label: t.planToWatch, color: 'border-slate-700 hover:border-slate-500 text-slate-300 bg-slate-800/30' },
                        { id: 'watching', label: t.watching, color: 'border-sky-500/30 text-sky-400 bg-sky-950/30' },
                        { id: 'completed', label: t.completed, color: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/30' },
                        { id: 'none', label: t.notTracking, color: 'border-red-500/10 text-red-400/80 bg-red-950/10' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setTrackerStatus(item.id as any)}
                          className={`py-2 px-3 rounded-lg text-xs font-bold border-2 text-center transition cursor-pointer ${
                            trackerStatus === item.id 
                              ? 'border-indigo-500 bg-indigo-950/50 text-indigo-300 ring-2 ring-indigo-500/20' 
                              : item.color
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {trackerStatus !== 'none' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-5 pt-3"
                    >
                      {/* Episodes count editor */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <div>
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide">{t.watchingProgress}</h4>
                          <p className="text-xs text-slate-500">{t.trackProgressDesc}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setTrackerProgress(p => Math.max(0, p - 1))}
                            className="p-1 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          
                          <div className="flex items-baseline gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                            <input
                              type="number"
                              min="0"
                              max={anime.episodes || 1000}
                              value={trackerProgress}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                setTrackerProgress(anime.episodes ? Math.min(anime.episodes, Math.max(0, val)) : Math.max(0, val));
                              }}
                              className="w-10 text-center bg-transparent border-none text-sm font-black text-indigo-400 focus:outline-none focus:ring-0 select-all"
                            />
                            <span className="text-slate-400 text-xs">/ {anime.episodes || '??'} eps</span>
                          </div>

                          <button
                            onClick={() => {
                              setTrackerProgress(p => {
                                if (anime.episodes && p >= anime.episodes) return p;
                                return p + 1;
                              });
                            }}
                            className="p-1 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Custom note textbox */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.personalNotesLabel}</label>
                        <textarea
                          rows={3}
                          value={trackerNotes}
                          onChange={(e) => setTrackerNotes(e.target.value)}
                          placeholder={t.notesPlaceholder}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-600 resize-none"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* Save action button */}
                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      onClick={handleSaveTracker}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg cursor-pointer transition border border-indigo-500/30"
                    >
                      <Save className="w-4 h-4" />
                      {t.saveUpdates}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: AI SENSEI CUSTOM SUMMARY */}
            {activeTab === 'ai' && (
              <div className="max-w-3xl mx-auto space-y-6">
                
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <div className="relative flex items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                      <Sparkles className="absolute w-4 h-4 text-indigo-400 animate-pulse" />
                    </div>
                    <p className="text-xs font-mono text-slate-400 animate-pulse">Anime Sensei is consulting the spiritual catalog...</p>
                  </div>
                ) : aiError ? (
                  <div className="p-4 bg-slate-950/50 rounded-xl border border-red-500/20 text-center space-y-3">
                    <p className="text-sm font-medium text-red-400">{aiError}</p>
                    <button 
                      onClick={() => { setAiData(null); fetchAISummary(); }}
                      className="px-4 py-1.5 bg-slate-800 text-slate-200 text-xs rounded hover:bg-slate-700 transition cursor-pointer"
                    >
                      Retry Analysis
                    </button>
                  </div>
                ) : aiData ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    
                    {/* Header Banner */}
                    <div className="p-4 bg-gradient-to-r from-indigo-950/20 to-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{t.intellectualAudit}</h4>
                          <p className="text-xs text-indigo-400/80 uppercase font-bold tracking-wider">{t.geminiModelDesc}</p>
                        </div>
                      </div>
                    </div>

                    {/* Synopsis & Theme analysis */}
                    <div className="prose prose-invert prose-sm max-w-none text-slate-300 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 leading-relaxed space-y-3 shadow-inner">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-400" />
                        {t.deepAnalysisTitle}
                      </h4>
                      <p className="whitespace-pre-line text-sm text-slate-300 font-sans">{aiData.summary}</p>
                    </div>

                    {/* Custom Themes Tags */}
                    {aiData.themes?.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Hash className="w-3.5 h-3.5 text-indigo-400" />
                          {t.analyticalMotifs}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {aiData.themes.map((theme, i) => (
                            <span key={i} className="text-xs font-bold text-slate-100 bg-slate-850 px-3 py-1 rounded-lg border border-slate-850 shadow-sm">
                              #{theme}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Why Watch column highlights */}
                    {aiData.watchReasons?.length > 0 && (
                      <div className="space-y-3.5 bg-slate-950/20 p-5 rounded-2xl border border-slate-800/60">
                        <h4 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
                          {t.whatMakesThisOutstanding}
                        </h4>
                        <ul className="space-y-2.5">
                          {aiData.watchReasons.map((reason, i) => (
                            <li key={i} className="flex gap-2.5 text-xs text-slate-300 leading-relaxed">
                              <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2" />
                              <span className="font-sans">{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  </motion.div>
                ) : null}

              </div>
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
