import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bookmark, Play, CheckCircle, Trash2, Edit3, MessageSquare, Clock, BookOpen, Tv, Eye 
} from 'lucide-react';
import { WatchlistItem, JikanAnime } from '../types';
import { Language, getAnimeTitle, TRANSLATIONS } from '../localization';

interface WatchlistPanelProps {
  watchlist: WatchlistItem[];
  onSelectAnime: (anime: JikanAnime) => void;
  onRemoveItem: (malId: number) => void;
  onUpdateStatus: (malId: number, status: 'planning' | 'watching' | 'completed') => void;
  language: Language;
}

export default function WatchlistPanel({
  watchlist,
  onSelectAnime,
  onRemoveItem,
  onUpdateStatus,
  language,
}: WatchlistPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'planning' | 'watching' | 'completed'>('all');
  const t = TRANSLATIONS[language];

  // Filter lists matches tab
  const filteredList = watchlist.filter(item => {
    if (activeSubTab === 'all') return true;
    return item.status === activeSubTab;
  });

  // Calculate stats logic
  const totalItems = watchlist.length;
  const watchingCount = watchlist.filter(w => w.status === 'watching').length;
  const completedCount = watchlist.filter(w => w.status === 'completed').length;
  const planningCount = watchlist.filter(w => w.status === 'planning').length;
  const totalEpisodesLog = watchlist.reduce((sum, current) => sum + (current.progress || 0), 0);

  const displayStatusMap = {
    planning: t.planToWatch,
    watching: t.watching,
    completed: t.completed,
  };

  return (
    <div className="space-y-6">
      
      {/* 1. STATS OVERVIEW DECK */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t.totalTracked, value: totalItems, icon: Bookmark, color: 'text-indigo-400 bg-indigo-950/30 border-indigo-900/30' },
          { label: t.watching, value: watchingCount, icon: Eye, color: 'text-sky-400 bg-sky-950/30 border-sky-900/30' },
          { label: t.completed, value: completedCount, icon: CheckCircle, color: 'text-emerald-400 bg-emerald-950/30 border-emerald-900/30' },
          { label: t.episodesWatched, value: totalEpisodesLog, icon: Tv, color: 'text-amber-400 bg-amber-950/30 border-amber-900/30' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-4 rounded-xl border flex items-center justify-between shadow-md ${stat.color}`}
            >
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-xl sm:text-2xl font-black mt-1">{stat.value}</p>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/40 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 2. SUB TAB CONTROL SWITCHER */}
      <div className="flex border-b border-slate-800 gap-1 overflow-x-auto pb-px">
        {[
          { id: 'all', label: t.catalog, count: totalItems },
          { id: 'watching', label: t.watching, count: watchingCount },
          { id: 'planning', label: t.planToWatch, count: planningCount },
          { id: 'completed', label: t.completed, count: completedCount },
        ].map((tab) => (
          <button
            key={tab.id}
            id={`watchlist-subtab-${tab.id}`}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`py-2 px-3 text-xs sm:text-sm font-semibold border-b-2 tracking-wide transition cursor-pointer whitespace-nowrap ${
              activeSubTab === tab.id
                ? 'border-indigo-500 text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-medium">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* 3. VAULT ITEMS GRID / LIST */}
      <AnimatePresence mode="popLayout">
        {filteredList.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 px-4 text-slate-500 bg-slate-950/20 rounded-2xl border border-slate-800 border-dashed text-xs sm:text-sm font-sans"
          >
            {t.statusLogEmpty}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredList.map((item) => (
              <motion.div
                key={item.anime.mal_id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow duration-250 flex hover:border-slate-700 hover:shadow-lg transition-all"
              >
                {/* Poster column */}
                <div 
                  className="w-24 sm:w-28 shrink-0 relative cursor-pointer group bg-slate-950"
                  onClick={() => onSelectAnime(item.anime)}
                >
                  <img
                    src={item.anime.images.jpg.image_url}
                    alt={getAnimeTitle(item.anime, language)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Play className="w-5 h-5 text-indigo-400 fill-indigo-400" />
                  </div>
                </div>

                {/* Info and Actions column */}
                <div className="p-4 flex-grow flex flex-col justify-between min-w-0">
                  <div className="space-y-1.5 min-w-0">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className={`px-2 py-0.5 rounded uppercase tracking-wider ${
                        item.status === 'completed' 
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/40' 
                          : item.status === 'watching' 
                          ? 'bg-sky-950/80 text-sky-400 border border-sky-900/40' 
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {displayStatusMap[item.status]}
                      </span>
                      <span className="text-slate-500 font-mono">
                        Progress: {item.progress || 0} / {item.anime.episodes || '??'}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 
                      className="text-sm font-black text-slate-100 hover:text-indigo-400 transition cursor-pointer truncate"
                      onClick={() => onSelectAnime(item.anime)}
                    >
                      {getAnimeTitle(item.anime, language)}
                    </h3>

                    {/* User notes snippet */}
                    {item.notes ? (
                      <p className="text-xs text-slate-400 italic line-clamp-1 bg-slate-950/30 p-1.5 rounded border border-slate-950/40">
                        "{item.notes}"
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600 italic">{t.noNotes}</p>
                    )}
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center justify-between border-t border-slate-950/60 pt-3 mt-3">
                    {/* Status inline quick toggle */}
                    <div className="flex gap-1.5">
                      {['watching', 'completed'].map(st => {
                        if (st === item.status) return null;
                        return (
                          <button
                            key={st}
                            onClick={() => onUpdateStatus(item.anime.mal_id, st as any)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white text-[10px] font-bold rounded cursor-pointer transition uppercase tracking-wider"
                          >
                            {st === 'watching' ? t.watching : t.completed}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick click controls */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onSelectAnime(item.anime)}
                        title={t.configureVaultLog}
                        className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 cursor-pointer transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => onRemoveItem(item.anime.mal_id)}
                        title={t.notTracking}
                        className="p-1.5 text-red-500/80 hover:text-red-400 rounded hover:bg-red-950/40 cursor-pointer transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
