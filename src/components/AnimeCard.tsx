import React from 'react';
import { motion } from 'motion/react';
import { Star, Plus, Check, Bookmark, Play, Eye } from 'lucide-react';
import { JikanAnime, WatchlistItem } from '../types';
import { Language, getAnimeTitle, translateGenre, translateType, translateStatus, TRANSLATIONS } from '../localization';

interface AnimeCardProps {
  key?: React.Key;
  anime: JikanAnime;
  onClick: () => void;
  watchlistItem?: WatchlistItem;
  onToggleWatchlist: (status: 'planning' | 'watching' | 'completed' | null) => void;
  language: Language;
}

export default function AnimeCard({
  anime,
  onClick,
  watchlistItem,
  onToggleWatchlist,
  language,
}: AnimeCardProps) {
  const isAdded = !!watchlistItem;
  const t = TRANSLATIONS[language];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAdded) {
      onToggleWatchlist(null); // Remove
    } else {
      onToggleWatchlist('planning'); // Quick add to planning
    }
  };

  const itemStatusLabel = watchlistItem
    ? watchlistItem.status === 'completed'
      ? t.completed
      : watchlistItem.status === 'watching'
      ? t.watching
      : t.planToWatch
    : '';

  return (
    <motion.div
      id={`anime-card-${anime.mal_id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6, transition: { duration: 0.15 } }}
      onClick={onClick}
      className="group relative flex flex-col h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl hover:border-indigo-500/50 cursor-pointer transition-colors duration-200"
    >
      {/* Image Block */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-950">
        <img
          src={anime.images.jpg.large_image_url || anime.images.jpg.image_url}
          alt={getAnimeTitle(anime, language)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Dynamic Dark Gradients for typography legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90" />

        {/* Photo Title Overlay - ensures viewers immediately identify the anime on the photo context */}
        <div className="absolute bottom-[52px] left-3 right-3 bg-slate-950/85 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border-l-2 border-l-indigo-500 border border-y-slate-800/40 border-r-slate-800/40 pointer-events-none transition-all duration-300 group-hover:bg-slate-950/95 group-hover:border-l-indigo-400 shadow-md">
          <h2 className="font-extrabold text-[11px] sm:text-xs text-slate-100 line-clamp-1 tracking-tight uppercase font-sans">
            {getAnimeTitle(anime, language)}
          </h2>
        </div>

        {/* Ratings and Status Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {anime.type && (
            <span className="self-start text-[10px] font-bold uppercase tracking-wider bg-indigo-600/90 text-white px-2 py-0.5 rounded-md backdrop-blur-md">
              {translateType(anime.type, language)}
            </span>
          )}
        </div>

        {/* Score Badge */}
        {anime.score && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-slate-950/80 backdrop-blur-md text-amber-400 text-xs font-black px-2 py-1 rounded-lg border border-yellow-500/20">
            <Star id={`star-icon-${anime.mal_id}`} className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{anime.score.toFixed(1)}</span>
          </div>
        )}

        {/* Hover Media Play Action */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-350 bg-slate-950/45 backdrop-blur-xs">
          <motion.div
            initial={{ scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            className="p-3.5 bg-indigo-500 text-white rounded-full shadow-lg"
          >
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </motion.div>
        </div>

        {/* Quick Add Button */}
        <button
          id={`quick-add-${anime.mal_id}`}
          onClick={handleQuickAdd}
          title={isAdded ? t.notTracking : t.addToList}
          className={`absolute bottom-3 right-3 p-2 rounded-lg backdrop-blur-md cursor-pointer transition-all duration-200 z-10 ${
            isAdded
              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
              : 'bg-slate-900/95 text-slate-300 hover:text-white hover:bg-indigo-600'
          }`}
        >
          {isAdded ? (
            watchlistItem.status === 'completed' ? (
              <Check className="w-4 h-4 text-white" />
            ) : watchlistItem.status === 'watching' ? (
              <Eye className="w-4 h-4 text-white" />
            ) : (
              <Bookmark className="w-4 h-4 text-white" />
            )
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </button>

        {/* Watchlist State Indicator Strip */}
        {isAdded && (
          <span className={`absolute bottom-3 left-3 text-[10px] font-semibold text-slate-100 py-1 px-2 rounded backdrop-blur-md ${
            watchlistItem.status === 'completed' 
              ? 'bg-emerald-600/90' 
              : watchlistItem.status === 'watching' 
              ? 'bg-sky-600/90' 
              : 'bg-slate-600/90'
          }`}>
            {itemStatusLabel}
          </span>
        )}
      </div>

      {/* Content Block */}
      <div className="p-3 flex flex-col flex-grow justify-between bg-slate-900">
        <div className="space-y-1">
          <h3 className="font-semibold text-xs text-slate-400 font-mono tracking-wide">
            {anime.year ? `${anime.season || 'Unknown'} ${anime.year}` : translateStatus(anime.status, language)}
          </h3>
          <h2 className="font-bold text-sm text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
            {getAnimeTitle(anime, language)}
          </h2>
        </div>

        {/* Genre Tags Block */}
        <div className="flex flex-wrap gap-1 mt-2">
          {anime.genres.slice(0, 2).map((g) => (
            <span
              key={g.mal_id}
              className="text-[10px] text-indigo-300 bg-indigo-950/80 border border-indigo-900/30 px-1.5 py-0.5 rounded font-medium"
            >
              {translateGenre(g.name, language)}
            </span>
          ))}
          {anime.genres.length > 2 && (
            <span className="text-[10px] text-slate-400 px-1 py-0.5">
              +{anime.genres.length - 2}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
